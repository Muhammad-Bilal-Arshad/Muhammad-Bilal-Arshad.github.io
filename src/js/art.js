// Small illustrations for the projects, drawn on a 512 x 512 canvas.
// They are drawings of what each project does, not screenshots.
import { canvas2d, Mosaic } from './mosaic.js';
import { random } from './scene.js';
import { drawAvatar } from './avatar.js';

const COLORS = {
  light: { paper: '#f3e7d6', ink: '#1c2a4d', deep: '#3f5583', mid: '#7f92bd', pale: '#c9cfe0', coral: '#d8553d', peach: '#f2b391', sun: '#e9a53c', green: '#4d7a70', white: '#fffaf1' },
  dark: { paper: '#17213f', ink: '#0a1022', deep: '#33477a', mid: '#6076ab', pale: '#2b3a66', coral: '#ef7a4e', peach: '#f0a684', sun: '#ffc766', green: '#3d6f6c', white: '#e6ecfa' },
};
const SKIN = ['#f0c6a4', '#c98f68', '#8d5a3f', '#e3ac86', '#6f4632'];
const HAIR = ['#2a1d1a', '#5a3624', '#14151f', '#7d5230'];

const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const dot = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.closePath(); c.fill(); };
const line = (c, col, w, pts) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'miter'; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.stroke(); };

function person(c, x, y, s, skin, hair, top, cap) {
  c.save();
  c.translate(x, y); c.scale(s, s);
  poly(c, top, [[-44, 74], [-38, 42], [-14, 32], [14, 32], [38, 42], [44, 74]]);
  box(c, skin, -9, 18, 18, 20);
  c.fillStyle = 'rgba(30,20,40,.18)'; c.fillRect(-9, 24, 18, 8);
  c.fillStyle = hair; c.beginPath(); c.ellipse(0, -8, 28, 33, 0, 0, 7); c.fill();
  c.fillStyle = skin; c.beginPath(); c.ellipse(0, 0, 22, 27, 0, 0, 7); c.fill();
  c.fillStyle = hair; c.beginPath(); c.ellipse(0, -21, 23, 12, 0, 0, 7); c.fill();
  dot(c, '#1a1a26', -8, 1, 2.6); dot(c, '#1a1a26', 8, 1, 2.6);
  line(c, 'rgba(60,20,20,.55)', 2.2, [[-6, 14], [0, 16], [6, 14]]);
  if (cap) {
    poly(c, cap, [[-40, -32], [0, -48], [40, -32], [0, -18]]);
    line(c, cap, 3, [[34, -32], [34, -10]]);
  }
  c.restore();
}

