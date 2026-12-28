import test from 'node:test';
import assert from 'node:assert/strict';
import { act, advance, isSnapshot, partnerState, session } from '../public/session.js';
import { hint, pickup } from '../public/game.js';
import {
  dialogue,
  duet,
  endingIndex,
  melodies,
  postcards,
  storyLetter,
  sky,
  suggestions,
  validMessage
} from '../public/story.js';

function command(s, seat, action, value) {
  return act(s, seat, { action, value, down: value, epoch: s.epoch });
}

function next(s) {
  const old = s.epoch;
  assert.ok(command(s, 0, 'ready'));
  if (s.online) {
    assert.equal(s.epoch, old);
    assert.ok(command(s, 1, 'ready'));
  }
  assert.equal(s.epoch, old + 1);
  assert.equal(isSnapshot(s), s.online);
}

function sail(s, delay = 0.35) {
  assert.equal(s.phase, 'play');
  let lights = 0;
  const queues = [[], []];
  for (let t = 0; t < 45 * 120 && s.phase === 'play'; t++) {
    const move = pickup(s.round);
    const text = hint(s.round, true);
    for (const i of [0, 1]) {
      const q = queues[i];
      q.push(move ? move[i ? 'right' : 'left'] : !text.includes(i ? 'kanan' : 'kiri'));
      if (q.length > 120 * (i ? delay : 0.18)) command(s, i, 'row', q.shift());
    }
    if (advance(s, 1 / 120)?.type === 'light') lights++;
    if (t % 240 === 0 && s.online) assert.ok(isSnapshot(s));
  }
  assert.equal(s.phase, s.round.count === 3 ? 'end' : 'read');
  assert.equal(lights, s.round.count === 1 ? 0 : 2);
}

