import { gradient, rect, oval, glow, line, randomStream, surface } from './brush.js';
import { wire, lantern, postOffice, pier, foodCart, bridge, train } from './village.js';
import { bank, canopy, reeds } from './plants.js';
import { paintSky, seas } from './sky.js';
import { sprites } from './pixels.js';

function water(g, w, h, start, theme) {
  const rng = randomStream(41);
  const depth = h - start;
  gradient(g, start, depth, seas[theme]);
  for (let i = 0; i < (w * depth) / 85; i++) {
    const x = rng(w),
      y = start + rng(depth),
      size = 2 + rng(19);
    rect(g, '#19115513', x, y, size, 2);
    rect(g, '#ffb07f14', x + 2, y - 1, size * 0.64);
    if (i % 4 === 0) rect(g, '#ffdcb325', x + 6, y + 2, size * 0.25);
  }
}

function flowers(g, x, y, scale, dir) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(scale * dir, scale);
  for (const [i, ox, oy, w] of [
    [5, -19, -14, 29],
    [5, 20, -9, 20],
    [4, -13, -23, 37]
  ]) {
    g.drawImage(sprites['telaga-sprites'], 48 * i, 0, 48, 40, ox, oy, w, w * 0.833);
  }
  g.restore();
}

function shore(w, h, theme, horizon) {
  const base = Math.round(h * horizon);
  const narrow = w / h < 1;
  const onLand = surface(w, h),
    g = surface(w, h),
    foreground = surface(w, h);
  const jade = theme === 'garden',
    market = theme === 'market';
  const towerX = Math.round(w * (narrow ? 0.075 : 0.134));
  const factor = narrow ? 0.74 : Math.min(1.18, w / 490);
  paintSky(onLand, w, base, theme);
  const vx = Math.floor(w * 0.58),
    vy = base - 23;
  bridge(onLand, vx, vy, w - vx);
  bank(onLand, w * 0.75, base, w * 0.28, 35, 28, jade);
  bank(onLand, 0, base, w * 0.29, 39, 54, jade);
  const right = Math.round(w * (narrow ? 0.997 : 0.91));
  g.save();
  g.translate(towerX, base - 3);
  g.scale(factor, factor);
  if (market) foodCart(g, 0, 0);
  else postOffice(g, 0, 0, narrow, theme === 'dusk' ? -1 : ['past', 'future'].includes(theme) ? 0 : 1);
  g.restore();
  if (!narrow) {
    if (market) postOffice(g, right + 4, base - 3, true);
    else if (!jade) foodCart(g, right, base);
    else {
      for (let k = 0; k < 5; k++) {
        const lx = right + k * 12 - 22,
          ly = base - 30 - (k % 3) * 9;
        rect(g, '#16244b', lx, ly, 2, base - ly);
        lantern(g, lx, ly, 4, true);
      }
    }
  }
  const end = Math.round(w * 0.26);
  rect(g, '#21163d', end, base - 34, 3, 37);
  rect(g, '#ad6354', end + 2, base - 34, 1, 34);
  wire(g, towerX + 19 * factor, base - 32, end, base - 32, narrow ? 3 : 6, 8);
  wire(g, w - end + 2, base - 36, right - 7, base - 35, narrow ? 5 : 8, 11);
  rect(g, '#23173e', w - end, base - 39, 3, 42);
  line(g, '#261637', w - end - 9, base - 38, w - end + 2, base - 38);
  line(g, '#261637', w - end - 7, base - 38, w - end - 7, base - 31);
  lantern(g, w - end - 7, base - 28, 4, jade);
  if (theme === 'past' || theme === 'future') {
    // The two lamps on the old jetty mark the time of the delivered hour.
    lantern(g, end, base - 35, 5, theme === 'future');
  }
  onLand.drawImage(g.canvas, 0, 0);
  water(g, w, h, base, theme);
  onLand.drawImage(g.canvas, 0, base, w, h - base, 0, base, w, h - base);
  pier(foreground, 0, base + 3, end + 6, 1, true);
  pier(foreground, w, base + 3, end + 6, -1);
  canopy(foreground, w, Math.round(h * 0.155), Math.min(144, w * 0.245), Math.floor(h * 0.22), -1, 40, jade);
  canopy(foreground, 0, Math.floor(h * 0.116), Math.min(77, w * 0.126), 38, 1, 82, jade, false);
  bottom(foreground, w, h, jade);
  return { onLand, foreground, base, vx, vy };
}

