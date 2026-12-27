// Small illustrations for the projects, drawn on a 512 x 512 canvas.
// Project drawings show what each project does, not screenshots. The campuses are
// simplified drawings of the real places, without the universities' logos.
import { canvas2d, Mosaic } from './mosaic.js';
import { random, rangeStrip } from './scene.js';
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

// ---- Campus parts ----

const campus = (k) => (k === COLORS.dark
  ? { night: true, lit: 0.42, skyT: ['#0f1830', '#33477a', '#6a6a9a'], skyI: ['#0d1530', '#2f3a70', '#8a5a84'], sun: '#fbf3dc', far: '#1a274a', hill2: '#2b3a66', hill1: '#1e2b52',
    wall: '#56648c', shade: '#3a4870', glass: '#1b2a50', glassLight: '#2f4676', glassDeep: '#0f1830', on: '#ffc766', cream: '#8a7f8c', creamShade: '#a89a9c', pane: '#1b2446', brick: '#5a3c48', brickShade: '#452e3c',
    leaf: ['#21463f', '#2f5f4c', '#437a58'], cedar: '#12292c', cedarLight: '#1b3a39', trunk: '#1a1a2a', grass: '#1c3a38', grass2: '#26493f', road: '#2a3150', path: '#3a4166', line: '#a9b4d0', gold: '#e9a53c', roof: '#7a8bb4', roofLine: '#53648f' }
  : { night: false, lit: 0.06, skyT: ['#7fa9cb', '#bcd3dc', '#f6d9bd'], skyI: ['#8fb3cf', '#f0d3b4', '#f3b48c'], sun: '#fff3d0', far: '#54678f', hill2: '#8f9cbf', hill1: '#6478a8',
    wall: '#c3c6d0', shade: '#949bb0', glass: '#40597f', glassLight: '#7fa3bd', glassDeep: '#2b3f62', on: '#ffdf9a', cream: '#f0dfb0', creamShade: '#d3bb88', pane: '#4a4a62', brick: '#a4644a', brickShade: '#7f4a3a',
    leaf: ['#5f8f4e', '#86b157', '#b4cf6e'], cedar: '#24483f', cedarLight: '#35624f', trunk: '#4a3a34', grass: '#6f9a5a', grass2: '#8fb668', road: '#7c8294', path: '#c9b9a4', line: '#fffaf1', gold: '#e9a53c', roof: '#e4e9ee', roofLine: '#a9b4c6' });
