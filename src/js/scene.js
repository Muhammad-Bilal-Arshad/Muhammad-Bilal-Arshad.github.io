// Draws the Tateyama range over Toyama. Everything here is computed, no image files.
// The same picture comes out at any size, so a small copy can feed the mosaic
// while the full-size one is prepared.

const PALETTES = {
  light: {
    sky: ['#8fb3cf', '#bcd0d6', '#efdcc6', '#f3c4a3'],
    cloud: '#fff4e6',
    // brightest snow, soft snow, shaded snow, deep shade, rock and forest
    snow: ['#fff3e4', '#f6c7ae', '#a9a3c4', '#6478a8', '#3f5583'],
    haze: '#efc9b0',
    ridge: ['#6f7fa8', '#54678f', '#3f5a72'],
    city: ['#e9d9c6', '#c98f78', '#8a8aa3', '#d9b79c', '#5b6c8c'],
    cityShade: 'rgba(40,52,84,.32)',
    window: 'rgba(38,52,86,.5)',
    windowOn: '#fff0cf',
    lit: 0.12,
    trees: '#33524f',
    bank: '#2f4a4c',
    water: ['rgba(46,78,112,.30)', 'rgba(28,54,88,.68)'],
    glint: '#ffe6cc',
    bridge: '#f4e8d8',
    bridgeShade: '#5a6587',
    tram: '#d8553d',
    tramGlass: '#22304f',
  },
  dark: {
    sky: ['#0a1022', '#142042', '#2b3f6e', '#58699a'],
    cloud: '#6f82b4',
    snow: ['#dfe8fa', '#a3b5dc', '#6076ab', '#33477a', '#1c2a50'],
    haze: '#46588a',
    ridge: ['#26355f', '#1a274a', '#121d38'],
    city: ['#1d2948', '#26304f', '#161f3b', '#2c3557', '#111a33'],
    cityShade: 'rgba(5,9,22,.4)',
    window: 'rgba(8,13,30,.5)',
    windowOn: '#ffc766',
    lit: 0.5,
    trees: '#0d1a2b',
    bank: '#0a1424',
    water: ['rgba(10,18,42,.34)', 'rgba(5,9,24,.74)'],
    glint: '#ffc766',
    bridge: '#4a5a88',
    bridgeShade: '#141e3c',
    tram: '#ef7a4e',
    tramGlass: '#ffdf9a',
  },
};

// Skyline of the range from north (left) to south: Tsurugi, Tateyama, Yakushi.
const RANGE = [
  [-2.4, -0.1], [-1.6, 0.4], [-1.32, 0.52], [-1.14, 0.63], [-1.0, 0.54], [-0.84, 0.64], [-0.7, 0.68],
  [-0.58, 0.77], [-0.49, 0.85], [-0.43, 0.93], [-0.385, 0.985], [-0.34, 0.93], [-0.26, 0.81], [-0.19, 0.71],
  [-0.11, 0.79], [-0.04, 0.76], [0.04, 0.9], [0.09, 0.93], [0.14, 1.0], [0.19, 0.965], [0.23, 0.985],
  [0.33, 0.78], [0.4, 0.82], [0.52, 0.64], [0.64, 0.6], [0.78, 0.71], [0.93, 0.85], [1.04, 0.82],
  [1.18, 0.66], [1.36, 0.58], [1.6, 0.46], [2.4, 0],
];

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LATTICE = (() => {
  const r = random(3015); // the height of Tateyama in metres
  return Float32Array.from({ length: 65536 }, r);
})();

function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
  const a = LATTICE[y0 | x0], b = LATTICE[y0 | x1], c = LATTICE[y1 | x0], d = LATTICE[y1 | x1];
  return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
export const crease = (x, y) => 1 - Math.abs(2 * noise(x, y) - 1);

function profile(points, x) {
  let i = 1;
  while (i < points.length - 1 && points[i][0] < x) i++;
  const [x0, y0] = points[i - 1], [x1, y1] = points[i];
  return y0 + (y1 - y0) * clamp((x - x0) / (x1 - x0));
}

function skyline(x) {
  const rough = 0.055 + 0.05 * Math.exp(-((x + 0.36) ** 2) / 0.02);
  return profile(RANGE, x) +
    rough * (crease(x * 9 + 40, 3.3) - 0.6) + rough * 0.5 * (crease(x * 23 + 7, 9.1) - 0.6) +
    rough * 0.22 * (crease(x * 61, 5.7) - 0.6);
}

