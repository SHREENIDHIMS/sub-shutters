/* Generates the secondary static pages from the extracted live-site data. */
const fs = require('fs');
const path = require('path');

const DATA = process.env.PROJECT_DATA ||
  'C:\\Users\\Shreenidhi\\AppData\\Local\\Temp\\opencode\\project-data.json';
const OUT = __dirname;
const IMG = 'https://framerusercontent.com/images/';

const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const projects = data.projects;
const bySlug = Object.fromEntries(projects.map(p => [p.slug, p]));
// /index/list is sorted newest first; /index keeps its own grid order.
const LIST_ORDER = ['afternoon-objects', 'petals', 'blue-morpho', 'long-neck', 'moka',
  'white-rooms', 'soft-animals', 'red-light', 'cobalt', 'desert-notes', 'red-season',
  'concrete-peak', 'palm-studies', 'small-furniture', 'ochre-house', 'gull'];
const listProjects = LIST_ORDER.map(slug => bySlug[slug]).filter(Boolean);
// The live site ships a different project order for each breakpoint variant.
const GRID_ORDERS = {
  desktop: ['afternoon-objects', 'moka', 'cobalt', 'palm-studies', 'petals', 'white-rooms',
    'desert-notes', 'small-furniture', 'blue-morpho', 'soft-animals', 'red-season',
    'ochre-house', 'long-neck', 'red-light', 'concrete-peak', 'gull'],
  tablet: ['afternoon-objects', 'long-neck', 'soft-animals', 'desert-notes', 'palm-studies',
    'gull', 'petals', 'moka', 'red-light', 'red-season', 'small-furniture', 'blue-morpho',
    'white-rooms', 'cobalt', 'concrete-peak', 'ochre-house'],
  mobile: ['afternoon-objects', 'blue-morpho', 'moka', 'soft-animals', 'cobalt', 'red-season',
    'palm-studies', 'ochre-house', 'petals', 'long-neck', 'white-rooms', 'red-light',
    'desert-notes', 'concrete-peak', 'small-furniture', 'gull']
};
const TEMP = path.dirname(DATA);
const LAYOUT = JSON.parse(fs.readFileSync(path.join(TEMP, 'gallery-layout.json'), 'utf8'));
const NEXT = JSON.parse(fs.readFileSync(path.join(TEMP, 'next-links.json'), 'utf8'));
const COVERS = JSON.parse(fs.readFileSync(path.join(TEMP, 'cover-images.json'), 'utf8'));
const LIST_COVERS = JSON.parse(fs.readFileSync(path.join(TEMP, 'list-cover-images.json'), 'utf8'));
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const ORDER = ['Still life', 'Animals', 'Botanical', 'Nature', 'Architecture', 'Portrait', 'Landscape', 'Objects', 'Art'];

function head(title, description) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${esc(title)} — Sub-Shutters</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="${IMG}q0ZULTiANF3BaqsmTKMmIYJerqw.png">
<link rel="apple-touch-icon" href="${IMG}q0ZULTiANF3BaqsmTKMmIYJerqw.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://framerusercontent.com" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/secondary.css">
</head>`;
}

function header(active) {
  const link = (href, label, key) =>
    `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="header page__header" aria-label="Primary">
  <a class="name" href="/">
    <span>Sub-Shutters</span><span class="muted">Nidhi · The Photo Gallery</span>
  </a>
  <div class="status">Photography by Nidhi</div>
  <nav class="nav" aria-label="Sections">
    ${link('/', 'Work', 'work')}
    ${link('/index', 'Index', 'index')}
    ${link('/about', 'About', 'about')}
  </nav>
