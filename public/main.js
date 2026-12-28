import { icon as imageFor } from './draw/pixels.js';
import { makeWorld } from './draw/world.js';
import { arena, hint, pickup, resize, target } from './game.js?v=3';
import { act, advance, follow, isSnapshot, partnerState, project, session } from './session.js?v=3';
import { dialogue, sky, mission } from './story.js';
import { chapter, chapterState, clearNotes, printMessage, showLetters, turnPage } from './episode.js';
import { Lobby } from './duo/lobby.js?v=3';
import { ready, atmosphere, drawCouple, drawRound, drawStage } from './art.js?v=3';
import * as audio from './sound.js?v=3';

const el = id => document.getElementById(id);
const world = makeWorld(el('vista'));
const water = el('water');
const ctx = water.getContext('2d');
const crew = el('couple').getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
const paddles = [el('left'), el('right')];
const sources = [new Set(), new Set()];
const tick = 1 / 120;
let s = null;
let seat = 0;
let layoutBounds;
let displayed;
let time = 0,
  previous = 0,
  accumulator = 0;
let lastPaint = -Infinity,
  snapshotAt = 0,
  nextSend = 0,
  lastInput = 0;
let effects = [],
  nextSplash = 0,
  happyUntil = 0;
const trail = [];
let touch = coarse.matches;
const stage = el('stage').getContext('2d');
let speaker = -1,
  entered = 0,
  horizon;
new ResizeObserver(() => {
  const b = el('stage').getBoundingClientRect();
  if (b.height > 0) {
    const h = Math.min(b.height, (b.width * 184) / 404);
    horizon = Math.max(0.21, Math.min(0.61, (b.y + b.height / 2 + h * 0.13) / water.height));
  }
}).observe(el('stage'));
const overhead = () => Boolean(s?.round && s.phase !== 'scene' && !s.pausedScene);
const sharedLake = () => Boolean(s.online || s.story);
const hearts = [-Infinity, -Infinity];

const lobby = new Lobby({
  leave: home,
  chatting: audio.chatting,
  paired(host) {
    seat = host ? 0 : 1;
    hearts.fill(-Infinity);
    s = session(true, null, host && lobby.withStory);
    scene();
    broadcast();
  },
  message: receive
});

function measure() {
  layoutBounds = arena(
    water.width,
    water.height,
    el('score').getBoundingClientRect().bottom,
    document.querySelector('.paddles').getBoundingClientRect().top
  );
}

function layout() {
  trail.length = 0;
  const { clientWidth, clientHeight } = el('app');
  if (water.width !== clientWidth) water.width = clientWidth;
  if (water.height !== clientHeight) water.height = clientHeight;
  ctx.imageSmoothingEnabled = false;
  if (overhead()) {
    measure();
    if (!sharedLake()) resize(s.round, layoutBounds);
  }
  lastPaint = -Infinity;
}

function broadcast() {
  if (!s?.online || seat !== 0) return;
  lobby.conn.send({ type: 'state', game: partnerState(s) });
  const active =
    s.phase === 'play' &&
    (s.held.left || s.held.right || Math.hypot(s.round.vx, s.round.vy) > 0.5 || s.round.moored);
  nextSend = performance.now() + (active ? (lobby.conn.channel ? 42 : 165) : 1400);
}

function receive(msg) {
  if (!s?.online) return;
  if (msg.type === 'heart') {
    heart(false);
  } else if (msg.type === 'kiss' && seat === 1) {
    kiss();
  } else if (seat === 0 && msg.type === 'action') {
    lastInput = performance.now();
    apply(1, msg);
  } else if (seat === 1 && msg.type === 'state' && isSnapshot(msg.game) && msg.game.epoch >= s.epoch) {
    const change = msg.game.epoch !== s.epoch;
    const old = s.round;
    s = msg.game;
    lobby.withStory = Boolean(s.story);
    snapshotAt = performance.now();
    if (change) scene();
    else {
      if (s.phase === 'play' && old && s.round.moored && !old.moored) audio.play('dock');
      if (old && s.round?.bumps > old.bumps) audio.play('bump');
      if (s.phase === 'play' && old?.lights?.length > (s.round.lights?.length || 0)) {
        const point = target(project(old, layoutBounds));
        effects.push({ ...point, type: 'light', start: time });
        audio.play('light');
      }
      updateReady();
    }
  }
}

