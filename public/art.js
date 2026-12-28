import { lakeLife, wake } from './lake.js';

import { sprites, mount } from './draw/pixels.js';
import './draw/boat.js';
import './draw/cast.js';
import { line, oval, rect } from './draw/brush.js';
import { piling } from './draw/village.js';
import './draw/interface.js';
import './draw/stationery.js';
import './draw/title.js';
import './draw/wildlife.js';

import { typeface } from './draw/type.js';

mount();
const face = new FontFace('Sampan', typeface());
document.fonts.add(face);
export const ready = face.load().catch(() => document.fonts.delete(face));

function catFace(ctx, cat, face, x, y, size = 60) {
  // Each cat sheet has three 60px portraits, then paws, tail and torso.
  ctx.drawImage(cat, face * 60, 0, 60, 49, x, y, size, (size * 49) / 60);
}

function blink(time, side) {
  const moment = (time + side * 1.83) % (4.24 + side * 0.54);
  return moment > 0.26 && moment < 0.42 ? 1 : 0;
}

function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y - r, 1, r * 2 + 1);
  ctx.fillRect(x - r, y, r * 2 + 1, 1);
  if (r > 2) ctx.fillRect(x - 1, y - 1, 3, 3);
}

function ripple(ctx, x, y, width, phase, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 28; i++) {
    const angle = (i * Math.PI) / 14;
    if ((i + Math.floor(phase)) % 4 === 2) continue;
    ctx.fillRect(
      Math.round(x + width * Math.cos(angle)),
      Math.round(y + width * 0.15 * Math.sin(angle)),
      1 + Math.round(width * 0.14 * Math.abs(Math.sin(angle))),
      1
    );
  }
}

const boat = document.createElement('canvas');
boat.width = 224;
boat.height = 106;
const b = boat.getContext('2d');
b.imageSmoothingEnabled = false;

