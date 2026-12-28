import { rect, line, oval, glow, sign, randomStream } from './brush.js';

const ink = '#1e143d';
const tile = ['#2c2051', '#402956', '#5d3157', '#743457', '#b84f5f'];

export function lantern(g, x, y, r = 4, jade = false) {
  const edge = jade ? '#317e95' : '#d34549';
  const light = jade ? '#73f6db' : '#ffad34';
  glow(g, jade ? '#59ffd392' : '#ff7038a8', x, y, r * 4.5);
  rect(g, ink, x - r + 1, y - r - 3, r * 2 - 1, r * 2 + 7);
  oval(g, ink, x, y, r + 1, r + 2);
  oval(g, edge, x, y, r, r + 1);
  oval(g, light, x, y, r - 0.8, r + 0.7);
  rect(g, '#fff5b4', x - r * 0.42, y - r, r * 0.9, 2 * r + 1);
  for (let i = -r + 1; i <= r; i += 3) rect(g, edge + 'a5', x - r, i + y, r * 2 + 1);
  rect(g, '#fffed7', x - 1, y - 2, 1, 4);
  rect(g, ink, x - 2, y + r + 2, 5, 2);
  rect(g, edge, x, y + r + 4, 1, 3);
  rect(g, light, x - 1, y + r + 5, 3);
}

export function wire(g, x0, y0, x1, y1, count = 6, sag = 9) {
  const y = p => y0 + (y1 - y0) * p + sag * 4 * p * (1 - p);
  const span = x1 - x0;
  for (let i = 0; i <= Math.abs(span); i++) {
    rect(g, ink, x0 + Math.sign(span) * i, y(i / Math.abs(span)));
  }
  for (let k = 1; k <= count; k++) {
    const p = k / (count + 1),
      x = x0 + span * p,
      v = y(p);
    rect(g, ink, x, v, 1, 3);
    glow(g, k % 2 ? '#ff9636b5' : '#f959779e', x, v + 3, 7);
    rect(g, k % 2 ? '#ffb72e' : '#ff8874', x - 1, v + 2, 3, 3);
    rect(g, '#fff7ae', x, v + 2, 1, 2);
  }
}

// Wide tiled eaves, with a row of copper caps at the drainage edge.
function roof(g, x, base, w, h, ridge) {
  for (let j = 0; j < h; j++) {
    const radius = Math.round(ridge + (w - ridge) * Math.pow(j / h, 1.3));
    const y = base - h + j;
    rect(g, ink, x - radius - 2, y, 2 * radius + 5);
    rect(g, tile[j % 4 === 3 ? 0 : 1], x - radius, y, 2 * radius + 1);
    for (let i = 0; i < 9; i++) {
      const xx = x - radius + Math.round((i * radius) / 4);
      rect(g, tile[j % 4 === 3 ? 1 : i > 4 ? 3 : 2], xx, y, Math.max(1, Math.floor(radius / 9)));
      if (i > 4 && j % 4 === 0) rect(g, tile[4], xx, y, 2);
    }
    rect(g, '#ec7664', x + radius, y, 2);
  }
  rect(g, ink, x - w - 3, base - 1, 2 * w + 7, 5);
  rect(g, '#8a3c56', x - w - 2, base, 2 * w + 5, 2);
  for (let i = -w; i < w; i += 4) {
    rect(g, ink, x + i, base, 1, 3);
    rect(g, '#f28b64', x + i + 1, base, 2);
  }
  rect(g, ink, x - ridge - 2, base - h - 2, ridge * 2 + 5, 3);
  rect(g, '#c75a5b', x - ridge - 1, base - h - 1, ridge * 2 + 3);
  for (const s of [-1, 1]) {
    line(g, ink, x + s * (w - 2), base + 1, x + s * (w + 5), base - 3, x + s * (w + 5), base - 6);
    line(g, '#ed8d62', x + s * (w - 3), base - 1, x + s * (w + 4), base - 4);
  }
}

function windowLight(g, x, y, w, h, rng) {
  rect(g, ink, x - 2, y - 2, w + 4, h + 5);
  rect(g, '#a84645', x - 1, y - 1, w + 2, h + 2);
  rect(g, '#ff9339', x, y, w, h);
  rect(g, '#ffe884', x + 1, y + 1, w - 2, h * 0.6);
  for (let i = 0; i < w; i += 2) rect(g, '#bf403d', x + i, y + h - 1 - rng(4), 1, 3);
  for (let i = 4; i < w; i += 5) rect(g, '#662342', x + i, y, 1, h);
  rect(g, '#703044', x, y + Math.floor(h * 0.35), w);
  rect(g, '#f58956', x - 2, y + h + 1, w + 4);
  glow(g, '#ff9b334a', x + w / 2, y + h / 2, h * 1.3);
}