// Snow, shade and rock for the main range, one pixel at a time.
function drawRange(ctx, g, pal) {
  const scale = Math.min(1, 1500 / g.w);
  const w = Math.max(2, Math.round(g.w * scale));
  const top = g.base - g.amp * 1.1;
  const h = Math.max(2, Math.round((g.base - top) * scale));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  const img = c.createImageData(w, h);
  const px = img.data;
  const unit = g.amp * scale; // pixels per unit of mountain height
  const toX = (i) => (((i + 0.5) / w) * 2 - 1) * g.half;
  const stretch = (g.half * 2 * unit) / w; // world x to mountain units

  const sky = new Float32Array(w), lean = new Float32Array(w), broad = new Float32Array(w);
  for (let i = 0; i < w; i++) {
    sky[i] = skyline(toX(i));
    lean[i] = (profile(RANGE, toX(i) - 0.05) - profile(RANGE, toX(i) + 0.05)) * 1.4;
    // A smoothed skyline, so the slopes don't copy every notch above them.
    for (let q = -6; q <= 6; q++) broad[i] += profile(RANGE, toX(i) + q * 0.045) / 13;
  }

  // Height field: ridges that run down from the skyline and fork as they go.
  const field = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    const up = (h - j - 0.5) / unit;
    for (let i = 0; i < w; i++) {
      if (sky[i] - up < -0.03) continue;
      const v = broad[i] - up + 2, x = toX(i);
      const wx = x * 2.1 + 0.62 * (noise(x * 2.6 + 11, v * 2.7) - 0.5) + 0.2 * (noise(x * 8 + 3, v * 7 + 5) - 0.5);
      field[j * w + i] =
        crease(wx * 2.6 + 5, v * 2.1 + 2) +
        0.4 * crease(wx * 5.4 + 17, v * 4.6 + 8) +
        0.13 * crease(wx * 12 + 31, v * 10 + 4) +
        0.045 * crease(wx * 27 + 9, v * 23 + 6);
    }
  }

  const tones = pal.snow.map(hex), haze = hex(pal.haze);
  const d = Math.max(1, Math.round(unit * 0.006));
  const gain = 0.03 / (d / unit);
  const edge = 0.035;
  for (let j = 0; j < h; j++) {
    const up = (h - j - 0.5) / unit;
    for (let i = 0; i < w; i++) {
      const v = sky[i] - up;
      const cover = clamp(v * unit + 0.5);
      if (!cover) continue;
      const o = j * w + i;
      const l = field[o - (i >= d ? d : 0)], r = field[o + (i < w - d ? d : 0)];
      const dn = field[o + (j < h - d ? d * w : 0)];
      // Light comes from the right and slightly above.
      let light = 0.52 + (l - r) * gain * 1.15 / Math.max(0.6, stretch) + (field[o] - dn) * gain * 0.35;
      light += lean[i] * Math.exp(-v * 5) - 0.2 * smooth(0.25, 0.8, v);
      const grain = noise(i / unit * 26, j / unit * 34);
      light += (grain - 0.5) * 0.12;

      // Flat tones with soft edges, like a woodblock print.
      const s1 = smooth(0.66 - edge, 0.66 + edge, light);
      const s2 = smooth(0.46 - edge, 0.46 + edge, light);
      const s3 = smooth(0.24 - edge, 0.24 + edge, light);
      const bare = smooth(0.5, 0.62, v * 0.62 + grain * 0.34 + (0.5 - light) * 0.42);
      const fog = smooth(0.38, 0, up) * 0.8;
      for (let k = 0; k < 3; k++) {
        let t = tones[3][k] + (tones[2][k] - tones[3][k]) * s3;
        t += (tones[1][k] - t) * s2;
        t += (tones[0][k] - t) * s1;
        t += (tones[4][k] - t) * bare * 0.85;
        px[o * 4 + k] = t + (haze[k] - t) * fog;
      }
      px[o * 4 + 3] = cover * 255;
    }
  }
  c.putImageData(img, 0, 0);
  ctx.drawImage(cv, 0, top, g.w, g.base - top);
}

