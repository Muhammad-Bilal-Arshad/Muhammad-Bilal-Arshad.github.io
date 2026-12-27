// The opening: scrolling drives a small car from Islamabad to Toyama, from night to sunrise.
// Three layers: the landscape (canvas), the signs (HTML, so text stays sharp), the car (canvas).
import { cityStrip, clamp, crease, random, rangeStrip, smooth } from './scene.js';
import { drawArt } from './art.js';
import { Mosaic } from './mosaic.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (...stops) => stops.map(([d, c]) => [d, rgb(c)]);
// Colours at each moment, from 0 (night) to 1 (sun up).
const TIME = {
  top: ramp([0, '#070b1a'], [0.35, '#16204a'], [0.7, '#5a78ac'], [1, '#8fb3cf']),
  mid: ramp([0, '#121c3d'], [0.35, '#3d3f7a'], [0.7, '#c79bb0'], [1, '#d5dbd6']),
  low: ramp([0, '#2b3f6e'], [0.35, '#a5638a'], [0.7, '#f7a98a'], [1, '#f8d3a6']),
  far: ramp([0, '#1c2a52'], [0.35, '#3a3a70'], [0.7, '#7a75a0'], [1, '#8695b8']),
  near: ramp([0, '#121d3b'], [0.35, '#232a55'], [0.7, '#4d5a80'], [1, '#56728a']),
  tree: ramp([0, '#0b1428'], [0.35, '#131d3a'], [0.7, '#2b4350'], [1, '#33584f']),
  verge: ramp([0, '#0f1a2c'], [0.35, '#1a2740'], [0.7, '#3d5a52'], [1, '#54795f']),
  road: ramp([0, '#1a2136'], [0.35, '#262c49'], [0.7, '#474c66'], [1, '#5c6176']),
  line: ramp([0, '#7d88ab'], [0.35, '#969cc0'], [0.7, '#e8dcd6'], [1, '#fff6e6']),
  sea: ramp([0, '#0c1733'], [0.35, '#2a3266'], [0.7, '#5b6d9a'], [1, '#6f97b0']),
  sea2: ramp([0, '#060c1e'], [0.35, '#151d42'], [0.7, '#33497a'], [1, '#3f6a8a']),
};
const mix = (stops, d) => {
  let i = 1;
  while (i < stops.length - 1 && stops[i][0] < d) i++;
  const [a, p] = stops[i - 1], [b, q] = stops[i], t = clamp((d - a) / (b - a));
  return `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join()})`;
};
const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };
const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const disc = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const chance = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 60));

