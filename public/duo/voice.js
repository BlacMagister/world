// Voice has its own gain and lifecycle. Muting background music never
// silences a partner or grants microphone access.
export class Voice {
  constructor(onChange, notice) {
    this.onChange = onChange;
    this.notice = notice;
    this.frames = [];
    this.sources = new Set();
    this.playAt = 0;
    this.version = 0;
    this.listening = true;
    this.remoteOn = false;
    this.pending = false;
    this.stopped = false;
  }

  // Call from the join/create gesture for iOS playback permission.
  unlock() {
    if (this.stopped || !window.AudioContext) return;
    if (!this.ctx) {
      this.ctx = new AudioContext({ latencyHint: 'interactive' });
      this.gain = this.ctx.createGain();
      this.gain.gain.value = 0;
      this.gain.connect(this.ctx.destination);
      this.meter = this.ctx.createAnalyser();
      this.meter.fftSize = 256;
      this.meter.connect(this.gain);
      this.levels = new Float32Array(this.meter.fftSize);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  attach(link) {
    this.link = link;
    if (this.ctx && link.rtc?.track) {
      const stream = new MediaStream([link.rtc.track]);
      // Chromium needs an attached media sink to start decoding a remote
      // WebRTC track. Only the Web Audio graph routes it to the speakers.
      this.sink = new Audio();
      this.sink.muted = true;
      this.sink.srcObject = stream;
      this.sink.play().catch(() => {});
      this.remote = this.ctx.createMediaStreamSource(stream);
      this.remote.connect(this.meter);
    }
    this.onChange();
  }

  get on() { return Boolean(this.stream?.active && !this.pending); }

  speaking() {
    if (!this.remoteOn || !this.listening || !this.meter || this.stopped) return false;
    this.meter.getFloatTimeDomainData(this.levels);
    return this.levels.some(value => Math.abs(value) > .026);
  }

  hear(enabled) {
    this.listening = enabled;
    this.unlock();
    this.remoteStatus(this.remoteOn);
  }

  remoteStatus(enabled) {
    this.remoteOn = enabled;
    if (this.gain) this.gain.gain.value = this.listening && enabled ? 1 : 0;
    if (!enabled || !this.listening) {
      for (const source of this.sources) source.stop();
      this.sources.clear();
      this.playAt = 0;
    }
    this.onChange();
  }

  async toggle() {
    if (this.on || this.pending) return this.off();
    if (this.stopped || !this.link?.connected) return;
    this.unlock();
    if (!this.ctx || !navigator.mediaDevices?.getUserMedia) {
      this.notice('Buka link di Chrome atau Safari lewat HTTPS untuk memakai mic.');
      return;
    }
    const version = ++this.version;
    this.pending = true;
    this.onChange();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: false,
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
      });
      if (version !== this.version || this.stopped) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      const [track] = stream.getAudioTracks();
      track.onended = () => {
        if (this.version === version) {
          this.off();
          this.notice('Mikrofon terputus. Ketuk mic untuk menyambung lagi.');
        }
      };
      if (this.link.rtc) {
        await this.link.rtc.sender.replaceTrack(track);
      } else {
        this.module ??= this.ctx.audioWorklet.addModule(new URL('./capture.js', import.meta.url));
        await this.module;
        if (version !== this.version) return;
        this.input = this.ctx.createMediaStreamSource(stream);
        this.node = new AudioWorkletNode(this.ctx, 'duo-capture', { channelCount: 1 });
        this.node.port.onmessage = ({ data }) => {
          if (version !== this.version || !this.on) return;
          this.frames.push(data);
          if (this.frames.length > 24) this.frames.shift();
        };
        // The worklet's output is always silent.
        this.input.connect(this.node).connect(this.ctx.destination);
      }
      if (version !== this.version) return;
      this.pending = false;
      this.link.send({ type: 'mic', on: true });
      this.onChange();
    } catch (error) {
      if (version !== this.version) return;
      this.off();
      const denied = error.name === 'NotAllowedError' || error.name === 'SecurityError';
      this.notice(denied ? 'Izin mic ditolak. Izinkan mikrofon di pengaturan situs lalu coba lagi.'
        : 'Mic belum bisa dipakai. Cek perangkat audio atau izin browser.');
    }
  }

  off() {
    // The browser can end a track before delivering its ended event. The
    // partner still needs the notification even when stream.active is false.
    const active = Boolean(this.stream && !this.pending);
    this.version++;
    this.pending = false;
    this.stream?.getTracks().forEach(track => { track.onended = null; track.stop(); });
    this.stream = null;
    this.input?.disconnect();
    this.node?.disconnect();
    this.node?.port.close();
    this.node = this.input = null;
    this.frames = [];
    if (this.link?.rtc) this.link.rtc.sender.replaceTrack(null).catch(() => {});
    if (active) this.link?.send({ type: 'mic', on: false });
    this.onChange();
  }

  drain() {
    if (!this.on || !this.frames.length) return;
    const audio = new Int16Array(320 * this.frames.length);
    this.frames.forEach((frame, i) => audio.set(frame, i * 320));
    this.frames = [];
    return audio;
  }

  play(samples) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.remoteOn || !this.listening) return;
    const now = this.ctx.currentTime;
    if (this.playAt > now + .65) return;
    const buffer = this.ctx.createBuffer(1, samples.length, 16000);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) data[i] = samples[i] / 32768;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.meter);
    if (this.playAt < now) this.playAt = now + .09;
    source.start(this.playAt);
    this.playAt += buffer.duration;
    this.sources.add(source);
    source.onended = () => this.sources.delete(source);
  }

  close() {
    this.stopped = true;
    this.off();
    this.remote?.disconnect();
    if (this.sink) {
      this.sink.pause();
      this.sink.srcObject = null;
    }
    this.sources.clear();
    this.ctx?.close().catch(() => {});
  }
}