const ART = {
  dispatch(c, k) {
    c.fillStyle = k.paper; c.fillRect(0, 0, 512, 512);
    const r = random(12);
    c.save(); c.translate(256, 256); c.rotate(-0.16); c.translate(-256, -256);
    const xs = [-90, 10, 92, 196, 268, 372, 450, 540, 620], ys = [-90, -4, 88, 160, 262, 330, 432, 510, 610];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const roll = r();
      box(c, roll < 0.13 ? k.green : roll < 0.55 ? k.pale : k.mid, xs[i] + 8, ys[j] + 8, xs[i + 1] - xs[i] - 16, ys[j + 1] - ys[j] - 16);
      c.fillStyle = k.paper;
      if (roll > 0.35) c.fillRect(xs[i] + 8, ys[j] + 8 + (ys[j + 1] - ys[j]) * 0.42, xs[i + 1] - xs[i] - 16, 4);
    }
    line(c, k.deep, 34, [[-90, 420], [120, 396], [230, 470], [420, 440], [640, 520]]);
    for (const [x, y, s] of [[150, 128, 120], [408, 214, 92], [214, 300, 66]]) {
      const heat = c.createRadialGradient(x, y, 0, x, y, s);
      heat.addColorStop(0, k.coral); heat.addColorStop(0.35, k.coral + 'c0'); heat.addColorStop(0.7, k.sun + '80'); heat.addColorStop(1, k.sun + '00');
      c.fillStyle = heat; c.fillRect(x - s, y - s, s * 2, s * 2);
    }
    line(c, k.white, 15, [[92, 470], [92, 330], [268, 330], [268, 160], [372, 160], [372, 60]]);
    line(c, k.ink, 8, [[92, 470], [92, 330], [268, 330], [268, 160], [372, 160], [372, 60]]);
    c.restore();
    const pin = (x, y, s) => { poly(c, k.ink, [[x - s * 0.8, y - s * 1.3], [x + s * 0.8, y - s * 1.3], [x, y + s * 0.3]]); dot(c, k.ink, x, y - s * 1.6, s); dot(c, k.white, x, y - s * 1.6, s * 0.42); };
    pin(130, 152, 25); pin(352, 74, 25);
    // Patrol car seen from above.
    c.save(); c.translate(262, 238); c.rotate(-0.16);
    box(c, k.ink, -19, -36, 38, 72); box(c, k.white, -15, -32, 30, 64); box(c, k.deep, -12, -18, 24, 12); box(c, k.deep, -12, 14, 24, 9);
    box(c, k.coral, -12, 0, 12, 7); box(c, k.mid, 0, 0, 12, 7);
    c.restore();
    // Face-matching window: photo on the left, database on the right.
    box(c, k.ink, 204, 312, 292, 184); box(c, k.white, 210, 340, 280, 150);
    dot(c, k.coral, 220, 326, 5); dot(c, k.sun, 236, 326, 5);
    box(c, k.peach, 220, 350, 126, 130);
    c.save(); c.beginPath(); c.rect(220, 350, 126, 130); c.clip();
    person(c, 283, 412, 1.2, SKIN[1], HAIR[0], k.deep); c.restore();
    for (const [x, y, a, b] of [[240, 364, 1, 1], [326, 364, -1, 1], [240, 456, 1, -1], [326, 456, -1, -1]]) line(c, k.coral, 5, [[x + a * 18, y], [x, y], [x, y + b * 18]]);
    for (let i = 0; i < 6; i++) {
      const x = 356 + (i % 2) * 66, y = 350 + Math.floor(i / 2) * 45;
      box(c, i === 3 ? k.sun : k.mid, x, y, 58, 40);
      c.save(); c.beginPath(); c.rect(x, y, 58, 40); c.clip();
      person(c, x + 29, y + 19, 0.5, SKIN[i === 3 ? 1 : (i * 2) % 5], HAIR[i === 3 ? 0 : i % 4], i === 3 ? k.deep : k.ink); c.restore();
      if (i === 3) { c.strokeStyle = k.coral; c.lineWidth = 5; c.strokeRect(x, y, 58, 40); }
    }
  },

  books(c, k) {
    box(c, k.deep, 0, 0, 512, 512);
    const r = random(41), spines = [k.coral, k.sun, k.white, k.peach, k.green, k.mid, k.ink];
    for (let s = 0; s < 3; s++) {
      const floor = 160 + s * 166;
      box(c, k.ink, 0, floor - 146, 512, 146);
      let x = 14, prev = -1;
      while (x < 478) {
        const w = 20 + r() * 26, h = 88 + r() * 46;
        if (r() < 0.1 && x < 400) { // a leaning book
          poly(c, spines[(prev + 3) % 6], [[x + 4, floor], [x + 30, floor], [x + 66, floor - 100], [x + 40, floor - 110]]);
          x += 72; continue;
        }
        let i = Math.floor(r() * 6); if (i === prev) i = (i + 1) % 6; prev = i;
        const bw = Math.min(w, 498 - x);
        box(c, spines[i], x, floor - h, bw - 3, h);
        box(c, 'rgba(10,14,34,.22)', x, floor - h, 5, h);
        const mark = i === 2 || i === 3 || i === 1 ? k.ink : k.white;
        box(c, mark, x + 5, floor - h + 14, bw - 13, 4); box(c, mark, x + 5, floor - h + 24, bw - 13, 4);
        box(c, mark, x + bw / 2 - 4, floor - h * 0.55, 5, h * 0.3);
        x += w;
      }
      box(c, k.peach, 0, floor, 512, 20); box(c, 'rgba(10,14,34,.3)', 0, floor + 14, 512, 6);
    }
  },

  chat(c, k) {
    box(c, k.pale, 0, 0, 512, 512);
    const bubble = (x, y, w, h, col, left, rows, ink) => {
      box(c, col, x, y, w, h);
      poly(c, col, left ? [[x, y + h - 30], [x - 24, y + h], [x + 30, y + h]] : [[x + w, y + h - 30], [x + w + 24, y + h], [x + w - 30, y + h]]);
      rows.forEach((f, i) => box(c, ink, x + 20, y + 22 + i * 26, (w - 40) * f, 10));
    };
    const face = (x, y, i, bg) => { box(c, bg, x, y, 72, 72); c.save(); c.beginPath(); c.rect(x, y, 72, 72); c.clip(); person(c, x + 36, y + 36, 0.8, SKIN[i], HAIR[i % 4], k.ink); c.restore(); };
    face(22, 88, 0, k.sun); bubble(126, 40, 268, 120, k.white, true, [0.9, 1, 0.55], k.mid);
    face(418, 232, 2, k.peach); bubble(88, 192, 298, 112, k.coral, false, [1, 0.8, 0.4], k.white);
    face(22, 372, 3, k.green); bubble(126, 338, 190, 106, k.deep, true, [], k.white);
    for (let i = 0; i < 3; i++) dot(c, k.white, 176 + i * 45, 391, 12);
    box(c, k.white, 22, 466, 468, 30); box(c, k.coral, 448, 466, 42, 30);
  },

  video(c, k) {
    box(c, k.peach, 0, 0, 512, 512);
    poly(c, k.sun, [[0, 512], [0, 330], [512, 120], [512, 512]]);
    box(c, k.ink, 118, 18, 276, 476); box(c, k.white, 132, 44, 248, 424);
    box(c, k.deep, 132, 44, 248, 158);
    dot(c, k.sun, 326, 86, 20);
    poly(c, k.mid, [[132, 202], [196, 112], [240, 160], [284, 100], [380, 202]]);
    poly(c, k.white, [[196, 112], [176, 140], [196, 134], [212, 130]]); poly(c, k.white, [[284, 100], [262, 130], [286, 124], [310, 128]]);
    box(c, k.coral, 214, 92, 84, 62); poly(c, k.white, [[242, 106], [242, 140], [274, 123]]);
    box(c, k.pale, 132, 196, 248, 7); box(c, k.coral, 132, 196, 104, 7); dot(c, k.coral, 236, 199, 9);
    [[k.green, k.sun], [k.coral, k.white], [k.mid, k.peach]].forEach(([a, b], i) => {
      const y = 222 + i * 82;
      box(c, a, 144, y, 106, 66); dot(c, b, 178, y + 30, 17); poly(c, b, [[192, y + 66], [222, y + 24], [250, y + 66]]);
      box(c, k.deep, 262, y + 6, 106, 10); box(c, k.deep, 262, y + 22, 76, 10); box(c, k.mid, 262, y + 44, 56, 8);
    });
  },

  yearbook(c, k) {
    box(c, k.green, 0, 0, 512, 512); box(c, k.white, 24, 24, 464, 464);
    box(c, k.pale, 252, 24, 8, 464);
    const bg = [k.sun, k.mid, k.coral, k.peach, k.green, k.deep], order = [0, 1, 2, 3, 2, 4, 5, 0, 1];
    for (let i = 0; i < 9; i++) {
      const x = 48 + (i % 3) * 146, y = 46 + Math.floor(i / 3) * 146;
      box(c, bg[order[i]], x, y, 124, 106);
      c.save(); c.beginPath(); c.rect(x, y, 124, 106); c.clip();
      person(c, x + 62, y + 60, 0.95, SKIN[(i * 2 + 1) % 5], HAIR[(i * 3) % 4], i % 2 ? k.white : k.ink, k.ink); c.restore();
      box(c, k.deep, x, y + 114, 80, 8);
    }
  },
};

