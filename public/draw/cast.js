import './cats.js';
import './wildlife.js';
import { drawings, Sprite } from './pixels.js';

const ink = '33193f',
  gold = 'ffb24a',
  lemon = 'ffe576',
  cream = 'fffbde',
  berry = 'e03f5b';

for (const name of ['oyen', 'mochi']) {
  new Sprite(60, 49).stamp(drawings[name]).register('wajah-' + name);
}

function clock() {
  const a = new Sprite(38, 38);
  a.ellipse(18, 18, 16, 16, 'b74940')
    .ellipse(18, 17, 15, 15, gold)
    .ellipse(18, 17, 13.7, 13.7, '8d3342')
    .ellipse(18, 17, 12, 12, 'ffdb79')
    .ellipse(18, 16, 11, 11, 'fff8cc');
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const x = Math.sin(angle),
      y = Math.cos(angle);
    a.line('b84542', 18 + 9 * x, 17 + 9 * y, 18 + 10 * x, 17 + 10 * y);
  }
  a.line(ink, 18, 9, 18, 17, 23, 12).line(ink, 17, 9, 17, 17, 22, 12);
  a.ellipse(18, 17, 2, 2, berry).set(18, 16, cream);
  return a.stroke(ink, 2);
}

function cap(asleep) {
  const a = new Sprite(52, 50);
  const duck = new Sprite(48, 40).stamp(drawings['telaga-sprites'], asleep ? -48 : 0);
  a.stamp(duck, 2, 8);
  // Teal postman's cap with a letter badge and a satchel.
  a.poly(ink, 4, 18, 6, 13, 7, 11, 4, 8, 6, 5, 17, 2, 28, 3, 34, 7, 35, 10, 32, 14, 31, 18, 17, 15, 9, 19);
  a.poly('0b545a', 6, 16, 10, 13, 6, 8, 18, 4, 30, 6, 33, 10, 30, 16, 16, 13);
  a.poly('2e9b8d', 6, 8, 17, 4, 28, 5, 33, 9, 31, 12, 13, 10);
  a.line('99ffca', 7, 7, 19, 4, 27, 5).rect(10, 8, 4, 1, '55d5ab');
  a.line(gold, 10, 11, 19, 11, 30, 14).line(ink, 10, 13, 20, 13, 30, 15);
  a.poly(ink, 6, 14, 19, 14, 14, 17, 4, 18, 2, 16);
  a.line('2b8173', 4, 16, 8, 15, 14, 15);
  a.box(15, 5, 25, 12, ink).box(16, 6, 24, 11, cream);
  a.line(berry, 16, 7, 20, 10, 24, 7);
  a.line(ink, 31, 25, 22, 39).line('9a5040', 32, 25, 23, 39).line(gold, 33, 25, 24, 39);
  a.box(19, 32, 34, 45, ink).box(20, 33, 33, 44, 'ad4340').box(21, 34, 32, 41, 'e96a39');
  a.line('6a2e46', 20, 36, 26, 40, 33, 36).line(gold, 20, 34, 26, 38, 33, 34);
  a.rect(25, 38, 4, 3, ink).rect(26, 38, 2, 2, lemon);
  return a;
}

function lantern() {
  const a = new Sprite(36, 44);
  a.rect(17, 2, 2, 39, 'd44e34').box(11, 5, 24, 10, '70304d').box(11, 6, 24, 7, gold);
  a.ellipse(17, 20, 14, 12, 'd33054')
    .ellipse(17, 19, 12, 11, 'ff5e42')
    .ellipse(17, 19, 8, 11, gold)
    .ellipse(17, 19, 4, 10, 'fff599');
  for (let i = 0; i < 4; i++) a.rect(5, 12 + i * 5, 25, 1, 'ed7d43');
  a.box(10, 29, 24, 33, '79304a').box(11, 30, 23, 31, gold);
  a.rows(
    13,
    15,
    { r: berry },
    '.rrr.rrr.',
    'rrrrrrrrr',
    'rrrrrrrrr',
    '.rrrrrrr.',
    '..rrrrr..',
    '...rrr...',
    '....r....'
  );
  a.box(15, 36, 19, 40, gold).box(16, 37, 17, 39, 'fff1a5');
  return a.stroke(ink);
}
function pan() {
  const a = new Sprite(46, 40);
  for (const x of [2, 35]) a.rect(x, 19, 9, 4, 'a2524b').rect(x, 19, 9, 2, gold);
  a.ellipse(22, 26, 14, 11, '993945').box(7, 17, 37, 28, 'd84b3b').ellipse(22, 25, 14, 9, 'df533b');
  a.box(8, 20, 36, 24, 'ff893b').box(10, 20, 13, 28, 'ffba51').box(11, 20, 12, 25, lemon);
  a.rect(20, 4, 6, 6, '884351').ellipse(22, 5, 4, 2, '69344b').rect(20, 4, 4, 1, lemon);
  a.ellipse(22, 16, 14, 7, gold)
    .ellipse(21, 16, 11, 6, 'ffdc67')
    .rect(6, 16, 33, 5, '9e4b41')
    .rect(6, 16, 33, 2, 'fff694');
  a.line(cream, 12, 14, 16, 11, 20, 11);
  a.rect(19, 25, 2, 3, ink).rect(29, 25, 2, 3, ink).line(ink, 23, 28, 24, 29, 25, 29, 26, 28);
  return a.stroke(ink);
}
function umbrella() {
  const a = new Sprite(162, 94);
  a.rect(79, 3, 5, 89, ink).rect(81, 3, 2, 89, gold);
  for (let x = 4; x < 158; x++) {
    const ratio = (x - 81) / 77;
    const top = Math.round(9 + 43 * (1 - Math.sqrt(1 - ratio * ratio)));
    const hem = Math.round(54 + 4 * Math.cos((x * Math.PI) / 15));
    const shade = Math.floor((x - 4) / 31) % 2;
    a.rect(x, top, 1, hem - top, '9a2453');
    a.rect(x, top, 1, hem - top - 4, shade ? 'f24671' : 'ff6b7a');
    a.rect(x, top, 1, Math.min(4, hem - top), 'ffbeb0');
    a.rect(x, hem - 3, 1, 2, 'ffcf82');
  }
  for (const x of [33, 65, 96, 127]) {
    a.line('b8295c', 81, 10, (x + 81) / 2, 24, x, 56);
    a.line('ff9896', 81, 11, (x + 81) / 2 + 2, 24, x + 2, 55);
  }
  a.ellipse(81, 6, 5, 3, gold).rect(78, 4, 5, 1, cream);
  return a.stroke(ink, 2);
}

