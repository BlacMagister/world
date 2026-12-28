// The lake is decorative. Nothing in this layer can block an oar or a letter.
const tau = Math.PI * 2;
const wave = n => (Math.sin(n * 53.17) * 4721.25 % 1 + 1) % 1;
const ripples = Array.from({ length: 82 }, (_, i) => ({
  x: .08 + .84 * wave(i + 1.4), y: .1 + .8 * wave(i + 13),
  width: 4 + Math.round(wave(i + 31) * 18), phase: i * 7.85, rate: 1 + wave(i) * .8
}));

function waterLines(ctx, w, h, t, u) {
  // Short staggered bands of moonlight ripple out from the inlet.
  for (const r of ripples) {
    const k = Math.sin(r.phase + t * r.rate);
    const x = Math.round(w * r.x + 4 * u * k);
    const y = Math.round(h * r.y);
    const length = r.width * u;
    ctx.globalAlpha = .065 + .055 * k;
    ctx.fillStyle = '#a6afff';
    ctx.fillRect(x, y, length, u);
    ctx.fillRect(x - 4 * u, y - u, length * .45, u);
    ctx.fillStyle = '#ab70f9';
    ctx.fillRect(x + 3 * u, y + u, length * .7, u);
    ctx.fillStyle = '#110e68';
    ctx.fillRect(x + 2 * u, y + 2 * u, length, u);
  }
  for (let i = 1; i < 44; i++) {
    const y = i / 95;
    const k = Math.cos(t * 1.9 + 2.4 * i);
    const x = w * (.5 + (wave(i) - .5) * (.12 + .15 * y)) + k * 5 * u;
    const span = Math.round((4 + 20 * wave(i + 9) + k * 3) * u);
    ctx.globalAlpha = (.3 + k * .13) * (1 - 2 * y);
    ctx.fillStyle = i % 4 ? '#ff9ca3' : '#ffe795';
    ctx.fillRect(Math.round(x - span / 2), Math.round(y * h), span, u);
  }
  ctx.globalAlpha = 1;
}

function koi(ctx, atlas, w, h, t, u, i) {
  const phase = (i === 1 ? -1 : 1) * t * .21 + [1.4, 4, 1][i];
  const rx = w * (i === 1 ? .18 : .16);
  const ry = Math.min(h * .14, w * .2);
  const x = w * (i === 1 ? .66 : .31) + rx * Math.cos(phase);
  const y = h * (i === 1 ? .48 : .56) + ry * Math.sin(phase);
  const heading = Math.atan2(ry * Math.cos(phase), -rx * Math.sin(phase));
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(heading + (i === 1 ? Math.PI : 0) + Math.sin(t * 4 + i) * .07);
  const size = u * (i === 2 ? .55 : .77);
  ctx.scale(size, size);
  const frame = [0, 1, 2, 1][Math.floor(t * 5 + i) % 4] + (i === 2 ? 0 : 3);
  ctx.globalAlpha = .45 + .09 * Math.sin(phase * 2);
  ctx.drawImage(atlas, frame * 48, 40, 48, 40, -24, -20, 48, 40);
  ctx.restore();
}

