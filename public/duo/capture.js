// Only used on the HTTPS fallback. Downsample the mono microphone to
// 16 kHz, emitting a 20 ms frame at a time. No audio goes to the speakers.
class Capture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.phase = 0;
    this.sum = 0;
    this.samples = 0;
    this.packet = new Int16Array(320);
    this.index = 0;
  }
  process(inputs) {
    const mono = inputs[0][0];
    if (!mono) return true;
    for (const v of mono) {
      this.sum += v;
      this.samples++;
      this.phase += 16000;
      if (this.phase < sampleRate) continue;
      this.phase -= sampleRate;
      this.packet[this.index++] = Math.max(-32768, Math.min(32767, this.sum * 32768 / this.samples));
      this.samples = this.sum = 0;
      if (this.index === this.packet.length) {
        this.port.postMessage(this.packet, [this.packet.buffer]);
        this.packet = new Int16Array(320);
        this.index = 0;
      }
    }
    return true;
  }
}
registerProcessor('duo-capture', Capture);
