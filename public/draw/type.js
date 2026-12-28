// The display face uses a short grid per glyph. A digit is one row of a
// five-column bitmap in base 32. Bearing and width follow the drawn pixels.
const rows = {
  A: 'ehhvhhh',
  B: 'uhhuhhu',
  C: 'ehggghe',
  D: 'uhhhhhu',
  E: 'vgguggv',
  F: 'vgguggg',
  G: 'ehgnhhe',
  H: 'hhhvhhh',
  I: '7222227',
  J: '7222296',
  K: 'hikokih',
  L: 'ggggggv',
  M: 'hrrlhhh',
  N: 'hhpljhh',
  O: 'ehhhhhe',
  P: 'uhhuggg',
  Q: 'ehhhlid',
  R: 'uhhukih',
  S: 'fgge11u',
  T: 'v444444',
  U: 'hhhhhhe',
  V: 'hhhhha4',
  W: 'hhhllla',
  X: 'hha4ahh',
  Y: 'hha4444',
  Z: 'v1248gv',
  a: 'e1797',
  b: '888e99e',
  c: '78887',
  d: '1117997',
  e: '69f87',
  f: '344e444',
  g: '799716',
  h: '888e999',
  i: '1011111',
  j: '10111112',
  k: '889aca9',
  l: '2222221',
  m: 'qlllh',
  n: 'e9999',
  o: '69996',
  p: 'e99e88',
  q: '799711',
  r: 'bc888',
  s: '7861e',
  t: '44e4443',
  u: '99997',
  v: 'hhha4',
  w: 'hhlla',
  x: 'ha4ah',
  y: '999716',
  z: 'f124f',
  0: 'ehjlphe',
  1: '2622227',
  2: 'eh1248v',
  3: 'u11611u',
  4: '26aiv22',
  5: 'vggu11u',
  6: 'egguhhe',
  7: 'v124888',
  8: 'ehhehhe',
  9: 'ehhf11e',
  '.': '1',
  ',': '12',
  '!': '1111101',
  '?': 'eh12404',
  ':': '1001',
  ';': '10012',
  '-': '00700',
  '+': '02720',
  '/': '1124488',
  '·': '0100',
  '•': '02720',
  '…': 'l',
  '’': '3312000',
  "'": '1100000',
  '“': '5aa0000',
  '”': 'aa50000',
  '"': '5500000',
  '(': '1222221',
  ')': '2111112',
  '–': '00f00',
  '—': '00v00',
  '=': '07070',
  '&': '8kk8lid',
  '<': '0124210',
  '>': '0421240',
  '%': 'ho2483h',
  '[': '3222223',
  ']': '3111113',
  '#': 'aavavaa',
  _: 'v',
  '*': '0laeal0'
};
const ascii = text => Array.from(text, c => c.charCodeAt(0));
const u16 = (...words) => words.flatMap(n => [(n >> 8) & 255, n & 255]);
const u32 = (...ints) => ints.flatMap(n => u16(n >>> 16, n));
const zeros = n => Array(n).fill(0);
const pad = a => [...a, ...zeros((4 - (a.length % 4)) % 4)];
function sum(a) {
  const data = new DataView(Uint8Array.from(pad(a)).buffer);
  let value = 0;
  for (let i = 0; i < data.byteLength; i += 4) value = (value + data.getUint32(i)) >>> 0;
  return value;
}

