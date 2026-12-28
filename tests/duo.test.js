import test from 'node:test';
import assert from 'node:assert/strict';
import { newKey, parseKey, inviteURL, pack, unpack, secretPipe } from '../public/duo/pipe.js';
import { Connection } from '../public/duo/connection.js';
import { Voice } from '../public/duo/voice.js';

test('the invite works on a subdirectory or root and only the fragment contains the room code', () => {
  const code = newKey();
  for (const root of ['https://example.test/world/', 'https://example.test/']) {
    const url = inviteURL(code, root + '?test=1#other');
    assert.equal(url.split('#')[0], root);
    assert.equal(parseKey(url), code);
    assert.equal(parseKey('  ' + code + ' '), code);
    assert.equal(parseKey('#duo=' + code), code);
  }
  assert.equal(parseKey(code.slice(1)), '');
  assert.equal(parseKey(code.slice(0, -1) + 'b'), '');
  assert.equal(parseKey('invalid link'), '');
});

test('a batch preserves text, ordered controls and just the supplied audio samples', () => {
  const messages = [{ type: 'action', down: true }, { type: 'heart', text: '♥' }];
  const audio = new Int16Array([1, -32768, 0, 32767, 7]).subarray(1, 4);
  assert.deepEqual(unpack(pack(messages, audio).buffer), { messages, audio });
  assert.equal(unpack(pack(messages).buffer).audio.length, 0);
  assert.throws(() => pack(messages, new Int16Array(40000)), /size/);
  assert.throws(() => unpack(new Uint8Array([20, 10, 0]).buffer), /size/);
});

test('cancelling setup cannot reopen an old invitation or start a network request', async t => {
  const events = [];
  t.mock.method(globalThis, 'fetch', () => { events.push('fetch'); });
  const connection = new Connection(true, {
    status: value => events.push(value), error: value => events.push(value)
  });
  const pending = connection.open(newKey());
  connection.close();
  await pending;
  assert.deepEqual(events, []);
  assert.equal(connection.connected, false);
});

test('an encrypted room can retry a temporary failure without exposing the URL fragment or the message', async t => {
  const key = newKey();
  const abort = new AbortController();
  const sender = await secretPipe(key, abort.signal);
  const receiver = await secretPipe(key, abort.signal);
  const name = 'invite';
  const payload = { type: 'offer', id: 'room-test' };
  let attempt = 0, packet, sentTo;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.cache, 'no-store');
    if (options.method === 'POST') {
      if (!attempt++) return new Response('temporary', { status: 503 });
      sentTo = url;
      packet = options.body;
      return new Response('ok');
    }
    assert.equal(url, sentTo);
    return new Response(packet);
  });
  await sender.send(name, payload);
  assert.equal(attempt, 2);
  assert.ok(!sentTo.includes(key));
  assert.ok(!new TextDecoder().decode(packet).includes(payload.id));
  assert.deepEqual(await receiver.receive(name), payload);
  packet[15] ^= 1;
  await assert.rejects(receiver.receive(name));
  abort.abort();
  await assert.rejects(sender.send('late', payload), /closed/);
});

function micSetup(t, getUserMedia) {
  navigator.mediaDevices = { getUserMedia };
  t.after(() => { delete navigator.mediaDevices; });
  const notifications = [], sent = [];
  const voice = new Voice(() => {}, msg => notifications.push(msg));
  voice.ctx = { close: async () => {} };
  voice.unlock = () => {};
  voice.link = {
    connected: true, send: m => sent.push(m),
    rtc: { sender: { replaceTrack: async () => {} } }
  };
  return { voice, notifications, sent };
}

test('voice is opt-in and a rejected request leaves the game connected', async t => {
  let requests = 0;
  const { voice, sent, notifications } = micSetup(t, async () => {
    requests++;
    throw new DOMException('permission denied', 'NotAllowedError');
  });
  assert.equal(requests, 0);
  assert.equal(voice.on, false);
  await voice.toggle();
  assert.equal(requests, 1);
  assert.equal(voice.on, false);
  assert.equal(voice.link.connected, true);
  assert.match(notifications[0], /ditolak/);
  assert.deepEqual(sent, []);
});

test('leaving while permission is pending stops even a late microphone stream', async t => {
  const permission = Promise.withResolvers();
  const { voice, sent } = micSetup(t, () => permission.promise);
  const pending = voice.toggle();
  assert.ok(voice.pending);
  voice.close();
  let stopped = false;
  permission.resolve({ getTracks: () => [{ stop() { stopped = true; } }] });
  await pending;
  assert.ok(stopped);
  assert.equal(voice.on, false);
  assert.deepEqual(sent, []);
});

test('disconnecting the microphone notifies the other seat and releases the track', async t => {
  const track = { stop() { this.stopped = true; } };
  const stream = { active: true, getAudioTracks: () => [track], getTracks: () => [track] };
  const { voice, sent } = micSetup(t, async () => stream);
  await voice.toggle();
  assert.ok(voice.on);
  stream.active = false;
  track.onended();
  assert.equal(voice.on, false);
  assert.ok(track.stopped);
  assert.deepEqual(sent, [{ type: 'mic', on: true }, { type: 'mic', on: false }]);
});