function apply(player, cmd) {
  const epoch = s.epoch;
  if (!act(s, player, cmd)) return;
  if (s.epoch !== epoch) scene();
  else updateReady();
  broadcast();
}

function command(action, value, player = seat) {
  if (!s) return;
  const cmd = { type: 'action', action, epoch: s.epoch };
  if (action === 'row') cmd.down = value;
  else if (value !== undefined) cmd.value = value;
  if (seat === 1) {
    lobby.conn.send(cmd);
    lastInput = performance.now();
  } else {
    apply(player, cmd);
  }
}

function row(i, id, down) {
  if (s?.phase !== 'play' || (s.online && i !== seat)) return;
  const keys = sources[i];
  const before = keys.size > 0;
  if (down) keys.add(id);
  else keys.delete(id);
  const pressed = keys.size > 0;
  if (pressed === before) return;
  if (s.online) command('row', pressed);
  else act(s, i, { action: 'row', epoch: s.epoch, down: pressed });
  paddles[i].setAttribute('aria-pressed', String(pressed));
}

function release() {
  for (let i = 0; i < 2; i++) {
    for (const id of sources[i]) row(i, id, false);
    sources[i].clear();
  }
}

paddles.forEach((button, i) => {
  button.onpointerdown = event => {
    if (event.button !== 0 || s?.phase !== 'play') return;
    event.preventDefault();
    touch = event.pointerType !== 'mouse';
    button.setPointerCapture(event.pointerId);
    row(i, event.pointerId, true);
  };
  button.onpointerup =
    button.onpointercancel =
    button.onlostpointercapture =
      event => row(i, event.pointerId, false);
  button.oncontextmenu = event => event.preventDefault();
});

window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (el('ending').open && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
    turnPage(s, event.code === 'ArrowLeft' ? -1 : 1);
    return;
  }
  if (s?.phase === 'scene') {
    if (event.key === 'Escape') {
      event.preventDefault();
      command('pause');
    } else if (s.story.beat === 'duet' && ['KeyA', 'KeyL'].includes(event.code)) {
      event.preventDefault();
      el(event.code === 'KeyA' ? 'beat-0' : 'beat-1').click();
    } else if (dialogue(s.story).next && event.code === 'Space' && event.target.tagName !== 'BUTTON') {
      event.preventDefault();
      el('advance').click();
    }
    return;
  }
  if (s?.phase !== 'play') return;
  if (event.key === 'Escape') {
    event.preventDefault();
    command('pause');
    return;
  }
  let i = ['KeyA', 'KeyL'].indexOf(event.code);
  if (event.code === 'Space' && s.online) i = seat;
  else if (['Space', 'Enter'].includes(event.code)) i = paddles.indexOf(event.target);
  if (i !== -1) {
    event.preventDefault();
    touch = false;
    row(i, event.code, true);
  }
});
window.addEventListener('keyup', event => {
  for (let i = 0; i < 2; i++) if (sources[i].has(event.code)) row(i, event.code, false);
});

function updateHints() {
  const r = s.round;
  const text = hint(r, touch || s.online);
  if (s.story) {
    const task = mission(s.story, r);
    if (el('mission').textContent !== task) el('mission').textContent = task;
  }
  if (el('hint').textContent !== text) el('hint').textContent = text;
  const action = pickup(r);
  paddles.forEach((button, i) => {
    const side = i ? 'right' : 'left';
    const down = s.online && i === seat ? sources[i].size > 0 : s.held[side];
    if (button.getAttribute('aria-pressed') !== String(down)) button.setAttribute('aria-pressed', String(down));
    const cue = action ? (action[side] ? 'Tahan' : 'Lepas') : s.online && i === seat ? 'Kamu' : '';
    if (button.dataset.cue === cue) return;
    button.dataset.cue = cue;
    button.setAttribute('aria-label', (action ? cue + ' dayung ' : 'Dayung ') + (i ? 'Mochi' : 'Oyen'));
  });
}

