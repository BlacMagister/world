import { Sprite } from './pixels.js';
const ink = '301635',
  wood = '71313a',
  cut = '542239';
const W = 224,
  H = 106;
function heart() {
  const a = new Sprite(19, 18);
  a.rows(
    2,
    2,
    { d: 'cd2c59', p: 'ff5779', l: 'ff91a1', w: 'fff3d3', s: 'ec335e' },
    '  llll   llll  ',
    ' lwwppp lppppl ',
    'lwppppplppppppl',
    'lwppppppppppppp',
    'lpppppppppppppp',
    'pppppppppppppps',
    ' pppppppppppps ',
    ' pppppppppppsd ',
    '  pppppppppsd  ',
    '   pppppppsd   ',
    '    pppppsd    ',
    '     pppsd     ',
    '      psd      ',
    '       d       '
  );
  return a.stroke('8c2649').stroke(ink);
}
function hull() {
  const a = new Sprite(W, H);
  // Wide gunwale and warm highlights
  a.poly(wood, 38, 53, 45, 70, 56, 83, 65, 88, 77, 91, 96, 93, 112, 93, 112, 61, 61, 58);
  a.poly('a14036', 40, 56, 46, 70, 59, 84, 73, 89, 98, 91, 112, 91, 112, 61, 70, 58);
  a.poly('e47636', 39, 55, 44, 65, 62, 80, 72, 86, 96, 89, 112, 89, 112, 61);
  a.poly('ca5429', 43, 60, 48, 71, 62, 83, 75, 88, 109, 91, 112, 91, 112, 86, 79, 85, 64, 79);
  a.line('f19145', 55, 75, 65, 78, 87, 81, 112, 81);
  a.line(wood, 54, 78, 70, 83, 90, 85, 112, 85);
  a.line('f88c3b', 57, 79, 73, 84, 91, 86, 112, 86);
  a.line('853336', 47, 68, 60, 72, 84, 75, 112, 76);
  a.line('ffe28a', 48, 69, 66, 74, 87, 76, 112, 77);
  a.poly('a34032', 40, 59, 43, 65, 61, 69, 78, 70, 112, 71, 112, 67);
  a.line('fb9b45', 62, 76, 73, 77, 84, 77);
  a.line('f9a748', 71, 71, 86, 72, 99, 72);
  a.line('b34a2e', 75, 72, 94, 74, 100, 74);
  a.line('b14c29', 78, 81, 90, 82, 112, 82);
  a.line('a8432c', 80, 88, 94, 89, 111, 89);
  a.line('ffa342', 92, 87, 109, 87);
  a.poly('a45135', 37, 52, 57, 56, 83, 59, 112, 60, 112, 68, 84, 67, 60, 65, 38, 60);
  a.poly('ffae44', 38, 52, 57, 56, 83, 59, 112, 60, 112, 66, 84, 65, 60, 63, 38, 58);
  a.line('ffd578', 38, 55, 64, 60, 86, 62, 112, 63);
  a.line('fff4af', 38, 53, 59, 57, 86, 60, 112, 61);
  a.line('fff7c6', 43, 54, 47, 55).box(74, 60, 80, 60, 'fff7c6').box(95, 62, 104, 62, 'fff7c6');
  a.line(cut, 38, 59, 55, 63, 82, 66, 112, 67);
  // Pegs, nails and bindings
  for (const [x, y] of [
    [81, 71],
    [74, 79],
    [92, 81],
    [103, 72]
  ]) {
    a.ellipse(x, y, 1.6, 1.6, wood)
      .set(x, y - 1, 'ffc763')
      .set(x, y, 'ffb64d');
  }
  a.poly('793539', 58, 62, 62, 63, 74, 89, 69, 88);
  a.poly('a74428', 59, 62, 61, 62, 73, 88, 70, 87);
  a.line('ff973a', 61, 67, 67, 80);
  a.both();
  let h = a.stroke(ink, 2);
  // Heart crest
  const emblem = new Sprite(26, 24);
  emblem
    .ellipse(12.5, 11, 12, 11, wood)
    .ellipse(12.5, 11, 11, 10, 'ffc45b')
    .ellipse(12.5, 11, 10, 9, 'ffe88a')
    .ellipse(12.5, 11, 9, 8, '864337');
  emblem.stamp(heart(), 4, 3);
  h.stamp(emblem.stroke(ink), 99, 64);
  return h;
}
function back() {
  const a = new Sprite(W, H);
  a.poly('763033', 38, 53, 52, 49, 75, 46, 112, 46, 112, 65, 47, 61);
  a.line('f28a31', 39, 53, 54, 49, 73, 47, 112, 47);
  a.line('ffcc56', 39, 54, 53, 50, 75, 48, 112, 48);
  a.line('50203c', 44, 55, 59, 51, 76, 50, 112, 50);
  a.poly('55203a', 39, 55, 56, 54, 75, 52, 112, 52, 112, 62, 52, 59);
  return a.both().stroke(ink, 2);
}
function oar() {
  const a = new Sprite(82, 60);
  a.poly('a64528', 74, 2, 77, 6, 26, 40, 21, 36);
  a.line('ffd34f', 74, 2, 20, 37).line('ff992c', 75, 3, 21, 38).line('ffe083', 76, 3, 22, 38);
  a.poly('9d3a2e', 26, 30, 31, 37, 29, 42, 13, 55, 7, 55, 2, 48, 3, 44);
  a.poly('fb913a', 25, 31, 29, 36, 28, 40, 11, 53, 7, 53, 3, 47, 4, 44);
  a.poly('ffc456', 25, 31, 27, 34, 17, 39, 5, 49, 3, 46, 4, 44);
  a.line('ffef9a', 24, 32, 4, 45).line('db5424', 25, 36, 10, 48);
  a.line('e06528', 23, 40, 12, 49);
  a.line('ffc755', 25, 40, 14, 49);
  a.line(wood, 24, 31, 30, 39).line(wood, 26, 30, 32, 38);
  return a.stroke(wood).stroke(ink);
}
const trim = '783238';
function sampan() {
  const a = new Sprite(86, 106);
  a.poly('9c412b', 43, 2, 26, 12, 15, 23, 7, 36, 3, 49, 3, 72, 7, 86, 14, 97, 20, 102, 43, 103);
  a.poly('f5913a', 43, 2, 26, 12, 15, 23, 7, 36, 3, 49, 3, 69, 8, 85, 17, 96, 24, 98, 43, 99);
  a.poly('ffe089', 43, 2, 28, 12, 16, 23, 9, 36, 5, 50, 5, 69, 10, 84, 17, 93, 23, 96, 43, 97);
  a.poly(trim, 43, 8, 27, 18, 17, 29, 11, 41, 8, 51, 8, 71, 13, 82, 19, 90, 25, 93, 43, 93);
  a.poly('723033', 43, 12, 28, 22, 18, 34, 12, 49, 12, 70, 17, 82, 25, 89, 43, 89);
  a.poly('bd5b32', 43, 14, 28, 24, 20, 34, 14, 51, 14, 68, 19, 81, 25, 86, 43, 86);
  a.poly('e28239', 43, 18, 30, 26, 22, 36, 17, 51, 17, 68, 21, 79, 27, 84, 43, 84);
  a.poly('fda643', 43, 8, 26, 19, 20, 29, 43, 29);
  a.line('fff2ac', 43, 5, 26, 16, 19, 23);
  a.line('ffda65', 43, 11, 29, 20, 23, 27);
  a.line(trim, 21, 29, 43, 29, 43, 30, 21, 30);
  a.line(trim, 16, 42, 43, 42).line('ffbe51', 16, 43, 43, 43);
  a.line(trim, 14, 54, 43, 54).line('ffbe51', 14, 55, 43, 55);
  a.line(trim, 15, 66, 43, 66).line('ffbe51', 15, 67, 43, 67);
  a.line(trim, 18, 78, 43, 78).line('ffbe51', 18, 79, 43, 79);
  a.line('fffaac', 7, 49, 7, 67).line('b3512e', 7, 44, 8, 41);
  a.box(9, 60, 43, 72, '683039')
    .box(10, 60, 43, 69, 'ff9c38')
    .box(10, 60, 43, 62, 'ffdc66')
    .box(14, 67, 25, 67, 'de6328');
  a.ellipse(14, 65, 1.8, 1.8, trim).set(14, 64, 'ffe794');
  a.line('ffd669', 29, 81, 38, 81);
  // Bevels, planks and inlaid brass dots
  a.line('853434', 29, 31, 19, 41).line('ab4a26', 21, 44, 18, 51, 18, 53);
  a.line('ffe684', 43, 4, 30, 12, 22, 20);
  a.line('ffda7d', 26, 17, 19, 23, 14, 32, 9, 40);
  a.line('ffb655', 24, 32, 42, 32).line('a84a32', 24, 39, 38, 39);
  a.line('ffd876', 24, 33, 29, 33).line('ffa34a', 26, 36, 43, 36);
  a.line('a9482e', 33, 22, 23, 27, 30, 27);
  a.line('ffc453', 33, 22, 26, 26);
  a.line('bd5028', 21, 50, 34, 50).line('ffb449', 25, 47, 43, 47);
  a.line('ffbf5c', 18, 72, 21, 76, 43, 76).line('ad482d', 28, 73, 43, 73);
  a.line('ffaa4f', 33, 82, 43, 82);
  a.line('884331', 15, 82, 20, 89, 26, 92, 43, 92);
  a.line('ffb047', 26, 88, 37, 88);
  a.ellipse(28, 36, 2.5, 1.8, 'a94827').rect(27, 35, 3, 1, 'fc9f37').set(26, 36, 'ffdf87');
  for (const [x, y] of [
    [22, 40],
    [24, 26],
    [24, 80],
    [18, 49],
    [19, 76],
    [35, 94],
    [9, 74],
    [16, 29],
    [33, 11]
  ]) {
    a.rect(x - 1, y, 3, 2, '843832')
      .rect(x - 1, y - 1, 2, 2, 'ffb749')
      .set(x - 1, y - 1, 'fff8b4');
  }
  // Rope lashings wrap the rim
  for (const [x, y, d] of [
    [10, 30, 1],
    [5, 71, -1]
  ]) {
    for (let i = 0; i < 3; i++) {
      const t = y + i * 3;
      a.line('7d343a', x, t, x + 7, t + d * 3)
        .line('f59348', x, t - 1, x + 7, t + d * 3 - 1)
        .line('ffe68c', x, t - 2, x + 7, t + d * 3 - 2);
    }
  }
  a.line('fff4a9', 15, 87, 21, 92, 28, 94);
  a.both();
  a.box(41, 31, 42, 41, 'b6562e').box(43, 31, 44, 41, 'ffba4e');
  // Brass loop around the heart
  a.ellipse(42, 19, 11, 10, '783239').ellipse(42, 19, 10, 9, 'fff6be').ellipse(42, 19, 9, 8, 'ffba4c');
  return a.stroke('642433').stroke(ink).stamp(heart(), 33, 11);
}
function paddle(mochi) {
  const a = new Sprite(50, 20);
  a.box(13, 8, 47, 12, 'd2582a').box(13, 8, 47, 10, 'ffba4e').box(13, 8, 47, 8, 'fff3a6');
  a.poly('b24529', 3, 4, 19, 4, 24, 8, 24, 12, 19, 16, 3, 16, 2, 15, 2, 5);
  a.poly('f89a35', 3, 5, 19, 5, 23, 8, 23, 11, 19, 14, 3, 14);
  a.box(3, 5, 18, 7, 'ffd261').box(4, 5, 17, 5, 'ffec8f').box(7, 10, 24, 10, 'dc6728');
  a.line('ffe775', 4, 12, 11, 12).rect(14, 12, 5, 1, 'ffc351').rect(8, 8, 12, 1, 'f98930');
  a.line('b4452b', 3, 6, 3, 13);
  for (const x of [4, 6]) {
    a.rect(x, 5, 1, 10, mochi ? 'ca2859' : 'c9672a')
      .rect(x, 6, 1, 6, mochi ? 'ff8cad' : 'ffe895')
      .set(x, 5, 'fffecb');
  }
  a.rect(25, 8, 7, 5, '7b3844');
  for (let x = 25; x < 32; x += 2) {
    a.line(mochi ? 'ff5279' : 'fc962b', x, 7, x + 1, 12).line(mochi ? 'ffbac5' : 'ffeb85', x, 7, x, 9);
  }
  return a.stroke('632334').stroke(ink);
}