function bottom(g, w, h, jade) {
  for (const d of [-1, 1]) {
    const x = d === 1 ? 0 : w;
    const p = Math.min(w * 0.14, 72);
    flowers(g, x + p * d, h * 0.938, w < 300 ? 0.7 : 1, d);
    flowers(g, x + Math.min(w * 0.26, 123) * d, h * 0.9, w < 300 ? 0.55 : 0.88, d);
    for (let j = 0; j < 5; j++) {
      const xx = x + d * (p * 0.14 + j * 6);
      oval(g, '#110d2b', xx, h - 3, 13, 6 + (j % 3));
      oval(g, '#361f56', xx, h - 4, 12, 4 + (j % 3));
      rect(g, '#965278', xx + 2, h - 9, 5);
    }
    reeds(g, x, h - 6, d, d + 48, jade);
    reeds(g, x, h - 28, d, d + 116, jade);
  }
}

function overhead(w, h, theme) {
  const base = surface(w, h),
    front = surface(w, h);
  const jade = theme === 'garden';
  const wide = w > h;
  const rng = randomStream(57);
  water(base, w, h, 0, theme);
  // A shaded central channel keeps the letter and boat in focus.
  gradient(base, 0, h, ['#180c4b2b', '#18165798', '#13124d6a', '#1d104831']);
  glow(base, jade ? '#62d9cd44' : '#ff577142', w * 0.5, 0, h * 0.56);
  const margin = Math.round(Math.min(w * 0.083, 55));
  for (let j = 0; j < w * 0.8; j++) {
    const d = rng(2) ? 1 : -1;
    const z = rng() * rng() * 0.23;
    const x = w * (0.5 + d * Math.min(0.44, z + rng() * 0.08));
    const y = Math.floor(rng() ** 2 * h * 0.36);
    const p = 1 - y / (h * 0.36);
    rect(base, jade ? '#a4ffe46a' : '#ffb5656a', x, y, p * (3 + rng(15)));
  }
  for (const dir of [-1, 1]) {
    const x = dir === 1 ? 0 : w;
    for (let j = 0; j < h * 0.68; j++) {
      const y = rng(h);
      const f = Math.max(0, Math.abs(y / h - 0.5) * 2 - 0.47);
      const m = margin * (0.04 + f * 1.3 + 0.07 * Math.sin(y * 0.09)) * (0.6 + rng() * 0.57);
      const r = 1 + rng(8);
      if (m < 1) continue;
      oval(front, '#151441', x + dir * m, y, r, r * 0.85);
      oval(front, jade ? '#1b3557' : '#342052', x + dir * m, y - 2, r - 1, r * 0.64);
      rect(front, jade ? '#437078' : '#6e3d76', x + dir * m - 1, y - r * 0.56 - 2, 4);
    }
    canopy(front, x, Math.floor(h * 0.15), Math.min(w * 0.148, 85), 55, dir, dir + 47, jade, dir === -1);
    for (let j = 0; j < 5; j++) {
      const y = [0.19, 0.3, 0.61, 0.81, 0.89][j] * h;
      const xx = x + dir * margin * (0.45 + Math.abs(y / h - 0.5));
      flowers(front, xx, y, wide ? 0.68 : 0.5, dir);
    }
  }
  const side = theme === 'garden' ? -1 : 1;
  const baseX = side < 0 ? w : 0;
  const baseY = Math.round(h * 0.47);
  pier(front, baseX, baseY, margin + 3, side, true);
  rect(front, '#251638', baseX + side * (margin - 7), baseY - 35, 3, 32);
  line(
    front,
    '#251638',
    baseX + side * (margin - 8),
    baseY - 35,
    baseX + side * (margin + 6),
    baseY - 35,
    baseX + side * (margin + 6),
    baseY - 29
  );
  lantern(front, baseX + side * (margin + 6), baseY - 25, 4, jade);
  if (theme === 'market') {
    front.save();
    front.translate(2, baseY - 8);
    front.scale(0.69, 0.69);
    foodCart(front, 0, 0);
    front.restore();
  }
  bottom(front, w, h, jade);
  return { onLand: base, foreground: front };
}

