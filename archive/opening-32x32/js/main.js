import { drawScene } from './scene.js';
import { Mosaic, SIZES, canvas2d } from './mosaic.js';
import { setupThumb } from './art.js';
import { setupCamera } from './camera.js';

const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');

const hero = $('.hero'), stage = $('.stage'), scene = $('#scene'), over = $('.over');
const ctx = scene.getContext('2d');
const now = $('.marker .now'), steps = [...document.querySelectorAll('.marker i')];
let small, mosaic, full, painted = -1, size = '';

const theme = () => root.dataset.theme;

// ---- Hero: 32 x 32 to full as the page scrolls ----

function progress() {
  if (still.matches) return 1;
  const room = hero.offsetHeight - stage.offsetHeight;
  return room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 1;
}

// Scroll position to picture level, resting briefly at every resolution.
function levelAt(p) {
  const x = Math.min(4, Math.max(0, ((p - 0.05) / 0.77) * 4)), l = Math.floor(x);
  return l === 4 ? 4 : l + Math.min(1, (x - l) / 0.8);
}

function paint(force) {
  const p = progress(), level = levelAt(p);
  root.classList.toggle('past', scrollY > hero.offsetHeight - innerHeight * 0.5);
  root.classList.toggle('sharp', level >= 4);
  root.classList.toggle('asked', level < 1);
  // The name arrives in 32 steps, one mosaic column at a time.
  const shown = Math.round(Math.min(1, Math.max(0, (p - 0.78) / 0.16)) * 32) / 32;
  over.style.setProperty('--hide', `${(1 - shown) * 100}%`);
  if (level === painted && !force) return;
  painted = level;
  const n = SIZES[Math.floor(level)];
  now.textContent = n ? `${n} × ${n}` : 'Full picture';
  steps.forEach((s, i) => s.classList.toggle('on', i <= level));
  if (level > 3 && !full) full = drawScene(scene.width, scene.height, theme());
  mosaic.paint(ctx, level, full);
}

function build() {
  const w = stage.clientWidth, h = stage.clientHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2, 2560 / Math.max(w, h));
  scene.width = Math.round(w * dpr); scene.height = Math.round(h * dpr);
  const k = 512 / Math.max(w, h);
  small = drawScene(w * k, h * k, theme());
  mosaic = new Mosaic(small);
  full = null;
  paint(true);
  strips();
  // Prepare the sharp version when the browser is free, before it is needed.
  const mine = mosaic;
  (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(() => {
    if (mine === mosaic && !full) full = drawScene(scene.width, scene.height, theme());
  }, { timeout: 1500 });
}

// Labels are sized to whole mosaic cells, so their edges sit on the pixel grid.
function snap() {
  const cw = stage.clientWidth / 32, ch = stage.clientHeight / 32;
  root.style.setProperty('--cw', `${cw}px`);
  root.style.setProperty('--ch', `${ch}px`);
  const list = [...document.querySelectorAll('[data-snap]')];
  list.forEach((el) => { el.style.minWidth = el.style.minHeight = ''; });
  if (!wide.matches) return;
  list.map((el) => [el, el.getBoundingClientRect()]).forEach(([el, r]) => {
    if (!r.width) return;
    el.style.minWidth = `${Math.ceil(r.width / cw - 0.02) * cw}px`;
    el.style.minHeight = `${Math.ceil(r.height / ch - 0.02) * ch}px`;
  });
}

// ---- Section dividers: rows of the picture, finer the further you scroll ----

function strips() {
  const all = [...document.querySelectorAll('.strip')];
  all.forEach((cv, i) => {
    const n = Number(cv.dataset.cells), rows = cv.classList.contains('tall') ? 4 : 1;
    cv.width = n; cv.height = rows;
    const c = cv.getContext('2d'), y = 0.4 + (0.5 * i) / all.length;
    const t = canvas2d(n, rows);
    t.imageSmoothingQuality = 'high';
    t.drawImage(small, 0, small.height * (rows > 1 ? 0.62 : y), small.width, small.height * (rows > 1 ? 0.36 : 0.02), 0, 0, n, rows);
    c.drawImage(t.canvas, 0, 0);
  });
}

// ---- Theme ----

const themeButton = $('.theme');
const thumbs = [...document.querySelectorAll('.thumb')].map((b) => ({ b, draw: setupThumb(b, still), seen: false }));
const camera = setupCamera($('#cam'), $('#cam-btn'), $('#cam-msg'));

function labelTheme() {
  const dark = theme() === 'dark';
  themeButton.textContent = dark ? 'Day' : 'Night';
  themeButton.setAttribute('aria-label', dark ? 'Day version' : 'Night version');
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
}
function setTheme(t) {
  root.dataset.theme = t;
  labelTheme();
  build();
  camera(t);
  thumbs.forEach((x) => x.seen && x.draw(t));
}
themeButton.addEventListener('click', () => {
  const t = theme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', t); } catch { /* private mode: the choice lasts for this visit */ }
  setTheme(t);
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* storage unavailable */ }
  if (!saved) setTheme(e.matches ? 'dark' : 'light');
});

// ---- Menu on small screens ----

const menu = $('.menu'), nav = $('.nav');
const openMenu = (open) => { menu.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); };
menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) openMenu(false); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { openMenu(false); menu.focus(); }
});
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.top')) openMenu(false); });

// ---- Start ----

labelTheme();
snap();
build();
camera(theme());
document.fonts.ready.then(snap);

const near = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) {
    const t = thumbs.find((x) => x.b === e.target);
    t.seen = true; t.draw(theme()); near.unobserve(e.target);
  }
}, { rootMargin: '600px' });
thumbs.forEach((t) => near.observe(t.b));

let queued = false;
addEventListener('scroll', () => {
  if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); }
}, { passive: true });

let wait = 0;
size = `${stage.clientWidth}x${stage.clientHeight}`;
addEventListener('resize', () => {
  clearTimeout(wait);
  wait = setTimeout(() => {
    const s = `${stage.clientWidth}x${stage.clientHeight}`;
    if (s === size) return;
    size = s; snap(); build();
  }, 120);
});
still.addEventListener('change', () => { snap(); build(); thumbs.forEach((t) => t.seen && t.draw(theme())); });
