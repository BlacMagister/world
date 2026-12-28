import { DOCK_RADIUS, GOAL, newRound, step, target } from './game.js?v=2';
import { deck, ending, letters } from './letters.js';

// A single simulation lives on Oyen's device. One shared coordinate system
// keeps collisions independent of screen size, orientation and refresh rate.
export const lake = { left: 0, top: 0, width: 840, height: 660, size: 122, speed: 146 };
export function session(online, bounds) {
  return {
    online, phase: online ? 'lobby' : 'play', epoch: 1, ready: [false, false],
    held: { left: false, right: false }, cards: deck(),
    round: online ? null : newRound(bounds)
  };
}

function enter(s, phase) {
  s.phase = phase;
  s.epoch++;
  s.held.left = s.held.right = false;
  s.ready = [false, false];
}

// Stale presses, including an old "ready" arriving after a letter closes,
// cannot affect a new scene. The seat is assigned by the host.
export function act(s, seat, cmd) {
  if ((seat !== 0 && seat !== 1) || cmd.epoch !== s.epoch) return false;
  switch (cmd.action) {
    case 'row':
      if (s.phase !== 'play' || typeof cmd.down !== 'boolean') return false;
      s.held[seat === 0 ? 'left' : 'right'] = cmd.down;
      return true;
    case 'pause':
      if (s.phase !== 'play') return false;
      enter(s, 'pause');
      return true;
    case 'read':
      if (s.phase !== 'play' || !s.round.count) return false;
      enter(s, 'read');
      return true;
    case 'ready':
      if (s.phase === 'play') return false;
      s.ready[seat] = true;
      if (s.online && !s.ready.every(Boolean)) return true;
      if (s.phase === 'lobby' || s.phase === 'end') {
        s.round = newRound(s.online ? lake : s.round.bounds);
        if (s.phase === 'end') s.cards = deck();
      }
      enter(s, 'play');
      return true;
    default: return false;
  }
}

export function advance(s, dt) {
  if (s.phase !== 'play') return;
  const event = step(s.round, s.held, dt);
  if (event?.type === 'found') {
    const final = s.round.count === GOAL;
    if (final) s.cards[2] = ending(s.round, s.cards[2]);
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
      const dock = source.size * DOCK_RADIUS * projected / distance;
      const ideal = bounds.size * DOCK_RADIUS;
      const fade = Math.max(0, 1 - Math.max(0, projected - dock) / (ideal * 2));
      const correction = (ideal - dock) * fade / projected;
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
  const ahead = Math.min(.15, age);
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
  if (s?.online !== true || !Number.isSafeInteger(s.epoch) || s.epoch < 1 ||
      !Array.isArray(s.cards) || s.cards.length !== GOAL ||
      !s.cards.every(n => Number.isInteger(n) && n >= 0 && n < letters.length) ||
      !Array.isArray(s.ready) || s.ready.length !== 2 || !s.ready.every(x => typeof x === 'boolean') ||
      typeof s.held?.left !== 'boolean' || typeof s.held?.right !== 'boolean') return false;
  if (s.phase === 'lobby') return !s.round && s.epoch === 1;
  const r = s.round;
  if (!['play', 'pause', 'read', 'end'].includes(s.phase) || !r || !r.bounds) return false;
  return Object.keys(lake).every(key => r.bounds[key] === lake[key])
    && [r.x, r.y, r.vx, r.vy, r.angle, r.turn, r.charge, r.wait].every(Number.isFinite)
    && Number.isSafeInteger(r.bumps) && r.bumps >= 0
    && Number.isInteger(r.count) && r.count >= 0 && r.count <= GOAL
    && (s.phase !== 'read' || r.count > 0)
    && (s.phase === 'end' ? r.count === GOAL : r.count < GOAL)
    && Array.isArray(r.route) && r.route.length === GOAL
    && r.route.every(point => Array.isArray(point) && point.length === 2 &&
      point.every(n => Number.isFinite(n) && n >= 0 && n <= 1));
}