const steps = {
  lobby: ['ready', 'Aku Siap'],
  read: ['again', 'Lanjut'],
  end: ['again', 'Main Lagi'],
  pause: ['resume', 'Lanjut']
};

function updateReady() {
  if (!s || s.phase === 'play') return;
  let step = steps[s.phase];
  if (s.phase === 'scene') {
    chapterState(s, seat);
    const next = dialogue(s.story).next;
    if (!next) return;
    step = ['advance', next];
  }
  if (s.story && s.phase === 'end') step = ['again', 'Buka titipan'];
  const [id, label] = step;
  const button = el(id);
  const partner = seat ? 'Oyen' : 'Mochi';
  const waiting = s.online && s.ready[seat];
  const text = waiting ? 'Tunggu ' + partner : label;
  if (button.textContent !== text) button.textContent = text;
  button.disabled = waiting;
  if (s.phase === 'lobby') {
    el('oyen-role').textContent = s.ready[0] ? 'Siap!' : seat === 0 ? 'Kamu' : 'Pasangan';
    el('mochi-role').textContent = s.ready[1] ? 'Siap!' : seat === 1 ? 'Kamu' : 'Pasangan';
  }
}

function closeDialogs() {
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
}

function scene() {
  sources.forEach(set => set.clear());
  lastPaint = -Infinity;
  accumulator = 0;
  displayed = null;
  effects = [];
  trail.length = 0;
  nextSplash = 0;
  const phase = s.phase;
  if (s.story?.beat !== 'ink' || !['scene', 'pause'].includes(phase)) clearNotes();
  if (phase === 'lobby') {
    lobby.placeVoice('lobby');
    updateReady();
    return;
  }
  closeDialogs();
  el('home').hidden = el('how').hidden = true;
  el('game').hidden = !overhead();
  el('episode').hidden = overhead();
  el('mission').hidden = !s.story;
  el('app').classList.toggle('duo', s.online);
  el('count').textContent = s.round.count;
  el('score').disabled = !s.round.count;
  paddles.forEach((button, i) => {
    button.disabled = s.online && i !== seat;
    button.setAttribute('aria-pressed', 'false');
  });
  if (phase === 'scene') {
    lobby.placeVoice('scene');
    audio.wake();
    speaker = chapter(s, seat);
    entered = time;
  } else if (phase === 'play') {
    lobby.placeVoice('game');
    audio.wake();
    if (!s.round.moving) audio.play('start');
    updateHints();
  } else if (phase === 'pause') {
    lobby.placeVoice('pause');
    audio.quiet();
    el('break').showModal();
  } else {
    lobby.placeVoice('letter');
    audio.play(phase === 'end' ? 'finish' : 'found');
    showLetters(s);
  }
  if (overhead()) measure();
  updateReady();
  previous = performance.now();
}

function home() {
  release();
  lobby.dispose();
  clearNotes();
  s = null;
  seat = 0;
  hearts.fill(-Infinity);
  happyUntil = 0;
  document.querySelectorAll('.heart-pop, .kiss').forEach(item => item.remove());
  el('app').classList.remove('duo');
  closeDialogs();
  el('game').hidden = el('episode').hidden = true;
  el('home').hidden = el('how').hidden = false;
  el(lobby.withStory ? 'story' : 'free').focus({ preventScroll: true });
  audio.wake();
  lastPaint = -Infinity;
}