export function drawArt(name, theme, outfit) {
  const size = name === 'avatar' ? 1024 : 512; // the portrait has finer lines
  const c = canvas2d(size, size, { willReadFrequently: true });
  c.scale(size / 512, size / 512);
  if (name === 'avatar') drawAvatar(c, theme, outfit);
  else ART[name](c, COLORS[theme]);
  return c.canvas;
}

// A project thumbnail: a mosaic that sharpens on hover, focus or tap.
// The portrait works the other way round: sharp at rest, a mosaic on hover, focus or tap.
export function setupThumb(button, still) {
  const cv = button.querySelector('canvas'), res = button.querySelector('.res');
  const ctx = cv.getContext('2d');
  const rest = button.dataset.art === 'avatar' ? 4 : 0;
  cv.width = cv.height = rest ? 1024 : 512;
  let full, mosaic, level = rest, target = rest, frame = 0, last = 0, hover = false, pinned = false;

  const show = () => {
    if (!mosaic) return;
    mosaic.paint(ctx, level, full);
    const n = [32, 64, 128, 256][Math.floor(level)];
    res.textContent = n ? `${n} × ${n}` : 'Full';
  };
  const tick = (now) => {
    const step = Math.max(0, Math.min(50, now - last)) / 130; // the first frame can be stamped before `last`
    last = now;
    level = target > level ? Math.min(target, level + step) : Math.max(target, level - step);
    show();
    frame = level === target ? 0 : requestAnimationFrame(tick);
  };
  const update = () => {
    target = hover || pinned || button.matches(':focus-visible') ? 4 - rest : rest;
    if (still.matches) { level = target; show(); }
    else if (!frame && level !== target) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; update(); } });
  button.addEventListener('pointerleave', () => { hover = false; update(); });
  button.addEventListener('focus', update);
  button.addEventListener('blur', update);
  button.addEventListener('click', () => { pinned = !pinned; button.setAttribute('aria-pressed', pinned); update(); });

  return (theme) => { full = drawArt(button.dataset.art, theme, button.dataset.outfit); mosaic = new Mosaic(full); show(); };
}