export function drawCouple(ctx, time, happy, episode) {
  const { oyen, mochi, dayung, hati } = sprites;
  const bob = Math.round(1.6 * Math.sin(time * 2.4));
  const cats = [oyen, mochi];
  const y = 35 + bob;
  b.clearRect(0, 0, 224, 106);
  ctx.clearRect(0, 0, 264, 160);

  for (const [i, cat] of cats.entries()) {
    b.save();
    if (i) {
      b.translate(224, 0);
      b.scale(-1, 1);
    }
    const tail = Math.round(2 * Math.sin(time * 2 + i));
    b.drawImage(cat, 206, 0, 30, 35, 26, 26 + tail, 30, 35);
    b.restore();
  }
  b.drawImage(sprites.buritan, 0, 0);
  for (const [i, cat] of cats.entries()) {
    b.drawImage(cat, 180, 36, 60, 30, i ? 111 : 54, i ? 40 : 38, 60, 30);
  }
  b.drawImage(sprites.lambung, 0, 0);
  for (const [i, cat] of cats.entries()) {
    b.save();
    if (i) {
      b.translate(224, 0);
      b.scale(-1, 1);
    }
    b.drawImage(dayung, 2, 43 + Math.round(Math.sin(time * 1.5 + i)));
    b.drawImage(cat, 180, 0, 18, 16, 58, 47, 18, 16);
    b.drawImage(cat, 180, 0, 18, 16, 88, 55, 18, 16);
    b.restore();
    const talking = episode && episode.speaker === i && episode.age < 2.7;
    const lift = Math.round(Math.sin(time * 2.4 + i)) - Number(happy);
    const px = i ? 111 : 54;
    const py = (i ? 4 : 2) + lift - (talking ? Math.round(2 * Math.sin(time * 12)) : 0);
    catFace(b, cat, happy ? 2 : blink(time, i), px, py);
    if (talking && Math.sin(time * 22) > 0) {
      oval(b, '#581934', px + 30, py + 34, 3, 2);
      rect(b, '#f48280', px + 29, py + 35, 3);
    }
    if (episode?.old) {
      for (const cx of [px + 18, px + 41]) {
        oval(b, '#45233f', cx, py + 28, 9, 8);
        oval(b, '#ffdb90', cx, py + 28, 7, 6);
        oval(b, '#34305b', cx, py + 28, 6, 5);
        line(b, '#9f92c7', cx - 4, py + 28, cx - 1, py + 25);
        rect(b, '#fff0e9', cx - 3, py + 25, 2, 2);
      }
      rect(b, '#4d2535', px + 26, py + 27, 7, 2);
      rect(b, '#fff091', px + 27, py + 27, 5);
    }
  }

  ctx.fillStyle = '#30155293';
  ctx.fillRect(64, 129, 135, 4);
  ctx.fillRect(79, 132, 106, 3);
  ctx.globalAlpha = 0.36;
  for (let i = 0; i < 23; i += 3) {
    const offset = Math.round(3.5 * Math.sin(time * 2.3 + i));
    ctx.drawImage(boat, 16, 94 - i, 192, 2, 36 + offset, 133 + i, 192, 1);
  }
  ctx.globalAlpha = 1;
  ripple(ctx, 132, 128, 66 + bob, time * 3, '#ffcca680');
  if (episode?.umbrella) ctx.drawImage(sprites.payung, 51, y - 58);
  ctx.drawImage(boat, 20, y);
  for (const x of [33, 231]) {
    ripple(ctx, x, 134, 17 - bob, time * 3, '#ad92ff');
    ripple(ctx, x, 134, 12 + bob, time * 3, '#ffe3c8');
  }
  ripple(ctx, 132, 128, 56 - bob, time * 2, '#ffdab5a3');

  const float = Math.round(2.5 * Math.sin(time * 2.6));
  if (episode?.showClock) ctx.drawImage(sprites.jam, 113, -4 + float);
  else if (!episode?.umbrella) ctx.drawImage(hati, 123, 9 + float);
  sparkle(ctx, 115, 22 + bob, 2, '#fff18f');
  sparkle(ctx, 148, 13 - bob, 2, '#fffbd3');
  if (happy) {
    ctx.drawImage(hati, 66, 21 - float, 10, 10);
    ctx.drawImage(hati, 189, 24 + float, 10, 10);
  }
}

function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// Deterministic positions avoid flicker on resize. Only glints move, keeping
// the shore, sky and map still even when the players start to turn.
const wave = n => (((Math.sin(n * 53.17) * 4721.25) % 1) + 1) % 1;
export function atmosphere(ctx, w, h, t, playing, happy) {
  ctx.clearRect(0, 0, w, h);
  lakeLife(ctx, sprites['telaga-sprites'], sprites.hati, w, h, t, playing, happy);
  const unit = Math.max(1, Math.round(Math.min(w, h) / 373));
  for (let i = 1; i <= 105; i++) {
    const x = Math.round(w * wave(i * 1.6));
    const y = Math.round(h * wave(i * 3.3));
    const k = Math.sin(t * (1.1 + wave(i)) + i * 3);
    if (!playing && y < h * 0.37) {
      ctx.globalAlpha = 0.58 + k * 0.36;
      sparkle(ctx, x, y, k > 0.88 ? unit * 2 : 0, '#fffae1');
    } else if ((playing || y > h * 0.59) && k > -0.65) {
      ctx.globalAlpha = (0.4 + 0.45 * k) * (playing ? 0.44 : 1);
      ctx.fillStyle = i % 2 ? '#ffd8cf' : '#b397fc';
      ctx.fillRect(x + Math.round(k * 3 * unit), y, (3 + wave(i) * 7) * unit, unit);
      if (k > 0.94 && i % 3 === 0) sparkle(ctx, x, y, unit * 2, '#fff2cc');
    }
  }
  for (let i = 0; i < 32; i++) {
    const offset = wave(i + 12) * 0.23;
    const x = Math.round(w * (i % 2 ? 1 - offset : offset) + 11 * Math.sin(t * 0.67 + i));
    const y = Math.round(h * (0.25 + 0.74 * wave(i + 98)) + 14 * Math.cos(t + i));
    ctx.globalAlpha = 0.56 + 0.44 * Math.sin(t * 1.94 + i);
    glow(ctx, x, y, unit * 7, '#ffaf3bb3');
    ctx.fillStyle = '#fff39a';
    ctx.fillRect(x - unit, y - unit, unit * 2, unit * 2);
  }
  ctx.globalAlpha = 1;
}

