import { Sprite } from './pixels.js';
const ink = '341939',
  skin = '72284a',
  white = 'fff9de',
  peach = 'ffcb99',
  blush = 'ff8a92',
  red = 'ee4166',
  pink = 'ff7397';
const heart = new Sprite(11, 10)
  .rows(
    1,
    1,
    { h: red, p: pink, w: white },
    '.ppp.ppp.',
    'pwwpppppp',
    'pwppppppp',
    'pppppppph',
    '.pppppph.',
    '..pppph..',
    '...pph...',
    '....h....'
  )
  .stroke(skin);

function sticker(a, name) {
  a.stroke(ink)
    .stroke('fff8d1', 1, true)
    .register('stempel-' + name);
}
function eye(a, x, y) {
  a.ellipse(x, y, 1.75, 2.2, ink).set(x - 1, y - 1, white);
}
function cheek(a, x, y) {
  a.ellipse(x, y, 2.3, 1.35, blush).set(x - 1, y, 'ffb3b0');
}
function fish() {
  const a = new Sprite(48, 40);
  a.poly('176789', 13, 17, 15, 10, 19, 8, 27, 9, 32, 14, 30, 24, 27, 32, 23, 32, 17, 25);
  a.poly('55dbcb', 15, 17, 17, 10, 20, 9, 27, 10, 30, 15, 27, 25, 26, 30, 24, 30, 20, 25);
  a.poly('b9474a', 32, 20, 41, 13, 44, 13, 43, 18, 40, 21, 44, 26, 44, 28, 39, 28, 32, 24);
  a.poly('ff9365', 32, 20, 41, 14, 43, 14, 39, 21, 43, 26, 37, 26, 32, 23);
  a.poly('277591', 4, 21, 8, 15, 16, 12, 27, 14, 35, 20, 35, 24, 24, 29, 12, 28, 6, 25);
  a.ellipse(18, 21, 14, 8, '51c2c8').ellipse(17, 22, 12, 7, '8be8ca').ellipse(16, 24, 10, 5, 'fff1b7');
  a.line('fff5ce', 9, 16, 14, 14, 20, 14, 25, 15).rect(11, 16, 4, 1, white);
  a.line('1f839b', 19, 17, 21, 21, 20, 25, 18, 27).line('307da3', 25, 17, 27, 20, 25, 23);
  a.poly('de5b49', 21, 23, 28, 22, 26, 26, 21, 25).box(22, 23, 26, 24, 'ffb751');
  eye(a, 12, 20);
  cheek(a, 15, 24);
  a.rect(5, 23, 4, 1, ink);
  a.stamp(heart, 30, 3);
  sticker(a, 'ikan');
}
function frog() {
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
  a.stamp(heart, 34, 2);
  sticker(a, 'katak');
}
function duck() {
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
  a.stamp(heart, 33, 3);
  sticker(a, 'bebek');
}
function boba() {
  const a = new Sprite(48, 40);
  a.poly('ae274d', 15, 13, 12, 5, 7, 5, 7, 3, 14, 3, 18, 13);
  a.line('ff8987', 8, 3, 13, 3, 16, 10);
  a.poly('349598', 27, 12, 31, 4, 37, 4, 37, 6, 33, 6, 30, 14);
  a.line('9bffe4', 29, 11, 32, 5, 36, 5);
  a.poly('f3947a', 10, 13, 36, 13, 33, 33, 30, 36, 16, 36, 13, 34);
  a.poly('fff6cb', 12, 14, 34, 14, 32, 33, 30, 34, 16, 34, 14, 33);
  a.poly('d8845a', 13, 20, 21, 19, 27, 21, 33, 19, 31, 33, 16, 33);
  a.line('fff1ac', 15, 21, 16, 29);
  for (const [x, y] of [
    [18, 28],
    [22, 31],
    [26, 28],
    [30, 31],
    [18, 32]
  ])
    a.ellipse(x, y, 2, 2, '602341').set(x - 1, y - 1, 'ae4760');
  a.box(9, 11, 37, 16, 'bd3860').box(10, 10, 36, 13, 'ff6885').box(12, 10, 34, 11, 'ffcebe');
  a.stamp(heart, 18, 16);
  sticker(a, 'boba');
}
function ribbon() {
  const a = new Sprite(48, 40);
  a.box(9, 15, 38, 34, 'be3b5d').box(10, 16, 37, 32, pink).box(10, 31, 37, 32, 'ff9c9d');
  a.box(7, 12, 40, 20, '9d2851').box(7, 12, 40, 18, 'ff91a5').box(9, 12, 38, 13, 'ffcab2');
  a.box(20, 13, 27, 34, 'e97940').box(21, 13, 26, 33, 'ffd458');
  a.box(22, 13, 23, 33, 'fff8a2');
  a.poly('d35c36', 23, 12, 13, 11, 10, 6, 13, 3, 18, 3, 23, 8, 28, 3, 34, 4, 36, 7, 33, 11);
  a.line('ffed7e', 20, 10, 13, 8, 13, 4, 17, 4, 23, 10, 29, 5, 34, 6, 32, 9, 25, 11);
  a.ellipse(23, 10, 4, 3, 'ffe868').set(23, 9, 'ffffff');
  a.stamp(heart, 18, 20);
  sticker(a, 'pita');
}
function star() {
  const a = new Sprite(48, 40);
  a.poly(
    'e45b31',
    23,
    3,
    26,
    3,
    31,
    13,
    42,
    14,
    43,
    17,
    35,
    25,
    36,
    34,
    34,
    36,
    24,
    32,
    14,
    36,
    12,
    34,
    13,
    25,
    5,
    17,
    6,
    14,
    17,
    13
  );
  a.poly(
    'ffbd31',
    23,
    3,
    26,
    3,
    31,
    13,
    42,
    14,
    42,
    16,
    33,
    24,
    35,
    33,
    33,
    34,
    24,
    30,
    14,
    34,
    12,
    34,
    15,
    24,
    5,
    17,
    6,
    14,
    17,
    13
  );
  a.poly('ffe95f', 23, 4, 25, 4, 30, 14, 40, 15, 31, 23, 33, 31, 24, 27, 15, 31, 17, 22, 8, 15, 18, 14);
  a.line('fffeba', 9, 15, 18, 14, 22, 7).box(24, 6, 25, 9, white);
  eye(a, 19, 19);
  eye(a, 29, 19);
  cheek(a, 15, 22);
  cheek(a, 33, 22);
  a.line(ink, 22, 22, 23, 23, 25, 23, 26, 22);
  sticker(a, 'bintang');
}
fish();
frog();
duck();
boba();
ribbon();
star();
const grain = new Sprite(97, 83);
let n = 22;
function pick(top) {
  n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
  return Math.floor((n / 0x100000000) * top);
}
for (let i = 0; i < 280; i++) {
  const color = ['a56e3f', 'a1542d', 'f58e39', 'ffb569', 'fcf1bd'][pick(5)];
  const x = pick(97),
    y = pick(83);
  grain.rect(x, y, 1 + pick(3), 1, color);
  if (i % 18 === 0) grain.rect(x + 3, y + 1, 2, 1, color);
}
grain.register('serat');
