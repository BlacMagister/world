// Each sprite is built on a tiny transparent grid. The same definitions
// paint the live canvas, interface elements and the CSS nine-slice frames.
export const drawings = Object.create(null);
export const sprites = Object.create(null);
export const icons = Object.create(null);

export const styles = ['oyen', 'mochi', 'merah', 'ungu', 'jingga', 'kertas', 'bintang', 'serat', 'hati', 'kanan'];

export function mount() {
  for (const [name, image] of Object.entries(drawings)) {
    const canvas = document.createElement('canvas');
    canvas.width = image.w;
    canvas.height = image.h;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(canvas.width, canvas.height);
    const data = pixels.data;
    image.p.forEach((color, i) => {
      if (!color) return;
      const n = parseInt(color, 16);
      data[4 * i] = n >> 16;
      data[4 * i + 1] = (n >> 8) & 255;
      data[4 * i + 2] = n & 255;
      data[4 * i + 3] = 255;
    });
    ctx.putImageData(pixels, 0, 0);
    sprites[name] = canvas;
  }
  for (const element of document.querySelectorAll('img[data-art]')) {
    element.src = icon(element.dataset.art);
  }
  for (const name of styles) {
    document.documentElement.style.setProperty('--art-' + name, 'url(' + icon(name) + ')');
  }
  document.querySelector('link[rel=icon]').href = icon('hati');
}

export function icon(name) {
  return (icons[name] ??= sprites[name].toDataURL());
}

export class Sprite {
  constructor(width, height) {
    this.w = width;
    this.h = height;
    this.p = new Array(width * height).fill(null);
  }
  register(name) {
    drawings[name] = this;
  }
  get(x, y) {
    if (x >= 0 && x < this.w && y >= 0 && y < this.h) return this.p[y * this.w + x];
    return null;
  }
  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.p[y * this.w + x] = c;
    return this;
  }
  rect(x, y, w, h, c) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) this.set(x + i, y + j, c);
    return this;
  }
  box(x1, y1, x2, y2, c) {
    return this.rect(x1, y1, 1 + x2 - x1, 1 + y2 - y1, c);
  }
  ellipse(x, y, rx, ry, c) {
    for (let i = Math.floor(x - rx); i <= x + rx; i++)
      for (let j = Math.floor(y - ry); j <= y + ry; j++)
        if (((i - x) / rx) ** 2 + ((j - y) / ry) ** 2 <= 1) this.set(i, j, c);
    return this;
  }
  line(c, ...list) {
    let [x, y] = list;
    for (let i = 2; i < list.length; i += 2) {
      const a = list[i],
        b = list[i + 1],
        n = Math.max(Math.abs(x - a), Math.abs(y - b), 1);
      for (let j = 0; j <= n; j++) this.set(x + ((a - x) * j) / n, y + ((b - y) * j) / n, c);
      [x, y] = [a, b];
    }
    return this;
  }
  poly(c, ...list) {
    const pts = [];
    for (let i = 0; i < list.length; i += 2) pts.push([list[i], list[i + 1]]);
    for (let y = Math.min(...pts.map(p => p[1])); y <= Math.max(...pts.map(p => p[1])); y++) {
      const edge = [];
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i],
          [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) edge.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
      edge.sort((a, b) => a - b);
      for (let i = 0; i < edge.length; i += 2) this.line(c, edge[i], y, edge[i + 1], y);
    }
    this.line(c, ...list, ...list.slice(0, 2));
    return this;
  }
  map(fun) {
    const a = new Sprite(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) a.set(x, y, fun(this.get(x, y), x, y, this));
    return a;
  }
  stamp(s, x = 0, y = 0, tint = null, mirror = false) {
    for (let i = 0; i < s.w; i++)
      for (let j = 0; j < s.h; j++) {
        const c = s.get(i, j);
        if (c) this.set(x + (mirror ? s.w - 1 - i : i), y + j, tint || c);
      }
    return this;
  }
  mirror() {
    return new Sprite(this.w, this.h).stamp(this, 0, 0, null, true);
  }
  both() {
    return this.stamp(this.mirror());
  }
  stroke(c, r = 1, diag = false) {
    const a = new Sprite(this.w, this.h);
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) if (diag || i * i + j * j <= (r + 0.2) ** 2) a.stamp(this, i, j, c);
    return a.stamp(this);
  }
  rows(x, y, colors, ...rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) {
        const c = colors[rows[j][i]];
        if (c) this.set(x + i, y + j, c);
      }
    return this;
  }
}