function panel(g, x, y, w, h, rng) {
  rect(g, ink, x - 2, y - 2, w + 4, h + 4);
  rect(g, '#612d42', x, y, w, h);
  for (let j = 0; j < h; j += 4) {
    rect(g, '#3a1c3e', x, y + j, w);
    rect(g, '#a44647', x, y + j + 1, w);
    for (let k = 0; k < w / 10; k++) rect(g, '#7f3b3c', x + rng(w - 6), y + j + 2, 2 + rng(5));
  }
  for (let i = 2; i < w; i += 13) {
    rect(g, '#321a38', x + i - 1, y, 3, h);
    rect(g, '#984647', x + i + 1, y, 1, h);
  }
}

function clock(g, x, y, hour) {
  glow(g, '#ff88478c', x, y, 30);
  oval(g, ink, x, y, 17);
  oval(g, '#fb9c51', x, y, 15.8);
  oval(g, '#692b45', x, y, 14.6);
  oval(g, '#ffb249', x, y, 13.3);
  oval(g, '#ffe69a', x, y, 12.2);
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6,
      s = Math.sin(a),
      c = Math.cos(a);
    line(g, '#9e493d', x + s * 11, y - c * 11, x + s * (k % 3 ? 10 : 8), y - c * (k % 3 ? 10 : 8));
  }
  // One minute before midnight, the extra hour, then midnight again.
  const minuteX = hour < 0 ? x - 1 : x;
  const hourX = hour > 0 ? x + 4 : x;
  line(g, ink, minuteX, y - 9, x, y, hourX, y - 6);
  line(g, ink, minuteX - 1, y - 9, x - 1, y, hourX, y - 5);
  oval(g, '#b6313f', x, y, 2);
  rect(g, '#ffffbc', x - 1, y - 1);
}

export function postOffice(g, x, base, compact = false, hour = 1) {
  const rng = randomStream(27);
  g.save();
  g.translate(Math.round(x), Math.round(base));
  if (compact) g.scale(0.84, 0.84);
  panel(g, -86, -29, 87, 28, rng);
  windowLight(g, -78, -25, 27, 19, rng);
  windowLight(g, -42, -25, 25, 19, rng);
  roof(g, -43, -31, 47, 22, 29);
  panel(g, -21, -73, 42, 71, rng);
  rect(g, '#28163c', -21, -71, 42, 6);
  for (const side of [-1, 1]) {
    rect(g, '#e46d4d', side * 19, -70, 1, 68);
    rect(g, '#ffb756', side * 18, -69, 1, 58);
  }
  clock(g, 0, -54, hour);
  windowLight(g, -12, -29, 24, 27, rng);
  rect(g, ink, -1, -31, 3, 31);
  rect(g, '#64283c', -14, -7, 28, 5);
  rect(g, '#fab447', -5, -9, 2, 2);
  roof(g, 0, -73, 25, 22, 6);
  rect(g, ink, -1, -111, 2, 16);
  oval(g, '#ffc245', 0, -112, 2);
  for (let i = 0; i < 16; i++) {
    const offset = Math.round(Math.sin(i * 0.4));
    rect(g, '#a82752', i, -108 + offset, 1, 8);
    rect(g, '#fa4d66', i, -108 + offset, 1, 7);
    rect(g, '#ffb96c', i, -108 + offset);
  }
  rect(g, ink, -25, -35, 50, 4);
  rect(g, '#b95c4e', -23, -35, 46);
  rect(g, ink, -15, -42, 30, 14);
  rect(g, '#fb9758', -14, -41, 28, 12);
  rect(g, '#ae2545', -13, -40, 26, 10);
  sign(g, 'POS', -8, -39);
  for (const side of [-1, 1]) {
    line(g, ink, side * 22, -35, side * 28, -35, side * 28, -24);
    lantern(g, side * 28, -19, 5);
  }
  g.restore();
}

export function piling(g, x, y, face = false) {
  rect(g, ink, x - 5, y - 18, 11, 24);
  rect(g, '#71304a', x - 4, y - 17, 9, 21);
  rect(g, '#b95a42', x - 3, y - 18, 6, 22);
  rect(g, '#ef9456', x - 2, y - 16, 1, 15);
  oval(g, ink, x, y - 17, 5, 2.9);
  oval(g, '#f09653', x, y - 17, 4, 1.9);
  rect(g, '#a24443', x - 1, y - 17, 3);
  if (face) {
    for (const side of [-1, 1]) {
      rect(g, '#23153b', x + side * 2, y - 12, 1, 2);
      rect(g, '#ff8871', x + side * 3, y - 10);
    }
    rect(g, '#351537', x - 1, y - 9, 3);
  }
  for (let j = 0; j < 2; j++) {
    rect(g, ink, x - 6, y - 5 + j * 3, 13, 3);
    rect(g, '#ffad51', x - 5, y - 5 + j * 3, 11);
    rect(g, '#9c5135', x - 5, y - 4 + j * 3, 11);
  }
}

