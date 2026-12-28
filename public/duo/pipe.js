// Piping Server pairs one POST and one GET without a database. The invite
// secret stays in the fragment. Even signaling messages are encrypted.
const base = 'https://ppng.io/';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const valid = /^[\w-]{22}$/;
const encode = bytes => btoa(String.fromCharCode(...bytes))
  .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');

export const newKey = () => encode(crypto.getRandomValues(new Uint8Array(16)));
export function parseKey(value) {
  const input = value.trim();
  const key = input.includes('#duo=') ? input.split('#duo=').pop() : input;
  if (!valid.test(key)) return '';
  // Enforce the canonical encoding of 16 random bytes.
  return /[AQgw]$/.test(key) ? key : '';
}

export function inviteURL(key, page) {
  const link = new URL(page);
  link.search = '';
  link.hash = 'duo=' + key;
  return link.href;
}

export async function secretPipe(code, signal) {
  if (!parseKey(code)) throw new Error('invite');
  const bytes = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/') + '=='), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function path(label) {
    const digest = await crypto.subtle.digest('SHA-256', encoder.encode('satu-perahu-v2/' + code + '/' + label));
    return base + encode(new Uint8Array(digest, 0, 18));
  }
  async function seal(label, content) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(label) }, key, content
    );
    const packet = new Uint8Array(12 + data.byteLength);
    packet.set(iv);
    packet.set(new Uint8Array(data), 12);
    return packet;
  }
  async function open(label, content) {
    const iv = new Uint8Array(content, 0, 12);
    return crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(label) }, key, content.slice(12)
    );
  }
  async function request(label, body, timeout) {
    const controller = new AbortController();
    const stop = () => controller.abort();
    const deadline = setTimeout(stop, timeout);
    signal.addEventListener('abort', stop, { once: true });
    try {
      if (signal.aborted) throw new Error('closed');
      const url = await path(label);
      const response = await fetch(url, {
        method: body ? 'POST' : 'GET', body,
        cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit',
        signal: controller.signal
      });
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(response.status >= 500 || response.status === 408 ? 'temporary' : 'pipe');
      }
      if (body) {
        await response.text();
        return;
      }
      // Bound memory even if an invitation is used by a broken client.
      const reader = response.body.getReader();
      const parts = [];
      let size = 0;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 65536) {
          await reader.cancel();
          throw new Error('size');
        }
        parts.push(value);
      }
      return open(label, await new Blob(parts).arrayBuffer());
    } catch (error) {
      if (controller.signal.aborted && !signal.aborted) throw new Error('timeout');
      throw error;
    } finally {
      clearTimeout(deadline);
      signal.removeEventListener('abort', stop);
    }
  }
  // A short network interruption (e.g. switching from Wi-Fi to 4G) can
  // fail a fetch on either side. Keep the rendezvous name and original
  // timeout. Never retry a malformed or unauthenticated packet.
  async function transfer(label, body, timeout) {
    const until = performance.now() + timeout;
    for (let attempt = 0; ; attempt++) {
      try {
        return await request(label, body, until - performance.now());
      } catch (error) {
        const temporary = error.name === 'TypeError' || error.message === 'temporary';
        const wait = 350 * (attempt + 1);
        if (!temporary || signal.aborted || attempt >= 2 || until - performance.now() < wait) throw error;
        await new Promise(resolve => setTimeout(resolve, wait));
      }
    }
  }
  return {
    async put(label, bytes, timeout = 14000) {
      await transfer(label, await seal(label, bytes), timeout);
    },
    get(label, timeout = 14000) { return transfer(label, null, timeout); },
    send(label, data, timeout) {
      return this.put(label, encoder.encode(JSON.stringify(data)), timeout);
    },
    async receive(label, timeout) {
      return JSON.parse(decoder.decode(await this.get(label, timeout)));
    }
  };
}

// A single encrypted packet can carry controls, the latest snapshot, and
// a short chunk of mono audio. No audio is requested or sent by default.
export function pack(messages, audio) {
  const json = encoder.encode(JSON.stringify(messages));
  const length = 2 + json.byteLength + (audio?.byteLength || 0);
  if (length > 64000) throw new Error('size');
  const packet = new Uint8Array(length);
  new DataView(packet.buffer).setUint16(0, json.byteLength);
  packet.set(json, 2);
  if (audio) packet.set(new Uint8Array(audio.buffer, audio.byteOffset, audio.byteLength), 2 + json.byteLength);
  return packet;
}
export function unpack(buffer) {
  const end = 2 + new DataView(buffer).getUint16(0);
  if (end > buffer.byteLength) throw new Error('size');
  const messages = JSON.parse(decoder.decode(buffer.slice(2, end)));
  if (!Array.isArray(messages)) throw new Error('data');
  return { messages, audio: new Int16Array(buffer.slice(end)) };
}
