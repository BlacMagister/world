import test from 'node:test';
import assert from 'node:assert/strict';
import { GOAL, arena, hint, newRound, pickup, resize, step, target } from '../public/game.js';

import { ending, readLetter } from '../public/letters.js';

const laptop = arena(1280, 720, 78, 625);
const phone = arena(390, 844, 80, 760);
const idle = { left: false, right: false };
const left = { left: true, right: false };
const right = { left: false, right: true };
const both = { left: true, right: true };

function advance(round, keys, seconds) {
  const events = [];
  for (let i = 0; i < Math.round(120 * seconds); i++) {
    const event = step(round, keys, 1 / 120);
    if (event) events.push(event.type);
  }
  return events;
}

test('the boat waits for input, each cat steers in the expected direction', () => {
  const a = newRound(laptop);
  const b = newRound(laptop);
  const { x, y } = a;
  advance(a, idle, 20);
  assert.deepEqual([a.x, a.y, a.elapsed], [x, y, 0]);
  advance(a, left, .6);
  advance(b, right, .6);
  assert.ok(a.x > x && b.x < x);
  assert.ok(a.angle > 0 && b.angle < 0);
  assert.equal(a.y, b.y);
  assert.equal(a.count + b.count, 0);
});

test('the cats take turns reaching for the notes', () => {
  const s = newRound(laptop);
  const x = s.x;
  assert.deepEqual(advance(s, both, 1.85), ['dock']);
  assert.ok(s.moored);
  assert.equal(s.charge, 0);
  assert.equal(s.x, x);
  assert.deepEqual(pickup(s), right);
  advance(s, left, 3);
  assert.ok(s.moored);
  assert.equal(s.charge, 0);
  assert.equal(s.count, 0);
  assert.deepEqual(advance(s, right, 1.1), ['found']);
  assert.equal(s.count, 1);
  assert.ok(!s.moored);
  advance(s, idle, 1);
  Object.assign(s, target(s));
  advance(s, both, .1);
  assert.deepEqual(pickup(s), left);
  advance(s, right, 3);
  assert.equal(s.charge, 0);
  assert.deepEqual(advance(s, left, 1.1), ['found']);
  assert.equal(s.count, 2);
});

test('the last heart needs both paddles released, then both held', () => {
  const s = newRound(laptop);
  s.count = 2;
  s.moored = true;
  assert.deepEqual(pickup(s), idle);
  advance(s, both, 2);
  assert.equal(s.charge, 0);
  advance(s, idle, .05);
  assert.deepEqual(pickup(s), both);
  advance(s, both, .3);
  assert.ok(s.charge > 0 && s.charge < 1);
  advance(s, left, 2);
  assert.equal(s.charge, 0);
  advance(s, right, 2);
  assert.equal(s.charge, 0);
  assert.deepEqual(advance(s, both, 1.2), ['found']);
  assert.equal(s.count, GOAL);
});

test('resizing preserves the course, score, and partial heart', () => {
  const s = newRound(laptop);
  const percentage = (s.y - laptop.top) / laptop.height;
  resize(s, phone);
  assert.equal(s.x, 195);
  assert.ok(Math.abs((s.y - phone.top) / phone.height - percentage) < .00001);
  while (!s.moored && s.elapsed < 10) advance(s, both, .05);
  assert.ok(s.moored);
  advance(s, right, .3);
  const charge = s.charge;
  assert.ok(charge > 0 && charge < 1);
  resize(s, laptop);
  assert.equal(s.charge, charge);
  assert.equal(s.count, 0);
  assert.ok(s.moored);
  advance(s, right, .9);
  assert.equal(s.count, 1);
});

test('the bank turns the boat back, records the bump, and keeps the letter reachable', () => {
  const s = newRound(phone);
  s.x = phone.left + .1;
  s.angle = -Math.PI / 2;
  const events = advance(s, both, .2);
  assert.deepEqual(events, ['bump']);
  assert.equal(s.bumps, 1);
  assert.ok(s.x > phone.left);
  assert.ok(s.angle > 0);
  assert.match(readLetter(ending(s, 10), s.bumps).body, /sekali/);
  const point = target(s);
  assert.ok(point.x >= phone.left && point.x <= phone.left + phone.width);
});

function followHint(s) {
  if (s.moored) return pickup(s);
  const text = hint(s, false);
  if (text.includes('A saja')) return left;
  if (text.includes('L saja')) return right;
  if (s.wait) return idle;
  return both;
}

test('the directions on screen lead to all three pickups in each layout', () => {
  const small = arena(320, 568, 55, 500);
  const wide = arena(844, 390, 54, 329);
  const tall = arena(430, 932, 86, 836);
  for (const bounds of [small, wide, tall, laptop, phone]) {
    for (const seed of [0, .25, .49, .5, .75, .99]) {
      const s = newRound(bounds, () => seed);
      const events = [];
      for (let i = 0; i < 320 && s.count < GOAL; i++) {
        // Read the same hint a player sees, allowing 200 ms per reaction.
        events.push(...advance(s, followHint(s), .2));
        assert.ok(s.y >= bounds.top && s.y <= bounds.top + bounds.height);
        assert.ok(s.x >= bounds.left && s.x <= bounds.left + bounds.width);
      }
      assert.equal(s.count, GOAL);
      assert.equal(events.filter(e => e === 'found').length, GOAL);
      assert.equal(target(s), null);
      assert.ok(readLetter(ending(s, 10), s.bumps).body.length > 20);
      advance(s, both, 4);
      assert.equal(s.count, GOAL);
      assert.equal(s.wait, 0);
    }
  }
});
