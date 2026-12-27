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

// The last section is a road sign in Toyama, where the drive ends.
const arrival = (id, title, body, strip) => `
<section id="${id}" class="section" aria-labelledby="${id}-h">
  <canvas class="strip" data-cells="${strip}" aria-hidden="true"></canvas>
  <div class="arrive">
    <canvas id="arrival" aria-hidden="true"></canvas>
    <div class="home">
      <div class="panel"><h2 id="${id}-h">${esc(title)}</h2>${body}</div>
      <span class="posts"></span>
    </div>
  </div>
</section>`;

const thumb = (p, sharp) => `
<button type="button" class="thumb" data-art="${esc(p.art)}" aria-pressed="false" aria-label="${sharp ? `Illustration of ${esc(p.artLabel)}. Show it as a 32 by 32 mosaic` : `Sharpen the illustration of ${esc(p.artLabel)}`}">
  <canvas aria-hidden="true"></canvas><span class="res" aria-hidden="true">${sharp ? 'Full' : '32 × 32'}</span>
</button>`;

const projectText = (p) => `
<h3>${esc(p.title)}</h3>
${p.meta ? `<p class="quiet">${esc(p.meta)}</p>` : ''}
<p>${esc(p.summary)}</p>
${p.points?.length ? `<dl class="points">${each(p.points, (x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.text)}</dd></div>`)}</dl>` : ''}
<p class="quiet"><span class="vh">Built with </span>${esc(p.builtWith.join(', '))}</p>
${p.links?.length ? `<p class="links">${each(p.links, (l) => link(l, p.title))}</p>` : ''}
${p.note ? `<p class="quiet">${esc(p.note)}</p>` : ''}`;

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// One sign or billboard on the opening drive. The same facts are in the sections
// below as normal text, so screen readers and the Tab key skip the signs.
const stop = (c) => (s) => {
  const sign = (kind, href, inner, extra = '') =>
    `<a class="stop ${kind}" href="${href}" tabindex="-1"${extra}><span class="panel">${inner}</span><span class="posts"></span></a>`;
  const line = (cls, t) => (t ? `<span class="${cls}">${whole(t)}</span>` : '');
  if (s.ferry) return sign('road', '#research', line('t', s.ferry), ' data-ferry');
  if (s.research) return sign('road japan wide', '#research', line('s', 'Research') + line('t', c.research.current), ' data-japan');
  if (s.ahead) return sign('road japan', '#about', line('s', 'The road ahead') + s.ahead.map((t) => line('t up', t)).join(''));
  const found = s.job ? c.experience.find((x) => x.place === s.job)
    : s.school ? c.education.find((x) => x.place === s.school)
    : c.projects.find((x) => x.title === s.project);
  if (!found) { console.warn('Drive stop skipped, nothing matches', s); return ''; }
  if (s.project) {
    return sign(`board${found.featured ? ' main' : ''}`, `#${slug(found.title)}`,
      `<canvas data-art="${esc(found.art)}"></canvas><span class="copy">${line('t', found.title)}${line('d', found.summary)}</span>`);
  }
  const japan = /Japan/.test(found.place);
  if (s.school && found.art) {
    return sign(`board school${japan ? ' japan' : ''}`, '#education',
      `<canvas data-art="${esc(found.art)}"></canvas><span class="copy">${line('s', found.place)}${line('t', found.title)}${line('d', found.dates)}</span>`, japan ? ' data-japan' : '');
  }
  return sign(`road${japan ? ' japan' : ''}`, s.job ? '#experience' : '#education',
    line('s', found.place) + line('t', found.title) + line('d', found.dates), japan ? ' data-japan' : '');
};

const job = (j) => `
<li class="row">
  <p class="when">${esc(j.dates ?? '')}</p>
  <div>
    <h3>${esc(j.title)}</h3>
    <p class="quiet">${esc(j.place)}${j.detail ? `<br>${esc(j.detail)}` : ''}</p>
    ${j.points?.length ? `<ul class="bullets">${each(j.points, (t) => `<li>${esc(t)}</li>`)}</ul>` : ''}
  </div>
</li>`;

// A job on the route: a stop beside the road, with a small picture.
const leg = (j) => `
<li class="row${j.art ? ' drawn' : ''}">
  ${j.art ? `<canvas class="pic" data-art="${esc(j.art)}" aria-hidden="true"></canvas>` : ''}
  <div>
    <p class="when">${esc(j.dates ?? '')}</p>
    <h3>${esc(j.title)}</h3>
    <p class="quiet">${esc(j.place)}${j.detail ? `<br>${esc(j.detail)}` : ''}</p>
    ${j.points?.length ? `<ul class="bullets">${each(j.points, (t) => `<li>${esc(t)}</li>`)}</ul>` : ''}
  </div>
</li>`;

// A university: a drawing of the campus with the degree under it.
const degree = (e) => `
<li>${e.art ? thumb(e, true) : ''}
  <h3>${esc(e.title)}</h3>
  <p>${esc(e.place)}</p>
  <p class="when">${esc(e.dates)}</p>
  ${e.detail ? `<p class="quiet">${esc(e.detail)}</p>` : ''}
</li>`;