// The end post is Bambang, the very patient witness to the two cats' dates.
export function pier(g, x, y, width, side, face = false) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(side, 1);
  for (let i = 5; i < width; i += 22) {
    rect(g, ink, i, 0, 6, 16);
    rect(g, '#a7464c', i, 0, 2, 14);
  }
  rect(g, ink, 0, -6, width, 10);
  rect(g, '#af4f46', 0, -5, width, 5);
  rect(g, '#ffd575', 0, -5, width);
  rect(g, '#46203f', 0, -1, width);
  for (let j = 0; j < width; j += 7) {
    line(g, '#693044', j, -5, j + 2, -2);
    rect(g, '#ed8952', j, -3, 3);
  }
  for (let i = width - 6; i > 0; i -= 40) piling(g, i, 6, i === width - 6 && face);
  g.restore();
}

export function foodCart(g, x, y) {
  const rng = randomStream(193);
  g.save();
  g.translate(Math.round(x), Math.round(y));
  panel(g, -34, -35, 68, 29, rng);
  windowLight(g, -29, -32, 58, 20, rng);
  rect(g, ink, -37, -12, 74, 5);
  rect(g, '#ffb862', -35, -12, 70, 2);
  for (let k = 0; k < 3; k++) {
    const sx = k * 14 - 16;
    oval(g, '#942948', sx, -14, 5, 3);
    rect(g, '#fff4cb', sx - 6, -18, 13, 4);
    rect(g, '#bde5d6', sx - 5, -14, 11, 2);
    line(g, '#9c2f38', sx + 3, -16, sx + 7, -24);
    line(g, '#d76a45', sx + 4, -16, sx + 9, -24);
    rect(g, '#fa9d45', sx - 5, -18, 9);
  }
  roof(g, 0, -37, 38, 13, 25);
  for (let j = -36; j < 34; j += 9) {
    rect(g, ink, j, -37, 10, 9);
    rect(g, j % 2 ? '#e14f4c' : '#ffc47e', j + 1, -37, 8, 7);
  }
  for (const s of [-1, 1]) {
    rect(g, ink, s * 33, -36, 1, 12);
    lantern(g, s * 33, -23, 4);
  }
  rect(g, ink, -43, -4, 86, 9);
  rect(g, '#944644', -42, -3, 84, 4);
  rect(g, '#fcaf58', -42, -3, 84);
  g.restore();
}

export function bridge(g, x, y, width) {
  x = Math.floor(x);
  y = Math.floor(y);
  const purple = '#382052';
  rect(g, purple, x, y, width, 4);
  rect(g, '#a05b82', x, y, width);
  rect(g, purple, x, y - 4, width);
  for (let i = 0; i < width; i += 4) rect(g, purple, x + i, y - 4, 1, 4);
  for (let i = 0; i < width; i += 26) {
    rect(g, purple, x + i, y, 4, 27);
    rect(g, '#bf6182', x + i, y + 2, 1, 22);
    for (let j = 0; j < 22; j++) {
      const h = 12 - Math.sqrt(121 - (j - 11) ** 2);
      rect(g, purple, x + i + 4 + j, y + 2, 1, h + 1);
    }
    rect(g, '#ffd36e', x + i + 2, y - 6, 1, 2);
    glow(g, '#ff895088', x + i + 2, y - 5, 5);
  }
}

export function train(g, x, y) {
  for (let i = 0; i < 4; i++) {
    const xx = x + i * 24;
    rect(g, '#32204b', xx + 1, y - 10, 21, 10);
    rect(g, '#32204b', xx, y - 8, 23, 7);
    rect(g, '#e06b63', xx + 1, y - 8, 21, 6);
    rect(g, '#fcc685', xx + 2, y - 9, 18);
    for (let j = 0; j < 5; j++) {
      rect(g, '#743051', xx + 2 + j * 4, y - 7, 3, 4);
      rect(g, j % 3 ? '#ffcd74' : '#fff1a1', xx + 2 + j * 4, y - 7, 2, 3);
    }
    rect(g, '#ffe390', xx, y - 3, 2, 2);
  }
  glow(g, '#ffb1458c', x, y - 3, 10);
}