function drawPaper(ctx, point, time, s, marker) {
  const size = s.bounds.size;
  const { x, y } = point;
  const phase = time * 2.6;
  const brightness = 0.5 + 0.5 * Math.sin(phase);
  glow(ctx, x, y, size * 0.98, '#fa76ab7d');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 106, size / 106);
  for (let i = 0; i < 22; i++) {
    const angle = time * 0.47 + (i * Math.PI) / 11;
    const radius = 47 + 2 * brightness;
    const dotX = Math.round(Math.cos(angle) * radius);
    const dotY = Math.round(Math.sin(angle) * radius);
    ctx.fillStyle = i % 2 ? '#fff4a4' : '#ff99b8';
    ctx.fillRect(dotX - 1, dotY - 1, 3, 3);
  }
  const lift = Math.round(Math.sin(phase) * 2);
  ripple(ctx, -1, 20, 28 + lift, time * 4, '#ffd6c5');
  ripple(ctx, -1, 23, 20, time * 4, '#d692da');
  if (marker) {
    const image = sprites[marker];
    const width = marker === 'panci' ? 52 : 42;
    const height = (width * image.height) / image.width;
    ctx.drawImage(image, -width / 2, -height / 2 + lift, width, height);
  } else ctx.drawImage(sprites.surat, -31, -25 + lift);
  sparkle(ctx, 25, lift - 18, Math.round(2 + 3 * brightness), '#ffef85');
  sparkle(ctx, -26, -9 - lift, Math.round(5 - 3 * brightness), '#fffdc1');
  ctx.restore();
}

function drawBoat(ctx, s, time, input, happy) {
  const { size } = s.bounds;
  const moving = Math.hypot(s.vx, s.vy) > 8;
  const stroke = Math.sin(time * 7.2);
  ctx.save();
  ctx.translate(Math.round(s.x), Math.round(s.y));
  ctx.rotate(s.angle);
  ctx.scale(size / 106, size / 106);
  ctx.fillStyle = '#200d52a6';
  ctx.beginPath();
  ctx.ellipse(0, 6, 47, 52, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.drawImage(sprites.sampan, -43, -53);
  if (!s.moored && !s.wait) {
    const y = -68 + Math.round(1.8 * Math.sin(time * 3));
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#4b264d';
      ctx.fillRect(-4 - i * 2, y + 2 * i, 8, 8);
      ctx.fillRect(i * 2 - 4, y + 2 * i, 8, 8);
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#fff397';
      ctx.fillRect(-2 - i * 2, y + 1 + 2 * i, 4, 4);
      ctx.fillRect(i * 2 - 2, y + 1 + 2 * i, 4, 4);
    }
  }
  for (const side of [-1, 1]) {
    const active = side < 0 ? input.left : input.right;
    ctx.save();
    if (side > 0) ctx.scale(-1, 1);
    ctx.translate(-28, 8);
    ctx.rotate(active ? stroke * 0.62 : -0.23);
    ctx.drawImage(side < 0 ? sprites.kayuh : sprites['kayuh-pita'], -48, -10);
    if (active) ripple(ctx, -39, 6, 15 + Math.round(stroke * 3), time * 6, '#fff7cb');
    ctx.restore();
    ctx.save();
    ctx.translate(side * 18, 6);
    ctx.rotate(-s.angle);
    const face = happy || active || s.wait > 0 ? 2 : blink(time, side === 1 ? 1 : 0);
    catFace(ctx, side < 0 ? sprites.oyen : sprites.mochi, face, -19, -15, 38);
    ctx.restore();
  }
  if (moving) {
    for (let i = 0; i < 3; i++) {
      const phase = (time * 1.85 + i / 3) % 1;
      ctx.globalAlpha = (1 - phase) * 0.75;
      ripple(ctx, 0, 50 + Math.round(phase * 26), 32 + Math.floor(phase * 12), phase * 6, '#c0d6ff');
    }
  }
  ctx.restore();
}

