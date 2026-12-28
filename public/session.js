import { DOCK_RADIUS, GOAL, newRound, step, target } from './game.js?v=3';
import { deck, ending, letters } from './letters.js';
import { beginnings, dialogue, melodies, setCourse, story, validMessage, validStory } from './story.js';

// A single simulation lives on Oyen's device. One shared coordinate system
// keeps collisions independent of screen size, orientation and refresh rate.
export const lake = { left: 0, top: 0, width: 840, height: 660, size: 122, speed: 146 };
export function session(online, bounds, withStory = false) {
  return {
    online,
    phase: online ? 'lobby' : withStory ? 'scene' : 'play',
    epoch: 1,
    ready: [false, false],
    story: withStory ? story() : null,
    held: { left: false, right: false },
    cards: deck(),
    round: online ? null : newRound(withStory ? lake : bounds)
  };
}

function enter(s, phase, beat) {
  s.phase = phase;
  if (beat) s.story.beat = beat;
  s.epoch++;
  s.held.left = s.held.right = false;
  s.ready = [false, false];
}

function start(s) {
  s.round = newRound(s.online || s.story ? lake : s.round.bounds);
  s.cards = deck();
  if (s.story) s.story = story();
  enter(s, s.story ? 'scene' : 'play');
}

function proceed(s) {
  const tale = s.story;
  if (s.phase === 'lobby') return start(s);
  if (s.phase === 'pause') {
    enter(s, s.pausedScene ? 'scene' : 'play');
    delete s.pausedScene;
    return;
  }
  if (s.phase === 'end') {
    if (tale) enter(s, 'scene', 'delivery');
    else start(s);
    return;
  }
  if (s.phase === 'read') {
    if (!tale || s.review) enter(s, 'play');
    else enter(s, 'scene', s.round.count === 1 ? 'where' : 'duet');
    delete s.review;
    return;
  }
  if (tale.beat === 'send') {
    s.messages = [null, null];
    enter(s, 'scene', 'ink');
    return;
  }
  if (tale.beat === 'delivery') {
    delete s.messages;
    enter(s, 'scene', 'finale');
    return;
  }
  const next = beginnings.indexOf(tale.beat) + 1;
  if (next > 0 && next < beginnings.length) enter(s, 'scene', beginnings[next]);
  else if (tale.beat === 'finale') start(s);
  else enter(s, 'play');
}

function seal(s, seat, value) {
  const t = s.story;
  if (s.phase !== 'scene' || t?.beat !== 'ink' || t.sealed[seat] || !validMessage(value)) return false;
  if (!s.online && seat === 1 && !t.sealed[0]) return false;
  s.messages[seat] = value.trim();
  t.sealed[seat] = true;
  if (t.sealed.every(Boolean)) enter(s, 'play');
  else if (!s.online) enter(s, 'scene', 'ink');
  return true;
}

// Mochi sends one signed line to the host. Keep both out of the regular
// position updates. Send the lines back only inside their reveal scene.
export function partnerState(s) {
  if (s.messages && s.story.beat !== 'delivery') {
    const { messages, ...game } = s;
    return game;
  }
  return s;
}

function choose(s, seat, value) {
  const t = s.story;
  if (!t || s.phase !== 'scene' || (value !== 0 && value !== 1)) return false;
  const owner = dialogue(t).owner;
  if (owner === undefined || (s.online && seat !== owner)) return false;
  if (owner === 0) t.place = value;
  else t.when = value;
  setCourse(s.round, t);
  if (owner === 0) enter(s, 'play');
  else enter(s, 'scene', 'send');
  return true;
}

function playNote(s, seat, cmd) {
  const t = s.story;
  // Ignore delayed double taps. Each command addresses a single stamp.
  if (s.phase !== 'scene' || t?.beat !== 'duet' || cmd.value !== t.note) return false;
  if (cmd.action === 'whisper') {
    if (!s.online || t.note % 2 !== seat || t.whisper) return false;
    t.whisper = true;
    return true;
  }
  if (melodies[t.place][t.note] !== seat) {
    t.errors++;
    return true;
  }
  t.whisper = false;
  t.note++;
  if (t.note === melodies[t.place].length) enter(s, 'scene', 'when');
  return true;
}

// Epochs make presses, choices and "ready" messages specific to one scene.
// Only the connection assigns the sending seat.
export function act(s, seat, cmd) {
  if ((seat !== 0 && seat !== 1) || cmd.epoch !== s.epoch) return false;
  switch (cmd.action) {
    case 'seal':
      return seal(s, seat, cmd.value);
    case 'choose':
      return choose(s, seat, cmd.value);
    case 'note':
    case 'whisper':
      return playNote(s, seat, cmd);
    case 'row':
      if (s.phase !== 'play' || typeof cmd.down !== 'boolean') return false;
      s.held[seat === 0 ? 'left' : 'right'] = cmd.down;
      return true;
    case 'pause':
      if (s.phase !== 'play' && s.phase !== 'scene') return false;
      if (s.phase === 'scene') s.pausedScene = true;
      enter(s, 'pause');
      return true;
    case 'read':
      if (s.phase !== 'play' || !s.round.count) return false;
      s.review = true;
      enter(s, 'read');
      return true;
    case 'ready':
      if (s.phase === 'play' || (s.phase === 'scene' && !dialogue(s.story).next)) return false;
      s.ready[seat] = true;
      if (!s.online || s.ready.every(Boolean)) proceed(s);
      return true;
    default:
      return false;
  }
}