// A quick reply to the other player's heart makes the two cats nuzzle.
// The host decides once, so both players see the same reward.
function kiss() {
  if (document.querySelector('.kiss')) return;
  audio.play('kiss');
  const parent = document.querySelector('dialog[open]') || el('app');
  const pair = document.createElement('div');
  pair.className = 'kiss';
  pair.setAttribute('role', 'img');
  pair.setAttribute('aria-label', 'Oyen dan Mochi saling mengecup!');
  for (const name of ['oyen', 'mochi']) {
    const cat = document.createElement('span');
    cat.className = 'portrait ' + name;
    pair.append(cat);
  }
  parent.append(pair);
  setTimeout(() => pair.remove(), 1700);
}

function heart(send) {
  const who = send ? seat : 1 - seat;
  const now = performance.now();
  if (now - hearts[who] < 300) return;
  hearts[who] = now;
  if (send && s?.online) lobby.conn.send({ type: 'heart' });
  if (s?.online && seat === 0 && now - hearts[1 - who] < 2400) {
    hearts.fill(-Infinity);
    lobby.conn.send({ type: 'kiss' });
    kiss();
  }
  happyUntil = time + 1.4;
  audio.play('tap');
  const parent = document.querySelector('dialog[open]') || el('app');
  if (parent.querySelectorAll('.heart-pop').length > 12) return;
  for (let i = -2; i <= 2; i++) {
    const love = new Image();
    love.src = imageFor('hati');
    love.alt = '';
    love.className = 'heart-pop';
    love.style.setProperty('--x', i * 38 + 'px');
    love.style.setProperty('--start', s?.online ? (send === (seat === 0) ? '33%' : '67%') : '50%');
    love.style.animationDelay = 0.08 * Math.abs(i) + 's';
    parent.append(love);
    setTimeout(() => love.remove(), 1300);
  }
}

function showGuide() {
  audio.activate();
  audio.play('tap');
  lobby.placeVoice('guide');
  el('guide').showModal();
}

el('start').onclick = () => {
  audio.activate();
  el('game').hidden = false;
  measure();
  s = session(false, layoutBounds, lobby.withStory);
  scene();
};
el('advance').onclick =
  el('ready').onclick =
  el('resume').onclick =
  el('again').onclick =
    () => {
      lobby.voice?.unlock();
      audio.activate();
      command('ready');
    };
el('how').onclick = el('instructions').onclick = showGuide;
el('guide').onclose = () => {
  if (s?.phase === 'pause') lobby.placeVoice('pause');
};
el('understand').onclick = el('close-guide').onclick = () => el('guide').close();
el('scene-pause').onclick = el('pause').onclick = () => command('pause');
for (let i = 0; i < 2; i++) {
  el('route-' + i).onclick = () => command('choose', i);
  el('beat-' + i).onclick = () => command('note', s.story.note, i);
}
el('whisper').onclick = () => command('whisper', s.story.note);
el('seal-message').onclick = () => {
  const { writer, message } = printMessage(s, seat);
  if (message) command('seal', message, writer);
};
el('exit-story').onclick = home;
el('score').onclick = () => command('read');
el('inbox').onclick = () => {
  audio.activate();
  audio.play('tap');
  showLetters(s);
};
el('prev').onclick = () => turnPage(s, -1);
el('next').onclick = () => turnPage(s, 1);
el('close-mail').onclick = () => el('ending').close();
el('quit').onclick = home;
el('menu').onclick = () => (s ? home() : el('ending').close());
el('break').oncancel = event => {
  event.preventDefault();
  command('ready');
};
el('ending').oncancel = event => {
  if (!s) return;
  event.preventDefault();
  if (s.phase === 'end' && !s.story) home();
  else command('ready');
};
el('stage').onpointerdown =
  el('couple').onpointerdown =
  el('love').onclick =
  el('seal').onclick =
    () => {
      audio.activate();
      heart(true);
    };

window.addEventListener('blur', () => {
  release();
  if (s && !s.online) command('pause');
});
window.addEventListener('pagehide', () => {
  if (lobby.conn) home();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    release();
    lobby.voice?.off();
    if (s?.phase === 'play') command('pause');
    audio.quiet();
  } else {
    previous = performance.now();
    if (s?.phase !== 'pause') audio.wake();
  }
});