function play(place, when, online, delay) {
  const s = session(online, null, true);
  if (online) next(s);
  assert.equal(s.story.beat, 'bambang');
  for (const beat of ['bambang', 'hour', 'cap']) {
    assert.equal(dialogue(s.story).time, beat === 'bambang' ? '23.59' : '25.00');
    assert.ok(command(s, 1, 'pause'));
    next(s);
    assert.equal(s.story.beat, beat);
    next(s);
  }
  sail(s, delay);
  next(s);
  assert.equal(s.story.beat, 'where');
  assert.ok(!command(s, 0, 'ready'));
  assert.ok(!command(s, 0, 'choose', 7));
  if (online) assert.ok(!command(s, 1, 'choose', place));
  assert.ok(command(s, 0, 'choose', place));
  assert.equal(s.story.place, place);
  assert.ok(command(s, 0, 'read'));
  next(s);
  assert.equal(s.phase, 'play');
  assert.equal(s.round.lights.length, 2);
  assert.equal(sky(s.story, s.round.count, false), place ? 'garden' : 'market');
  sail(s, delay);
  assert.ok(storyLetter(s.story, 1).title);
  next(s);
  assert.equal(s.story.beat, 'duet');
  const pattern = melodies[place];
  for (const [i, player] of pattern.entries()) {
    assert.ok(!command(s, player, 'ready'));
    const other = i % 2 ? 0 : 1;
    const hidden = duet(s.story, online, other).strip[i];
    assert.equal(hidden, online ? null : player);
    assert.equal(duet(s.story, online, 1 - other).strip[i], player);
    if (online) {
      assert.ok(!command(s, other, 'whisper', i));
      assert.ok(command(s, 1 - other, 'whisper', i));
      assert.equal(duet(s.story, online, other).strip[i], player);
    }
    assert.ok(command(s, 1 - player, 'note', i));
    assert.equal(s.story.note, i);
    if (i === 2) {
      assert.ok(command(s, 0, 'pause'));
      next(s);
      assert.equal(s.story.note, i);
    }
    assert.ok(command(s, player, 'note', i));
    assert.equal(s.story.note, i + 1);
    assert.ok(!command(s, player, 'note', i));
    if (online) assert.ok(isSnapshot(s));
  }
  assert.equal(s.story.beat, 'when');
  if (online) assert.ok(!command(s, 0, 'choose', when));
  assert.ok(command(s, 1, 'choose', when));
  assert.equal(s.story.beat, 'send');
  next(s);
  assert.equal(s.story.beat, 'ink');
  const lines = ['Roti & susu <3', 'Mau jadi anjing laut? 🦭'];
  const [one, two] = online && when ? [1, 0] : [0, 1];
  assert.ok(!command(s, one, 'ready'));
  assert.ok(!command(s, one, 'seal', ''));
  assert.ok(!command(s, one, 'seal', 'x'.repeat(81)));
  if (!online) assert.ok(!command(s, 1, 'seal', 'belum'));
  assert.ok(command(s, one, 'seal', lines[one]));
  assert.ok(!command(s, one, 'seal', 'lagi'));
  assert.ok(!('messages' in partnerState(s)));
  assert.ok(command(s, 0, 'pause'));
  next(s);
  assert.ok(command(s, two, 'seal', lines[two]));
  assert.equal(s.phase, 'play');
  assert.deepEqual(s.messages, lines);
  assert.ok(!('messages' in partnerState(s)));
  if (online) assert.ok(isSnapshot(partnerState(s)));
  sail(s, delay);
  const reply = storyLetter(s.story, 2);
  assert.equal(reply.title, postcards[place * 2 + when].title);
  assert.match(reply.author, /Bambang/);
  next(s);
  assert.equal(s.story.beat, 'delivery');
  assert.deepEqual(partnerState(s).messages, lines);
  assert.ok(!isSnapshot({ ...s, messages: ['x', false] }));
  assert.ok(command(s, 1, 'pause'));
  next(s);
  assert.deepEqual(s.messages, lines);
  next(s);
  assert.ok(!('messages' in s));
  assert.equal(s.story.beat, 'finale');
  assert.equal(endingIndex(s.story), place * 2 + when);
  assert.ok(command(s, 1, 'pause'));
  next(s);
  assert.equal(s.story.beat, 'finale');
  next(s);
  assert.equal(s.round.count, 0);
  assert.equal(s.story.beat, 'bambang');
  assert.equal(s.story.when, null);
  assert.equal(s.story.place, null);
  return reply;
}

for (const online of [false, true]) {
  test('both seats can reach four distinct endings ' + (online ? 'over the network' : 'on one screen'), () => {
    const replies = new Set();
    for (const place of [0, 1])
      for (const when of [0, 1]) {
        const result = play(place, when, online, online ? 0.86 : 0.23);
        replies.add(result.body);
      }
    assert.equal(replies.size, 4);
  });
}

test('suggestions fit and private notes only accept a short line of text', () => {
  for (const place of [0, 1])
    for (const when of [0, 1])
      for (const seat of [0, 1]) {
        const drafts = suggestions({ place, when }, seat);
        assert.equal(new Set(drafts).size, 3);
        assert.ok(drafts.every(validMessage));
      }
  for (const input of [null, [], false, 5, {}, '  ', 'a\nb', 'a\u202eb', 'x'.repeat(81)])
    assert.ok(!validMessage(input));
  assert.ok(validMessage('x'.repeat(80)));
});
test('inconsistent network scenes cannot unlock a reply or render an undefined page', () => {
  const s = session(true, null, true);
  assert.ok(isSnapshot(s));
  const fake = story => ({ ...s, story: { ...s.story, ...story } });
  assert.ok(!isSnapshot(fake({ beat: 'missing' })));
  next(s);
  for (const story of [
    { beat: '__proto__' },
    { beat: 'duet' },
    { place: 1 },
    { note: -1 },
    { when: 0 },
    { sealed: [true, true] }
  ]) {
    assert.ok(!isSnapshot(fake(story)));
  }
  assert.ok(!isSnapshot({ ...s, pausedScene: true }));
});
