// Shared by the opening drive and the arrival scene: colours through the night, and the vehicles.
import { clamp, smooth } from './scene.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (...stops) => stops.map(([d, c]) => [d, rgb(c)]);
// Colours at each moment, from 0 (night) to 1 (sun up).
export const TIME = {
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
export const mix = (stops, d) => {
  let i = 1;
  while (i < stops.length - 1 && stops[i][0] < d) i++;
  const [a, p] = stops[i - 1], [b, q] = stops[i], t = clamp((d - a) / (b - a));
  return `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join()})`;
};
export const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };
export const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
export const disc = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export const chance = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export function ferry(c, x, y, s, d) {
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

export function car(c, x, y, s, roll, d) {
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

// An oncoming Pakistani lorry with painted panels, a carved crown over the cab and hanging chains.
// x is the middle, y the road, s its height. It faces left.
export function truck(c, x, y, s, roll, d) {
  const night = 1 - smooth(0.45, 0.85, d), red = '#c8372d', blue = '#1f5fa8', green = '#1d7a55', gold = '#f2b632', cream = '#fff3d6', pink = '#e8628c', dark = '#141a30';
  const l = x - s, bed = l + s * 0.62, len = s * 1.38, top = y - s * 0.86, floor = y - s * 0.24;
  if (night > 0) {
    const g = c.createLinearGradient(l, 0, l - s * 1.7, 0);
    g.addColorStop(0, `rgba(255,232,170,${0.5 * night})`); g.addColorStop(1, 'rgba(255,232,170,0)');
    poly(c, g, [[l, y - s * 0.33], [l - s * 1.7, y - s * 0.5], [l - s * 1.7, y + s * 0.08], [l, y - s * 0.24]]);
  }
  c.globalAlpha = 0.35; c.fillStyle = '#050914'; c.beginPath(); c.ellipse(x, y, s * 1.05, s * 0.035, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  // Load bed: a frame, then painted panels.
  box(c, dark, l + s * 0.1, floor, s * 1.88, s * 0.09);
  box(c, red, bed, top, len, floor - top);
  box(c, gold, bed, top, len, s * 0.035); box(c, gold, bed, floor - s * 0.035, len, s * 0.035);
  const n = 4, pw = len / n, ph = floor - top - s * 0.13;
  for (let i = 0; i < n; i++) {
    const a = bed + i * pw + s * 0.02, b = top + s * 0.065, w = pw - s * 0.04, mx = a + w / 2, my = b + ph / 2;
    box(c, [blue, green, blue, green][i], a, b, w, ph);
    if (i % 2) { // a flower
      for (let k = 0; k < 8; k++) disc(c, k % 2 ? pink : cream, mx + Math.cos(k * 0.785) * s * 0.085, my + Math.sin(k * 0.785) * s * 0.085, s * 0.046);
      disc(c, gold, mx, my, s * 0.055); disc(c, red, mx, my, s * 0.024);
    } else { // a peacock with its tail open
      c.fillStyle = '#2fa36f'; c.beginPath(); c.ellipse(mx, my + s * 0.08, s * 0.125, s * 0.18, 0, Math.PI, 0); c.fill();
      for (let k = 0; k < 7; k++) {
        const t = Math.PI * (1.06 + k * 0.147), px = mx + Math.cos(t) * s * 0.125, py = my + s * 0.07 + Math.sin(t) * s * 0.17;
        poly(c, green, [[mx - s * 0.012, my + s * 0.1], [px, py], [mx + s * 0.012, my + s * 0.1]]);
        disc(c, gold, px, py, s * 0.03); disc(c, red, px, py, s * 0.014);
      }
      c.fillStyle = cream; c.beginPath(); c.ellipse(mx, my + s * 0.09, s * 0.038, s * 0.065, 0, 0, 7); c.fill();
      disc(c, cream, mx - s * 0.012, my + s * 0.005, s * 0.024); poly(c, gold, [[mx - s * 0.032, my - s * 0.004], [mx - s * 0.062, my + s * 0.01], [mx - s * 0.032, my + s * 0.016]]);
    }
    for (const [cx, cy] of [[a, b], [a + w, b], [a, b + ph], [a + w, b + ph]]) disc(c, gold, cx, cy, s * 0.022);
  }
  for (let i = 0; i < 14; i++) disc(c, [cream, pink, gold][i % 3], bed + (i + 0.5) * (len / 14), top - s * 0.004, s * 0.022);
  // Cab.
  poly(c, green, [[l, floor + s * 0.05], [l, y - s * 0.5], [l + s * 0.07, y - s * 0.76], [l + s * 0.6, y - s * 0.76], [l + s * 0.6, floor + s * 0.05]]);
  poly(c, '#1b2747', [[l + s * 0.07, y - s * 0.51], [l + s * 0.12, y - s * 0.7], [l + s * 0.21, y - s * 0.7], [l + s * 0.21, y - s * 0.51]]);
  box(c, '#1b2747', l + s * 0.26, y - s * 0.7, s * 0.25, s * 0.19);
  disc(c, '#c98f68', l + s * 0.35, y - s * 0.57, s * 0.05); box(c, cream, l + s * 0.3, y - s * 0.635, s * 0.1, s * 0.035);
  box(c, gold, l + s * 0.02, y - s * 0.475, s * 0.58, s * 0.03); box(c, red, l + s * 0.02, y - s * 0.445, s * 0.58, s * 0.03);
  for (let i = 0; i < 4; i++) { const f = l + s * (0.12 + i * 0.13); disc(c, i % 2 ? pink : cream, f, y - s * 0.34, s * 0.042); disc(c, gold, f, y - s * 0.34, s * 0.018); }
  // The crown leans out over the cab.
  poly(c, red, [[l + s * 0.6, y - s * 0.76], [l + s * 0.02, y - s * 0.76], [l - s * 0.08, y - s * 0.94], [l + s * 0.12, y - s * 1.02], [l + s * 0.6, y - s * 0.98]]);
  poly(c, blue, [[l + s * 0.55, y - s * 0.8], [l + s * 0.07, y - s * 0.8], [l, y - s * 0.92], [l + s * 0.14, y - s * 0.97], [l + s * 0.55, y - s * 0.94]]);
  for (let i = 0; i < 4; i++) { const f = l + s * (0.12 + i * 0.125); disc(c, gold, f, y - s * 0.87, s * 0.038); disc(c, i % 2 ? red : pink, f, y - s * 0.87, s * 0.02); }
  for (let i = 0; i < 6; i++) disc(c, i % 2 ? gold : cream, l + s * (-0.03 + i * 0.12), y - s * (0.965 + (i ? 0.03 : 0)), s * 0.022);
  box(c, night > 0.3 ? '#fff0cf' : cream, l - s * 0.012, y - s * 0.34, s * 0.05, s * 0.08);
  // Bumper and the chains that swing below it.
  box(c, gold, l - s * 0.03, floor + s * 0.03, s * 0.22, s * 0.05);
  for (let i = 0; i < 17; i++) {
    const a = l + s * (0.62 + i * 0.082), sway = Math.sin(roll / 26 + i) * s * 0.012;
    if (Math.abs(a - (x - s * 0.2 + s * 0.78)) < s * 0.24) continue; // not over the back wheels
    poly(c, '#cfd6e8', [[a, floor + s * 0.09], [a + s * 0.008, floor + s * 0.09], [a + sway + s * 0.008, y - s * 0.07], [a + sway, y - s * 0.07]]); disc(c, gold, a + sway, y - s * 0.065, s * 0.013);
  }
  for (const a of [l + s * 0.33, x + s * 0.45, x + s * 0.71]) {
    const q = s * 0.125, b = y - q;
    disc(c, '#0b1020', a, b, q * 1.08); disc(c, red, a, b, q * 0.62); disc(c, gold, a, b, q * 0.4);
    c.save(); c.translate(a, b); c.rotate(-roll / q); box(c, red, -q * 0.36, -q * 0.07, q * 0.72, q * 0.14); box(c, red, -q * 0.07, -q * 0.36, q * 0.14, q * 0.72); c.restore();
  }
}

// Toyama's low city tram. x is its left end, y the rail, s its height.
export function tram(c, x, y, s, d) {
  const lit = d < 0.8, body = d > 0.6 ? '#fffaf1' : '#c9d0e6', glass = lit ? '#ffdf9a' : '#22304f', w = s * 4.4;
  box(c, '#2a3354', x - s, y - s * 1.62, w + s * 2, Math.max(1, s * 0.03)); // overhead wire
  c.strokeStyle = '#2a3354'; c.lineWidth = Math.max(1.5, s * 0.04); c.beginPath(); c.moveTo(x + w * 0.42, y - s); c.lineTo(x + w * 0.5, y - s * 1.3); c.lineTo(x + w * 0.44, y - s * 1.6); c.stroke();
  for (const side of [0, 1]) {
    const a = x + side * w * 0.51, b = w * 0.49, nose = s * 0.22;
    poly(c, body, side ? [[a, y - s], [a + b - nose, y - s], [a + b, y - s * 0.45], [a + b, y - s * 0.1], [a, y - s * 0.1]] : [[a + nose, y - s], [a + b, y - s], [a + b, y - s * 0.1], [a, y - s * 0.1], [a, y - s * 0.45]]);
    box(c, '#d8553d', a, y - s * 0.3, b, s * 0.14);
    for (let i = 0; i < 4; i++) box(c, glass, a + b * 0.14 + i * b * 0.19, y - s * 0.84, b * 0.155, s * (i === 1 ? 0.72 : 0.42));
  }
  box(c, '#5a6587', x + w * 0.488, y - s * 0.94, w * 0.024, s * 0.8);
  for (const f of [0.14, 0.36, 0.64, 0.86]) disc(c, '#141e3c', x + w * f, y - s * 0.07, s * 0.09);
}

// The red car from above, nose up, on a small canvas.
export function carAbove(c, w, h) {
  const red = '#d8553d', deep = '#a83a28', glass = '#1b2747';
  for (const [a, b] of [[0.04, 0.18], [0.82, 0.18], [0.04, 0.68], [0.82, 0.68]]) box(c, '#0b1020', a * w, b * h, w * 0.14, h * 0.16);
  c.fillStyle = red; c.beginPath(); c.roundRect(w * 0.1, h * 0.03, w * 0.8, h * 0.94, w * 0.2); c.fill();
  poly(c, glass, [[w * 0.18, h * 0.3], [w * 0.82, h * 0.3], [w * 0.74, h * 0.42], [w * 0.26, h * 0.42]]);
  box(c, deep, w * 0.22, h * 0.42, w * 0.56, h * 0.38); box(c, glass, w * 0.24, h * 0.82, w * 0.52, h * 0.06);
  box(c, '#e9a53c', w * 0.27, h * 0.47, w * 0.46, h * 0.15); box(c, '#4d7a70', w * 0.31, h * 0.64, w * 0.38, h * 0.12); box(c, '#8a5a1c', w * 0.47, h * 0.47, w * 0.06, h * 0.15);
  box(c, '#fff0cf', w * 0.17, h * 0.03, w * 0.16, h * 0.05); box(c, '#fff0cf', w * 0.67, h * 0.03, w * 0.16, h * 0.05);
}
