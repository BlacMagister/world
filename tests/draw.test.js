import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { drawings, styles } from '../public/draw/pixels.js';
import { typeface } from '../public/draw/type.js';
import { randomStream } from '../public/draw/brush.js';
import { storyLetter } from '../public/story.js';
import '../public/draw/boat.js';
import '../public/draw/cast.js';
import '../public/draw/interface.js';
import '../public/draw/stationery.js';
import '../public/draw/title.js';

const base = new URL('../public/', import.meta.url);
const read = file => readFileSync(new URL(file, base), 'utf8');

test('runtime sprites have painted pixels and every card, button and frame can be drawn', () => {
  for (const [name, tile] of Object.entries(drawings)) {
    assert.equal(tile.p.length, tile.w * tile.h, name);
    const colors = new Set(tile.p.filter(Boolean));
    assert.ok(colors.size > 0, name);
    for (const color of colors) assert.match(color, /^[0-9a-f]{6}$/i, name);
  }
  for (const [, name] of read('index.html').matchAll(/data-art="(.*?)"/g)) assert.ok(drawings[name], name);
  for (const name of styles) assert.ok(drawings[name], name);
  for (const [, name] of (read('style.css') + read('episode.css')).matchAll(/var\(--art-([\w-]+)\)/g)) {
    assert.ok(styles.includes(name), name);
  }
  for (const place of [0, 1])
    for (const when of [0, 1])
      for (const i of [0, 1, 2]) {
        const { stamp } = storyLetter({ place, when }, i);
        assert.ok(drawings['stempel-' + stamp], stamp);
      }
});

test('the static build contains code-drawn art and generated audio only', () => {
  for (const path of readdirSync(base, { recursive: true, withFileTypes: true })) {
    if (path.isFile()) assert.match(path.name, /\.(css|html|js|txt)$/);
  }
});

test('Sampan builds a complete and aligned TrueType directory in memory', () => {
  const buffer = typeface();
  const view = new DataView(buffer);
  const count = view.getUint16(4);
  assert.equal(view.getUint32(0), 0x10000);
  const tables = {};
  for (let i = 0; i < count; i++) {
    const start = 12 + i * 16;
    const name = new TextDecoder().decode(buffer.slice(start, start + 4));
    const offset = view.getUint32(start + 8);
    const size = view.getUint32(start + 12);
    assert.equal(offset % 4, 0);
    assert.ok(offset >= 12 + count * 16 && offset + size <= buffer.byteLength, name);
    tables[name] = { offset, size };
  }
  const glyphs = view.getUint16(tables.maxp.offset + 4);
  assert.ok(glyphs >= 90);
  assert.equal(tables.loca.size, (glyphs + 1) * 4);
  assert.equal(tables.hmtx.size, glyphs * 4);
  assert.equal(view.getUint32(tables.loca.offset + 4 * glyphs), tables.glyf.size);
});

test('redrawing the shore does not change its pattern or consume game randomness', () => {
  const flowers = randomStream(27);
  const other = randomStream(18);
  const replay = randomStream(27);
  for (let i = 0; i < 120; i++) {
    other();
    assert.equal(flowers(1000), replay(1000));
  }
});
