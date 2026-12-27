// Two later parts of the trip: the road beside the jobs, and the arrival in Toyama at the end.
import { canvas2d } from './mosaic.js';
import { clamp, random } from './scene.js';
import { TIME, box, car, carAbove, chance, disc, mix, poly } from './vehicles.js';

// The car drives along the experience section as the page scrolls, facing the way you scroll.
export function setupRoute(still) {
  const route = document.querySelector('.route');
  if (!route) return;
  const mini = document.createElement('canvas');
  mini.className = 'mini'; mini.width = 72; mini.height = 132; mini.setAttribute('aria-hidden', 'true');
  carAbove(mini.getContext('2d'), 72, 132);
  route.append(mini);
  const rows = [...route.querySelectorAll('.row')];
  let frame = 0, at = -1, down = true;
  const place = () => {
    frame = 0;
    const box = route.getBoundingClientRect(), room = box.height - mini.offsetHeight;
    const y = still.matches ? 0 : clamp(innerHeight * 0.45 - box.top, 0, room);
    if (at >= 0 && Math.abs(y - at) > 0.5) down = y > at;
    at = y;
    mini.style.transform = `translateY(${y}px) rotate(${down && !still.matches ? 180 : 0}deg)`;
    for (const li of rows) li.classList.toggle('reached', still.matches || li.offsetTop <= y + mini.offsetHeight);
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(place); };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  still.addEventListener('change', wake);
  place();
}

// The end of the road: the car rolls into Toyama and parks under the mountains.
export function setupArrival(still) {
  const cv = document.querySelector('#arrival'), ctx = cv.getContext('2d');
  let W = 0, H = 0, back, theme = 'light', pieces, seen = false, inView = false, done = false, from = 0, frame = 0;

  function paintBack() {
    W = cv.clientWidth; H = cv.clientHeight;
    const k = Math.min(devicePixelRatio || 1, 2, 2560 / Math.max(W, H)), night = theme === 'dark', d = night ? 0 : 1, gy = Math.round(H * 0.79);
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const c = back = canvas2d(cv.width, cv.height);
    c.scale(k, k);
    const g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, mix(TIME.top, d)); g.addColorStop(0.55, mix(TIME.mid, d)); g.addColorStop(1, mix(TIME.low, d));
    box(c, g, 0, 0, W, gy + 1);
    const x = W * 0.84, y = H * 0.17, r = Math.min(W, H) * 0.055, tint = night ? '226,232,255' : '255,226,170';
    if (night) { const s = random(33); for (let i = 0; i < 120; i++) { c.globalAlpha = 0.3 + s() * 0.7; box(c, '#eef0ff', s() * W, s() ** 1.3 * gy * 0.7, 1.8, 1.8); } c.globalAlpha = 1; }
    const glow = c.createRadialGradient(x, y, r * 0.5, x, y, r * 6);
    glow.addColorStop(0, `rgba(${tint},.55)`); glow.addColorStop(1, `rgba(${tint},0)`);
    box(c, glow, x - r * 6, y - r * 6, r * 12, r * 12);
    disc(c, night ? '#fbf3dc' : '#fff3d0', x, y, r);
    const u = Math.min(H, W * 1.3), rw = Math.max(W * 1.2, H * 1.1), rh = H * (W > H ? 0.4 : 0.42), when = night ? 'Night' : 'Day';
    c.drawImage(pieces[`range${when}`], W * (W > H ? 0.68 : 0.5) - rw * 0.52, gy - rh, rw, rh);
    c.drawImage(pieces[`toyama${when}`], -W * 0.4, gy - u * 0.15, W * 2, u * 0.15);
    for (let i = 0; i * 92 < W + 80; i++) {
      const a = i * 92 + chance(i, 21) * 56, s = H * (0.03 + chance(i, 22) * 0.045);
      for (let j = 0; j < 3; j++) poly(c, mix(TIME.tree, d), [[a - s * (0.5 - j * 0.12), gy + 2 - s * j * 0.55], [a, gy - s * (1 + j * 0.55)], [a + s * (0.5 - j * 0.12), gy + 2 - s * j * 0.55]]);
    }
    const top = gy + H * 0.022, low = H * 0.945, line = mix(TIME.line, d);
    box(c, mix(TIME.verge, d), 0, gy, W, H - gy); box(c, mix(TIME.road, d), 0, top, W, low - top);
    box(c, line, 0, top + H * 0.007, W, 2); box(c, line, 0, low - H * 0.011, W, 2);
    for (let i = 0; i * 92 < W; i++) box(c, line, i * 92, (top + low) / 2 + H * 0.004, 44, Math.max(3, H * 0.006));
  }

  function draw(t) { // t runs from 0 (off to the left) to 1 (parked)
    const s = clamp(W * 0.15, 104, 200), stop = W * (W > H ? 0.74 : 0.62), run = stop + s * 1.2, x = stop - run * (1 - t) ** 3;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(back.canvas, 0, 0);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    car(ctx, x, H * 0.895, s, x, theme === 'dark' ? 0 : 1);
  }
  function tick(now) {
    const t = clamp((now - from) / 2600); // the first frame can be stamped before `from`
    draw(t);
    if (t < 1) frame = requestAnimationFrame(tick); else { frame = 0; done = true; }
  }
  function go() {
    if (!pieces || !seen || !cv.clientWidth) return;
    cancelAnimationFrame(frame); frame = 0;
    paintBack();
    if (done || still.matches) { done = true; draw(1); } else { draw(0); start(); }
  }
  function start() {
    if (inView && back && !done && !frame) { from = performance.now(); frame = requestAnimationFrame(tick); }
  }
  new IntersectionObserver((list, me) => { if (list.some((e) => e.isIntersecting)) { seen = true; me.disconnect(); go(); } }, { rootMargin: '600px' }).observe(cv);
  new IntersectionObserver((list, me) => {
    if (list.some((e) => e.isIntersecting)) { inView = true; me.disconnect(); start(); }
  }, { threshold: 0.35 }).observe(cv);
  let wait = 0;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) { if (seen && frame) done = true; go(); } }, 150); });
  return {
    theme(t) { theme = t; if (frame) done = true; go(); },
    pieces(p) { pieces = p; if (!back) go(); },
  };
}
