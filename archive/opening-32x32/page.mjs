// Turns content.mjs into the page's HTML. Layout only: no personal text belongs here.

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Keeps words like "Full-Stack" on one line.
const whole = (s) => esc(s).replace(/[^\s<>]+-[^\s<>]+/g, '<span class="nb">$&</span>');
const each = (list, fn) => (list ?? []).map(fn).join('');
const link = (l, context = '') =>
  `<a href="${esc(l.url)}" rel="me noopener">${esc(l.label)}${context ? `<span class="vh"> for ${esc(context)}</span>` : ''}</a>`;

const section = (id, title, body, strip) => `
<section id="${id}" class="section" aria-labelledby="${id}-h">
  <canvas class="strip" data-cells="${strip}" aria-hidden="true"></canvas>
  <div class="wrap">
    <h2 id="${id}-h">${esc(title)}</h2>
    <div class="body">${body}</div>
  </div>
</section>`;

const thumb = (p) => `
<button type="button" class="thumb" data-art="${esc(p.art)}" aria-pressed="false" aria-label="Sharpen the illustration of ${esc(p.artLabel)}">
  <canvas aria-hidden="true"></canvas><span class="res" aria-hidden="true">32 × 32</span>
</button>`;

const projectText = (p) => `
<h3>${esc(p.title)}</h3>
${p.meta ? `<p class="quiet">${esc(p.meta)}</p>` : ''}
<p>${esc(p.summary)}</p>
${p.points?.length ? `<dl class="points">${each(p.points, (x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.text)}</dd></div>`)}</dl>` : ''}
<p class="quiet"><span class="vh">Built with </span>${esc(p.builtWith.join(', '))}</p>
${p.links?.length ? `<p class="links">${each(p.links, (l) => link(l, p.title))}</p>` : ''}
${p.note ? `<p class="quiet">${esc(p.note)}</p>` : ''}`;

const job = (j) => `
<li class="row">
  <p class="when">${esc(j.dates ?? '')}</p>
  <div>
    <h3>${esc(j.title)}</h3>
    <p class="quiet">${esc(j.place)}${j.detail ? `<br>${esc(j.detail)}` : ''}</p>
    ${j.points?.length ? `<ul class="bullets">${each(j.points, (t) => `<li>${esc(t)}</li>`)}</ul>` : ''}
  </div>
