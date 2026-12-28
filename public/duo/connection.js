import { newKey, pack, secretPipe, unpack } from './pipe.js';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// Both directions of voice are negotiated up front. replaceTrack() can
// then attach or remove the microphone without interrupting a game.
async function negotiate(remoteOffer, signal) {
  if (signal.aborted || !window.RTCPeerConnection || remoteOffer === null) return null;
  let pc;
  try {
    pc = new RTCPeerConnection({
      iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]
    });
  } catch {
    return null;
  }
  signal.addEventListener('abort', () => pc.close(), { once: true });
  let sender;
  let remoteTrack;
  pc.ontrack = e => { remoteTrack = e.track; };
  const opened = new Promise(resolve => {
    const listen = channel => {
      if (channel.readyState === 'open') resolve(channel);
      else channel.onopen = () => resolve(channel);
    };
    // The joining device offers the channel.
    if (!remoteOffer) listen(pc.createDataChannel('telaga', { ordered: true }));
    else pc.ondatachannel = event => listen(event.channel);
  });
  try {
    if (remoteOffer) {
      await pc.setRemoteDescription(remoteOffer);
      const audio = pc.getTransceivers().find(t => t.receiver.track.kind === 'audio');
      audio.direction = 'sendrecv';
      sender = audio.sender;
    } else {
      sender = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender;
    }
    await pc.setLocalDescription(remoteOffer ? await pc.createAnswer() : await pc.createOffer());
    if (pc.iceGatheringState !== 'complete') {
      await Promise.race([
        new Promise(resolve => {
          pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') resolve(); };
        }),
        delay(2300)
      ]);
    }
    if (signal.aborted || !pc.localDescription.sdp.includes('a=candidate:')) {
      pc.close();
      return null;
    }
    return { pc, sender, opened, get track() { return remoteTrack; } };
  } catch {
    pc.close();
    return null;
  }
}

// The invitation is consumed once. Fresh nonces keep later connections
// independent even when somebody reopens the same invite link.
async function pair(host, pipe, signal, status) {
  let rtc, id;
  if (host) {
    status('waiting');
    let offer;
    const until = Date.now() + 10 * 60 * 1000;
    while (!signal.aborted && Date.now() < until) {
      try {
        offer = await pipe.receive('invite', 50000);
        break;
      } catch (err) {
        if (err.message !== 'timeout') throw err;
      }
    }
    if (!offer?.id) throw new Error('expired');
    status('pairing');
    id = offer.id + newKey();
    rtc = await negotiate(offer.sdp, signal);
    await pipe.send(offer.id + '/answer', { id, sdp: rtc?.pc.localDescription ?? null });
  } else {
    status('pairing');
    const tag = newKey();
    rtc = await negotiate(undefined, signal);
    await pipe.send('invite', { id: tag, sdp: rtc?.pc.localDescription ?? null }, 13000);
    const answer = await pipe.receive(tag + '/answer');
    id = answer.id;
    if (!answer.sdp) {
      rtc?.pc.close();
      rtc = null;
    } else if (rtc) {
      try { await rtc.pc.setRemoteDescription(answer.sdp); }
      catch { rtc.pc.close(); rtc = null; }
    }
  }
  if (signal.aborted) throw new Error('closed');
  const channel = rtc && await Promise.race([rtc.opened, delay(4200)]);
  const choice = id + '/mode';
  let direct;
  if (host) {
    const ready = await pipe.receive(choice);
    direct = Boolean(channel && ready);
    await pipe.send(choice + '/ok', direct);
  } else {
    await pipe.send(choice, Boolean(channel));
    direct = await pipe.receive(choice + '/ok');
  }
  if (direct && channel && channel.readyState === 'open') return { rtc, channel, id };
  if (direct) throw new Error('disconnected');
  rtc?.pc.close();
  return { id };
}

export class Connection {
  constructor(host, callbacks) {
    this.host = host;
    this.callbacks = callbacks;
    this.abort = new AbortController();
    this.pending = [];
    this.sending = 0;
    this.outgoing = 0;
    this.incoming = 0;
    this.lastSent = 0;
    this.connected = false;
    this.closed = false;
  }