function paper() {
  const a = new Sprite(62, 50);
  a.poly('ffecd6', 12, 32, 29, 11, 50, 33);
  a.poly('ffa897', 12, 32, 29, 11, 25, 35);
  a.poly('fff9ed', 2, 22, 30, 33, 59, 22, 46, 44, 15, 44);
  a.poly('ffb095', 2, 22, 30, 33, 15, 44);
  a.poly('ffca9f', 30, 33, 59, 22, 46, 44);
  a.poly('ffe8c9', 2, 22, 30, 33, 20, 40);
  a.poly('fff8de', 30, 33, 59, 22, 42, 41);
  a.poly('fff3dc', 15, 44, 30, 33, 46, 44);
  a.line('b45b66', 4, 23, 30, 33, 57, 23).line('ea8787', 15, 43, 30, 33, 46, 43);
  a.line('ffe7bf', 16, 44, 45, 44);
  a.line('ffffff', 6, 25, 29, 34, 53, 26);
  a.line('ca5472', 29, 13, 29, 31);
  a.line('fffbee', 15, 28, 28, 13);
  const h = a.stroke('913051').stroke(ink);
  h.stamp(heart(), 20, 0);
  return h;
}

hull().register('lambung');
back().register('buritan');
oar().register('dayung');
heart().register('hati');
sampan().register('sampan');
paddle(false).register('kayuh');
paddle(true).register('kayuh-pita');
paper().register('surat');