</li>`;

export function renderPage(c, { photo, cv, css, assets, headScript, csp }) {
  const { site, person: me } = c;
  const featured = c.projects.find((p) => p.featured);
  const others = c.projects.filter((p) => p !== featured);

  const parts = [
    ['research', 'Research', c.research && `
      <p class="statement">${whole(c.research.current)}</p>
      <dl class="facts">${each(c.research.details, (d) => `<div><dt>${esc(d.label)}</dt><dd>${esc(d.text)}</dd></div>`)}</dl>`],
    ['publications', 'Publications', c.publications.length && `
      <ul class="rows">${each(c.publications, (p) => `<li class="row"><p class="when">${esc(p.year)}</p><div>
        <h3>${esc(p.title)}</h3><p>${esc(p.authors)}</p><p class="quiet">${esc(p.venue)}</p>
        ${p.links?.length ? `<p class="links">${each(p.links, (l) => link(l, p.title))}</p>` : ''}</div></li>`)}</ul>`],
    ['featured', 'Featured project', featured && `
      <article class="featured">${thumb(featured)}<div>${projectText(featured)}</div></article>`],
    ['projects', 'Other projects', others.length && `
      <ul class="cards">${each(others, (p) => `<li>${thumb(p)}<div>${projectText(p)}</div></li>`)}</ul>`],
    ['experience', 'Experience', c.experience.length && `
      <ul class="rows">${each(c.experience, job)}</ul>
      ${c.volunteering.length ? `<h3 class="sub">Volunteering</h3><ul class="rows">${each(c.volunteering, job)}</ul>` : ''}`],
    ['education', 'Education', c.education.length && `
      <ul class="rows">${each(c.education, job)}</ul>
      ${c.courses.length ? `<h3 class="sub">Courses</h3><ul class="courses">${each(c.courses, (x) => `<li>${esc(x.title)}<span class="quiet">${esc(x.by)}</span></li>`)}</ul>` : ''}`],
    ['skills', 'Skills', c.skills.length && `
      <dl class="skills">${each(c.skills, (s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.items.join(', '))}</dd></div>`)}</dl>`],
    ['contact', 'Contact', `
      <p class="mail"><a href="mailto:${esc(me.email)}">${esc(me.email)}</a></p>
      <p class="links">${each(me.links, (l) => link(l))}${cv ? `<a href="${cv}">CV (PDF)</a>` : ''}</p>`],
  ].filter(([, , body]) => body);

  const strips = [32, 64, 128, 256, 512];
  const sections = parts.map(([id, title, body], i) =>
    section(id, title, body, strips[Math.min(strips.length - 1, Math.floor((i * strips.length) / parts.length))]));

  const has = (id) => parts.some(([p]) => p === id);
  const nav = [
    ['research', 'Research'],
    ['publications', 'Publications'],
    [featured ? 'featured' : 'projects', 'Projects'],
    ['experience', 'Experience'],
    ['education', 'Education'],
    ['contact', 'Contact'],
  ].filter(([id]) => has(id));

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: me.name,
    description: me.headline,
    url: site.url,
    affiliation: { '@type': 'CollegeOrUniversity', name: me.university },
    sameAs: me.links.map((l) => l.url),
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<link rel="canonical" href="${esc(site.url)}/">
<meta name="theme-color" content="#f7f3ea">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(site.url)}/">
<meta property="og:title" content="${esc(site.title)}">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:image" content="${esc(site.url)}/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Tateyama mountains over Toyama, half as a 32 by 32 mosaic and half sharp, with the name ${esc(me.name)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preload" href="${assets}/archivo.woff2" as="font" type="font/woff2" crossorigin>
<script>${headScript}</script>
<style>${css.replace('ASSETS', assets)}</style>
${['main', 'scene', 'mosaic', 'art', 'camera'].map((m) => `<link rel="modulepreload" href="${assets}/${m}.js">`).join('\n')}
<script type="module" src="${assets}/main.js"></script>
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#about">Skip to content</a>
<header class="top">
  <div class="label" data-snap>
    <h1><a href="#top">${esc(me.name)}</a></h1>
    <p>${whole(me.headline)}</p>
  </div>
  <button type="button" class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" class="nav" aria-label="Sections" data-snap>
    <ul>${nav.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul>
    <button type="button" class="theme">Night</button>
  </nav>
</header>

<main id="top">
<div class="hero">
  <div class="stage">
    <canvas id="scene" role="img" aria-label="Illustration of the snow-covered Tateyama mountains above Toyama, with a tram crossing a river bridge. It starts as a 32 by 32 mosaic and sharpens as you scroll."></canvas>
    <div class="over">
      <div class="ask" data-snap>
        <p class="q">32 × 32. What do you see?</p>
        <p class="cue">Scroll to sharpen the picture</p>
      </div>
      <div class="reveal" aria-hidden="true">
        <p class="big">${esc(me.name)}</p>
        <p class="bigsub">${whole(me.headline)}</p>
      </div>
      <p class="caption" data-snap>The Tateyama mountains over Toyama, Japan</p>
      <div class="marker" data-snap aria-hidden="true"><span class="now">32 × 32</span><span class="steps"><i></i><i></i><i></i><i></i><i></i></span></div>
    </div>
  </div>
</div>

<section id="about" class="section about" aria-labelledby="about-h">
  <div class="wrap">
    <h2 id="about-h">About</h2>
    <div class="body intro">
      <div class="bio">
        ${c.bio.map((p, i) => `<p${i ? '' : ' class="lead"'}>${esc(p)}</p>`).join('\n        ')}
        <dl class="facts">
          <div><dt>Now</dt><dd>${esc(me.role)}</dd></div>
          <div><dt>Based in</dt><dd>${esc(me.location)}</dd></div>
          <div><dt>From</dt><dd>${esc(me.from)}</dd></div>
          <div><dt>Interests</dt><dd>${esc(me.interests)}</dd></div>
        </dl>
        <!-- CV SLOT: add public/cv.pdf and this link appears. -->
        ${cv ? `<p class="links"><a href="${cv}">Download my CV (PDF)</a></p>` : ''}
      </div>
      <div class="side">
        <!-- PHOTO SLOT: add public/photo.jpg and the photo appears here. -->
        ${photo ? `<img class="photo" src="${photo}" alt="${esc(me.name)}" width="640" height="640" loading="lazy">` : ''}
        <div class="cam">
          <canvas id="cam" width="32" height="32" role="img" aria-label="A 32 by 32 mosaic of a person"></canvas>
          <button type="button" class="btn" id="cam-btn">See yourself at 32 × 32</button>
          <p class="quiet" id="cam-msg" role="status">Uses your camera, only after you click. The picture stays in your browser and is never stored or sent.</p>
        </div>
      </div>
    </div>
  </div>
</section>
${sections.join('\n')}
</main>
<footer class="foot"><canvas class="strip tall" data-cells="32" aria-hidden="true"></canvas></footer>
</body>
</html>
`;
}