export function renderPage(c, { photo, cv, css, assets, headScript, csp }) {
  const { site, person: me } = c;
  const featured = c.projects.find((p) => p.featured);
  const others = c.projects.filter((p) => p !== featured);

  const parts = [
    ['research', 'Research', c.research && `
      <div class="${c.research.art ? 'beside' : ''}"><div>
      <p class="statement">${whole(c.research.current)}</p>
      <dl class="facts">${each(c.research.details, (d) => `<div><dt>${esc(d.label)}</dt><dd>${esc(d.text)}</dd></div>`)}</dl></div>
      ${c.research.art ? thumb(c.research) : ''}</div>`],
    ['publications', 'Publications', c.publications.length && `
      <ul class="rows">${each(c.publications, (p) => `<li class="row"><p class="when">${esc(p.year)}</p><div>
        <h3>${esc(p.title)}</h3><p>${esc(p.authors)}</p><p class="quiet">${esc(p.venue)}</p>
        ${p.links?.length ? `<p class="links">${each(p.links, (l) => link(l, p.title))}</p>` : ''}</div></li>`)}</ul>`],
    ['featured', 'Featured project', featured && `
      <article class="featured" id="${slug(featured.title)}">${thumb(featured)}<div>${projectText(featured)}</div></article>`],
    ['projects', 'Other projects', others.length && `
      <ul class="cards">${each(others, (p) => `<li id="${slug(p.title)}">${thumb(p)}<div>${projectText(p)}</div></li>`)}</ul>`],
    ['experience', 'Experience', c.experience.length && `
      <ul class="route">${each(c.experience, leg)}</ul>
      ${c.volunteering.length ? `<h3 class="sub">Volunteering</h3><ul class="rows">${each(c.volunteering, job)}</ul>` : ''}`],
    ['education', 'Education', c.education.length && `
      <ul class="cards campuses">${each(c.education, degree)}</ul>`],
    ['skills', 'Skills', c.skills.length && `
      <dl class="skills">${each(c.skills, (s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.items.join(', '))}</dd></div>`)}</dl>
      ${c.languages.length ? `<h3 class="sub">Languages</h3><ul class="languages">${each(c.languages, (x) => `<li>${esc(x.title)}<span class="quiet">${esc(x.level)}</span></li>`)}</ul>` : ''}`],
    ['contact', 'Contact', `
      <p class="mail"><a href="mailto:${esc(me.email)}">${esc(me.email)}</a></p>
      <p class="links">${each(me.links, (l) => link(l))}${cv ? `<a href="${cv}">CV (PDF)</a>` : ''}</p>`],
  ].filter(([, , body]) => body);

  const strips = [32, 64, 128, 256, 512];
  const sections = parts.map(([id, title, body], i) =>
    (id === 'contact' ? arrival : section)(id, title, body, strips[Math.min(strips.length - 1, Math.floor((i * strips.length) / parts.length))]));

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
<meta property="og:image:alt" content="The Tateyama mountains over Toyama, at sunrise with a small red car on the road, and the name ${esc(me.name)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preload" href="${assets}/archivo.woff2" as="font" type="font/woff2" crossorigin>
<script>${headScript}</script>
<style>${css.replace('ASSETS', assets)}</style>
${['main', 'drive', 'scene', 'mosaic', 'art', 'avatar', 'vehicles', 'journey'].map((m) => `<link rel="modulepreload" href="${assets}/${m}.js">`).join('\n')}
<script type="module" src="${assets}/main.js"></script>
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#about">Skip to content</a>
<header class="top">
  <div class="label">
    <h1><a href="#top">${esc(me.name)}</a></h1>
    <p>${whole(me.headline)}</p>
  </div>
  <button type="button" class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" class="nav" aria-label="Sections">
    <ul>${nav.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul>
    <button type="button" class="theme">Night</button>
  </nav>
</header>

<main id="top">
<div class="hero">
  <div class="stage">
    <canvas id="scene" role="img" aria-label="Illustration: a small red car drives at night from Islamabad, past signs for studies, jobs and a final-year project, takes a ferry to Japan and reaches the Tateyama mountains in Toyama at sunrise."></canvas>
    <div class="signs">
      <div class="stop start">
        <div class="panel">
          <p class="big">${esc(me.name)}</p>
          <p class="bigsub">${whole(me.headline)}</p>
          <p class="exits"><span class="cue">Scroll to drive to Toyama</span><a href="#research">Skip to research</a></p>
        </div>
        <span class="posts"></span>
      </div>
      <div aria-hidden="true">${c.drive.stops.map(stop(c)).join('\n')}</div>
    </div>
    <canvas id="car" aria-hidden="true"></canvas>
    <div class="over"><div class="marker" data-km="${c.drive.km}" aria-hidden="true"><span class="now">Toyama</span><span class="steps"><i></i><i></i><i></i><i></i><i></i></span></div></div>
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
        <button type="button" class="thumb" data-art="avatar" data-outfit="${esc(me.outfit)}" aria-pressed="false" aria-label="Drawn portrait of ${esc(me.name)}, with black hair, glasses and a goatee. Show it as a 32 by 32 mosaic">
          <canvas aria-hidden="true"></canvas><span class="res" aria-hidden="true">Full</span>
        </button>
      </div>
    </div>
  </div>
</section>
${sections.join('\n')}
</main>
</body>
</html>
`;
}