function foothills(ctx, g, pal) {
  const layers = [
    { rise: 0.36, vary: 0.2, f: 2.2, off: 3, col: pal.ridge[0], fog: 0.75 },
    { rise: 0.22, vary: 0.16, f: 3.4, off: 21, col: pal.ridge[1], fog: 0.55 },
    { rise: 0.1, vary: 0.1, f: 5.2, off: 47, col: pal.ridge[2], fog: 0.25 },
  ];
  for (const l of layers) {
    let peak = g.base;
    const stepX = Math.max(1, g.w / 700);
    ctx.beginPath();
    ctx.moveTo(0, g.base + 2);
    for (let i = 0; i <= g.w + stepX; i += stepX) {
      const x = ((i / g.w) * 2 - 1) * g.half;
      const y = g.base - g.amp * (l.rise + l.vary * (crease(x * l.f + l.off, 1.5) - 0.6) +
        l.vary * 0.3 * (noise(x * l.f * 5, l.off) - 0.5) + 0.012 * noise(x * 120, l.off));
      peak = Math.min(peak, y);
      ctx.lineTo(i, y);
    }
    ctx.lineTo(g.w + stepX, g.base + 2);
    ctx.closePath();
    ctx.fillStyle = l.col;
    ctx.fill();
    const mist = ctx.createLinearGradient(0, peak, 0, g.base);
    mist.addColorStop(0, pal.haze + '00');
    mist.addColorStop(1, pal.haze + Math.round(l.fog * 255).toString(16).padStart(2, '0'));
    ctx.fillStyle = mist;
    ctx.fill();
  }
}

