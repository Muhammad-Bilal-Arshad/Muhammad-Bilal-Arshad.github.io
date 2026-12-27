// Turns a picture into 32, 64, 128 and 256 cell mosaics and blends between them.
// Cells split into four as they sharpen, and the busiest cells split first.
import { random } from './scene.js';

export const SIZES = [32, 64, 128, 256];
const TOP = 256;

export function canvas2d(w, h, opts) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return cv.getContext('2d', opts);
}

// Average each k x k block, which is how a small image is really made.
export function shrink(src, size, k) {
  const n = size / k, out = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
      const o = ((y * k + j) * size + x * k + i) * 4;
      r += src[o]; g += src[o + 1]; b += src[o + 2];
    }
    const o = (y * n + x) * 4, a = k * k;
    out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = 255;
  }
  return out;
}

export class Mosaic {
  constructor(source) {
    const c = canvas2d(TOP * 2, TOP * 2, { willReadFrequently: true });
    c.imageSmoothingQuality = 'high';
    c.drawImage(source, 0, 0, TOP * 2, TOP * 2);
    this.levels = [];
    this.levels[3] = shrink(c.getImageData(0, 0, TOP * 2, TOP * 2).data, TOP * 2, 2);
    for (let l = 2; l >= 0; l--) this.levels[l] = shrink(this.levels[l + 1], SIZES[l + 1], 2);
    this.order = [0, 1, 2, 3].map((l) => this.#rank(l));
    this.ctx = canvas2d(TOP, TOP);
    this.img = this.ctx.createImageData(TOP, TOP);
  }

  // When each cell splits, from 0 (first) to 1 (last).
  #rank(l) {
    const n = SIZES[l], last = l === 3, coarse = this.levels[l], fine = this.levels[l + 1], r = random(l + 5);
    const score = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const o = y * n + x;
      let diff = 0;
      for (let q = 0; q < 4; q++) {
        const p = last
          ? (Math.min(n - 1, y + (q >> 1)) * n + Math.min(n - 1, x + (q & 1))) * 4
          : ((y * 2 + (q >> 1)) * n * 2 + x * 2 + (q & 1)) * 4;
        const f = last ? coarse : fine;
        for (let k = 0; k < 3; k++) diff += Math.abs(f[p + k] - coarse[o * 4 + k]);
      }
      score[o] = Math.min(1, diff / 160) + r() * 0.6;
    }
    // Rank by counting instead of sorting: 65,536 cells is a lot to sort on a phone.
    const bins = new Uint32Array(2049), bin = (s) => 2047 - Math.floor((s / 1.6) * 2047);
    for (const s of score) bins[bin(s) + 1]++;
    for (let i = 1; i < bins.length; i++) bins[i] += bins[i - 1];
    return score.map((s) => bins[bin(s)]++ / score.length);
  }

  // level runs from 0 (32 x 32) to 4 (the full picture); `full` is drawn under the last cells.
  paint(ctx, level, full) {
    const { width: w, height: h } = ctx.canvas;
    const l = Math.min(4, Math.floor(level)), t = level - l;
    if (l === 4 || (l === 3 && t > 0)) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(full, 0, 0, w, h);
      if (l === 4) return;
    }
    const n = SIZES[l], s = TOP / n, at = this.order[l];
    const a = this.levels[l], b = this.levels[l + 1], px = this.img.data;
    for (let y = 0, o = 0; y < TOP; y++) {
      const row = Math.floor(y / s) * n;
      for (let x = 0; x < TOP; x++, o += 4) {
        const cell = row + Math.floor(x / s);
        const split = at[cell] < t;
        if (split && l === 3) { px[o + 3] = 0; continue; }
        const src = split ? b : a;
        const p = split ? (Math.floor((y * 2) / s) * n * 2 + Math.floor((x * 2) / s)) * 4 : cell * 4;
        px[o] = src[p]; px[o + 1] = src[p + 1]; px[o + 2] = src[p + 2]; px[o + 3] = 255;
      }
    }
    this.ctx.putImageData(this.img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.ctx.canvas, 0, 0, w, h);
  }
}
