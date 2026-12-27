import { GOAL, arena, hint, letter, newRound, pickup, resize, step, target } from './game.js';
import { ready, atmosphere, drawCouple, drawRound } from './art.js';
import * as audio from './sound.js';

const el = id => document.getElementById(id);
const water = el('water');
const ctx = water.getContext('2d');
const crew = el('couple').getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
let mode = 'home';
let round;
let effects = [];
let time = 0;
let happyUntil = 0;
let touch = coarse.matches;
let nextSplash = 0;
let previous = 0;
let lastPaint = -Infinity;
let accumulator = 0;
const tick = 1 / 120;

function bounds() {
  const hud = el('score').getBoundingClientRect().bottom;
  const controls = document.querySelector('.paddles').getBoundingClientRect().top;
  return arena(water.width, water.height, hud, controls);
}

function layout() {
  water.width = el('app').clientWidth;
  water.height = el('app').clientHeight;
  ctx.imageSmoothingEnabled = false;
  if (round) resize(round, bounds());
  lastPaint = -Infinity;
}

const inputs = { left: new Set(), right: new Set() };
const held = { left: false, right: false };
function setPaddle(side, id, down) {
  const sources = inputs[side];
  if (down && mode === 'play') sources.add(id);
  else sources.delete(id);
  held[side] = sources.size > 0;
  el(side).setAttribute('aria-pressed', String(held[side]));
}
function release() {
  for (const side of ['left', 'right']) {
    inputs[side].clear();
    setPaddle(side, null, false);
  }
}

function updateHints() {
  const text = hint(round, touch);
  if (el('hint').textContent !== text) el('hint').textContent = text;
  const action = pickup(round);
  for (const side of ['left', 'right']) {
    const button = el(side);
    const cue = action ? (action[side] ? 'Tahan' : 'Lepas') : '';
    if (button.dataset.cue !== cue) {
      button.dataset.cue = cue;
      const player = side === 'left' ? 'Oyen' : 'Mochi';
      button.setAttribute('aria-label', cue ? cue + ' dayung ' + player : 'Dayung ' + player);
    }
  }
}
for (const side of ['left', 'right']) {
  const button = el(side);
  button.onpointerdown = event => {
    if (event.button !== 0 || mode !== 'play') return;
    event.preventDefault();
    audio.activate();
    touch = event.pointerType !== 'mouse';
    button.setPointerCapture(event.pointerId);
    setPaddle(side, event.pointerId, true);
  };
  button.onpointerup = button.onpointercancel = button.onlostpointercapture = event => {
    setPaddle(side, event.pointerId, false);
  };
  button.oncontextmenu = event => event.preventDefault();
}

window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || mode !== 'play') return;
  if (event.key === 'Escape') {
    event.preventDefault();
    pause();
    return;
  }
  let side = { KeyA: 'left', KeyL: 'right' }[event.code];
  if (['Space', 'Enter'].includes(event.code) && event.target.matches?.('.paddle')) {
    side = event.target.id;
  }
  if (side) {
    event.preventDefault();
    touch = false;
    audio.activate();
    setPaddle(side, event.code, true);
  }
});
window.addEventListener('keyup', event => {
  for (const side of ['left', 'right']) {
    if (inputs[side].has(event.code)) setPaddle(side, event.code, false);
  }
});

function start() {
  release();
  el('ending').close();
  el('home').hidden = el('sunset').hidden = true;
  el('game').hidden = el('pond').hidden = false;
  mode = 'play';
  effects = [];
  accumulator = 0;
  nextSplash = 0;
  round = newRound(bounds());
  el('count').textContent = '0';
  updateHints();
  audio.activate();
  audio.play('start');
}
function home() {
  release();
  audio.wake();
  mode = 'home';
  round = null;
  el('break').close();
  el('ending').close();
  el('game').hidden = el('pond').hidden = true;
  el('home').hidden = el('sunset').hidden = false;
  el('start').focus({ preventScroll: true });
}
function pause() {
  if (mode !== 'play') return;
  release();
  mode = 'pause';
  audio.quiet();
  el('break').showModal();
}
function resume() {
  el('break').close();
  mode = 'play';
  previous = performance.now();
  audio.activate();
}
function finish() {
  release();
  mode = 'end';
  el('message').textContent = letter(round);
  el('ending').showModal();
}
function showGuide() {
  audio.activate();
  audio.play('tap');
  el('guide').showModal();
}

el('how').onclick = el('instructions').onclick = showGuide;
el('understand').onclick = document.querySelector('.close').onclick = () => el('guide').close();
el('guide').addEventListener('click', event => {
  if (event.target !== el('guide')) return;
  const r = el('guide').getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
    el('guide').close();
  }
});
el('start').onclick = el('again').onclick = start;
el('quit').onclick = el('menu').onclick = home;
el('pause').onclick = pause;
el('resume').onclick = resume;
el('break').oncancel = event => { event.preventDefault(); resume(); };
el('ending').oncancel = event => { event.preventDefault(); home(); };
el('couple').onpointerdown = () => {
  happyUntil = time + 1.35;
  audio.activate();
  audio.play('tap');
};

window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pause(); audio.quiet(); }
  else { previous = performance.now(); if (mode !== 'pause') audio.wake(); }
});

function icon(id, on, name) {
  el(id).setAttribute('aria-pressed', String(on));
  el(id).querySelector('img').src = './art/' + name + '.png';
}
function soundIcon() { icon('audio', audio.isOn(), audio.isOn() ? 'suara' : 'hening'); }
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
      // Some embedded webviews report support but reject the request.
      el('expand').hidden = true;
    }
  };
  document.addEventListener('fullscreenchange', () => {
    const full = Boolean(document.fullscreenElement);
    icon('expand', full, full ? 'kecil' : 'layar');
  });
}

function simulate(dt) {
  accumulator += dt;
  while (accumulator >= tick) {
    const event = step(round, held, tick);
    accumulator -= tick;
    if (!event) continue;
    effects.push({ ...event, start: time });
    if (event.type === 'found') el('count').textContent = String(round.count);
    audio.play(round.count === GOAL ? 'finish' : event.type);
  }
  if (time >= nextSplash && (held.left || held.right) && !round.moored && !round.wait) {
    audio.play('paddle');
    nextSplash = time + .86;
  }
  updateHints();
  if (round.count === GOAL && round.wait === 0) finish();
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.max(0, Math.min(.1, (now - previous) / 1000));
  previous = now;
  if (mode !== 'pause') audio.music();
  if (mode === 'play' || mode === 'home') time += dt;
  if (mode === 'play') simulate(dt);
  // Paused scenes only need a repaint on resize. Menu sprites animate at 30 fps.
  if ((mode === 'pause' || mode === 'end') && lastPaint !== -Infinity) return;
  if (mode === 'home' && now - lastPaint < 32) return;
  lastPaint = now;
  const ambient = reduced.matches ? 1 : time;
  atmosphere(ctx, water.width, water.height, ambient, Boolean(round));
  if (round) {
    effects = effects.filter(effect => time - effect.start < 1);
    drawRound(ctx, round, target(round), time, held, reduced.matches ? [] : effects);
  } else {
    drawCouple(crew, ambient, time < happyUntil);
  }
}

new ResizeObserver(layout).observe(el('app'));
layout();
el('start').disabled = true;
ready.then(() => {
  el('start').disabled = false;
  requestAnimationFrame(frame);
}).catch(() => {
  el('start').textContent = 'Muat Ulang';
  el('start').disabled = false;
  el('start').onclick = () => location.reload();
});