  async open(code) {
    const { signal } = this.abort;
    try {
      this.pipe = await secretPipe(code, signal);
      if (signal.aborted) return;
      const { id, channel, rtc } = await pair(this.host, this.pipe, signal, this.callbacks.status);
      if (signal.aborted) return;
      this.id = id;
      this.channel = channel;
      this.rtc = rtc;
      this.lastReceived = performance.now();
      this.connected = true;
      if (channel) {
        channel.onmessage = e => {
          try { this.receive(JSON.parse(e.data)); }
          catch { this.fail(); }
        };
        channel.onclose = channel.onerror = () => this.fail();
      } else {
        this.readPackets().catch(() => this.fail());
      }
      this.timer = setInterval(() => this.update(), 50);
      this.callbacks.connected(this);
    } catch (e) {
      this.fail(e.message);
    }
  }

  receive(message) {
    if (this.closed) return;
    this.lastReceived = performance.now();
    if (message.type === 'bye') this.fail('left');
    else if (message.type !== 'ping') this.callbacks.message(message);
  }

  send(message) {
    if (!this.connected || this.closed) return;
    if (this.channel) {
      if (this.channel.readyState !== 'open') return this.fail();
      if (this.channel.bufferedAmount > 65536 && message.type === 'state') return;
      this.channel.send(JSON.stringify(message));
      this.lastSent = performance.now();
    } else {
      // Keep only the newest simulation snapshot. Player actions stay ordered.
      if (message.type === 'state') this.pending = this.pending.filter(m => m.type !== 'state');
      if (this.pending.length < 50) this.pending.push(message);
      this.update();
    }
  }

  update() {
    if (this.closed) return;
    const now = performance.now();
    if (now - this.lastReceived > 14000) return this.fail();
    if (this.channel) {
      if (now - this.lastSent > 2200) this.send({ type: 'ping' });
      return;
    }
    // When UDP is unavailable, send encrypted batches over HTTPS. Cap
    // concurrency and slow to a heartbeat while both players are idle.
    const elapsed = now - this.lastSent;
    if (this.sending >= 3 || elapsed < 145) return;
    const voice = this.callbacks.audio();
    if (!voice && !this.pending.length && elapsed < 2050) return;
    const messages = this.pending.splice(0);
    if (!messages.length) messages.push({ type: 'ping' });
    const name = this.id + (this.host ? '/a/' : '/b/') + this.outgoing++;
    this.lastSent = now;
    this.sending++;
    this.pipe.put(name, pack(messages, voice))
      .catch(() => this.fail())
      .finally(() => this.sending--);
  }

  async readPackets() {
    const next = () => {
      const name = this.id + (this.host ? '/b/' : '/a/') + this.incoming++;
      return this.pipe.get(name).catch(() => null);
    };
    // Have a receiver waiting in advance, while delivering packets in order.
    const reads = [next(), next(), next()];
    while (!this.closed) {
      const bytes = await reads.shift();
      if (this.closed) return;
      if (!bytes) throw new Error('closed');
      reads.push(next());
      const { messages, audio } = unpack(bytes);
      for (const msg of messages) this.receive(msg);
      if (audio.length && !this.closed) this.callbacks.playAudio(audio);
    }
  }

  fail(reason = 'disconnected') {
    if (this.closed) return;
    this.close(false);
    this.callbacks.error(reason);
  }

  close(notify = true) {
    if (this.closed) return;
    const bye = { type: 'bye' };
    const finish = () => this.abort.abort();
    this.closed = true;
    clearInterval(this.timer);
    if (notify && this.connected && !this.channel) {
      const name = this.id + (this.host ? '/a/' : '/b/') + this.outgoing;
      this.pipe.put(name, pack([bye]), 1800).catch(() => {}).finally(finish);
    } else {
      if (notify && this.channel?.readyState === 'open') this.channel.send(JSON.stringify(bye));
      finish();
    }
    this.connected = false;
  }
}