function animate(g, scene, theme, t) {
  const { onLand, foreground, base, vx, vy } = scene;
  const { width: w, height: h } = g.canvas;
  g.drawImage(onLand.canvas, 0, 0);
  if (base) {
    // Reflect the code-drawn skyline one row at a time with moving wave facets.
    const depth = Math.min(h - base, Math.ceil(0.53 * h));
    const scale = Math.min(0.88, (base - 1) / depth);
    for (let j = 0; j < depth; j++) {
      const shift = Math.round((1.3 + j * 0.04) * Math.sin(j * 2.5 + t * 1.5) + 2 * Math.cos(j * 0.7 - t * 2.4));
      g.globalAlpha = (0.53 - j / h) * (0.75 + 0.25 * Math.cos(j * 2.65));
      g.drawImage(onLand.canvas, 0, base - 1 - Math.floor(j * scale), w, 1, shift, base + j, w, 1);
    }
    g.globalAlpha = 1;
    const tx = Math.round(w + 88 - ((t * 16 + 75) % (w * 0.47 + 186)));
    g.save();
    g.beginPath();
    g.rect(vx, vy - 13, w * 0.218, 13);
    g.clip();
    train(g, tx, vy - 2);
    g.restore();
    const rng = randomStream(418);
    for (let i = 0; i < w * 1.2; i++) {
      const x = rng(w),
        y = base + rng(h - base),
        m = Math.sin(3 * i + t * 1.8);
      const hot =
        Math.abs(x / w - 0.5) < 0.08 || Math.abs(x / w - 0.144) < 0.045 || Math.abs(x / w - 0.906) < 0.045;
      g.globalAlpha = (0.53 + m * 0.43) * (hot ? 0.97 : 0.47);
      rect(g, hot ? (i % 2 ? '#ffd484' : '#ff8871') : i % 2 ? '#c17eef' : '#8566cd', x + m * 3, y, 1 + rng(14));
    }
    g.globalAlpha = 1;
    if (theme === 'past') {
      for (let i = 0; i < 105; i++) {
        const y = (rng(h) + t * 100) % h,
          x = rng(w) - y * 0.09;
        line(g, '#f5dcff56', x, y, x - 1, y + 4);
      }
    }
  }
  g.drawImage(foreground.canvas, 0, 0);
}

export function makeWorld(canvas) {
  let key = '',
    g,
    scene,
    lastFrame = -1;
  return (width, height, theme, overheadView, t, horizon = 0.548) => {
    const frame = Math.floor(t * 15);
    const aspect = width / height;
    const h = Math.min(484, Math.max(292, Math.round(308 + 112 * (1.55 - aspect))));
    const w = Math.max(174, Math.min(1024, Math.round(h * aspect)));
    const next = [theme, overheadView, w, h, horizon].join('/');
    if (key !== next) {
      key = next;
      canvas.width = w;
      canvas.height = h;
      g = canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      scene = (overheadView ? overhead : shore)(w, h, theme, horizon);
    } else if (frame === lastFrame) return;
    lastFrame = frame;
    animate(g, scene, theme, t);
  };
}
