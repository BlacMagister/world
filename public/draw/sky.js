import { rect, line, oval, glow, gradient, randomStream } from './brush.js';

export const skies = {
  dusk: ['#140d48', '#36217e', '#763dbe', '#d266b9', '#ff9389', '#ffce86'],
  night: ['#080f37', '#171c63', '#31319e', '#7554c4', '#c782be', '#ffb493'],
  market: ['#23113a', '#4c225f', '#9e366c', '#e87064', '#ffa464', '#ffda8b'],
  garden: ['#061339', '#112155', '#1c4384', '#387b9a', '#78beb1', '#d5dfaa'],
  past: ['#201945', '#4c366f', '#82569b', '#af70ae', '#fa948f', '#fec995'],
  future: ['#140e47', '#453693', '#8775dc', '#f784b1', '#ffbd81', '#fff4a9']
};
export const seas = {
  dusk: ['#dc668a', '#884da5', '#4e3195', '#291e6e', '#100e44'],
  night: ['#9e6dc3', '#5540b4', '#322685', '#211966', '#0e113d'],
  market: ['#fca166', '#bf525d', '#893b70', '#491f53', '#170f35'],
  garden: ['#74c6b9', '#2d7997', '#14507e', '#14295c', '#0a1739'],
  past: ['#db6fa0', '#94458b', '#62357c', '#371d5f', '#1b103c'],
  future: ['#ffd680', '#f47f82', '#ae519b', '#623484', '#201346']
};

function cloud(g, x, y, w, h, rng, dark) {
  const colors = dark
    ? ['#c982bf', '#8855af', '#6542a0', '#483790']
    : ['#ffb380', '#f88393', '#cd5b9a', '#833d91'];
  const humps = [];
  for (let i = 0; i < 8; i++)
    humps.push([
      x + (w * i) / 8,
      y - rng(4),
      w * (0.05 + rng() * 0.12),
      h * (0.16 + rng() * 0.72) * Math.sin((i + 0.4) * 0.39)
    ]);
  g.globalAlpha = 0.61;
  for (let k = 0; k < 3; k++) {
    for (const [xx, yy, rx, ry] of humps) {
      const b = yy - k;
      for (let j = 0; j <= ry; j++) {
        const r = Math.sqrt(1 - (j / ry) ** 2);
        rect(g, colors[k], xx - rx * r, b - j, rx * 2 * r + 1);
      }
    }
    rect(g, colors[k], x - 6, y - k, w + 13 + 2 * k, 1);
  }
  for (let j = 0; j < w * 0.25; j++) {
    const xx = x + rng(Math.floor(w)),
      yy = y + rng(9) - 5;
    rect(g, colors[rng(3)], xx, yy, 3 + rng(16));
  }
  g.globalAlpha = 1;
}
function ridge(g, w, bottom, top, amp, seed, c1, c2, trees) {
  const rng = randomStream(seed);
  let shake = 0;
  for (let i = 0; i < w; i++) {
    shake = Math.max(-4, Math.min(4, shake + rng(3) - 1));
    const y =
      top +
      amp *
        (0.38 * Math.sin(seed + i * 0.044) +
          0.41 * Math.cos(seed + i * 0.016) +
          0.21 * Math.sin(seed + i * 0.121)) +
      shake * 0.47;
    const height = bottom - Math.round(y);
    if (height < 1) continue;
    rect(g, c1, i, y, 1, height);
    if (!rng(2)) rect(g, c2, i, y + 1, 1, 2 + rng(4));
    if (trees && !rng(3)) {
      const h = 2 + rng(8);
      for (let j = 0; j < h; j++) {
        const r = Math.floor((j * h) / 34);
        rect(g, c1, i - r, y - h + j, 2 * r + 1);
      }
    }
  }
}

export function paintSky(g, w, h, theme) {
  const rng = randomStream(904);
  const dark = ['night', 'garden'].includes(theme);
  const sky = skies[theme];
  gradient(g, 0, h, sky);
  glow(g, sky[5] + '8f', w * 0.51, h, h * 0.55);
  for (let i = 0; i < w * 0.64; i++) {
    const x = rng(w),
      y = rng(Math.floor(h * 0.76));
    g.globalAlpha = (0.16 + rng() * 0.75) * (1 - (0.52 * y) / h);
    if (i % 14 === 0) {
      glow(g, '#ffd1807c', x, y, 6);
      rect(g, '#ffe3b2', x - 1, y, 3);
      rect(g, '#ffe3b2', x, y - 2, 1, 5);
    }
    rect(g, '#fffada', x, y);
  }
  g.globalAlpha = 1;
  const narrow = w / h < 1.55;
  const mx = Math.floor(w * (narrow ? 0.23 : 0.712)),
    my = Math.round(h * (narrow ? 0.765 : 0.57));
  const radius = Math.min(17, Math.round(w * 0.049));
  const moon = surfaceMoon(radius, theme === 'night' || theme === 'dusk' || theme === 'garden');
  glow(g, '#ffa76f69', mx, my, radius * 2.8);
  glow(g, '#ffcf9584', mx, my, radius * 1.53);
  g.drawImage(moon, mx - radius, my - radius);
  for (let i = 0; i < 13; i++) {
    const y = h * (0.605 + rng() * 0.32);
    cloud(g, rng(w + 80) - 66, y, 26 + rng(81), 8 + rng(20), rng, dark);
  }
  for (let i = 0; i < w * 0.24; i++) {
    const y = h * (0.55 + rng() * 0.42);
    rect(g, '#ffd0b044', rng(w), y, 5 + rng(23));
  }
  const pal = dark
    ? ['#413887', '#523f8a', '#2f2a6a', '#3e387d', '#1b1a4c', '#322862']
    : ['#97549d', '#b25a99', '#623982', '#83448d', '#372565', '#562f75'];
  ridge(g, w, h, h * 0.79, h * 0.08, 59, pal[0], pal[1], false);
  ridge(g, w, h, h * 0.87, h * 0.065, 23, pal[2], pal[3], true);
  ridge(g, w, h, h * 0.95, h * 0.04, 35, pal[4], pal[5], true);
  for (let x = 0; x < w; ) {
    const width = 4 + rng(9),
      height = 3 + rng(10);
    const color = rng(2) ? pal[4] : pal[5];
    if (!rng(4)) {
      x += width;
      continue;
    }
    const y = h - height;
    rect(g, color, x, y, width, height);
    for (let j = 1; j < 4; j++) rect(g, '#25194d', x + j - 1, y - j, width - j * 2 + 2);
    for (let yy = y + 1; yy < h - 1; yy += 4) {
      for (let xx = x + 1; xx < x + width - 1; xx += 3) {
        if (!rng(3)) continue;
        rect(g, rng(2) ? '#ffcd80' : '#ed8394', xx, yy, 1 + rng(2), 2);
        if (!rng(4)) glow(g, '#ff943c67', xx, yy, 5);
      }
    }
    x += width + rng(4);
  }
  rect(g, '#241b49', 0, h - 1, w);
}

function surfaceMoon(r, crescent) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2 * r + 1;
  const g = canvas.getContext('2d');
  oval(g, '#ffd18a', r, r, r);
  oval(g, '#fff4b5', r, r - 1, r - 1);
  if (crescent) {
    g.globalCompositeOperation = 'destination-out';
    oval(g, '#000000', r * 1.41, r * 0.68, r - 0.8);
  } else {
    rect(g, '#fffddd', r * 0.5, r * 0.5, r * 0.46, 2);
    rect(g, '#ffa665', r * 0.23, r * 1.62, r * 1.53, 1);
  }
  return canvas;
}
