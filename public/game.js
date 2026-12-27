// Distances are in CSS pixels and angles in radians, clockwise from north.
const clamp = (x, low, high) => Math.max(low, Math.min(x, high));
const approach = (value, goal, rate, dt) => value + (goal - value) * (1 - Math.exp(-rate * dt));
const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
export const GOAL = 3;

export function arena(width, height, hudBottom, controlsTop) {
  const size = Math.min(width * .215, height * .163, 175);
  const edge = Math.max(width * .112, size * .82);
  const top = Math.max(height * .21, hudBottom + size * .55);
  const bottom = Math.min(height * .81, controlsTop - size * .55);
  return {
    size, left: edge, top,
    width: width - 2 * edge,
    height: Math.max(1, bottom - top),
    speed: Math.hypot(width, height) * .117
  };
}

export function newRound(bounds, random = Math.random) {
  const far = .84 + random() * .12;
  const other = .04 + random() * .12;
  const flip = random() < .5;
  return {
    bounds,
    x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height * .91,
    vx: 0, vy: 0, angle: 0, turn: 0,
    route: [
      [.5, .09],
      [flip ? far : other, .54 + random() * .34],
      [flip ? other : far, .12 + random() * .28]
    ],
    count: 0, moored: false, readyToOpen: false, charge: 0, wait: 0,
    elapsed: 0, moving: false, bumps: 0, lastBump: -1, rotation: 0
  };
}

export function resize(round, bounds) {
  const old = round.bounds;
  round.x = bounds.left + (round.x - old.left) * bounds.width / old.width;
  round.y = bounds.top + (round.y - old.top) * bounds.height / old.height;
  round.vx *= bounds.speed / old.speed;
  round.vy *= bounds.speed / old.speed;
  round.bounds = bounds;
  if (round.moored) {
    const point = target(round);
    const direction = Math.atan2(round.y - point.y, round.x - point.x);
    const radius = bounds.size * .85;
    round.x = clamp(point.x + Math.cos(direction) * radius, bounds.left, bounds.left + bounds.width);
    round.y = clamp(point.y + Math.sin(direction) * radius, bounds.top, bounds.top + bounds.height);
  }
}

export function target(round) {
  const { bounds, route, count } = round;
  if (count >= GOAL) return null;
  const [x, y] = route[count];
  return { x: bounds.left + bounds.width * x, y: bounds.top + bounds.height * y };
}

function headingError(s, point) {
  return wrap(Math.atan2(point.x - s.x, s.y - point.y) - s.angle);
}

// One cat lets go to reach for the note while the other steadies the boat.
// At the last note both must put down their oars before breaking the seal.
export function pickup(s) {
  if (!s.moored) return null;
  if (s.count === 0) return { left: false, right: true };
  if (s.count === 1) return { left: true, right: false };
  return { left: s.readyToOpen, right: s.readyToOpen };
}

export function hint(s, touch) {
  if (s.count === GOAL) return 'Suratnya lengkap!';
  if (s.wait > 0) return s.count === 1 ? 'Oyen dapat satu!' : 'Mochi juga dapat!';
  if (s.moored) {
    if (s.count === 0) return 'Oyen ambil surat, Mochi jaga perahu!';
    if (s.count === 1) return 'Mochi ambil surat, Oyen jaga perahu!';
    return s.readyToOpen ? 'Tahan berdua sampai hati penuh!' : 'Lepas kedua dayung dulu!';
  }
  const error = headingError(s, target(s));
  if (Math.abs(error) < .28) {
    if (!s.moving) return touch ? 'Tahan Oyen dan Mochi untuk maju' : 'Tahan A + L untuk maju';
    return 'Lurus! Tahan berdua';
  }
  if (error > 0) return touch ? 'Tahan Oyen saja untuk belok kanan' : 'Tahan A saja untuk belok kanan';
  return touch ? 'Tahan Mochi saja untuk belok kiri' : 'Tahan L saja untuk belok kiri';
}

// A single paddle yaws the boat. The other cancels the torque. Near the
// correct bearing, gentle assistance compensates for reaction time on touch.
export function step(s, input, dt) {
  const { left, right } = input;
  const both = left && right;
  const { bounds } = s;
  s.moving ||= left || right;
  if (s.moving) s.elapsed += dt;
  s.wait = Math.max(0, s.wait - dt);
  if (s.count === GOAL || s.wait > 0) return;
  const point = target(s);

  if (s.moored) {
    if (s.count === GOAL - 1 && !left && !right) s.readyToOpen = true;
    const expected = pickup(s);
    const correct = left === expected.left && right === expected.right;
    s.charge = clamp(s.charge + dt * (correct ? 1 : -1.5), 0, 1);
    if (s.charge === 1) {
      s.moored = false;
      s.charge = 0;
      s.count++;
      s.wait = s.count === GOAL ? 1.15 : .85;
      return { type: 'found', ...point };
    }
    return;
  }

  const error = headingError(s, point);
  const steering = Number(left) - Number(right);
  const assist = both && Math.abs(error) < .39 ? error * 3.6 : 0;
  const turnRate = Math.abs(error) < .53 ? 1.12 : 1.91;
  s.turn = approach(s.turn, steering * turnRate + assist, steering ? 9 : 15, dt);
  s.angle = wrap(s.angle + s.turn * dt);
  s.rotation += Math.abs(s.turn) * dt;

  const power = both ? 1 : steering ? .29 : 0;
  const speed = bounds.speed * power;
  s.vx = approach(s.vx, speed * Math.sin(s.angle), 5, dt);
  s.vy = approach(s.vy, -speed * Math.cos(s.angle), 5, dt);
  s.x += s.vx * dt;
  s.y += s.vy * dt;

  if (Math.hypot(s.x - point.x, s.y - point.y) <= bounds.size * .89) {
    s.moored = true;
    s.turn = s.vx = s.vy = 0;
    return { type: 'dock', ...point };
  }

  const x = clamp(s.x, bounds.left, bounds.left + bounds.width);
  const y = clamp(s.y, bounds.top, bounds.top + bounds.height);
  if (x !== s.x || y !== s.y) {
    if (x !== s.x) {
      s.vx *= -.4;
      if (s.vx * Math.sin(s.angle) < 0) s.angle = -s.angle;
    }
    if (y !== s.y) {
      s.vy *= -.4;
      if (s.vy * Math.cos(s.angle) > 0) s.angle = wrap(Math.PI - s.angle);
    }
    s.x = x;
    s.y = y;
    if (s.elapsed - s.lastBump > .5) {
      s.bumps++;
      s.lastBump = s.elapsed;
      return { type: 'bump', x, y };
    }
  }
}

export function letter(s) {
  if (s.bumps) {
    const times = s.bumps === 1 ? 'sekali' : s.bumps + ' kali';
    return 'Tadi kita nabrak tepi telaga ' + times + '. Yang pertama itu aku sengaja. Biar kamu duduk di sebelahku sedikit lebih lama.';
  }
  if (s.rotation > Math.PI * 3) {
    return 'Kita muter-muter cari surat ini. Padahal dari awal, tempat yang paling aku suka sudah ketemu. Di sebelahmu.';
  }
  if (s.elapsed > 35) {
    return 'Katanya, kalau sudah sore harus pulang. Tapi kalau kamu yang pegang dayung satunya, boleh pura-pura lupa jalan pulang?';
  }
  return 'Tahu kenapa aku pilih perahu sekecil ini? Biar waktu kita pura-pura lihat bintang, bahuku bisa nyenggol bahumu.';
}