function icon(id, on, name) {
  el(id).setAttribute('aria-pressed', String(on));
  el(id).querySelector('img').src = imageFor(name);
}
function soundIcon() {
  icon('audio', audio.isOn(), audio.isOn() ? 'suara' : 'hening');
}
soundIcon();
el('audio').onclick = () => {
  audio.toggle();
  audio.play('tap');
  soundIcon();
};
if (document.fullscreenEnabled) {
  el('expand').hidden = false;
  el('expand').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      el('expand').hidden = true;
    }
  };
  document.addEventListener('fullscreenchange', () => {
    const full = Boolean(document.fullscreenElement);
    icon('expand', full, full ? 'kecil' : 'layar');
  });
}

function simulate(dt, now) {
  if (seat === 1) {
    if (sources[1].size && now - lastInput >= 520) command('row', true);
    displayed = follow(displayed, s.round, dt, (now - snapshotAt) / 1000);
  } else {
    // Release stale network input even if the last packet was a press.
    if (s.online && s.held.right && now - lastInput > 1750) s.held.right = false;
    accumulator += dt;
    while (accumulator >= tick) {
      const event = advance(s, tick);
      accumulator -= tick;
      if (!event) continue;
      if (event.type === 'found') {
        scene();
        broadcast();
        return;
      }
      const point = sharedLake() ? project({ ...s.round, ...event }, layoutBounds) : event;
      effects.push({ ...event, x: point.x, y: point.y, start: time });
      audio.play(event.type);
      nextSend = 0;
    }
  }
  if (time >= nextSplash && (s.held.left || s.held.right) && !s.round.moored) {
    audio.play('paddle');
    nextSplash = time + 0.86;
  }
  updateHints();
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.max(0, Math.min(0.1, (now - previous) / 1000));
  previous = now;
  if (s?.phase !== 'pause') audio.music();
  const animatedScene = s?.phase === 'scene';
  if (!s?.round || s.phase === 'play' || animatedScene) time += dt;
  if (s?.phase === 'play') simulate(dt, now);
  if (s?.online && seat === 0 && now >= nextSend) broadcast();
  if (s?.round && !animatedScene && s.phase !== 'play' && lastPaint !== -Infinity) return;
  if (!overhead() && now - lastPaint < 32) return;
  lastPaint = now;
  const ambient = reduced.matches ? 1 : time;
  const happy = time < happyUntil;
  const theme = s?.round ? sky(s.story, s.round.count, !overhead()) : 'dusk';
  world(water.width, water.height, theme, overhead(), ambient, s?.round ? horizon : undefined);
  atmosphere(ctx, water.width, water.height, ambient, overhead(), happy);
  if (overhead()) {
    effects = effects.filter(effect => time - effect.start < 1);
    const view = sharedLake() ? project(displayed ?? s.round, layoutBounds) : s.round;
    const marker = view.lights?.length ? (view.count === 2 ? 'jam' : s.story.place ? 'lampion' : 'panci') : null;
    drawRound(
      ctx,
      view,
      target(view),
      time,
      s.held,
      reduced.matches ? [] : effects,
      reduced.matches ? null : trail,
      happy,
      marker
    );
  } else if (s?.round) {
    drawStage(stage, ambient, reduced.matches ? 4 : time - entered, s.story, speaker, happy);
  } else {
    drawCouple(crew, ambient, happy);
  }
}

new ResizeObserver(layout).observe(el('app'));
layout();
el('story').disabled = el('free').disabled = true;
ready
  .then(() => {
    frame(performance.now());
    el('loading').hidden = true;
    el('app').setAttribute('aria-busy', 'false');
    el('story').disabled = el('free').disabled = false;
    lobby.checkInvite();
  })
  .catch(() => {
    el('loading').hidden = true;
    el('app').setAttribute('aria-busy', 'false');
    el('story').textContent = 'Muat Ulang';
    el('story').disabled = false;
    el('story').onclick = () => location.reload();
  });
