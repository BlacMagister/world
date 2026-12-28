// Rasterise on the small, integer grid of the world, then scale it once in CSS.
// All randomness used for scenery is local, repeatable and independent of play.
export function randomStream(seed) {
  let state = seed;
  return n => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return n ? Math.floor((state / 4294967296) * n) : state / 4294967296;
  };
}

export function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

const round = Math.round;
export function rect(g, c, x, y, width = 1, height = 1) {
  g.fillStyle = c;
  g.fillRect(round(x), round(y), round(width), round(height));
}
export function line(g, color, ...points) {
  let [x, y] = points;
  g.fillStyle = color;
  for (let i = 2; i < points.length; i += 2) {
    const a = points[i],
      b = points[i + 1];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(a - x), Math.abs(b - y))));
    for (let j = 0; j <= n; j++) {
      g.fillRect(round(x + ((a - x) * j) / n), round(y + ((b - y) * j) / n), 1, 1);
    }
    x = a;
    y = b;
  }
}

export function oval(g, color, x, y, rx, ry = rx) {
  g.fillStyle = color;
  for (let dy = -Math.floor(ry); dy <= ry; dy++) {
    const dx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)));
    g.fillRect(round(x) - dx, round(y) + dy, 2 * dx + 1, 1);
  }
}

export function glow(g, color, x, y, size) {
  const fill = g.createRadialGradient(x, y, 0, x, y, size);
  fill.addColorStop(0, color);
  fill.addColorStop(1, color.slice(0, 7) + '00');
  rect(g, fill, x - size, y - size, size * 2, size * 2);
}
export function gradient(g, top, height, stops) {
  const fill = g.createLinearGradient(0, top, 0, top + height);
  stops.forEach((c, i) => fill.addColorStop(i / (stops.length - 1), c));
  rect(g, fill, 0, top, g.canvas.width, height);
}

// A pixel sign on a building, independent of fonts installed on the device.
const lettering = {
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  5: ['11111', '10000', '10000', '11110', '00001', '10001', '01110']
};
export function sign(g, message, x, y, color = '#fff5b1') {
  for (const letter of message) {
    lettering[letter].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '1') rect(g, color, x + i, y + j);
    });
    x += 6;
  }
}