</header>`;
}

function footer() {
  return `<footer class="footer">
  <div class="footer__columns">
    <div class="footer__column">
      <span class="footer__strong">Sub-Shutters</span>
      <span>Photography by Nidhi</span>
      <span>© 2026</span>
    </div>
    <div class="footer__column">
      <span>Reach me</span>
      <a href="mailto:nshreenidhi655@gmail.in">nshreenidhi655@gmail.in</a>
      <a href="tel:+918296133950">8296133950</a>
    </div>
    <div class="footer__column">
      <span>Based in</span>
      <span>Karnataka, India</span>
    </div>
    <div class="footer__column footer__column--right">
      <span>Social</span>
      <a href="https://instagram.com/sub.shutter" target="_blank" rel="noopener">@sub.shutter</a>
    </div>
  </div>
  <a class="footer__email" href="mailto:nshreenidhi655@gmail.in">nshreenidhi655@gmail.in</a>
</footer>`;
}

function letters(text) {
  let i = 0;
  return text.split(' ').map((word, wi, words) => {
    const chars = Array.from(word).map(ch => {
      const n = i++;
      return `<span class="letter" style="--i:${n}"><span>${esc(ch)}</span></span>`;
    }).join('');
    return `<span class="word">${chars}</span>${wi < words.length - 1 ? '<span class="space"> </span>' : ''}`;
  }).join('');
}

function coverBars(project) {
  const n = Math.max(1, Number(project.meta && project.meta.Frames) || project.gallery.length);
  return `<span class="cover__bars" aria-hidden="true">${Array.from({ length: n }, () => '<span></span>').join('')}</span>`;
}

function imageAttrs(cover) {
  if (!cover) return '';
  return ` srcset="${esc(cover.srcset)}" sizes="${esc(cover.sizes)}"`;
}

function projectCard(project, i) {
  const cover = COVERS[project.slug] || {};
  const src = cover.src || `${IMG}${esc(project.cover)}`;
  return `<a class="project-card" href="/work/${esc(project.slug)}/" data-category="${esc(project.category)}">
  <span class="cover">
    <img src="${esc(src)}"${imageAttrs(cover)} alt="" loading="lazy" decoding="async">
    ${coverBars(project)}
  </span>
  <span class="project-caption">
    <span class="project-caption__title">${esc(project.title)}</span>
    <span class="project-caption__meta">${esc(project.category)}, ${esc(project.year)}</span>
  </span>
</a>`;
}

function listRow(project) {
  const cover = LIST_COVERS[project.slug] || {};
  const src = cover.src || `${IMG}${esc(project.cover)}`;
  return `<a class="list-row" href="/work/${esc(project.slug)}/" data-category="${esc(project.category)}">
  <span class="list-row__year">${esc(project.meta.Year)}</span>
  <span class="list-row__project">${esc(project.title)}</span>
  <span class="list-row__category">${esc(project.category)}</span>
  <span class="list-row__client">${esc(project.meta.Client)}</span>
  <span class="list-row__frames">${esc(project.meta.Frames)}</span>
  <span class="list-row__cover" aria-hidden="true">
    <img src="${esc(src)}"${imageAttrs(cover)} alt="" loading="lazy" decoding="async">
  </span>