clock().register('jam');
cap(false).register('pak-cap');
cap(true).register('cap-kedip');
lantern().register('lampion');
pan().register('panci');
umbrella().register('payung');

// The third spoon belongs to the post. Count them in the market epilogue.
function soup(spoons) {
  const bowl = new Sprite(50, 44);
  bowl.box(16, 36, 33, 39, '5f6ca4').box(19, 36, 30, 38, cream);
  bowl.ellipse(24, 21, 18, 16, '644264').ellipse(24, 20, 17, 16, 'eb6364');
  bowl.ellipse(24, 20, 15, 15, 'fff1be').ellipse(24, 18, 13, 14, 'fffde8');
  bowl.ellipse(24, 21, 18, 8, '556cab').ellipse(24, 19, 18, 8, cream);
  bowl.ellipse(24, 20, 16, 6, 'c36335').ellipse(24, 21, 15, 5, 'ffb53c');
  for (const [x, start, end] of [
    [3, 7, 14],
    [46, 6, 34],
    [30, 2, 27]
  ].slice(0, spoons)) {
    for (let i = 0; i < 3; i++) bowl.line('573858', x + i - 1, start, end + i - 1, 21);
    bowl.line('ede1f5', x, start, end, 21);
    bowl.ellipse(x, start, 2, 2, '835f88').ellipse(x, start, 1, 1, cream);
  }
  for (const [x, y] of [
    [18, 17],
    [29, 17],
    [23, 21]
  ]) {
    bowl.ellipse(x, y, 5, 4, 'a34c37').ellipse(x, y - 1, 4, 3, 'f89553');
    bowl.ellipse(x - 1, y - 2, 2, 1, 'ffe496');
  }
  for (const [x, y] of [
    [11, 21],
    [16, 23],
    [32, 21],
    [22, 14],
    [30, 24]
  ]) {
    bowl.rect(x, y, 3, 2, '477045').rect(x + 1, y, 2, 1, 'a3d54d');
  }
  bowl.line('d53955', 21, 30, 23, 29, 24, 30, 25, 29, 27, 30, 24, 33, 21, 30).rect(23, 30, 3, 2, berry);
  return bowl.stroke(ink);
}

function glowBug() {
  const a = new Sprite(48, 40);
  for (const d of [-1, 1]) {
    a.ellipse(23 + d * 11, 14, 8, 6, '37857d').ellipse(23 + d * 11, 13, 7, 5, '97f6da');
    a.ellipse(23 + d * 13, 11, 3, 2, cream);
    a.line(ink, 23 + d * 4, 13, 23 + d * 5, 6, 23 + d * 8, 5);
    a.ellipse(23 + d * 8, 5, 2, 2, gold);
  }
  a.ellipse(23, 26, 10, 10, 'f07b44').ellipse(23, 26, 9, 8, gold);
  a.ellipse(23, 28, 6, 5, 'fbf772').ellipse(21, 29, 3, 2, cream);
  a.ellipse(23, 17, 11, 8, '344566').ellipse(23, 16, 9, 7, '486593');
  for (const x of [19, 27]) a.ellipse(x, 16, 1.5, 2, ink).set(x, 15, cream);
  a.line(cream, 22, 19, 23, 20, 24, 19);
  return a.stroke(ink).stroke(cream, 1, true);
}

soup(2).register('bakso');
soup(3).register('tiga-sendok');
for (const [item, x, y] of [
  ['bakso', -1, -2],
  ['tiga-sendok', -1, -2],
  ['lampion', 6, -2]
]) {
  new Sprite(48, 40)
    .stamp(drawings[item], x, y)
    .stroke(cream, 1, true)
    .register('stempel-' + item);
}
glowBug().register('stempel-kunang');