function drawCharge(ctx, s, point) {
  const size = s.bounds.size;
  const cx = (s.x + point.x) / 2;
  const cy = (s.y + point.y) / 2;
  const width = Math.max(35, size * 0.49);
  const height = (width * 18) / 19;
  const x = cx - width / 2;
  const y = cy - height / 2;
  ctx.save();
  glow(ctx, cx, cy, width, '#ff85ad');
  ctx.filter = 'brightness(0.45)';
  ctx.drawImage(sprites.hati, x, y, width, height);
  ctx.filter = 'none';
  ctx.beginPath();
  ctx.rect(x, y + height * (1 - s.charge), width, height * s.charge);
  ctx.clip();
  ctx.drawImage(sprites.hati, x, y, width, height);
  ctx.restore();
}

export function drawRound(ctx, round, point, time, input, effects, trail, happy, marker) {
  if (trail) wake(ctx, round, time, trail);
  if (point) drawPaper(ctx, point, time, round, marker);
  drawBoat(ctx, round, time, input, happy);
  if (round.moored) drawCharge(ctx, round, point);
  for (const effect of effects) {
    const age = time - effect.start;
    const hearts = effect.type === 'light';
    const count = hearts ? 16 : 8;
    const distance = age * (hearts ? 120 : 50);
    ctx.globalAlpha = Math.max(0, 1 - age * (hearts ? 1 : 2));
    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count;
      const x = Math.round(effect.x + distance * Math.cos(angle));
      const y = Math.round(effect.y + distance * Math.sin(angle) - 24 * age);
      if (hearts && i % 2 === 0) ctx.drawImage(sprites.hati, x - 10, y - 9);
      else sparkle(ctx, x, y, 5, hearts ? '#ffeb86' : '#ccf5ff');
    }
  }
  ctx.globalAlpha = 1;
}

// The food and the hole in the paper are part of the two letters.
function memory(ctx, place, when, t, age) {
  if (place === 0) {
    ctx.drawImage(sprites[when === 0 ? 'bakso' : 'tiga-sendok'], 39, 58);
    for (let i = 0; i < 3; i++) {
      const rise = (t * 0.64 + i / 3) % 1;
      const x = 63 + (i - 1) * 8 + Math.sin(11 * rise) * 2;
      const y = 68 - rise * 30;
      ctx.globalAlpha = Math.sin(rise * Math.PI) * 0.75;
      line(ctx, '#ffefce', x, y, x - 2, y - 3, x + 1, y - 6);
    }
    ctx.globalAlpha = 1;
    return;
  }
  glow(ctx, 64, 79, 39, '#f96a4599');
  ctx.drawImage(sprites.lampion, 46, 58);
  if (when === 1) return;
  rect(ctx, '#512355', 69, 75, 4, 4);
  // A single firefly homes in on the hole, then shines through the paper.
  const flight = Math.max(0, 1 - age / 2.8);
  const x = Math.round(71 + flight * (250 + 14 * Math.sin(age * 7)));
  const y = Math.round(77 - flight * (36 + 26 * Math.sin(age * 4)));
  glow(ctx, x, y, 15 + 5 * Math.sin(t * 5), '#ffff44ea');
  if (flight) {
    oval(ctx, '#a8ffec', x - 3, y - 2, 2, 1 + Math.abs(Math.sin(t * 16)) * 2);
    oval(ctx, '#a8ffec', x + 3, y - 2, 2, 1 + Math.abs(Math.sin(t * 16)) * 2);
  }
  oval(ctx, '#fffea2', x, y, 2);
  sparkle(ctx, x, y, 3, '#ffffea');
}

