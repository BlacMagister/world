import { Sprite } from './pixels.js';
const ink = '351938',
  brn = '6b3141',
  orange = 'ffae48',
  cream = 'fff8dd',
  pink = 'ff818a',
  shade = 'd68672',
  peach = 'ffe2bc';
const W = 60,
  H = 66;
function head(oyen, face = 0) {
  const fur = oyen ? orange : cream,
    low = oyen ? 'db5c29' : 'e39283',
    gold = oyen ? 'ff8434' : 'ffc6a5',
    lit = oyen ? 'ffe793' : 'fffff4';
  const a = new Sprite(W, H);
  // Puffy cheeks
  a.poly(low, 30, 10, 17, 10, 10, 14, 5, 23, 5, 26, 3, 29, 3, 36, 5, 39, 7, 41, 11, 43, 17, 45, 25, 46, 30, 46);
  a.poly(gold, 30, 10, 18, 10, 8, 17, 6, 24, 6, 26, 3, 30, 3, 34, 5, 37, 8, 40, 14, 42, 23, 44, 30, 44);
  a.poly(fur, 30, 8, 20, 8, 13, 11, 8, 17, 6, 23, 6, 27, 4, 30, 4, 33, 7, 37, 12, 39, 21, 42, 30, 42);
  // Triangular ears
  a.poly(low, 6, 25, 6, 15, 7, 8, 9, 3, 12, 3, 16, 5, 23, 11, 14, 17);
  a.poly(fur, 6, 21, 7, 12, 9, 4, 12, 3, 15, 5, 24, 10, 17, 15);
  a.line(lit, 6, 20, 7, 12, 8, 8, 9, 4, 10, 3, 12, 3, 18, 7);
  a.poly(oyen ? 'bf4e31' : 'd87674', 9, 18, 10, 12, 11, 7, 13, 7, 18, 12, 14, 13);
  a.poly('ff8983', 10, 17, 11, 10, 12, 9, 16, 12, 14, 13);
  a.line('ffb59b', 10, 17, 11, 13, 12, 15);
  a.poly(fur, 14, 16, 15, 13, 20, 10, 24, 13);
  a.line(lit, 16, 10, 21, 8, 30, 8);
  a.line(lit, 5, 31, 6, 28, 7, 27, 7, 21, 8, 20);
  // Fur tufts and stripes
  a.poly(oyen ? 'e55d2d' : 'ffe5c8', 6, 21, 12, 23, 10, 24, 6, 24);
  a.poly(oyen ? 'e55d2d' : 'ffe5c8', 5, 28, 10, 29, 7, 31, 4, 31);
  if (oyen) {
    a.poly('ef6529', 18, 10, 20, 9, 22, 9, 24, 16, 22, 17);
    a.poly('ee662b', 27, 9, 30, 9, 30, 20, 29, 20, 28, 18);
    a.box(20, 9, 22, 9, 'ffa645').box(27, 9, 30, 9, 'ffa645');
    a.line('ffbc59', 14, 17, 18, 14, 21, 15);
    // Little permanent socks of white on the snout
    a.poly('ffd78c', 30, 23, 28, 24, 26, 28, 21, 32, 14, 34, 10, 37, 10, 40, 15, 43, 21, 45, 30, 45);
    a.poly(cream, 30, 25, 28, 26, 26, 30, 23, 32, 16, 34, 12, 37, 12, 40, 19, 43, 30, 44);
    a.line(peach, 12, 40, 16, 42, 24, 44, 30, 44);
  } else {
    a.box(18, 11, 22, 12, lit).box(14, 13, 17, 14, lit).box(21, 9, 30, 10, lit);
    a.poly('fffdf0', 29, 27, 22, 30, 15, 34, 15, 39, 24, 42, 30, 42);
  }
  a.both();
  let h = a.stroke('86433f', 1).stroke(ink);
  // eyes, kohl and highlights
  const shift = oyen ? 1 : -1;
  const left = 18 + shift,
    right = 41 + shift;
  for (const ex of [left, right]) {
    const sign = ex === left ? -1 : 1;
    const ey = oyen ? 27 : 28;
    if (face === 1) {
      h.box(ex - 3, ey, ex + 3, ey + 1, ink).set(ex + sign * 3, ey - 1, ink);
    } else if (face === 2) {
      h.box(ex - 2, ey - 1, ex + 2, ey, ink)
        .box(ex - 3, ey, ex - 2, ey + 2, ink)
        .box(ex + 2, ey, ex + 3, ey + 2, ink);
    } else {
      h.box(ex - 2, ey - 3, ex + 2, ey + 3, ink).box(ex - 3, ey - 2, ex + 3, ey + 2, ink);
      h.box(ex - 2, ey + 2, ex + 2, ey + 2, '864143')
        .rect(ex - 2, ey - 2, 2, 2, 'fffdf0')
        .set(ex + 1, ey + 1, 'ffc391');
      if (!oyen) h.line(ink, ex + sign * 3, ey - 1, ex + sign * 4, ey - 2, ex + sign * 4, ey - 3);
    }
    const bx = ex + sign * 6,
      by = ey + 5;
    h.ellipse(bx, by, 4.5, 2.1, oyen ? 'ff7f6d' : 'ff9299');
    h.line('ffb3a0', bx - 2, by + 1, bx - 1, by - 1).line('ffbfac', bx + 1, by + 1, bx + 2, by - 1);
    h.line(brn, ex + sign * 9, ey + 6, ex + sign * 15, ey + 5).set(ex + sign * 16, ey + 5, brn);
    h.line(brn, ex + sign * 9, ey + 8, ex + sign * 14, ey + 10);
  }
  const n = 30 + shift;
  h.rows(
    n - 5,
    29,
    { x: ink, p: 'd55a58', t: 'ff908a' },
    ...(face === 2
      ? ['....ppp....', '.....x.....', '..x..x..x..', '...xxxxx...', '...xtttx...', '....xxx....']
      : ['....ppp....', '.....x.....', '.....x.....', '.x..xxx..x.', '..xx...xx..'])
  );
  if (!oyen) h.stamp(bow(), 34, 4);
  return h;
}
function bow() {
  const a = new Sprite(24, 20);
  a.poly('b62859', 1, 6, 3, 3, 7, 3, 12, 8, 16, 5, 21, 5, 22, 9, 19, 17, 15, 17, 10, 13, 4, 15, 1, 13);
  a.poly('ff507d', 2, 5, 3, 3, 7, 3, 11, 9, 11, 12, 6, 13, 2, 13);
  a.poly('ff507d', 12, 9, 18, 5, 21, 6, 21, 10, 19, 15, 16, 15, 12, 12);
  a.poly('ff91a0', 2, 6, 3, 3, 6, 3, 10, 7, 7, 7);
  a.poly('ff91a0', 13, 9, 18, 5, 20, 5, 21, 7, 17, 7);
  a.line('ffd7bf', 3, 5, 4, 4, 6, 4).line('ffd7bf', 18, 6, 20, 6);
  a.line('b62352', 6, 9, 10, 10).line('b62352', 12, 10, 17, 10);
  a.box(9, 8, 13, 13, '991d47').box(10, 8, 13, 11, 'fa4562').box(10, 8, 12, 9, 'ffada7');
  return a.stroke('6b233d', 1).stroke(ink);
}
function body(oyen) {
  const b = new Sprite(W, H);
  b.ellipse(29.5, 56, 19, 17, oyen ? 'e97628' : 'faa794')
    .ellipse(29.5, 56, 17, 16, oyen ? 'ffb844' : 'ffe4b5')
    .ellipse(29.5, 61, 10, 14, cream);
  b.poly(oyen ? '177981' : 'b42a57', 12, 41, 45, 41, 45, 46, 40, 48, 27, 55, 15, 48);
  b.poly(oyen ? '37c3b2' : 'fe5f7c', 13, 41, 44, 41, 43, 46, 27, 51, 16, 48);
  b.line(oyen ? 'a2f6cf' : 'ffb3a7', 15, 46, 27, 50, 40, 46);
  if (oyen) b.poly('339e9d', 17, 43, 7, 47, 7, 54, 13, 51, 16, 47);
  else {
    b.ellipse(29, 50, 4, 4, brn)
      .ellipse(29, 50, 3, 3, 'ffaa32')
      .rect(27, 48, 4, 2, 'ffec85')
      .set(29, 51, ink)
      .set(29, 52, ink);
  }
  return b.stroke(brn).stroke(ink);
}
function paw(oyen, hold) {
  const a = new Sprite(18, 16);
  a.ellipse(8.5, 8, 7, 5.8, oyen ? 'ef7d39' : 'f7ac93')
    .ellipse(8.5, 7, 6.8, 4.8, oyen ? 'ffb245' : cream)
    .line(oyen ? 'ffe48e' : 'ffffff', 4, 5, 6, 3, 11, 3);
  a.line(oyen ? 'bc5731' : 'cc7d6b', 6, 12, 6, 10).line(oyen ? 'bc5731' : 'cc7d6b', 10, 12, 10, 11);
  return a.stroke('6c3645').stroke(ink);
}
function tail(oyen) {
  const a = new Sprite(30, 35);
  a.poly(
    oyen ? 'd75826' : 'de8c7e',
    27,
    18,
    20,
    19,
    15,
    17,
    13,
    13,
    13,
    8,
    10,
    3,
    5,
    3,
    2,
    6,
    2,
    14,
    4,
    20,
    8,
    26,
    16,
    30,
    27,
    31
  );
  a.poly(
    oyen ? 'ffad45' : 'fff9df',
    27,
    18,
    18,
    20,
    13,
    15,
    12,
    9,
    10,
    4,
    5,
    3,
    2,
    6,
    3,
    15,
    6,
    20,
    11,
    25,
    20,
    28,
    27,
    28
  );
  if (oyen) a.poly('ed6729', 3, 12, 12, 11, 13, 15, 4, 16).poly('ed6729', 7, 22, 14, 17, 17, 19, 10, 25);
  a.poly(oyen ? 'fff4ce' : 'ffecce', 3, 6, 5, 4, 9, 4, 11, 6, 11, 8, 3, 10);
  a.line('fff2ba', 3, 8, 3, 6, 5, 4, 9, 4);
  return a.stroke(brn).stroke(ink);
}
for (const [i, name] of ['oyen', 'mochi'].entries()) {
  const o = i === 0;
  const sheet = new Sprite(240, 66);
  for (let face = 0; face < 3; face++) sheet.stamp(head(o, face), face * 60, 0);
  sheet.stamp(body(o), 180, 0).stamp(paw(o), 180, 0).stamp(tail(o), 206, 0);
  sheet.register(name);
}