function wildlife(ctx, atlas, heart, w, h, t, u, happy) {
  const bob = Math.round(u * Math.sin(t * 2.3));
  const blink = t % 4.45 < .22;
  function float(frame, x, y, scale, flip = false, react = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale * (flip ? -1 : 1), scale);
    ctx.fillStyle = '#1910507a';
    ctx.fillRect(-17, 12, 33, 4);
    ctx.fillRect(-11, 16, 22, 2);
    ctx.globalAlpha = .26;
    for (let i = 0; i < 4; i++) {
      const offset = Math.round(2 * Math.sin(t * 2.5 + i));
      ctx.drawImage(atlas, frame * 48, 34 - 3 * i, 48, 2, -24 + offset, 17 + i * 2, 48, 1);
    }
    ctx.globalAlpha = .92;
    ctx.drawImage(atlas, frame * 48, 0, 48, 40, -24, -20, 48, 40);
    ctx.fillStyle = '#d0caff8a';
    ctx.fillRect(-20, 15, 8, 1);
    ctx.fillRect(13, 15, 6, 1);
    ctx.fillRect(-6, 18, 10, 1);
    if (react && happy) ctx.drawImage(heart, -8, -32 + bob, 14, 13);
    ctx.restore();
  }

  // The frog from the postcards lives by the jetty.
  float(5, w * .16, h * .68 + bob, .7 * u);
  float(blink || happy ? 3 : 2, w * .135, h * .64 - bob, .87 * u, false, true);
  float(4, w * .85, h * .53 + bob, .95 * u);
  const phi = t * .23;
  const forward = Math.cos(phi) < 0;
  for (let i = 0; i < 2; i++) {
    const p = phi - .58 * i;
    const x = w * (.746 - .092 * Math.sin(p));
    const y = h * (.323 + .053 * Math.cos(p)) + bob + i * 9 * u;
    const gap = (forward ? -1 : 1) * i * 14 * u;
    float((t + .7 * i) % 4.65 < .17 ? 1 : 0, x + gap, y, u * (i ? .52 : .78), forward, !i);
  }
}

function petals(ctx, w, h, t, u, playing) {
  for (let i = 1; i <= 16; i++) {
    const age = (wave(i + 16) + t * (.027 + .025 * wave(i))) % 1;
    const x = w * (1.04 - wave(i + 4) * .91 - .22 * age) + 24 * Math.sin(t * .75 + i);
    const y = h * (.025 + age * .9) + 6 * Math.sin(t + i);
    if (x < 0 || (!playing && x > .27 * w && x < .73 * w && y < .52 * h)) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, age * 8, (1 - age) * 8) * (playing ? .7 : .9);
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(Math.sin(i + t) > 0 ? u : -u, u);
    ctx.fillStyle = '#d54a99';
    ctx.fillRect(-2, 0, 4, 1);
    ctx.fillStyle = '#ff8fba';
    ctx.fillRect(-1, -1, 4, 1);
    ctx.fillStyle = '#ffe0d1';
    ctx.fillRect(1, -2, 2, 1);
    ctx.restore();
  }
}

export function lakeLife(ctx, atlas, heart, w, h, time, playing, happy) {
  const u = Math.max(.88, Math.min(w / 400, h / 455, 2.4));
  const t = Math.floor(time * 24) / 24;
  if (playing) {
    for (let i = 0; i < 3; i++) koi(ctx, atlas, w, h, t, u, i);
    waterLines(ctx, w, h, t, Math.round(u));
    wildlife(ctx, atlas, heart, w, h, t, u, happy);
  }
  petals(ctx, w, h, t, Math.round(u), playing);
}

// Leave foam in world coordinates, so the trail stays put as the boat turns.
export function wake(ctx, s, time, trail) {
  const last = trail.at(-1);
  if (Math.hypot(s.vx, s.vy) > 10 && (!last || time - last.time > .075)) {
    trail.push({ x: s.x, y: s.y, angle: s.angle, time });
  }
  while (trail.length && time - trail[0].time > 1.3) trail.shift();
  const unit = s.bounds.size / 106;
  for (const spot of trail) {
    const age = (time - spot.time) / 1.3;
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate(spot.angle);
    ctx.scale(unit, unit);
    for (const side of [-1, 1]) {
      const x = side * (32 + age * 30 + 3 * Math.sin(spot.time * tau));
      const y = 30 + age * 20;
      ctx.fillStyle = '#958cff';
      ctx.globalAlpha = (1 - age) * .35;
      ctx.fillRect(x - 5, y, 10, 5);
      ctx.globalAlpha = (1 - age) * .71;
      ctx.fillStyle = '#caf0ff';
      ctx.fillRect(x, y + 2, 4, 2);
      ctx.fillRect(x - side * 8, y + 5, 2, 2);
    }
    ctx.restore();
  }
}
