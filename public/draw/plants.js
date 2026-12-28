import { rect, line, oval, glow, randomStream } from './brush.js';
import { lantern } from './village.js';

const plum = ['#20113e', '#472453', '#72225f', '#af336c', '#de4576', '#f8718a', '#ff9e9d', '#ffcaab'];
const indigo = ['#120f32', '#171844', '#262051', '#432169', '#543079', '#88418b', '#bb5b8b', '#ed99a3'];
const teal = ['#0c1638', '#132545', '#183556', '#22485f', '#21656c', '#3f9078', '#67b68a', '#aed995'];

function twig(g, x, y, dx, dy, size) {
  const len = Math.ceil(Math.hypot(dx, dy));
  for (let i = 0; i <= len; i++) {
    const p = i / len;
    const radius = Math.round(size * (1 - p * 0.95));
    const xx = x + dx * p,
      yy = y + dy * p - 5 * Math.sin(p * Math.PI);
    rect(g, '#181133', xx - radius, yy - radius, radius * 2 + 1, radius * 2 + 1);
    rect(g, '#653151', xx, yy + radius - 1, 2, 1);
  }
}

function tuft(g, rng, colors, x, y, w, h) {
  const layer = rng(2);
  oval(g, colors[layer], x, y, w, h);
  for (let i = 0; i < Math.max(8, w * h * 0.8); i++) {
    const dx = rng() * 2 - 1;
    const dy = rng() * 2 - 1;
    if (dx * dx + dy * dy > 1.12) continue;
    const shade = Math.max(1, Math.min(6, Math.floor(3.2 - dy * 2.7 + rng(3) - 1)));
    const xx = x + dx * w,
      yy = y + dy * h;
    rect(g, colors[shade], xx, yy, 1 + rng(5), 1 + rng(3));
    if (shade >= 5 && !rng(2)) rect(g, colors[shade + 1], xx, yy - 1, 2);
  }
}

export function canopy(g, x, y, span, drop, dir, seed, jade = false, lamp = true) {
  const rng = randomStream(seed);
  const colors = jade ? teal : plum;
  twig(g, x, y, dir * span, -drop * 0.45, 8);
  for (let i = 0; i < 14; i++) {
    const p = i / 15,
      xx = x + dir * p * span,
      yy = y - p * drop * 0.45;
    const dx = dir * (rng(17) + 10),
      dy = (rng() - 0.5) * drop * 1.1;
    twig(g, xx, yy, dx, dy, 3);
    tuft(g, rng, colors, xx + dx, yy + dy, 8 + rng(10), 6 + rng(9));
    if (i % 3 === 0) {
      for (let k = 0; k < 6; k++) tuft(g, rng, colors, xx + dx + rng(7), yy + dy + k * 3, 7 - k, 4);
    }
  }
  for (let j = 0; j < span * 1.4; j++) {
    const p = rng(),
      d = rng() * drop;
    const c = colors[3 + rng(5)];
    rect(g, c, x + p * span * dir, y - p * drop * 0.45 + d * 0.76 - 6, 1 + rng(2), 1 + rng(2));
  }
  if (!lamp) return;
  for (const offset of [0.25, 0.64]) {
    const lx = x + span * dir * offset,
      ly = y + drop * (offset > 0.5 ? 0.4 : 0.89);
    rect(g, '#1b1233', lx, y - 6 - offset * drop * 0.45, 1, ly - y + 7 + offset * drop * 0.45);
    lantern(g, lx, ly, offset > 0.5 ? 4 : 6, jade);
  }
}

export function bank(g, x, y, width, h, seed, jade = false) {
  const rng = randomStream(seed);
  for (let i = 0; i < width; i += 4) {
    const height = h * (0.46 + 0.36 * Math.sin(i * 0.083) + 0.14 * rng());
    tuft(g, rng, jade ? teal : indigo, x + i, y - height * 0.5, 10, Math.max(4, height * 0.57));
  }
}
export function reeds(g, x, y, dir, seed, jade = false) {
  const rng = randomStream(seed);
  const colors = jade ? teal : indigo;
  for (let i = 0; i < 20; i++) {
    const dx = rng(34) * dir,
      dy = rng(10);
    const h = 6 + rng(30),
      bend = (rng(34) - 8) * dir;
    for (let j = 0; j < h; j++) {
      const p = j / h;
      const xx = x + dx + p * p * bend;
      const yy = y + dy - j;
      rect(g, colors[0], xx, yy, p > 0.8 ? 2 : 4);
      rect(g, colors[2 + (i % 3)], xx + 1, yy, p > 0.8 ? 1 : 2);
      if (j > h * 0.5) rect(g, i % 2 ? '#769684' : '#edaf74', xx + 1, yy);
    }
    if (i % 5 === 0) {
      for (let k = 0; k < 5; k++) {
        rect(g, plum[4 + rng(4)], x + dx + bend + (k % 2), y + dy - h + k * 2, 3, 2);
      }
    }
  }
  tuft(g, rng, colors, x + dir * 10, y, 23, 9);
  for (let i = 0; i < 6; i++) {
    const xx = x + dir * rng(30),
      yy = y - rng(12);
    rect(g, '#ffb074', xx - 2, yy, 5);
    rect(g, '#ffbc92', xx, yy - 2, 1, 5);
    rect(g, '#fff5b8', xx, yy);
    glow(g, '#f5794272', xx, yy, 6);
  }
}
