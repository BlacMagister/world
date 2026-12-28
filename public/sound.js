// Small Web Audio score. Nothing starts until the first player gesture.
const chords = [
  [48, 55, 64, 71], [43, 50, 59, 67], [45, 52, 60, 67], [41, 48, 57, 64],
  [48, 55, 64, 71], [47, 55, 62, 69], [45, 52, 60, 67], [41, 48, 57, 64]
];
const melody = [
  [76,, 79,,, 76, 74], [71,,,, 74], [72,, 76,, 79,, 81], [79,,, 76],
  [74,, 76,, 79], [83,,, 81,, 79], [76,, 74,, 72,, 69], [67,,,, 71, 72]
];

let context, master, noise;
let tick = 0;
let next = 0;
let enabled = true;
let talking = false;
const volume = () => enabled ? (talking ? .16 : .46) : 0;
export function chatting(active) {
  if (talking === active) return;
  talking = active;
  if (master) master.gain.setTargetAtTime(volume(), context.currentTime, .08);
}
try { enabled = localStorage.getItem('satu-perahu-suara') !== 'off'; } catch { /* Private storage. */ }
export const isOn = () => enabled;

export function wake() {
  if (enabled && context?.state === 'suspended') context.resume().catch(() => {});
}
export function activate() {
  if (!enabled || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = volume();
    master.connect(context.destination);
    noise = context.createBuffer(1, Math.floor(context.sampleRate * .28), context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  wake();
}
export function toggle() {
  enabled = !enabled;
  try { localStorage.setItem('satu-perahu-suara', enabled ? 'on' : 'off'); } catch { /* Optional. */ }
  if (enabled) activate();
  if (master) master.gain.setTargetAtTime(volume(), context.currentTime, .02);
}
export function quiet() {
  if (context?.state === 'running') context.suspend().catch(() => {});
}

function note(pitch, at, length, volume, type = 'sine', slide = 0) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  const frequency = 440 * 2 ** ((pitch - 69) / 12);
  osc.type = type;
  osc.frequency.value = frequency;
  if (slide) osc.frequency.exponentialRampToValueAtTime(frequency * 2 ** (slide / 12), at + length);
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + .025);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + length + .04);
}

export function play(name) {
  if (!enabled || !context) return;
  const t = context.currentTime;
  if (name === 'paddle') {
    const wave = context.createBufferSource();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    wave.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(940, t);
    filter.frequency.exponentialRampToValueAtTime(410, t + .21);
    gain.gain.setValueAtTime(.001, t);
    gain.gain.linearRampToValueAtTime(.10, t + .06);
    gain.gain.exponentialRampToValueAtTime(.001, t + .25);
    wave.connect(filter).connect(gain).connect(master);
    wave.start(t);
    return;
  }
  if (name === 'bump') return note(54, t, .28, .22, 'triangle', -14);
  if (name === 'quack') {
    note(63, t, .16, .16, 'triangle', -7);
    note(66, t+.13, .18, .15, 'triangle', -9);
    return;
  }
  if (name === 'bell') {
    for (const pitch of [55,67,74,79]) note(pitch, t, 2.8, .18, 'sine');
    return;
  }
  const sequence = {
    light: [79,84],
    tap: [76, 79],
    kiss: [79, 84, 88, 91],
    start: [60, 67, 72, 76],
    dock: [72, 79],
    found: [76, 79, 84, 88],
    finish: [67, 72, 76, 79, 84, 88, 91]
  }[name];
  sequence.forEach((n, i) => note(n, t + i * .105, .48, .135, 'triangle'));
}

export function music() {
  if (!enabled || context?.state !== 'running') return;
  const t = context.currentTime;
  if (next < t - .15) next = t;
  if (next > t + .12) return;
  const bar = Math.floor(tick / 8) % 8;
  const beat = tick % 8;
  const chord = chords[bar];
  if (beat % 2 === 0) note(chord[beat / 2], next, 2.7, .115, 'sine');
  const lead = melody[bar][beat];
  if (lead && tick % 128 >= 64) note(lead, next, 1.7, .068, 'triangle');
  next += .373;
  tick++;
}

// Tin lids have a short, bright overtone. Garden bells ring out longer.
export function duetNote(index,place) {
  if (!enabled || !context) return;
  const pitch=(place ? [72,76,79,74,76,84] : [67,72,74,79,76,72])[index];
  note(pitch,context.currentTime,place ? 1.35 : .58,.31,place?'sine':'triangle');
  note(pitch+(place?12:19),context.currentTime,.28,.12,'sine',place?0:-3);
}