export function setupDrive(still) {
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement, hero = $('.hero'), stage = $('.stage');
  const land = $('#scene').getContext('2d'), front = $('#car').getContext('2d');
  const marker = $('.marker'), now = $('.marker .now'), steps = [...document.querySelectorAll('.marker i')];
  const km = Number(marker.dataset.km);
  const stops = [...document.querySelectorAll('.stop')].map((el) => ({ el, art: el.querySelector('canvas') }));
  const start = stops[0];
  const stars = (() => { const r = random(21); return Array.from({ length: 170 }, () => [r(), r() ** 1.3, r(), r()]); })();

  let W = 0, H = 0, gy = 0, size = '';
  let end = 1, sea = [0, 0], arrive = 1, sunrise = 1; // positions along the road, in pixels
  let shown = 0, frame = 0, pieces = {}, job = 0;

  // ---- Layout: signs are placed one after another, so none can overlap ----

  function layout() {
    const about = $('#about'), before = about.getBoundingClientRect().top, was = shown / end, inside = scrollY < hero.offsetHeight - stage.offsetHeight;
    W = stage.clientWidth; H = stage.clientHeight; gy = Math.round(H * 0.79);
    size = `${W}x${H}`;
    const dpr = Math.min(devicePixelRatio || 1, 2, 2560 / Math.max(W, H));
    for (const c of [land, front]) {
      c.canvas.width = Math.round(W * dpr); c.canvas.height = Math.round(H * dpr);
      c.setTransform(c.canvas.width / W, 0, 0, c.canvas.height / H, 0, 0);
    }
    const gap = clamp(W * 0.24, 110, 340);
    let landed = false;
    let x = W > H ? Math.max(24, W * 0.045) : 16;
    for (const s of stops) {
      s.x = x; s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; s.on = undefined;
      x += s.w + gap;
      if ('ferry' in s.el.dataset) { sea = [x + W * 0.05, x + W * 1.75]; x = sea[1] + W * 0.12; }
      // The first sign in Japan ends the countdown; the sun is up by the last one.
      if ('japan' in s.el.dataset) {
        sunrise = s.x + s.w / 2 - W / 2;
        if (!landed) { arrive = sunrise; landed = true; }
      }
    }
    const last = stops[stops.length - 1];
    end = Math.max(1, last.x + last.w / 2 - W * (W > H ? 0.62 : 0.5));
    // The still version has no other signs, so park well inside Toyama.
    if (still.matches) { end = sea[1] + W * 2; sunrise = arrive = end; }
    hero.style.height = still.matches ? '' : `${Math.round(H + Math.min(end * 0.9, H * 5.5))}px`;
    pieces = {};
    if (inside) { if (was > 0) scrollTo({ top: was * (hero.offsetHeight - H), behavior: 'instant' }); }
    else scrollBy({ top: about.getBoundingClientRect().top - before, behavior: 'instant' });
    shown = target();
    draw();
    prepare();
  }

  // Heavier pictures are made in small steps while the browser is free.
  function prepare() {
    const mine = ++job;
    const rw = Math.max(W * 1.35, H * 0.95), rh = H * (W > H ? 0.42 : 0.47), u = Math.min(H, W * 1.3);
    const k = Math.min(devicePixelRatio || 1, 1.5);
    const todo = [
      () => { pieces.islamabad = cityStrip(W * 1.5 * k, u * 0.12 * k, 'dark', u * 0.85 * k); },
      ...stops.filter((s) => s.art && !s.mosaic).map((s) => () => {
        s.full = drawArt(s.art.dataset.art, 'light'); s.mosaic = new Mosaic(s.full); s.art.width = s.art.height = 512; s.level = -1;
      }),
      () => { pieces.rangeNight = rangeStrip(rw * k, rh * k, 'dark'); },
      () => { pieces.rangeDay = rangeStrip(rw * k, rh * k, 'light'); },
      () => { pieces.toyamaNight = cityStrip(W * 2 * k, u * 0.15 * k, 'dark', u * k); },
      () => { pieces.toyamaDay = cityStrip(W * 2 * k, u * 0.15 * k, 'light', u * k); },
    ];
    if (still.matches) todo.splice(0, todo.length - 4);
    const next = () => {
      if (mine !== job) return;
      todo.shift()?.();
      draw();
      if (todo.length) idle(next, { timeout: 400 });
    };
    idle(next, { timeout: 400 });
  }

  // ---- Where we are ----

  function target() {
    if (still.matches) return end;
    const room = hero.offsetHeight - H;
    return clamp(scrollY / room) * end;
  }

  const carAt = () => (W > H ? 0.3 : 0.27) * W;
  const carSize = () => Math.min(clamp(W * 0.15, 104, 200), H * 0.36);

  // ---- Landscape ----

  function hills(c, cam, speed, base, tall, freq, seed, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, gy);
    const step = Math.max(3, W / 260);
    for (let x = 0; x <= W + step; x += step) {
      // Which part of the road this hill stands behind; there are none over the sea.
      const at = cam + (x - W / 2) / Math.max(0.35, speed) + W / 2;
      const dry = Math.max(1 - smooth(sea[0] - W, sea[0] + W * 0.5, at), smooth(sea[1] - W * 0.2, sea[1] + W * 0.8, at));
      const v = (x + cam * speed) / H;
      c.lineTo(x, gy - H * dry * (base + tall * (crease(v * freq + seed, 1.5) - 0.4) + tall * 0.25 * crease(v * freq * 4.3, seed)));
    }
    c.lineTo(W + step, gy);
    c.closePath();
    c.fill();
  }

  // Faisal Mosque, lit up against the hills.
  function mosque(c, x, s) {
    const y = gy, warm = '#f3d9a8', mid = '#c79a72', dark = '#75607a';
    const glow = c.createRadialGradient(x, y - s * 0.2, 0, x, y - s * 0.2, s * 1.1);
    glow.addColorStop(0, 'rgba(255,205,130,.32)'); glow.addColorStop(1, 'rgba(255,205,130,0)');
    box(c, glow, x - s * 1.2, y - s * 1.3, s * 2.4, s * 1.3);
    for (const [mx, lit] of [[-0.62, 1], [-0.47, 0], [0.47, 0], [0.62, 1]]) {
      const w = lit ? 0.017 : 0.014, h = lit ? 0.92 : 0.84, a = x + mx * s;
      poly(c, lit ? warm : mid, [[a - w * s, y], [a - w * s, y - h * 0.78 * s], [a, y - h * s], [a + w * s, y - h * 0.78 * s], [a + w * s, y]]);
      poly(c, dark, [[a, y], [a, y - h * s], [a + w * s, y - h * 0.78 * s], [a + w * s, y]]);
      box(c, dark, a - w * 1.7 * s, y - h * 0.72 * s, w * 3.4 * s, 0.012 * s);
    }
    // The folded, tent-like roof.
    poly(c, mid, [[x - 0.42 * s, y - 0.05 * s], [x - 0.13 * s, y - 0.4 * s], [x, y - 0.47 * s], [x, y - 0.05 * s]]);
    poly(c, dark, [[x + 0.42 * s, y - 0.05 * s], [x + 0.13 * s, y - 0.4 * s], [x, y - 0.47 * s], [x, y - 0.05 * s]]);
    poly(c, warm, [[x - 0.27 * s, y - 0.05 * s], [x, y - 0.47 * s], [x + 0.05 * s, y - 0.05 * s]]);
    poly(c, mid, [[x + 0.27 * s, y - 0.05 * s], [x, y - 0.47 * s], [x + 0.05 * s, y - 0.05 * s]]);
    poly(c, '#fff0cf', [[x - 0.17 * s, y - 0.05 * s], [x - 0.02 * s, y - 0.3 * s], [x + 0.03 * s, y - 0.05 * s]]);
    box(c, warm, x - 0.45 * s, y - 0.055 * s, 0.9 * s, 0.055 * s);
    for (let i = 0; i < 15; i++) box(c, dark, x - 0.43 * s + i * 0.06 * s, y - 0.04 * s, 0.026 * s, 0.04 * s);
  }

  function sky(c, cam, d) {
    const g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, mix(TIME.top, d)); g.addColorStop(0.55, mix(TIME.mid, d)); g.addColorStop(1, mix(TIME.low, d));
    box(c, g, 0, 0, W, gy + 1);
    const night = 1 - smooth(0.1, 0.55, d);
    if (night > 0) {
      for (const [a, b, s, l] of stars) {
        c.globalAlpha = night * (0.3 + l * 0.7);
        const r = 0.6 + s * 1.1;
        box(c, '#eef0ff', ((a * W * 1.1 - cam * 0.012) % W + W) % W, b * gy * 0.8, r * 1.6, r * 1.6);
      }
      const mx = W * 0.86 - cam * 0.03, my = H * 0.2 + cam * 0.012, r = Math.min(W, H) * 0.045;
      c.globalAlpha = night;
      const glow = c.createRadialGradient(mx, my, r, mx, my, r * 6);
      glow.addColorStop(0, 'rgba(226,232,255,.3)'); glow.addColorStop(1, 'rgba(226,232,255,0)');
      box(c, glow, mx - r * 6, my - r * 6, r * 12, r * 12);
      disc(c, '#fbf3dc', mx, my, r);
      c.globalAlpha = 1;
    }
    const up = smooth(0.4, 1, d);
    if (up > 0) {
      const x = W * (W > H ? 0.33 : 0.3), y = gy - H * (0.08 + 0.42 * up), r = Math.min(W, H) * 0.065;
      const glow = c.createRadialGradient(x, y, r * 0.5, x, y, Math.max(W, H) * 0.55);
      glow.addColorStop(0, `rgba(255,226,170,${0.85 * up})`); glow.addColorStop(0.25, `rgba(255,190,140,${0.4 * up})`); glow.addColorStop(1, 'rgba(255,190,140,0)');
      box(c, glow, 0, 0, W, gy);
      disc(c, '#fff3d0', x, y, r);
    }
  }

  function blit(c, img, x, w, h, alpha) {
    if (!img || alpha <= 0 || x > W || x + w < 0) return;
    c.globalAlpha = Math.min(1, alpha);
    c.drawImage(img, x, gy - h, w, h);
    c.globalAlpha = 1;
  }

  function roadside(c, cam, d) {
    // Trees: round ones in Pakistan, cedars in Japan.
    const gap = 74, first = Math.floor((cam - 80) / gap), tree = mix(TIME.tree, d);
    for (let i = first; i * gap < cam + W + 80; i++) {
      const wx = i * gap + chance(i, 1) * 50;
      if (wx > sea[0] - 50 && wx < sea[1] + 50) continue;
      const x = wx - cam, s = H * (0.028 + chance(i, 2) * 0.045);
      if (wx > sea[1]) {
        for (let k = 0; k < 3; k++) poly(c, tree, [[x - s * (0.5 - k * 0.12), gy + 2 - s * k * 0.55], [x, gy - s * (1 + k * 0.55)], [x + s * (0.5 - k * 0.12), gy + 2 - s * k * 0.55]]);
      } else {
        box(c, tree, x - s * 0.08, gy - s * 0.7, s * 0.16, s * 0.75);
        disc(c, tree, x, gy - s * 1.05, s * 0.55); disc(c, tree, x - s * 0.4, gy - s * 0.8, s * 0.4); disc(c, tree, x + s * 0.42, gy - s * 0.78, s * 0.42);
      }
    }
  }

  function ground(c, cam, d) {
    const top = gy + H * 0.022, low = H * 0.945;
    const piece = (from, to) => {
      const a = Math.max(-2, from - cam), b = Math.min(W + 2, to - cam);
      if (b <= a) return;
      box(c, mix(TIME.verge, d), a, gy, b - a, H - gy);
      box(c, mix(TIME.road, d), a, top, b - a, low - top);
      box(c, mix(TIME.line, d), a, top + H * 0.007, b - a, 2);
      box(c, mix(TIME.line, d), a, low - H * 0.011, b - a, 2);
      const dash = 92, y = (top + low) / 2 + H * 0.004;
      for (let i = Math.floor((cam + a) / dash); i * dash < cam + b; i++) {
        const l = Math.max(a, i * dash - cam), r = Math.min(b, i * dash + 44 - cam);
        if (r > l) box(c, mix(TIME.line, d), l, y, r - l, Math.max(3, H * 0.006));
      }
      // Reflectors along the near edge, lit by the headlights.
      for (let i = Math.floor((cam + a) / 184); i * 184 < cam + b; i++) {
        const x = i * 184 - cam;
        if (x < a || x > b - 6) continue;
        box(c, mix(TIME.line, d), x, low + H * 0.004, 5, H * 0.026);
        box(c, '#ef7a4e', x, low + H * 0.008, 5, 5);
      }
    };
    const l = sea[0] - cam, r = sea[1] - cam;
    if (r > 0 && l < W) {
      const g = c.createLinearGradient(0, gy, 0, H);
      g.addColorStop(0, mix(TIME.sea, d)); g.addColorStop(1, mix(TIME.sea2, d));
      box(c, g, Math.max(0, l), gy, Math.min(W, r) - Math.max(0, l), H - gy);
      for (let i = 0; i < 90; i++) {
        const t = chance(i, 5), sp = 0.5 + t * 0.6;
        const x = (((chance(i, 6) * W * 1.4 - cam * sp) % (W * 1.4)) + W * 1.4) % (W * 1.4) - W * 0.2;
        const w = (12 + chance(i, 7) * 60) * (0.4 + t);
        if (x < l || x + w > r) continue;
        c.globalAlpha = 0.12 + chance(i, 8) * 0.3;
        box(c, d > 0.4 ? '#ffe0c0' : '#b9c6ee', x, gy + 3 + t * (H - gy), w, 1 + t * 1.5);
      }
      c.globalAlpha = 1;
    }
    piece(-W, sea[0]);
    piece(sea[1], end + W * 3);
    // Quay walls.
    for (const [x, dir] of [[l, -1], [r, 1]]) if (x > -40 && x < W + 40) {
      box(c, mix(TIME.near, d), dir < 0 ? x - 14 : x, top - 4, 14, H - top + 4);
      box(c, '#ffc766', dir < 0 ? x - 14 : x, top - 4, 14, 5);
    }
  }

  // ---- Car and ferry ----

  function ferry(c, x, y, s, d) {
    const hull = d > 0.6 ? '#fffaf1' : '#c9d0e6', trim = '#1f4c96', dark = '#141e3c';
    const l = x - s * 1.25, w = s * 3.1;
    // Bridge house behind the car.
    box(c, hull, l + s * 0.05, y - s * 0.92, s * 0.62, s * 0.95);
    box(c, trim, l + s * 0.05, y - s * 0.98, s * 0.7, s * 0.07);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) box(c, d > 0.75 ? dark : '#ffdf9a', l + s * (0.11 + i * 0.135), y - s * (0.8 - k * 0.32), s * 0.09, s * 0.14);
    box(c, '#d8553d', l + s * 0.2, y - s * 1.25, s * 0.2, s * 0.28);
    box(c, dark, l + s * 0.2, y - s * 1.28, s * 0.2, s * 0.07);
    // Hull.
    poly(c, hull, [[l, y], [l + w, y], [l + w - s * 0.3, y + s * 0.42], [l + s * 0.12, y + s * 0.42]]);
    poly(c, trim, [[l + s * 0.05, y + s * 0.2], [l + w - s * 0.145, y + s * 0.2], [l + w - s * 0.3, y + s * 0.42], [l + s * 0.12, y + s * 0.42]]);
    box(c, dark, l, y - 2, w, 4);
    // Railing at the bow.
    for (let i = 0; i < 6; i++) box(c, hull, l + w - s * (0.08 + i * 0.13), y - s * 0.16, 2, s * 0.16);
    box(c, hull, l + w - s * 0.74, y - s * 0.17, s * 0.7, 3);
    c.globalAlpha = 0.55;
    for (let i = 0; i < 7; i++) box(c, '#fff', l + s * (0.1 + i * 0.4), y + s * (0.41 + (i % 2) * 0.03), s * 0.3, 2.5);
    c.globalAlpha = 1;
  }

  function car(c, x, y, s, roll, d) {
    const red = '#d8553d', deep = '#a83a28', glass = '#1b2747', night = 1 - smooth(0.45, 0.85, d);
    // Headlight beam.
    if (night > 0) {
      const g = c.createLinearGradient(x + s * 0.5, 0, x + s * 2.7, 0);
      g.addColorStop(0, `rgba(255,232,170,${0.55 * night})`); g.addColorStop(1, 'rgba(255,232,170,0)');
      poly(c, g, [[x + s * 0.47, y - s * 0.25], [x + s * 2.7, y - s * 0.5], [x + s * 2.7, y + s * 0.12], [x + s * 0.47, y - s * 0.17]]);
    }
    c.globalAlpha = 0.35; c.fillStyle = '#050914';
    c.beginPath(); c.ellipse(x, y + 1, s * 0.54, s * 0.035, 0, 0, 7); c.fill();
    c.globalAlpha = 1;
    // Roof rack with luggage for the trip.
    box(c, '#2a3354', x - s * 0.24, y - s * 0.535, s * 0.4, s * 0.02);
    box(c, '#e9a53c', x - s * 0.21, y - s * 0.625, s * 0.17, s * 0.09); box(c, '#4d7a70', x - s * 0.03, y - s * 0.605, s * 0.14, s * 0.07);
    box(c, '#8a5a1c', x - s * 0.135, y - s * 0.625, s * 0.02, s * 0.09);
    // Small boxy hatchback.
    poly(c, red, [[x - s * 0.47, y - s * 0.1], [x - s * 0.48, y - s * 0.3], [x - s * 0.37, y - s * 0.51], [x + s * 0.13, y - s * 0.51], [x + s * 0.27, y - s * 0.32], [x + s * 0.46, y - s * 0.28], [x + s * 0.49, y - s * 0.1]]);
    poly(c, deep, [[x - s * 0.47, y - s * 0.17], [x + s * 0.485, y - s * 0.17], [x + s * 0.49, y - s * 0.08], [x - s * 0.47, y - s * 0.08]]);
    poly(c, glass, [[x - s * 0.4, y - s * 0.32], [x - s * 0.33, y - s * 0.47], [x - s * 0.15, y - s * 0.47], [x - s * 0.15, y - s * 0.32]]);
    poly(c, glass, [[x - s * 0.11, y - s * 0.32], [x - s * 0.11, y - s * 0.47], [x + s * 0.11, y - s * 0.47], [x + s * 0.215, y - s * 0.32]]);
    // Driver.
    disc(c, '#e2ab82', x + s * 0.035, y - s * 0.375, s * 0.045);
    box(c, '#15151d', x + s * 0.045, y - s * 0.352, s * 0.03, s * 0.02); // goatee
    box(c, '#4b2f2d', x + s * 0.03, y - s * 0.392, s * 0.05, s * 0.007); box(c, '#4b2f2d', x + s * 0.052, y - s * 0.392, s * 0.024, s * 0.022); // glasses
    c.fillStyle = '#15151d';
    c.beginPath(); c.arc(x + s * 0.03, y - s * 0.388, s * 0.046, Math.PI * 0.95, Math.PI * 1.95); c.fill();
    box(c, deep, x - s * 0.135, y - s * 0.32, s * 0.008, s * 0.2); box(c, '#fffaf1', x - s * 0.1, y - s * 0.275, s * 0.06, s * 0.014);
    box(c, night > 0.3 ? '#fff0cf' : '#fffaf1', x + s * 0.43, y - s * 0.255, s * 0.045, s * 0.07);
    box(c, '#ff8a66', x - s * 0.48, y - s * 0.27, s * 0.03, s * 0.075);
    box(c, '#2a3354', x - s * 0.5, y - s * 0.12, s * 0.07, s * 0.035); box(c, '#2a3354', x + s * 0.44, y - s * 0.12, s * 0.07, s * 0.035);
    for (const wx of [-0.29, 0.29]) {
      const a = x + wx * s, r = s * 0.095, b = y - r;
      disc(c, '#0b1020', a, b, r * 1.12); disc(c, '#1c2236', a, b, r); disc(c, '#cfd6e8', a, b, r * 0.55);
      c.save(); c.translate(a, b); c.rotate(roll / r);
      box(c, '#5a6587', -r * 0.5, -r * 0.09, r, r * 0.18); box(c, '#5a6587', -r * 0.09, -r * 0.5, r * 0.18, r); c.restore();
    }
  }

  // ---- One frame ----

  function draw() {
    const cam = shown, c = land;
    const from = sea[0] - W * 0.6;
    const d = still.matches ? 1 : cam < sea[1] - W
      ? 0.38 * smooth(from, sea[1] - W, cam)
      : 0.38 + 0.62 * clamp((cam - sea[1] + W) / Math.max(1, sunrise - sea[1] + W));

    sky(c, cam, d);
    const rw = Math.max(W * 1.35, H * 0.95), rh = H * (W > H ? 0.42 : 0.47), u = Math.min(H, W * 1.3);
    const come = still.matches ? 1 : clamp((cam - sea[0] + W * 0.4) / (end - sea[0] + W * 0.4));
    const rx = W * 0.5 - rw * 0.52 + (1 - come) ** 1.6 * (W * 0.5 + rw * 0.52);
    const day = smooth(0.35, 0.85, d);
    blit(c, pieces.rangeNight, rx, rw, rh, day < 1 ? 1 : 0);
    blit(c, pieces.rangeDay, rx, rw, rh, day);
    hills(c, cam, 0.1, 0.12, cam > sea[1] - W ? 0.05 : 0.15, 2.1, 3, mix(TIME.far, d));
    hills(c, cam, 0.2, 0.05, 0.09, 3.4, 21, mix(TIME.near, d));
    const isla = W * (W > H ? 0.8 : 0.72) - cam * 0.3;
    if (cam < sea[0]) {
      c.save(); c.beginPath(); c.rect(0, 0, sea[0] - cam, H); c.clip(); // keep the city on land
      blit(c, pieces.islamabad, isla - W * 0.8, W * 1.5, u * 0.12, 1);
      if (isla > -W * 0.6) mosque(c, isla, Math.min(W * 0.62, H * 0.42));
      c.restore();
    }
    const tx = W * 0.5 - W * 1.05 + (sunrise - cam) * 0.3;
    if (cam > sea[0]) {
      const dock = Math.max(0, sea[1] - cam); // keep the city on land
      c.save(); c.beginPath(); c.rect(dock, 0, W, H); c.clip();
      blit(c, pieces.toyamaNight, tx, W * 2, u * 0.15, day < 1 ? 1 : 0);
      blit(c, pieces.toyamaDay, tx, W * 2, u * 0.15, day);
      c.restore();
    }
    roadside(c, cam, d);
    ground(c, cam, d);

    // Signs.
    for (const s of stops) {
      const x = Math.round((s === start && still.matches ? s.x : s.x - cam) * 2) / 2, on = x < W + 20 && x + s.w > -20;
      if (on !== s.on) { s.el.style.visibility = on ? '' : 'hidden'; s.on = on; }
      if (!on) continue;
      s.el.style.transform = `translate3d(${x}px,0,0)`;
      if (s.mosaic) { // billboards sharpen as they come closer
        const level = 4 * smooth(W * 1.08, W * 0.6, x + s.w * 0.3);
        if (level !== s.level) { s.level = level; s.mosaic.paint(s.art.getContext('2d'), level, s.full); }
      }
    }

    front.clearRect(0, 0, W, H);
    const size = carSize(), x = carAt(), road = cam + x, y = H * 0.895;
    const reach = size * 1.95, aboard = clamp(road, sea[0] - reach, sea[1] + reach);
    const bx = clamp(road, sea[0] + size * 1.27, sea[1] - size * 1.87) - cam;
    const lift = size * 0.1 * smooth(sea[0], sea[0] + size * 0.4, road) * (1 - smooth(sea[1] - size * 0.4, sea[1], road));
    const bob = road > sea[0] && road < sea[1] ? Math.sin(cam / 70) * size * 0.012 : 0;
    if (bx > -size * 3 && bx < W + size * 2 && aboard) ferry(front, bx, y - size * 0.1 + bob, size, d);
    car(front, x, y - lift + bob, size, Math.min(road, sea[0] + size * 1.27) + Math.max(0, road - sea[1] + size * 1.87), d);

    const done = clamp(cam / arrive), left = Math.round((km * (1 - done)) / 10) * 10;
    now.textContent = left ? `Toyama ${left.toLocaleString('en')} km` : 'Toyama';
    steps.forEach((el, i) => el.classList.toggle('on', done >= i / 4 - 0.001));
  }

  // The car eases towards the scroll position, so mouse-wheel steps feel like driving.
  function tick() {
    const to = target(), gap = to - shown;
    if (Math.abs(gap) < 0.4 || Math.abs(gap) > W * 4) { shown = to; frame = 0; } else { shown += gap * 0.2; frame = requestAnimationFrame(tick); }
    draw();
  }
  function wake() {
    root.classList.toggle('past', scrollY > hero.offsetHeight - H * 0.6);
    if (scrollY > hero.offsetHeight && shown === end) return;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  layout();
  wake();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  document.fonts.ready.then(() => { if (stops.some((s) => s.el.offsetWidth !== s.w)) layout(); });
  addEventListener('scroll', wake, { passive: true });
  let wait = 0;
  addEventListener('resize', () => {
    clearTimeout(wait);
    wait = setTimeout(() => { if (`${stage.clientWidth}x${stage.clientHeight}` !== size) { layout(); wake(); } }, 120);
  });
  return { layout() { layout(); wake(); } };
}
