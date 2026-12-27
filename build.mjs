// Builds the site into dist/. No packages needed: just Node 20 or newer.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import content from './content.mjs';
import { renderPage } from './src/page.mjs';

const at = (p) => new URL(p, import.meta.url);
const read = (p) => readFile(at(p), 'utf8');
const sha = (s, enc) => createHash('sha256').update(s).digest(enc);

const photo = ['photo.jpg', 'photo.jpeg', 'photo.png', 'photo.webp'].find((f) => existsSync(at(`public/${f}`)));
const cv = existsSync(at('public/cv.pdf')) ? 'cv.pdf' : undefined;

const names = (await readdir(at('src/js'))).filter((f) => f.endsWith('.js')).sort();
const scripts = await Promise.all(names.map(async (f) => [f, await read(`src/js/${f}`)]));
const css = (await read('src/styles.css')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();

// A new folder name whenever the scripts change, so browsers never mix old and new files.
const assets = `assets/${sha(scripts.map((s) => s[1]).join(''), 'hex').slice(0, 8)}`;

const headScript = (await read('src/head.js')).replace(/^\s*\/\/.*$/gm, '').trim();
// connect-src 'none' means the page cannot send data anywhere, so nothing about a visitor leaves the page.
const csp = [
  "default-src 'none'",
  `script-src 'self' 'sha256-${sha(headScript, 'base64')}'`,
  "style-src 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

await rm(at('dist'), { recursive: true, force: true });
await mkdir(at(`dist/${assets}`), { recursive: true });
await Promise.all([
  writeFile(at('dist/index.html'), renderPage(content, { photo, cv, css, assets, headScript, csp })),
  ...scripts.map(([f, code]) => writeFile(at(`dist/${assets}/${f}`), code)),
  cp(at('src/assets/archivo.woff2'), at(`dist/${assets}/archivo.woff2`)),
  cp(at('src/assets/archivo-LICENSE.txt'), at(`dist/${assets}/archivo-LICENSE.txt`)),
  ...['favicon.svg', 'apple-touch-icon.png', 'social.png', photo, cv]
    .filter((f) => f && existsSync(at(`public/${f}`)))
    .map((f) => cp(at(`public/${f}`), at(`dist/${f}`))),
]);

console.log(`Built dist/  photo: ${photo ?? 'not added yet'}  CV: ${cv ?? 'not added yet'}`);
