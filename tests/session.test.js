import test from 'node:test';
import assert from 'node:assert/strict';
import { drawings } from '../public/draw/pixels.js';
import '../public/draw/stationery.js';
import { DOCK_RADIUS, GOAL, arena, hint, newRound, pickup, target } from '../public/game.js';
import { deck, ending, letters, readLetter } from '../public/letters.js';
import { act, advance, follow, isSnapshot, lake, project, session } from '../public/session.js';

const command = (s, seat, action, down) => act(s, seat, { epoch: s.epoch, action, down });
const ready = s => {
  assert.ok(command(s, 0, 'ready'));
  if (s.online) {
    assert.notEqual(s.phase, 'play');
    assert.ok(command(s, 1, 'ready'));
  }
  assert.equal(s.phase, 'play');
};

test('two separate seats must be ready and a late command cannot cross a pause', () => {
  const s = session(true);
  assert.ok(isSnapshot(s));
  assert.equal(s.phase, 'lobby');
  assert.ok(!command(s, 0, 'row', true));
  assert.ok(!command(s, 2, 'ready'));
  const oldReady = { epoch: s.epoch, action: 'ready' };
  assert.ok(act(s, 1, oldReady));
  assert.ok(act(s, 1, oldReady));
  assert.deepEqual(s.ready, [false, true]);
  assert.ok(command(s, 0, 'ready'));
  assert.ok(isSnapshot(s));
  assert.ok(!command(s, 0, 'read'));
  assert.ok(!command(s, 0, 'row', 1));
  const oldRow = { epoch: s.epoch, action: 'row', down: true };
  assert.ok(act(s, 1, oldRow));
  assert.deepEqual(s.held, { left: false, right: true });
  assert.ok(command(s, 1, 'pause'));
  assert.ok(!act(s, 1, oldReady));
  assert.deepEqual(s.held, { left: false, right: false });
  const previous = structuredClone(s);
  advance(s, .5);
  assert.deepEqual(s, previous);
  ready(s);
  assert.ok(!act(s, 1, oldRow));
  assert.ok(!command(s, 0, 'ready'));
});

test('letters open immediately, require both readers, and can be reopened before replay', () => {
  for (const online of [false, true]) {
    const s = session(online, lake);
    if (online) ready(s);
    const cards = s.cards.slice();
    for (let n = 0; n < GOAL; n++) {
      const r = s.round;
      Object.assign(r, target(r));
      assert.equal(advance(s, .01).type, 'dock');
      if (n === 2) advance(s, .01);
      const keys = pickup(r);
      command(s, 0, 'row', keys.left);
      command(s, 1, 'row', keys.right);
      if (n === 2) r.bumps = 2;
      for (let i = 0; i < 130 && s.phase === 'play'; i++) advance(s, 1 / 120);
      assert.equal(r.count, n + 1);
      assert.equal(s.phase, n < 2 ? 'read' : 'end');
      assert.deepEqual(s.held, { left: false, right: false });
      assert.equal(r.wait, 0);
      assert.equal(isSnapshot(s), online);
      if (n < 2) {
        assert.deepEqual(s.cards, cards);
        ready(s);
        assert.ok(command(s, 0, 'read'));
        assert.equal(s.phase, 'read');
        assert.deepEqual(s.cards, cards);
      } else {
        assert.match(readLetter(s.cards[2], r.bumps).body, /2 kali/);
      }
      ready(s);
    }
    assert.equal(s.round.count, 0);
    assert.equal(s.round.bumps, 0);
  }
});

test('following the on-screen hints works when the second player reacts later', () => {
  for (const delay of [30, 84, 132, 192]) {
    for (const seed of [.05, .45, .55, .95]) {
      const s = session(true);
      ready(s);
      s.round = newRound(lake, () => seed);
      const queues = [[], []];
      for (let tick = 0; tick < 45 * 120 && s.phase !== 'end'; tick++) {
        if (s.phase === 'read') {
          ready(s);
          queues.forEach(q => { q.length = 0; });
        }
        const move = pickup(s.round);
        const text = hint(s.round, true);
        for (const [seat, side] of ['left', 'right'].entries()) {
          const q = queues[seat];
          q.push(move ? move[side] : !text.includes(seat ? 'kanan' : 'kiri'));
          if (q.length > (seat ? delay : 28)) command(s, seat, 'row', q.shift());
        }
        advance(s, 1 / 120);
      }
      assert.equal(s.phase, 'end');
      assert.equal(s.round.count, GOAL);
    }
  }
});

test('presentation preserves docking space on each screen without changing the host', () => {
  const r = newRound(lake);
  r.route[0] = [.5, .5];
  for (const direction of [0, Math.PI / 4, Math.PI / 2]) {
    const point = target(r);
    r.x = point.x - Math.sin(direction) * lake.size * DOCK_RADIUS;
    r.y = point.y + Math.cos(direction) * lake.size * DOCK_RADIUS;
    r.angle = direction;
    const source = structuredClone(r);
    for (const bounds of [arena(390, 844, 60, 760), arena(1366, 768, 82, 675), arena(844, 390, 45, 324)]) {
      const view = project(r, bounds);
      const { x, y } = target(view);
      assert.ok(Math.abs(Math.hypot(view.x - x, view.y - y) - bounds.size * DOCK_RADIUS) < 1e-6);
      assert.ok(Math.abs(Math.atan2(x - view.x, view.y - y) - view.angle) < 1e-6);
    }
    assert.deepEqual(r, source);
  }
  const moored = { ...r, moored: true, x: 12 };
  assert.deepEqual(follow(r, moored, .1, .4), moored);
});

test('invalid snapshots cannot open missing letters or change the shared lake', () => {
  const s = session(true);
  ready(s);
  assert.ok(isSnapshot(JSON.parse(JSON.stringify(s))));
  for (const bad of [
    null, { ...s, ready: [false] }, { ...s, cards: [1, 2, letters.length] },
    { ...s, phase: 'end' }, { ...s, phase: 'read' },
    { ...s, round: { ...s.round, bounds: { ...lake, width: 0 } } },
    { ...s, round: { ...s.round, route: [[2, 0], [0, 1], [0, 0]] } }
  ]) assert.equal(isSnapshot(bad), false);
});

test('every letter has its own title, a stamp and a reachable place in the deck', () => {
  const reachable = new Set();
  for (let i = 0; i < 100; i++) deck(() => i / 100).forEach(n => reachable.add(n));
  for (const r of [{ bumps: 1 }, { rotation: 13 }, { elapsed: 50 }]) reachable.add(ending(r, 10));
  const cards = letters.map((_, i) => readLetter(i));
  assert.equal(reachable.size, 15);
  assert.equal(new Set(cards.map(card => card.title)).size, 15);
  for (const card of cards) {
    assert.ok(card.body.length > 20 && card.author);
    assert.ok(drawings['stempel-' + card.stamp].p.some(Boolean));
  }
});