export function advance(s, dt) {
  if (s.phase !== 'play') return;
  const event = step(s.round, s.held, dt);
  if (event?.type === 'found') {
    const final = s.round.count === GOAL;
    if (!s.story && final) s.cards[2] = ending(s.round, s.cards[2]);
    s.round.wait = 0;
    enter(s, final ? 'end' : 'read');
  }
  return event;
}

export function project(round, bounds) {
  const source = round.bounds;
  const sx = bounds.width / source.width;
  const sy = bounds.height / source.height;
  let x = bounds.left + (round.x - source.left) * sx;
  let y = bounds.top + (round.y - source.top) * sy;
  // The lake stretches to fit each screen, but sprites stay square. Ease
  // the bow to the same visual docking distance in portrait and landscape.
  const point = target(round);
  if (point) {
    const dx = round.x - point.x;
    const dy = round.y - point.y;
    const distance = Math.hypot(dx, dy);
    const projected = Math.hypot(dx * sx, dy * sy);
    if (projected > 0) {
      const dock = (source.size * DOCK_RADIUS * projected) / distance;
      const ideal = bounds.size * DOCK_RADIUS;
      const fade = Math.max(0, 1 - Math.max(0, projected - dock) / (ideal * 2));
      const correction = ((ideal - dock) * fade) / projected;
      x = Math.max(bounds.left, Math.min(bounds.left + bounds.width, x + dx * sx * correction));
      y = Math.max(bounds.top, Math.min(bounds.top + bounds.height, y + dy * sy * correction));
    }
  }
  const angle = Math.atan2(Math.sin(round.angle) * sx, Math.cos(round.angle) * sy);
  return { ...round, bounds, x, y, angle, vx: round.vx * sx, vy: round.vy * sy };
}

// Smooth the lower-frequency backup relay without predicting a collision.
export function follow(view, round, dt, age) {
  if (!view || round.moored || round.count !== view.count) return { ...round };
  const ahead = Math.min(0.15, age);
  const weight = 1 - Math.exp(-16 * dt);
  const turn = round.angle + ahead * round.turn - view.angle;
  return {
    ...round,
    x: view.x + (round.x + ahead * round.vx - view.x) * weight,
    y: view.y + (round.y + ahead * round.vy - view.y) * weight,
    angle: view.angle + Math.atan2(Math.sin(turn), Math.cos(turn)) * weight
  };
}

export function isSnapshot(s) {
  if (
    s?.online !== true ||
    !Number.isSafeInteger(s.epoch) ||
    s.epoch < 1 ||
    !Array.isArray(s.cards) ||
    s.cards.length !== GOAL ||
    !s.cards.every(n => Number.isInteger(n) && n >= 0 && n < letters.length) ||
    !Array.isArray(s.ready) ||
    s.ready.length !== 2 ||
    !s.ready.every(x => typeof x === 'boolean') ||
    typeof s.held?.left !== 'boolean' ||
    typeof s.held?.right !== 'boolean'
  )
    return false;
  if (s.phase === 'lobby') return !s.round && s.epoch === 1 && (!s.story || validStory(s.story, 0, 'lobby'));
  if (s.pausedScene && s.phase !== 'pause') return false;
  const r = s.round;
  if (!['play', 'pause', 'read', 'end', 'scene'].includes(s.phase) || !r || !r.bounds) return false;
  const episode = s.phase === 'scene' || (s.phase === 'pause' && s.pausedScene);
  if ((s.story || episode) && !validStory(s.story, r.count, episode ? 'scene' : s.phase)) return false;
  if (
    episode &&
    s.story.beat === 'delivery' &&
    (!Array.isArray(s.messages) || s.messages.length !== 2 || !s.messages.every(validMessage))
  )
    return false;
  const final = s.phase === 'end' || (episode && ['delivery', 'finale'].includes(s.story.beat));
  const waypoint = p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isFinite(n) && n >= 0 && n <= 1);
  return (
    Object.keys(lake).every(key => r.bounds[key] === lake[key]) &&
    [r.x, r.y, r.vx, r.vy, r.angle, r.turn, r.charge, r.wait].every(Number.isFinite) &&
    Number.isSafeInteger(r.bumps) &&
    r.bumps >= 0 &&
    Number.isInteger(r.count) &&
    r.count >= 0 &&
    r.count <= GOAL &&
    (s.phase !== 'read' || r.count > 0) &&
    (final ? r.count === GOAL : r.count < GOAL) &&
    Array.isArray(r.route) &&
    r.route.length === GOAL &&
    r.route.every(waypoint) &&
    (!r.lights || (Array.isArray(r.lights) && r.lights.length <= 2 && r.lights.every(waypoint)))
  );
}