// Actors stay on their own layers. The clock, courier, rain shelter and
// glasses enter only in the scenes where the two cats encounter them.
export function drawStage(ctx, t, age, tale, speaker, happy) {
  const { beat, place, when, note } = tale;
  const courier = ['cap', 'where', 'duet', 'when'].includes(beat);
  const end = beat === 'finale';
  const umbrella = end && when === 0;
  const bob = Math.round(2 * Math.sin(3 * t));
  ctx.clearRect(0, 0, 404, 184);
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(courier ? 39 : 70, 24);
  drawCouple(ctx, t, happy || umbrella, {
    age,
    speaker,
    old: end && when === 1,
    umbrella,
    showClock: ['hour', 'send'].includes(beat)
  });
  ctx.restore();
  if (courier) {
    const mx = Math.round(332 + Math.sin(t) * 5 + Math.max(0, 1 - age * 1.8) ** 2 * 84);
    const my = 155 + bob - Math.round(Math.max(0, Math.sin(age * 9)) * Math.max(0, 7 - 2 * age));
    ripple(ctx, mx, my + 2, 37, t * 6, '#ffdea9');
    ripple(ctx, mx, my + 4, 27, t * 6, '#c3a3fa');
    ctx.drawImage(sprites[blink(t, 0) ? 'cap-kedip' : 'pak-cap'], mx - 34, my - 60, 68, 65);
    if (beat === 'cap' || beat === 'when') {
      ctx.drawImage(sprites.surat, mx - 17, my - 78 - bob, 36, 29);
      sparkle(ctx, mx + 22, my - 69, 3, '#fffd90');
    }
  }
  if (beat === 'bambang' || end) {
    ctx.save();
    ctx.translate(64, 155);
    ctx.scale(3, 3);
    piling(ctx, 0, 0, true);
    ctx.restore();
    ripple(ctx, 64, 170, 24, t * 4, '#ffc69a');
    if (end) memory(ctx, place, when, t, age);
  }
  if (beat === 'ink' || beat === 'delivery') {
    for (let i = 0; i < 2; i++) {
      const sealed = tale.sealed[i],
        direction = i ? 1 : -1;
      const x = 202 + direction * (111 + Math.round(Math.sin(t * 1.9) * 4));
      const y = 47 + Math.round(4 * Math.sin(t * 2 + i));
      if (sealed) glow(ctx, x, y, 27, '#ffaa7cb0');
      ctx.drawImage(sprites.surat, x - 19, y - 15, 38, 31);
      if (sealed) ctx.drawImage(sprites.hati, x - 6, y - 1, 13, 12);
      else ctx.drawImage(sprites[i ? 'wajah-mochi' : 'wajah-oyen'], x - 8, y - 3, 17, 14);
    }
  }
  if (beat === 'duet') {
    for (let i = 0; i < 6; i++) {
      const x = 73 + i * 50,
        y = 17 + Math.round(Math.sin(t * 2 + i) * 2);
      if (i < note) glow(ctx, x, y, 24, '#ffdc577d');
      ctx.globalAlpha = i < note ? 1 : 0.47;
      ctx.drawImage(sprites[place ? 'lampion' : 'panci'], x - 12, y - 12, 24, 24);
      ctx.globalAlpha = 1;
    }
  }
  if (end || beat === 'hour') {
    for (let i = 0; i < 19; i++) {
      const v = (i * 5.7 + t * 0.28) % 1;
      ctx.globalAlpha = Math.sin(v * Math.PI);
      sparkle(ctx, Math.round(200 + Math.sin(i * 23) * 173), Math.round(160 - v * 150), (i % 3) + 1, '#fff0ad');
    }
    ctx.globalAlpha = 1;
  }
}