function sky(ctx, g, pal, night) {
  const grad = ctx.createLinearGradient(0, 0, 0, g.base);
  [0, 0.34, 0.66, 0.9].forEach((s, i) => grad.addColorStop(s, pal.sky[i]));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, g.w, g.h);
  const r = random(77);
  if (night) {
    for (let i = 0; i < 190; i++) {
      const x = r() * g.w, y = r() ** 1.4 * g.base * 0.62, s = (0.0007 + r() * 0.0014) * g.u;
      ctx.fillStyle = `rgba(236,240,255,${0.3 + r() * 0.7})`;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    }
    const mx = g.w * 0.84, my = g.peak - g.u * 0.045, mr = g.u * 0.036;
    const glow = ctx.createRadialGradient(mx, my, mr, mx, my, mr * 7);
    glow.addColorStop(0, 'rgba(226,232,255,.36)');
    glow.addColorStop(1, 'rgba(226,232,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, g.w, g.base);
    ctx.fillStyle = '#fbf3dc';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
  }
  // Long, flat clouds sitting just behind the peaks.
  for (let i = 0; i < 15; i++) {
    const cx = r() * g.w, cy = g.peak + (r() - 0.35) * g.amp * 0.55;
    const len = (0.12 + r() * 0.3) * g.u, th = (0.003 + r() * 0.007) * g.u;
    ctx.fillStyle = pal.cloud;
    ctx.globalAlpha = night ? 0.16 : 0.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, len, th, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + len * 0.3, cy - th * 1.3, len * 0.5, th * 0.9, 0, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function city(ctx, g, pal) {
  const r = random(930);
  const u = g.u, ground = g.shore;
  const step = 0.0052 * u;
  // Two rows of buildings, the far one lower in contrast.
  for (const row of [0, 1]) {
    let x = -0.02 * u;
    while (x < g.w) {
      const bw = (0.018 + r() * 0.034) * u;
      const mid = Math.exp(-(((x / g.w - 0.3) / 0.22) ** 2)) + 0.7 * Math.exp(-(((x / g.w - 0.72) / 0.16) ** 2));
      const tall = r() < 0.2 ? 0.035 : 0;
      const bh = (0.014 + r() * 0.022 + mid * (0.016 + tall)) * u * (row ? 0.8 : 1.15);
      const y = ground - bh;
      ctx.globalAlpha = row ? 1 : 0.72;
      ctx.fillStyle = pal.city[Math.floor(r() * pal.city.length)];
      ctx.fillRect(x, y, bw + 0.5, bh + 2);
      ctx.fillStyle = pal.cityShade;
      ctx.fillRect(x, y, bw * 0.34, bh + 2);
      if (r() < 0.3) ctx.fillRect(x + bw * 0.45, y - 0.006 * u, bw * 0.25, 0.006 * u);
      for (let wy = y + step * 0.8; wy < ground - step; wy += step * 1.35) {
        for (let wx = x + step * 0.7; wx < x + bw - step * 0.8; wx += step * 1.25) {
          ctx.fillStyle = r() < pal.lit ? pal.windowOn : pal.window;
          ctx.fillRect(wx, wy, step * 0.62, step * 0.66);
        }
      }
      x += bw + (r() < 0.25 ? r() * 0.02 * u : 0);
    }
  }
  ctx.globalAlpha = 1;
  // Trees along the bank.
  ctx.fillStyle = pal.trees;
  for (let x = 0; x < g.w; x += (0.006 + r() * 0.011) * u) {
    const s = (0.005 + r() * 0.009) * u;
    ctx.beginPath(); ctx.arc(x, ground - s * 0.5, s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = pal.bank;
  ctx.fillRect(0, ground - 0.003 * u, g.w, 0.008 * u);
}

function river(ctx, g, pal) {
  const y0 = g.shore + 0.004 * g.u, depth = g.h - y0;
  const copy = document.createElement('canvas');
  copy.width = ctx.canvas.width; copy.height = ctx.canvas.height;
  copy.getContext('2d').drawImage(ctx.canvas, 0, 0);
  const k = 1.9; // squash the reflection so the peaks still show in it
  const bands = Math.max(24, Math.round(depth / Math.max(1.5, g.u * 0.003)));
  for (let i = 0; i < bands; i++) {
    const t = i / bands, bh = depth / bands;
    const wob = Math.sin(i * 1.7) * 0.5 + (noise(i * 0.9, 4.2) - 0.5) * 2;
    const dx = wob * (0.001 + t * 0.008) * g.u;
    const sy = Math.max(0, y0 - (i + 1) * bh * k);
    ctx.drawImage(copy, 0, sy, g.w, Math.max(1, bh * k), dx - 0.02 * g.u, y0 + i * bh, g.w + 0.04 * g.u, bh + 0.6);
  }
  const tint = ctx.createLinearGradient(0, y0, 0, g.h);
  tint.addColorStop(0, pal.water[0]); tint.addColorStop(1, pal.water[1]);
  ctx.fillStyle = tint;
  ctx.fillRect(0, y0, g.w, depth);
  const r = random(8);
  ctx.fillStyle = pal.glint;
  for (let i = 0; i < 170; i++) {
    const t = r() ** 0.8;
    ctx.globalAlpha = 0.08 + r() * 0.26;
    ctx.fillRect(r() * g.w, y0 + t * depth, (0.008 + r() * 0.045) * g.u * (0.4 + t), Math.max(0.6, 0.0016 * g.u * (0.4 + t)));
  }
  ctx.globalAlpha = 1;
}

function bridge(ctx, g, pal) {
  const u = g.u, y = g.deck, th = 0.017 * u;
  const span = 0.29 * u, foot = Math.min(g.h, y + 0.085 * u);
  const start = g.w / 2 - Math.ceil(g.w / 2 / span) * span - span / 2;
  for (let x = start; x < g.w + span; x += span) {
    ctx.fillStyle = pal.bridgeShade;
    ctx.fillRect(x - 0.014 * u, y + th, 0.028 * u, foot - y - th);
    ctx.fillStyle = pal.bridge;
    ctx.fillRect(x + 0.002 * u, y + th, 0.012 * u, foot - y - th);
    ctx.fillStyle = pal.bridgeShade;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x - 0.02 * u, foot, 0.04 * u, 0.02 * u);
    ctx.globalAlpha = 1;
    // Shallow haunch under the deck.
    ctx.fillStyle = pal.bridgeShade;
    ctx.beginPath();
    ctx.moveTo(x - span / 2, y + th);
    ctx.quadraticCurveTo(x - 0.05 * u, y + th, x - 0.014 * u, y + th + 0.022 * u);
    ctx.lineTo(x + 0.014 * u, y + th + 0.022 * u);
    ctx.quadraticCurveTo(x + 0.05 * u, y + th, x + span / 2, y + th);
    ctx.fill();
  }
  ctx.fillStyle = pal.bridge;
  ctx.fillRect(0, y, g.w, th * 0.6);
  ctx.fillStyle = pal.bridgeShade;
  ctx.fillRect(0, y + th * 0.6, g.w, th * 0.4 + 0.5);
  // Railing and lamp posts.
  ctx.fillStyle = pal.bridge;
  ctx.fillRect(0, y - 0.0085 * u, g.w, 0.0018 * u);
  for (let x = start; x < g.w + span; x += span / 24) ctx.fillRect(x, y - 0.0085 * u, 0.0013 * u, 0.0085 * u);
  for (let x = start + span / 2; x < g.w + span; x += span) {
    ctx.fillRect(x, y - 0.06 * u, 0.0026 * u, 0.06 * u);
    ctx.fillRect(x - 0.011 * u, y - 0.061 * u, 0.0246 * u, 0.0024 * u);
    ctx.fillStyle = pal.windowOn;
    ctx.fillRect(x - 0.011 * u, y - 0.0586 * u, 0.006 * u, 0.0028 * u);
    ctx.fillRect(x + 0.0076 * u, y - 0.0586 * u, 0.006 * u, 0.0028 * u);
    ctx.fillStyle = pal.bridge;
  }
  // A two-car tram.
  const car = 0.098 * u, hgt = 0.036 * u, tx = g.w * 0.5 - car * 1.35, ty = y - hgt - 0.004 * u;
  for (const n of [0, 1]) {
    const x = tx + n * (car + 0.004 * u);
    ctx.fillStyle = pal.bridge;
    ctx.fillRect(x, ty, car, hgt);
    ctx.fillStyle = pal.tram;
    ctx.fillRect(x, ty + hgt * 0.62, car, hgt * 0.38);
    ctx.fillRect(x, ty, car, hgt * 0.1);
    ctx.fillStyle = pal.tramGlass;
    for (let i = 0; i < 5; i++) ctx.fillRect(x + car * (0.05 + i * 0.185), ty + hgt * 0.2, car * 0.155, hgt * 0.34);
    ctx.fillStyle = pal.bridgeShade;
    ctx.fillRect(x + car * 0.12, ty + hgt, car * 0.2, 0.004 * u);
    ctx.fillRect(x + car * 0.68, ty + hgt, car * 0.2, 0.004 * u);
  }
  ctx.fillRect(tx + car, ty + hgt * 0.15, 0.004 * u, hgt * 0.8);
}

// Pieces for the opening drive: the range on its own, and a strip of city.
export function rangeStrip(w, h, theme) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(w); cv.height = Math.round(h);
  const ctx = cv.getContext('2d'), pal = PALETTES[theme];
  const g = { w: cv.width, h: cv.height, base: cv.height, amp: cv.height / 1.12 };
  g.half = (0.56 * g.w) / (2 * g.amp);
  drawRange(ctx, g, pal);
  foothills(ctx, g, pal);
  // The ends melt into the sky.
  ctx.globalCompositeOperation = 'destination-in';
  const fade = ctx.createLinearGradient(0, 0, g.w, 0);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.12, '#000'); fade.addColorStop(0.9, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, g.w, g.h);
  return cv;
}

export function cityStrip(w, h, theme, u) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(w); cv.height = Math.round(h);
  city(cv.getContext('2d'), { w: cv.width, h: cv.height, u, shore: cv.height - 0.004 * u }, PALETTES[theme]);
  return cv;
}

export function drawScene(w, h, theme) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(w); cv.height = Math.round(h);
  const ctx = cv.getContext('2d', { willReadFrequently: w * h < 700000 });
  const pal = PALETTES[theme];
  const aspect = w / h, tall = smooth(1.3, 0.55, aspect);
  const g = { w: cv.width, h: cv.height };
  g.u = Math.min(h, w * (0.62 + 0.75 * tall)); // drawing unit for city, bridge and tram
  g.shore = h * (0.77 + 0.02 * tall);
  g.base = g.shore - 0.012 * g.u;
  g.peak = h * (0.36 + 0.115 * tall);
  g.amp = g.base - g.peak;
  g.half = 1.12 - 0.52 * tall; // how much of the range is in view
  g.deck = h * (0.855 + 0.005 * tall);
  sky(ctx, g, pal, theme === 'dark');
  drawRange(ctx, g, pal);
  foothills(ctx, g, pal);
  city(ctx, g, pal);
  river(ctx, g, pal);
  bridge(ctx, g, pal);
  return cv;
}
