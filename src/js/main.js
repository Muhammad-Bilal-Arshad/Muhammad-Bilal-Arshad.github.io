import { drawScene } from './scene.js';
import { canvas2d } from './mosaic.js';
import { setupDrive } from './drive.js';
import { drawArt, setupThumb } from './art.js';
import { setupArrival, setupRoute } from './journey.js';

const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const arrival = setupArrival(still);
const drive = setupDrive(still, arrival.pieces);
setupRoute(still);
let small;

const theme = () => root.dataset.theme;

// ---- Section dividers: rows of the picture, finer the further you scroll ----

function strips() {
  small = drawScene(480, 300, theme());
  const all = [...document.querySelectorAll('.strip')];
  all.forEach((cv, i) => {
    const n = Number(cv.dataset.cells);
    cv.width = n; cv.height = 1;
    const c = cv.getContext('2d'), y = 0.4 + (0.5 * i) / all.length;
    const t = canvas2d(n, 1);
    t.imageSmoothingQuality = 'high';
    t.drawImage(small, 0, small.height * y, small.width, small.height * 0.02, 0, 0, n, 1);
    c.drawImage(t.canvas, 0, 0);
  });
}

// ---- Theme ----

const themeButton = $('.theme');
const thumbs = [...document.querySelectorAll('.thumb')].map((b) => ({ b, draw: setupThumb(b, still), seen: false }));
// Pictures that are only decoration, such as the ones beside each job.
for (const b of document.querySelectorAll('canvas.pic')) {
  thumbs.push({ b, seen: false, draw(t) { b.width = b.height = 512; b.getContext('2d').drawImage(drawArt(b.dataset.art, t), 0, 0); } });
}

function labelTheme() {
  const dark = theme() === 'dark';
  themeButton.textContent = dark ? 'Day' : 'Night';
  themeButton.setAttribute('aria-label', dark ? 'Day version' : 'Night version');
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
}
function setTheme(t) {
  root.dataset.theme = t;
  labelTheme();
  strips();
  thumbs.forEach((x) => x.seen && x.draw(t));
  arrival.theme(t);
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
arrival.theme(theme());
(window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(strips, { timeout: 1500 });

const near = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) {
    const t = thumbs.find((x) => x.b === e.target);
    t.seen = true; t.draw(theme()); near.unobserve(e.target);
  }
}, { rootMargin: '600px' });
thumbs.forEach((t) => near.observe(t.b));

still.addEventListener('change', () => { drive.layout(); arrival.theme(theme()); thumbs.forEach((t) => t.seen && t.draw(theme())); });