</a>`;
}

function filterPills() {
  const counts = Object.fromEntries(ORDER.map(c => [c, projects.filter(p => p.category === c).length]));
  return `<div class="filters" role="group" aria-label="Filter projects">
    <button class="pill is-active" type="button" data-filter="all">All ${projects.length}</button>
    ${ORDER.map(c => `<button class="pill" type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}
  </div>`;
}

const COLUMN_GROUPS = {
  desktop: [4, 4, 4, 4],
  tablet: [6, 5, 5],
  mobile: [8, 8]
};

function gridColumns(variant) {
  const groups = COLUMN_GROUPS[variant];
  const slugs = GRID_ORDERS[variant];
  let offset = 0;
  return groups.map(count => {
    const cards = slugs.slice(offset, offset + count).map(slug => projectCard(bySlug[slug]));
    offset += count;
    return `<div class="projects__column">\n      ${cards.join('\n      ')}\n    </div>`;
  }).join('\n    ');
}

function indexPage(view) {
  const isList = view === 'list';
  const grid = isList
    ? `<div class="list-table">
    <div class="list-table__head" aria-hidden="true">
      <span>Year</span><span>Project</span><span>Category</span><span>Client</span><span>Frames</span>
    </div>
    <div class="list-table__rows">
      ${listProjects.map(listRow).join('\n      ')}
    </div>
  </div>`
    : ['desktop', 'tablet', 'mobile'].map(variant => `<div class="projects projects--grid grid--${variant}">
    ${gridColumns(variant)}
  </div>`).join('\n  ');
  return `${head(isList ? 'Index — List' : 'Index', 'Every project by Sub-Shutters, still life, animals, architecture and landscape, filterable by category.')}
<body class="page page--index">
${header('index')}
<main class="page__main">
  <section class="index-hero">
    <div class="index-hero__title"><h1 class="display">${letters('Index')}</h1></div>
    <div class="index-hero__right">
      <div class="view-toggle">
        <a class="pill ${isList ? '' : 'is-active'}" href="/index/">Grid</a>
        <a class="pill ${isList ? 'is-active' : ''}" href="/index/list/">List</a>
      </div>
      <p class="body-copy">${isList
        ? 'Sixteen projects since 2022, newest first. Hover a row to see the cover, click to open.'
        : 'Sixteen projects since 2022, newest first. Click a frame to open it.'}</p>
    </div>
  </section>
  ${isList ? '' : filterPills()}
  ${grid}
</main>
${footer()}
<script src="/secondary.js"></script>
</body>
</html>
`;
}

function aboutPage() {
  const info = [
    ['Practice', ['Nidhi is a photographer based in Karnataka, working across animals, landscapes, architecture, botanical studies and art.']],
    ['Commissions', ['Editorial still life, Brand and product, Interiors, Books and prints']],
    ['Location', ['Karnataka, India']],
    ['Contact', ['<a href="mailto:nshreenidhi655@gmail.in">nshreenidhi655@gmail.in</a>', '<a href="tel:+918296133950">8296133950</a>']],
    ['@sub.shutter', ['<a href="https://instagram.com/sub.shutter" target="_blank" rel="noopener">@sub.shutter</a>']]
  ];
  return `${head('About', 'About Nidhi, a photographer based in Karnataka.')}
<body class="page page--about">
${header('about')}
<main class="page__main about">
  <div class="about__title"><h1 class="display">${letters('About')}</h1></div>
  <div class="about__body">
    <div class="about__info">
      ${info.map(([label, lines]) => `<section class="about-section">
        <p class="about-section__label">${label}</p>
        ${lines.map(line => `<p>${line}</p>`).join('\n        ')}
      </section>`).join('\n      ')}
    </div>
    <p class="about__statement">I start every day with a lighting test and end it with one frame that holds.</p>
    <div class="about__portrait">
      <img src="${IMG}9AB3ZWh6FEtyt1NtuwzaNBaUpJo.jpg?width=600&amp;height=900" srcset="${IMG}9AB3ZWh6FEtyt1NtuwzaNBaUpJo.jpg?width=600&amp;height=900 600w" sizes="(min-width: 1200px) calc(max((100vw - 60px) / 4, 50px) * 2 + 12px), (min-width: 810px) and (max-width: 1199.98px) calc(100vw - 24px), (max-width: 809.98px) calc(100vw - 24px)" alt="Portrait in red and blue light" loading="lazy" decoding="async">
    </div>
  </div>
  <section class="contact">
    <div class="contact__heading">
      <p class="contact__kicker">Write to me</p>
      <p class="contact__title">Tell me about the brief, the dates and where the photographs will live.</p>
    </div>
    <form class="contact__form" method="post" data-framer-form>
      <div class="contact__fields">
        <label><span>Name</span><input type="text" required name="name" placeholder="Your name"></label>
        <label><span>Email</span><input type="email" required name="email" placeholder="you@studio.com"></label>
        <label><span>Message</span><textarea required name="message" placeholder="A few lines about the project"></textarea></label>
      </div>
      <button class="pill pill--dark" type="submit">Send message</button>
      <input type="text" name="website" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="company" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="message" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="subject" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="title" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="description" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="feedback" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="notes" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="details" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="remarks" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
      <input type="text" name="comments" tabindex="-1" autocomplete="one-time-code" aria-hidden="true">
    </form>
  </section>
</main>
${footer()}
<script src="/secondary.js"></script>
</body>
</html>
`;
}

function workPage(p) {
  const next = p.next && typeof p.next === 'object' ? p.next : null;
  const hasNext = !!(next && next.slug);
  const link = NEXT[p.slug] || {};
  const nextHref = hasNext ? `/work/${esc(next.slug)}/` : '/index/';
  const nextLabel = hasNext ? esc(next.title) : 'Back to Index';
  const nextAside = hasNext ? 'Next project' : 'All projects';
  const layout = LAYOUT[p.slug] || [];
  const frames = p.gallery.map((g, i) => {
    const l = layout[i] || {};
    const src = l.src || `${IMG}${esc(g.file)}`;
    const srcset = l.srcset ? ` srcset="${esc(l.srcset)}" sizes="${esc(l.sizes)}"` : '';
    return `<figure class="bend-gallery__item" style="grid-column:span ${l.span || 1};margin-top:${esc(l.marginTop || '0px')}">
      <div class="bend-gallery__ph" role="button" tabindex="0" aria-label="Open ${esc(g.caption)}" style="aspect-ratio:${esc(l.aspect || '0.8')}">
        <img src="${esc(src)}"${srcset} alt="${esc(g.caption)}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
      </div>
      <figcaption class="bend-gallery__cap">
        <span>${esc(g.caption)}</span><span class="bend-gallery__num">${esc(g.number || String(i + 1).padStart(2, '0'))}</span>
      </figcaption>
    </figure>`;
  }).join('\n    ');
  const meta = Object.keys(p.meta).map(key =>
    `<div class="work__meta-item"><span class="work__meta-label">${esc(key)}</span><span>${esc(p.meta[key])}</span></div>`
  ).join('\n    ');
  return `${head(p.title, p.description)}
<body class="page page--work">
${header('work')}
<main class="page__main work">
  <div class="work__heading">
    <div class="work__eyebrow">${esc(p.category)} <span class="work__dash"> — </span> ${esc(p.year)}</div>
    <h1 class="display display--work">${letters(p.title)}</h1>
  </div>
  <div class="work__info">
    <div class="work__info-row">
      <div class="work__meta-row">${meta}</div>
      <p class="work__description">${esc(p.description)}</p>
    </div>
  </div>
  <div class="bend-gallery">
    <div class="bend-gallery__container">
      <div class="bend-gallery__grid">${frames}</div>
    </div>
  </div>
  <a class="next-project" href="${nextHref}">
    <span class="next-project__title-group"><span class="next-project__title">${nextLabel}</span></span>
    <span class="next-project__cover">
      <span class="next-project__frame"><img src="${esc(link.src || '')}" alt="" loading="lazy" decoding="async"></span>
      <span class="next-project__caption"><span>${nextAside}</span><span>→</span></span>
    </span>
  </a>
</main>
${footer()}
<script src="/secondary.js"></script>
</body>
</html>
`;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log('wrote ' + path.relative(OUT, file));
}

write(path.join(OUT, 'index', 'index.html'), indexPage('grid'));
write(path.join(OUT, 'index', 'list', 'index.html'), indexPage('list'));
write(path.join(OUT, 'about', 'index.html'), aboutPage());
projects.forEach(p => write(path.join(OUT, 'work', p.slug, 'index.html'), workPage(p)));