// Use unhinted rectangle contours so all interface labels remain ordinary
// selectable, accessible text, including the ones updated during a round.
function glyph(c) {
  if (c === ' ') return { bytes: [], width: 284, bearing: 0 };
  const bits = Array.from(rows[c] || 'vhhhhhv', r => parseInt(r, 32));
  const columns = Math.floor(Math.log2(Math.max(...bits))) + 1;
  const descender = 'gjpqy,;'.includes(c) ? 1 : 0;
  const xs = [],
    ys = [];
  for (let i = 0; i < bits.length; i++) {
    const set = x => bits[i] & (1 << (columns - x - 1));
    for (let x = 0; x < columns; x++) {
      if (!set(x)) continue;
      const x0 = 26 + x * 74;
      while (x + 1 < columns && set(x + 1)) x++;
      const x1 = 26 + (x + 1) * 74 + 20;
      const y = (bits.length - i - 1 - descender) * 85;
      xs.push(x0, x1, x1, x0);
      ys.push(y + 96, y + 96, y, y);
    }
  }
  const n = xs.length / 4;
  const deltas = points => points.map((v, i) => v - (points[i - 1] || 0));
  const bytes = [
    ...u16(n, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)),
    ...u16(...Array.from({ length: n }, (_, i) => 4 * i + 3), 0),
    65,
    ...Array(xs.length - 1).fill(1),
    ...u16(...deltas(xs)),
    ...u16(...deltas(ys))
  ];
  return { bytes: pad(bytes), width: (columns + 1) * 74 + 9, bearing: Math.min(...xs) };
}

function mapping(codes) {
  const ends = [...codes, 65535],
    n = ends.length;
  const exponent = Math.floor(Math.log2(n)),
    range = 2 ** (1 + exponent);
  return [
    ...u16(0, 1, 3, 1),
    ...u32(12),
    ...u16(
      4,
      16 + n * 8,
      0,
      2 * n,
      range,
      exponent,
      2 * n - range,
      ...ends,
      0,
      ...ends,
      ...codes.map((v, i) => i + 1 - v),
      1
    ),
    ...zeros(n * 2)
  ];
}
function names() {
  const records = [],
    data = [];
  for (const [i, text] of [
    'Sampan',
    'Regular',
    'Sampan Regular',
    'Sampan',
    'Version 1.00',
    'Sampan-Regular'
  ].entries()) {
    records.push(...u16(3, 1, 1033, i + 1, text.length * 2, data.length));
    data.push(...u16(...ascii(text)));
  }
  return [...u16(0, 6, 6 + records.length), ...records, ...data];
}

export function typeface() {
  const chars = [' ', ...Object.keys(rows)].sort();
  const shapes = ['', ...chars].map(glyph);
  const offsets = [],
    body = [];
  for (const shape of shapes) {
    offsets.push(body.length);
    body.push(...shape.bytes);
  }
  offsets.push(body.length);
  const tables = {
    'OS/2': [
      ...u16(0, 368, 400, 5, 0, 600, 600, 0, 70, 600, 600, 0, 240, 50, 250, 0),
      ...zeros(10),
      ...u32(1, 0, 0, 0),
      ...ascii('SPRH'),
      ...u16(64, 32, chars.at(-1).charCodeAt(0), 800, -200, 0, 800, 200)
    ],
    cmap: mapping(chars.map(c => c.charCodeAt(0))),
    glyf: body,
    head: [
      ...u32(65536, 65536, 0, 0x5f0f3cf5),
      ...u16(3, 1000),
      ...u32(0, 3800000000, 0, 3800000000),
      ...u16(0, -100, 500, 700, 0, 8, 2, 1, 0)
    ],
    hhea: [...u32(65536), ...u16(800, -200, 0, 453, 0, 0, 450, 1, 0, 0, 0, 0, 0, 0, 0, shapes.length)],
    hmtx: shapes.flatMap(shape => u16(shape.width, shape.bearing)),
    loca: u32(...offsets),
    maxp: [...u32(65536), ...u16(shapes.length, 120, 30, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)],
    name: names(),
    post: [...u32(196608, 0), ...u16(-100, 50), ...zeros(20)]
  };
  const header = [...u32(65536), ...u16(10, 128, 3, 32)];
  const blocks = [];
  let adjust;
  for (const [key, contents] of Object.entries(tables)) {
    const offset = 172 + blocks.length;
    if (key === 'head') adjust = offset + 8;
    header.push(...ascii(key), ...u32(sum(contents), offset, contents.length));
    blocks.push(...pad(contents));
  }
  const data = Uint8Array.from([...header, ...blocks]);
  new DataView(data.buffer).setUint32(adjust, 0xb1b0afba - sum(data));
  return data.buffer;
}