const fade = (c, cols, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
  box(c, g, 0, 0, 512, 512);
};
// A tall avenue tree: trunk, then leaves in three tones from the shaded side to the lit side.
function leafy(c, t, x, y, h, seed) {
  const r = random(seed + 50);
  box(c, t.trunk, x - h * 0.014, y - h * 0.5, h * 0.028, h * 0.5);
  t.leaf.forEach((col, k) => {
    for (let i = 0; i < 17; i++) {
      const v = r(), wide = Math.sin(Math.PI * (0.12 + v * 0.8)) * 0.2;
      dot(c, col, x + ((r() * 2 - 1) * wide - k * 0.022 + 0.02) * h, y - h * (0.24 + v * 0.7 + k * 0.012), h * (0.068 - k * 0.017));
    }
  });
}
function cedar(c, t, x, y, h) {
  box(c, t.trunk, x - h * 0.02, y - h * 0.2, h * 0.04, h * 0.2);
  for (let i = 0; i < 6; i++) {
    const w = h * (0.25 - i * 0.034), b = y - h * (0.1 + i * 0.14);
    poly(c, t.cedar, [[x - w, b], [x, b - h * 0.26], [x + w, b]]);
    poly(c, t.cedarLight, [[x - w * 0.8, b - h * 0.02], [x - w * 0.05, b - h * 0.22], [x - w * 0.15, b - h * 0.02]]);
  }
}
function round(c, t, x, y, h) {
  box(c, t.trunk, x - h * 0.03, y - h * 0.45, h * 0.06, h * 0.45);
  for (const [k, dx, dy, s] of [[0, 0, 0.64, 0.33], [0, 0.2, 0.5, 0.2], [1, -0.08, 0.7, 0.25], [2, -0.14, 0.78, 0.13]]) dot(c, t.leaf[k], x + dx * h, y - dy * h, s * h);
}
function hedge(c, t, x, y, w, h, seed) {
  const r = random(seed);
  box(c, t.cedar, x, y + h * 0.3, w, h);
  for (let i = 0; i < 40; i++) dot(c, i % 3 ? t.cedarLight : t.leaf[0], x + r() * w, y + h * (0.25 + r() * 0.7), h * 0.16);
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

  // Gofuku campus: the avenue of tall trees at the gate and the grey block with a glass corner.
  toyama(c, k) {
    const t = campus(k), r = random(8);
    fade(c, t.skyT, 340);
    c.drawImage(rangeStrip(760, 220, t.night ? 'dark' : 'light'), -150, 118, 760, 220);
    // Haze over the foot of the mountains.
    const haze = c.createLinearGradient(0, 226, 0, 300);
    haze.addColorStop(0, t.far + '00'); haze.addColorStop(0.45, t.far + 'e0'); haze.addColorStop(1, t.far);
    box(c, haze, 0, 226, 512, 160);
    // Main block: front, glass corner, then the side running away down the avenue.
    box(c, t.wall, 96, 112, 60, 30);
    line(c, t.trunk, 3, [[142, 112], [142, 78]]); line(c, t.trunk, 2, [[112, 112], [112, 94]]);
    box(c, t.wall, 18, 138, 168, 240);
    box(c, t.shade, 0, 146, 22, 232);
    poly(c, t.shade, [[222, 144], [318, 184], [318, 378], [222, 378]]);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) box(c, r() < t.lit ? t.on : t.glass, 32 + x * 38, 156 + y * 40, 25, 20);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const a = 230 + x * 17, top = (v) => 158 + (v - 222) * 0.34 + y * (40 - (v - 222) * 0.06);
      poly(c, r() < t.lit ? t.on : t.glass, [[a, top(a)], [a + 11, top(a + 11)], [a + 11, top(a + 11) + 17], [a, top(a) + 18]]);
    }
    box(c, t.glassDeep, 180, 136, 46, 242);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 3; x++) box(c, r() < t.lit ? t.on : [t.glass, t.glassLight, t.glass][x], 183 + x * 14, 141 + y * 25, 12, 21);
    // Avenue, with the trees shrinking towards the far end.
    poly(c, t.grass, [[0, 366], [512, 366], [512, 512], [0, 512]]);
    poly(c, t.road, [[356, 372], [376, 372], [470, 512], [40, 512]]);
    poly(c, t.gold, [[364, 374], [366, 374], [232, 512], [220, 512]]);
    poly(c, t.line, [[374, 374], [376, 374], [452, 512], [438, 512]]);
    poly(c, t.line, [[356, 374], [358, 374], [80, 512], [64, 512]]);
    for (let i = 6; i >= 0; i--) {
      const s = 0.24 + ((6 - i) / 6) ** 1.7 * 0.76, y = 372 + s * 62;
      leafy(c, t, 358 - s * 74, y - s * 6, s * 205, i);
      leafy(c, t, 380 + s * 86, y + s * 4, s * 262, i + 9);
    }
    cedar(c, t, 214, 408, 190); cedar(c, t, 168, 414, 226);
    leafy(c, t, 66, 422, 186, 31);
    hedge(c, t, -20, 408, 170, 46, 3); hedge(c, t, 408, 440, 130, 62, 4);
  },

  // Islamabad campus: cream blocks with brick stair towers, and the hills behind.
  comsats(c, k) {
    const t = campus(k), r = random(17);
    fade(c, t.skyI, 330);
    dot(c, t.sun, 420, 58, 28);
    poly(c, t.hill2, [[0, 128], [60, 96], [120, 116], [176, 84], [236, 112], [300, 74], [366, 112], [430, 88], [512, 122], [512, 350], [0, 350]]);
    poly(c, t.hill1, [[0, 158], [84, 134], [150, 156], [232, 128], [310, 150], [392, 126], [454, 154], [512, 140], [512, 350], [0, 350]]);
    const block = (x, y, w, cols) => {
      box(c, t.cream, x, y, w, 362 - y); box(c, t.creamShade, x, y, w, 7);
      const gap = w / cols;
      for (let j = 0; y + 22 + j * 34 < 318; j++) for (let i = 0; i < cols; i++) box(c, r() < t.lit ? t.on : t.pane, x + gap * (i + 0.5) - 6, y + 22 + j * 34, 12, 18);
      // Arches along the ground floor.
      box(c, t.brick, x, 326, w, 36);
      for (let i = 0; i < cols; i++) { const ax = x + gap * (i + 0.5); dot(c, t.pane, ax, 342, 9); box(c, t.pane, ax - 9, 342, 18, 20); }
    };
    const tower = (x, y, w) => {
      box(c, t.brick, x, y, w, 362 - y); box(c, t.brickShade, x + w * 0.72, y, w * 0.28, 362 - y); box(c, t.creamShade, x - 3, y - 6, w + 6, 8);
      for (let j = 0; y + 18 + j * 24 < 320; j++) box(c, r() < t.lit + 0.2 ? t.on : t.glass, x + w * 0.3, y + 18 + j * 24, w * 0.26, 18);
      box(c, t.pane, x + w * 0.28, 332, w * 0.32, 30);
    };
    block(392, 232, 120, 4); block(250, 208, 104, 4); block(98, 194, 116, 4); block(-24, 208, 66, 2);
    tower(346, 186, 54); tower(206, 172, 54); tower(36, 158, 66);
    // Lawn, path and the striped roofs of the parking shades.
    box(c, t.grass, 0, 360, 512, 152); box(c, t.path, 0, 360, 512, 10);
    poly(c, t.grass2, [[0, 392], [512, 376], [512, 402], [0, 424]]);
    for (const [x, y, s] of [[26, 392, 78], [150, 386, 62], [292, 388, 70], [470, 392, 84]]) round(c, t, x, y, s);
    const roof = (x, y, w, h, slant) => {
      for (let i = 0; i < 5; i++) box(c, t.trunk, x + 16 + i * (w - 36) / 4, y + h - 4, 5, 44);
      poly(c, t.roof, [[x + slant, y], [x + w + slant, y], [x + w, y + h], [x, y + h]]);
      for (let i = 1; i < 12; i++) line(c, t.roofLine, 2, [[x + slant + (i * w) / 12, y], [x + (i * w) / 12, y + h]]);
    };
    poly(c, t.path, [[0, 462], [512, 440], [512, 512], [0, 512]]);
    roof(-40, 436, 330, 32, 40);
    round(c, t, 346, 500, 74); round(c, t, 444, 510, 92);
  },

  // Beside the jobs: a desk in Toyama, a van and its app, a laptop, and paper turning into an app.
  lab(c, k) {
    box(c, k.pale, 0, 0, 512, 512); box(c, k.ink, 34, 34, 226, 176);
    c.save(); c.beginPath(); c.rect(44, 44, 206, 156); c.clip();
    box(c, k === COLORS.dark ? '#142042' : '#bcd0d6', 44, 44, 206, 156); c.drawImage(rangeStrip(420, 130, k === COLORS.dark ? 'dark' : 'light'), -40, 82, 420, 130); c.restore();
    box(c, k.ink, 143, 34, 8, 176);
    box(c, k.peach, 0, 424, 512, 88); box(c, 'rgba(10,14,34,.2)', 0, 424, 512, 10);
    box(c, k.ink, 150, 164, 326, 214); box(c, k.deep, 162, 176, 302, 190); box(c, k.ink, 292, 378, 42, 40); box(c, k.ink, 242, 412, 142, 14);
    const cols = [k.coral, k.sun, k.green, k.mid, k.peach, k.white];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 176 + i * 36, y = 190 + j * 41; box(c, cols[(i * 2 + j * 3) % 6], x, y, 31, 34); dot(c, cols[(i * 2 + j * 3 + 2) % 6], x + 15, y + 15, 8); }
    c.strokeStyle = k.white; c.lineWidth = 5; c.strokeRect(248, 231, 31, 34);
    [0.9, 0.6, 0.75, 0.4, 0.85, 0.5, 0.7].forEach((f, i) => box(c, i === 2 ? k.sun : k.white, 334, 192 + i * 23, 116 * f, 9));
    box(c, k.white, 176, 440, 226, 30); for (let i = 0; i < 9; i++) box(c, k.mid, 184 + i * 24, 447, 17, 15);
    box(c, k.coral, 62, 372, 58, 66); line(c, k.coral, 10, [[120, 388], [138, 388], [138, 418], [120, 418]]);
  },
  van(c, k) {
    box(c, k.sun, 0, 0, 512, 512); dot(c, k.white, 404, 96, 44);
    poly(c, k.peach, [[0, 300], [90, 214], [180, 270], [296, 190], [420, 262], [512, 220], [512, 400], [0, 400]]);
    box(c, k.deep, 0, 384, 512, 128); for (let i = 0; i < 5; i++) box(c, k.white, 10 + i * 112, 452, 62, 9);
    poly(c, k.white, [[36, 392], [36, 206], [58, 188], [336, 188], [408, 280], [462, 298], [474, 330], [474, 392]]);
    box(c, k.coral, 36, 314, 438, 24); poly(c, k.ink, [[304, 280], [304, 210], [330, 210], [384, 280]]);
    for (const x of [62, 142, 222]) box(c, k.ink, x, 212, 66, 62);
    line(c, k.mid, 4, [[296, 200], [296, 388]]); box(c, k.sun, 456, 306, 18, 22);
    for (const x of [122, 392]) { dot(c, k.ink, x, 394, 44); dot(c, k.pale, x, 394, 20); }
    box(c, k.ink, 54, 32, 108, 146); box(c, k.white, 63, 44, 90, 118); line(c, k.mid, 7, [[76, 146], [76, 112], [116, 112], [116, 78]]); dot(c, k.coral, 116, 72, 13); dot(c, k.green, 76, 146, 9);
  },
  laptop(c, k) {
    box(c, k.green, 0, 0, 512, 512); box(c, k.peach, 0, 386, 512, 126); box(c, 'rgba(10,14,34,.18)', 0, 386, 512, 9);
    box(c, k.ink, 86, 116, 340, 250); box(c, k.deep, 100, 130, 312, 222);
    dot(c, k.coral, 118, 147, 6); dot(c, k.sun, 136, 147, 6); dot(c, k.white, 154, 147, 6);
    [[0, 0.5, 1], [1, 0.62, 2], [2, 0.42, 0], [2, 0.6, 3], [1, 0.3, 2], [0, 0.44, 1]].forEach(([d, f, i], n) => box(c, [k.coral, k.sun, k.white, k.peach][i], 118 + d * 20, 172 + n * 28, 150 * f + 24, 12));
    box(c, k.white, 280, 170, 116, 166); box(c, k.coral, 280, 170, 116, 40); box(c, k.mid, 292, 224, 42, 42); box(c, k.sun, 342, 224, 42, 42); for (const y of [280, 298, 316]) box(c, k.pale, 292, y, 92, 9);
    poly(c, k.pale, [[86, 366], [426, 366], [474, 412], [38, 412]]); box(c, k.mid, 38, 412, 436, 12); box(c, k.mid, 214, 392, 84, 14);
    box(c, k.white, 408, 432, 62, 56); line(c, k.white, 8, [[468, 444], [486, 444], [486, 472], [468, 472]]); line(c, k.white, 5, [[428, 424], [434, 410], [426, 398]]); line(c, k.white, 5, [[448, 424], [454, 410], [446, 398]]);
  },
  phone(c, k) {
    box(c, k.mid, 0, 0, 512, 512); poly(c, k.deep, [[0, 512], [512, 250], [512, 512]]);
    [[-0.14, 30, 196], [0.08, 46, 168], [-0.03, 40, 148]].forEach(([a, x, y], n) => {
      c.save(); c.translate(x + 85, y + 110); c.rotate(a); box(c, 'rgba(10,14,34,.2)', -80, -104, 172, 220); box(c, n === 1 ? k.peach : k.white, -86, -110, 172, 220);
      if (n === 2) { box(c, k.coral, -66, -90, 78, 13); for (let i = 0; i < 6; i++) { box(c, k.ink, -66, -58 + i * 25, 14, 14); box(c, k.mid, -42, -55 + i * 25, 104 - (i % 3) * 22, 8); } } c.restore();
    });
    box(c, k.sun, 222, 246, 34, 20); poly(c, k.sun, [[252, 228], [286, 256], [252, 284]]);
    box(c, k.ink, 296, 60, 182, 392); box(c, k.white, 308, 84, 158, 336); box(c, k.coral, 308, 84, 158, 46); box(c, k.white, 322, 101, 74, 12); dot(c, k.ink, 387, 436, 9);
    [k.sun, k.green, k.mid, k.peach].forEach((col, i) => { const y = 146 + i * 58; box(c, k.pale, 320, y, 134, 46); box(c, col, 328, y + 8, 30, 30); box(c, k.deep, 368, y + 11, 56, 8); box(c, k.mid, 368, y + 27, 38, 7); line(c, k.green, 5, [[430, y + 23], [437, y + 31], [448, y + 15]]); });
    box(c, k.coral, 356, 384, 62, 24);
  },

  // Nine little pictures, like the ones an image classifier learns from.
  pictures(c, k) {
    box(c, k.ink, 0, 0, 512, 512);
    const eye = (x, y, s = 5) => { dot(c, k.white, x, y, s); dot(c, '#14151f', x, y, s * 0.6); };
    const wheel = (x, y, s) => { dot(c, '#14151f', x, y, s); dot(c, k.pale, x, y, s * 0.45); };
    const TILES = [
      () => { // aeroplane
        box(c, '#8fb3cf', 0, 0, 156, 156); poly(c, '#fffaf1', [[0, 130], [60, 112], [156, 128], [156, 156], [0, 156]]);
        poly(c, '#3f5583', [[62, 74], [88, 74], [58, 20], [44, 20]]); poly(c, '#fffaf1', [[16, 70], [116, 60], [144, 76], [116, 90], [30, 90]]);
        poly(c, '#d8553d', [[16, 72], [8, 38], [26, 38], [44, 70]]); poly(c, '#54678f', [[66, 82], [96, 82], [58, 130], [42, 130]]);
        for (let i = 0; i < 5; i++) box(c, '#1c2a4d', 52 + i * 13, 69, 6, 6);
      },
      () => { // cat
        box(c, '#4d7a70', 0, 0, 156, 156); poly(c, '#e9a53c', [[28, 156], [40, 112], [116, 112], [128, 156]]);
        poly(c, '#e9a53c', [[34, 72], [36, 20], [68, 44], [90, 44], [120, 20], [122, 72]]); c.fillStyle = '#e9a53c'; c.beginPath(); c.ellipse(78, 78, 46, 40, 0, 0, 7); c.fill();
        poly(c, '#a8612a', [[70, 40], [78, 62], [86, 40]]); poly(c, '#f2b391', [[42, 48], [43, 33], [55, 43]]); poly(c, '#f2b391', [[114, 48], [113, 33], [101, 43]]);
        dot(c, '#fffaf1', 68, 94, 13); dot(c, '#fffaf1', 88, 94, 13); eye(60, 72, 8); eye(96, 72, 8); poly(c, '#d8553d', [[71, 84], [85, 84], [78, 93]]);
        for (const s of [-1, 1]) for (const y of [90, 99]) line(c, '#1c2a4d', 2, [[78 + s * 22, y], [78 + s * 58, y + (y - 94)]]);
      },
      () => { // lorry
        box(c, '#f2b391', 0, 0, 156, 156); box(c, '#5b6c8c', 0, 118, 156, 38); box(c, '#fffaf1', 10, 38, 88, 72); box(c, '#d8553d', 10, 64, 88, 14);
        poly(c, '#1f4c96', [[102, 110], [102, 54], [128, 54], [146, 82], [146, 110]]); poly(c, '#c9e0ea', [[110, 80], [110, 62], [125, 62], [136, 80]]);
        box(c, '#1c2a4d', 10, 108, 136, 8); wheel(38, 118, 15); wheel(122, 118, 15);
      },
      () => { // bird
        box(c, '#c9cfe0', 0, 0, 156, 156); line(c, '#5a3624', 8, [[0, 128], [156, 114]]); poly(c, '#4d7a70', [[118, 116], [146, 88], [150, 112]]);
        poly(c, '#3f5583', [[52, 94], [6, 120], [18, 90], [44, 74]]); c.fillStyle = '#3f5583'; c.beginPath(); c.ellipse(74, 84, 40, 30, -0.4, 0, 7); c.fill();
        c.fillStyle = '#d8553d'; c.beginPath(); c.ellipse(88, 92, 24, 20, -0.5, 0, 7); c.fill(); dot(c, '#3f5583', 104, 54, 23);
        poly(c, '#e9a53c', [[122, 46], [148, 56], [122, 63]]); eye(109, 50, 6); poly(c, '#1c2a4d', [[42, 78], [84, 72], [62, 104], [30, 104]]); line(c, '#5a3624', 4, [[76, 110], [76, 123]]); line(c, '#5a3624', 4, [[88, 110], [88, 122]]);
      },
      () => { // car
        box(c, '#e9a53c', 0, 0, 156, 156); poly(c, '#7f92bd', [[0, 100], [44, 58], [84, 92], [120, 50], [156, 88], [156, 120], [0, 120]]); box(c, '#474c66', 0, 114, 156, 42);
        poly(c, '#d8553d', [[12, 118], [12, 86], [34, 80], [52, 52], [104, 52], [126, 80], [146, 88], [146, 118]]); poly(c, '#1b2747', [[44, 80], [58, 60], [76, 60], [76, 80]]); poly(c, '#1b2747', [[82, 80], [82, 60], [100, 60], [114, 80]]);
        box(c, '#fffaf1', 134, 90, 12, 9); wheel(42, 118, 16); wheel(116, 118, 16);
      },
      () => { // frog
        box(c, '#6f97b0', 0, 0, 156, 156); c.fillStyle = '#33524f'; c.beginPath(); c.ellipse(78, 132, 74, 20, 0, 0, 7); c.fill();
        c.fillStyle = '#6fa05a'; for (const x of [32, 124]) { c.beginPath(); c.ellipse(x, 112, 24, 18, 0, 0, 7); c.fill(); } c.beginPath(); c.ellipse(78, 88, 50, 40, 0, 0, 7); c.fill();
        dot(c, '#6fa05a', 48, 48, 20); dot(c, '#6fa05a', 108, 48, 20); eye(48, 46, 12); eye(108, 46, 12);
        c.fillStyle = '#dbe3a8'; c.beginPath(); c.ellipse(78, 108, 32, 19, 0, 0, 7); c.fill(); line(c, '#1c2a4d', 4, [[44, 80], [62, 89], [94, 89], [112, 80]]);
      },
      () => { // ship
        box(c, '#f3c4a3', 0, 0, 156, 156); dot(c, '#fff3d0', 124, 32, 15); box(c, '#3f5583', 0, 110, 156, 46);
        box(c, '#fffaf1', 46, 56, 62, 28); box(c, '#d8553d', 66, 24, 20, 32); box(c, '#1c2a4d', 66, 24, 20, 8); for (let i = 0; i < 4; i++) box(c, '#1c2a4d', 53 + i * 13, 64, 7, 8);
        poly(c, '#1c2a4d', [[8, 82], [148, 82], [128, 122], [28, 122]]); poly(c, '#d8553d', [[21, 108], [135, 108], [128, 122], [28, 122]]); for (let i = 0; i < 4; i++) box(c, '#c9cfe0', i * 42 + 6, 134, 26, 4);
      },
      () => { // dog
        box(c, '#d8553d', 0, 0, 156, 156); poly(c, '#fffaf1', [[34, 156], [48, 114], [108, 114], [122, 156]]);
        c.fillStyle = '#e8d3b4'; c.beginPath(); c.ellipse(78, 72, 38, 42, 0, 0, 7); c.fill(); c.fillStyle = '#5a3624'; c.beginPath(); c.ellipse(36, 74, 15, 36, 0.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(120, 74, 15, 36, -0.2, 0, 7); c.fill();
        dot(c, '#a87850', 95, 62, 15); eye(62, 64, 7); eye(94, 64, 7); c.fillStyle = '#fffaf1'; c.beginPath(); c.ellipse(78, 94, 23, 18, 0, 0, 7); c.fill();
        c.fillStyle = '#14151f'; c.beginPath(); c.ellipse(78, 84, 10, 7, 0, 0, 7); c.fill(); box(c, '#f08a94', 72, 100, 12, 17); line(c, '#14151f', 3, [[66, 98], [78, 101], [90, 98]]);
      },
      () => { // deer
        box(c, '#f3e7d6', 0, 0, 156, 156); poly(c, '#4d7a70', [[0, 156], [0, 116], [70, 104], [156, 120], [156, 156]]);
        for (const s of [-1, 1]) { line(c, '#5a3624', 6, [[78 + s * 12, 52], [78 + s * 28, 30], [78 + s * 28, 8]]); line(c, '#5a3624', 5, [[78 + s * 27, 30], [78 + s * 48, 18]]); poly(c, '#b4764a', [[78 + s * 16, 62], [78 + s * 52, 48], [78 + s * 26, 76]]); }
        poly(c, '#b4764a', [[54, 156], [62, 100], [94, 100], [102, 156]]); poly(c, '#b4764a', [[52, 54], [104, 54], [92, 112], [64, 112]]); poly(c, '#f0dcc0', [[66, 94], [90, 94], [88, 114], [68, 114]]);
        c.fillStyle = '#14151f'; c.beginPath(); c.ellipse(78, 104, 9, 6, 0, 0, 7); c.fill(); eye(62, 74, 6); eye(94, 74, 6);
      },
    ];
    TILES.forEach((tile, i) => {
      c.save(); c.translate(12 + (i % 3) * 166, 12 + Math.floor(i / 3) * 166);
      c.beginPath(); c.rect(0, 0, 156, 156); c.clip(); tile(); c.restore();
    });
  },
};

// Shown sharp at rest, and drawn larger because of it.
const SHARP = ['avatar', 'toyama', 'comsats'];

export function drawArt(name, theme, outfit, size = SHARP.includes(name) ? 1024 : 512) {
  const c = canvas2d(size, size, { willReadFrequently: true });
  c.scale(size / 512, size / 512);
  if (name === 'avatar') drawAvatar(c, theme, outfit);
  else ART[name](c, COLORS[theme]);
  return c.canvas;
}

// A project thumbnail: a mosaic that sharpens on hover, focus or tap.
// The portrait and the campuses work the other way round: sharp at rest, a mosaic on hover, focus or tap.
export function setupThumb(button, still) {
  const cv = button.querySelector('canvas'), res = button.querySelector('.res');
  const ctx = cv.getContext('2d');
  const rest = SHARP.includes(button.dataset.art) ? 4 : 0;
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
