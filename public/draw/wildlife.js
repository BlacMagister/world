import { Sprite } from './pixels.js';
const ink = '341939',
  skin = '72284a',
  white = 'fff9de',
  peach = 'ffcb99',
  blush = 'ff8a92',
  red = 'ee4166',
  pink = 'ff7397';

function eye(a, x, y) {
  a.ellipse(x, y, 1.75, 2.2, ink).set(x - 1, y - 1, white);
}
function cheek(a, x, y) {
  a.ellipse(x, y, 2.3, 1.35, blush).set(x - 1, y, 'ffb3b0');
}
function frog(asleep) {
  const a = new Sprite(48, 40);
  a.ellipse(23, 31, 19, 5, '197878').ellipse(23, 30, 19, 4, '5cbb72').ellipse(21, 30, 15, 3, '91d568');
  a.ellipse(23, 24, 13, 8, '3c9e57').ellipse(23, 26, 9, 6, 'fff4ba');
  a.ellipse(15, 14, 7, 8, '5bb964').ellipse(31, 14, 7, 8, '5bb964');
  a.ellipse(15, 13, 6, 6, 'aff56c').ellipse(31, 13, 6, 6, 'aff56c');
  a.ellipse(23, 19, 16, 9, '4ca452').ellipse(23, 18, 16, 8, '9fe967');
  a.rect(10, 11, 3, 2, 'ebffaf').rect(27, 10, 4, 2, 'ebffaf');
  a.ellipse(23, 21, 11, 5, 'd7f387');
  eye(a, 15, 14);
  eye(a, 31, 14);
  cheek(a, 11, 19);
  cheek(a, 35, 19);
  a.line(ink, 19, 19, 21, 21, 25, 21, 27, 19);
  a.ellipse(14, 29, 4, 2, '4e9953').ellipse(32, 29, 4, 2, '4e9953');
  a.ellipse(14, 28, 4, 2, 'abeb64').ellipse(32, 28, 4, 2, 'abeb64');
  if (asleep)
    for (const x of [15, 31])
      a.ellipse(x, 14, 3, 3, 'a3ea6b').line(ink, x - 2, 14, x - 1, 15, x + 1, 15, x + 2, 14);
  a.line('d7ff86', 18, 11, 20, 13, 25, 13, 28, 11);
  return a.stroke('253049');
}
function duck(asleep) {
  const a = new Sprite(48, 40);
  a.poly('ea8b2e', 11, 21, 29, 19, 39, 23, 43, 19, 43, 27, 36, 34, 19, 35, 10, 30);
  a.ellipse(23, 27, 14, 7, 'ffcd39').ellipse(20, 16, 12, 11, 'ffa632').ellipse(20, 15, 12, 10, 'ffe464');
  a.poly('ffdf58', 13, 22, 25, 20, 38, 24, 42, 21, 41, 26, 36, 31, 19, 31, 14, 28);
  a.line('fff5aa', 10, 12, 14, 7, 22, 6).rect(13, 10, 4, 1, white);
  a.poly('df5c26', 5, 16, 13, 17, 15, 20, 9, 22, 4, 20).box(5, 17, 12, 19, 'ff9141').box(6, 17, 10, 17, 'ffbd5c');
  eye(a, 17, 15);
  cheek(a, 21, 19);
  a.ellipse(29, 27, 7, 4, 'e4832d').ellipse(29, 26, 7, 4, 'fff59d');
  a.line('ffcd4a', 26, 27, 29, 27, 31, 25).line('ffcd4a', 30, 27, 33, 27, 35, 25);
  if (asleep) a.ellipse(17, 15, 3, 3, 'ffe464').line(ink, 15, 15, 16, 16, 18, 16, 19, 15);
  a.rect(20, 23, 4, 1, 'fff8cb');
  return a.stroke('4c2440');
}
function lily(flower) {
  const a = new Sprite(48, 40);
  function leaf(x, y, w, h) {
    a.ellipse(x, y + 2, w, h, '144059')
      .ellipse(x, y + 1, w, h, '236369')
      .ellipse(x, y, w, h, '589858');
    a.ellipse(x, y - 1, w - 1, h - 1, '91b34c').ellipse(x, y - 2, w - 3, h - 3, 'bdd456');
    a.line('7aa351', x - w + 2, y - 1, x - 3, y - 3, x + 2, y - 1, x + w - 2, y - 3);
    a.line('226260', x + 5, y + h, x, y, x + 6, y + h - 2, x + 5, y + h);
    a.line('b4da68', x, y - 1, x + 7, y + 2);
    a.line('def278', x - 2, y - 1, x + 4, y - 3, x + 6, y - 3);
    a.line('b9ce5c', x - w + 3, y, x - 2, y - 1, x - 5, y - h + 2);
    a.line('e3da74', x - w + 4, y - 3, x - 3, y - 5);
    a.rect(x + w - 8, y + 2, 4, 1, '35896c').set(x + w - 3, y + 1, '78c363');
  }
  leaf(14, 19, 12, 5);
  leaf(35, 21, 10, 5);
  leaf(21, 28, 15, 6);
  if (flower) {
    for (let i = -2; i <= 2; i++) {
      const x = 22 + i * 4,
        y = 24;
      const tip = x + i * 2,
        top = 6 + Math.abs(i) * 4;
      a.poly('b33573', x - 4, y - 2, tip - 3, top + 5, tip, top, tip + 3, top + 5, x + 4, y - 2, x + 2, y);
      a.poly('fa619a', x - 3, y - 2, tip - 2, top + 4, tip, top, tip + 2, top + 4, x + 3, y - 2);
      a.line('ffb4b7', x - 2, y - 4, tip - 1, top + 3, tip, top, tip + 2, top + 4);
      a.line('fff2da', tip - 1, top + 2, tip, top, tip + 1, top + 1);
    }
    a.ellipse(22, 21, 4, 2, 'f89737').rect(19, 20, 6, 2, 'ffe86c').set(21, 19, 'ffffad');
    a.poly('da4184', 9, 20, 19, 22, 23, 26, 27, 22, 36, 20, 34, 25, 30, 27, 16, 27, 11, 25);
    a.poly('ff75a7', 9, 20, 19, 22, 23, 26, 27, 22, 36, 20, 31, 24, 25, 26, 20, 26, 15, 24);
    a.line('ffc3be', 9, 20, 19, 22, 23, 25, 27, 22, 36, 20);
    a.rect(17, 27, 13, 1, 'a83a6b');
  }
  return a.stroke('23244b');
}
function koi(flex, gold) {
  const a = new Sprite(48, 40);
  const bone = gold ? 'ffcd5f' : 'ffeac4',
    shadow = gold ? 'fd803f' : 'f9b199',
    glow = gold ? 'fff297' : 'fff9e6',
    red = gold ? 'e85040' : 'fa6e42';
  for (const d of [-1, 1]) {
    const y = 20 + flex;
    a.poly(shadow, 16, 20, 8, y + d * 2, 2, y + d * 7, 6, y + d * 8, 12, y + d * 5, 17, y + d * 2);
    a.line(bone, 15, y, 9, y + d * 2, 4, y + d * 6);
    a.poly(shadow, 27, 20 + d * 4, 24, 20 + d * 9, 27, 20 + d * 10, 32, 20 + d * 7, 33, 20 + d * 4);
    a.line(bone, 26, 20 + d * 9, 29, 20 + d * 8, 32, 20 + d * 5);
  }
  a.poly(shadow, 10, 20 + flex, 18, 17, 26, 14, 38, 14, 44, 18, 44, 21, 39, 25, 30, 26, 18, 23);
  a.poly(bone, 13, 20 + flex, 21, 17, 28, 14, 38, 14, 43, 18, 42, 21, 34, 24, 24, 23, 19, 21);
  a.ellipse(36, 18, 5, 4, red).ellipse(30, 23, 3, 2, red).ellipse(24, 18, 3, 2, red);
  a.ellipse(28, 16, 2, 2, '75415b').rect(30, 19, 3, 2, '6a3e5e').set(22, 21, '814b58');
  a.line(glow, 41, 17, 38, 16, 36, 16).line(glow, 31, 18, 25, 20, 19, 20);
  a.set(40, 16, ink).set(40, 23, ink).rect(40, 18, 3, 2, glow);
  return a.stroke('674065');
}
const atlas = new Sprite(48 * 6, 80);
[duck(false), duck(true), frog(false), frog(true), lily(true), lily(false)].forEach((a, i) =>
  atlas.stamp(a, i * 48, 0)
);
[0, 1, 2, 3, 4, 5].forEach(i => atlas.stamp(koi(((i % 3) - 1) * 3, i >= 3), i * 48, 40));
atlas.register('telaga-sprites');
