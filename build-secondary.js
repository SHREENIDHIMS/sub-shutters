/* Reference generator for the secondary pages, built from the original
   extracted site data in ./data.

   The published site was rebuilt later from a different, locally hosted
   image set, so this script intentionally writes to dist/secondary/ instead
   of overwriting the live pages. Run `node build-secondary.js` for a
   reference build, or set OUT_DIR to choose another target.

   For the live index pages, `sync-index.js` is the source of truth. */

const fs = require('fs');
const path = require('path');

const DATA = process.env.PROJECT_DATA || path.join(__dirname, 'data', 'project-data.json');
const OUT = process.env.OUT_DIR || path.join(__dirname, 'dist', 'secondary');
const TEMP = path.dirname(DATA);
const SITE_URL = (process.env.SITE_URL || 'https://sub-shutters.com').replace(/\/$/, '');
const OG_IMAGE = SITE_URL + '/images/misc-m-001.jpg';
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
// Five field collections that live outside the original extract.
const EXTRA = [
  { slug: 'red-thread', title: 'Red Thread', category: 'Art', year: '2026', client: 'Self-initiated', frames: 2, cover: '/images/misc-m-004.jpg' },
  { slug: 'garden-studies', title: 'Garden Studies', category: 'Botanical', year: '2026', client: 'Self-initiated', frames: 13, cover: '/images/misc-m-002.jpg' },
  { slug: 'built-forms', title: 'Built Forms', category: 'Architecture', year: '2026', client: 'Self-initiated', frames: 16, cover: '/images/misc-m-006.jpg' },
  { slug: 'quiet-figures', title: 'Quiet Figures', category: 'Portrait', year: '2026', client: 'Self-initiated', frames: 5, cover: '/images/misc-m-018.jpg' },
  { slug: 'dusk-lines', title: 'Dusk Lines', category: 'Landscape', year: '2026', client: 'Self-initiated', frames: 46, cover: '/images/misc-m-001.jpg' }
];
const TOTAL = projects.length + EXTRA.length;
const LAYOUT = JSON.parse(fs.readFileSync(path.join(TEMP, 'gallery-layout.json'), 'utf8'));
const NEXT = JSON.parse(fs.readFileSync(path.join(TEMP, 'next-links.json'), 'utf8'));
const COVERS = JSON.parse(fs.readFileSync(path.join(TEMP, 'cover-images.json'), 'utf8'));
const LIST_COVERS = JSON.parse(fs.readFileSync(path.join(TEMP, 'list-cover-images.json'), 'utf8'));
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const ORDER = ['Still life', 'Animals', 'Botanical', 'Nature', 'Architecture', 'Portrait', 'Landscape', 'Objects', 'Art'];

function ogBlock(title, description, image) {
  const img = image || OG_IMAGE;
  const metas = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Sub-Shutters'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', img],
    ['property', 'og:image:alt', title],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', img]
  ];
  return metas.map(([attr, key, value]) =>
    `<meta ${attr}="${key}" content="${esc(value)}">`).join('\n');
}

function head(title, description, image, type) {
  const full = title + ' — Sub-Shutters';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<script>(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${ogBlock(full, description, image, type)}
<link rel="icon" href="/images/favicon.png">
<link rel="apple-touch-icon" href="/images/favicon.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://framerusercontent.com" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/secondary.css">
</head>`;
}

function header(active) {
  const link = (href, label, key) =>
    `<a class="nav__link" href="${href}"${active === key ? ' aria-current="page"' : ''}><span class="nav__link-roll"><span class="nav__link-text">${label}</span><span class="nav__link-text" aria-hidden="true">${label}</span></span></a>`;
  return `<header class="header page__header" aria-label="Primary">
  <a class="name" href="/">
    <span>Sub-Shutters</span><span class="muted">Nidhi · The Photo Gallery</span>
  </a>
  <div class="status">
    <span class="site-clock" aria-label="Local time"><span class="site-clock__label">Local time </span><time data-clock>--:--</time></span>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false"><span class="theme-toggle__sun">Day</span><span class="theme-toggle__sep"> / </span><span class="theme-toggle__moon">Night</span></button>
  </div>
  <nav class="nav" aria-label="Sections">
    ${link('/', 'Work', 'work')}
    ${link('/index', 'Index', 'index')}
    ${link('/about', 'About', 'about')}
    <button class="menu-btn" type="button" data-menu-open aria-controls="site-menu" aria-expanded="false" aria-label="Open menu"><span class="menu-btn__roll"><span class="menu-btn__text">Menu</span><span class="menu-btn__text" aria-hidden="true">Menu</span></span></button>
  </nav>
</header>`;
}

function menuOverlay(active) {
  const tile = (href, key, kicker, label, meta, img) =>
    `<a class="site-menu__tile" href="${href}"${active === key ? ' aria-current="page"' : ''} style="background-image:url('${img}')"><span class="site-menu__tile-kicker">${kicker}</span><span class="site-menu__tile-title">${label}</span><span class="site-menu__tile-meta">${meta}</span></a>`;
  return `<div class="site-menu" id="site-menu" data-site-menu aria-hidden="true">
  <div class="site-menu__top">
    <a class="name" href="/"><span>Sub-Shutters</span><span class="muted">Nidhi A� The Photo Gallery</span></a>
    <button class="site-menu__close" type="button" data-menu-close aria-label="Close menu">Close</button>
  </div>
  <nav class="site-menu__tiles" aria-label="Mobile">
    ${tile('/', 'work', '01', 'Work', 'Selected photographs', '/images/amber-horizon-tree.jpg')}
    ${tile('/index/', 'index', '02', 'Index', 'Archive view', '/images/bare-branches-blue-sky.jpg')}
    ${tile('/about/', 'about', '03', 'About', 'About Nidhi', '/images/adiyogi-statue-sky.jpg')}
  </nav>
  <div class="site-menu__bottom">
    <span class="site-clock" aria-label="Local time"><span class="site-clock__label">Local time </span><time data-clock>--:--</time></span>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false"><span class="theme-toggle__sun">Day</span><span class="theme-toggle__sep"> / </span><span class="theme-toggle__moon">Night</span></button>
  </div>
</div>`;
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
      <a href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a>
      <a href="tel:+919876543210">9876543210</a>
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
  <a class="footer__email" href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a>
  <div class="footer__fit" aria-label="sub-shutter@gmail.com">
    <svg viewBox="0 0 1067.84 96" role="link" tabindex="0" aria-label="sub-shutter@gmail.com">
      <foreignObject width="100%" height="100%" class="footer__fit-object" transform="scale(1)"><h2 class="footer__fit-text"><a href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a></h2></foreignObject>
    </svg>
  </div>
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

function coverBars(count) {
  const n = Math.max(1, Number(count) || 1);
  return `<span class="cover__bars" aria-hidden="true">${Array.from({ length: n }, () => '<span></span>').join('')}</span>`;
}

function imageAttrs(cover) {
  if (!cover) return '';
  return ` srcset="${esc(cover.srcset)}" sizes="${esc(cover.sizes)}"`;
}

function projectCard(project) {
  const cover = COVERS[project.slug] || {};
  const src = cover.src || `${IMG}${esc(project.cover)}`;
  return `<a class="project-card" href="/work/${esc(project.slug)}/" data-category="${esc(project.category)}">
  <span class="cover">
    <img src="${esc(src)}"${imageAttrs(cover)} alt="" loading="lazy" decoding="async">
    ${coverBars(project.meta && project.meta.Frames || project.gallery.length)}
  </span>
  <span class="project-caption">
    <span class="project-caption__title">${esc(project.title)}</span>
    <span class="project-caption__meta">${esc(project.category)}, ${esc(project.year)}</span>
  </span>
</a>`;
}

function extraCard(collection) {
  return `<a class="project-card" href="/work/${esc(collection.slug)}/" data-category="${esc(collection.category)}">
  <span class="cover">
    <img src="${esc(collection.cover)}" alt="" loading="lazy" decoding="async">
    ${coverBars(collection.frames)}
  </span>
  <span class="project-caption">
    <span class="project-caption__title">${esc(collection.title)}</span>
    <span class="project-caption__meta">${esc(collection.category)}, ${esc(collection.year)}</span>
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

function extraRow(collection) {
  return `<a class="list-row" href="/work/${esc(collection.slug)}/" data-category="${esc(collection.category)}">
  <span class="list-row__year">${esc(collection.year)}</span>
  <span class="list-row__project">${esc(collection.title)}</span>
  <span class="list-row__category">${esc(collection.category)}</span>
  <span class="list-row__client">${esc(collection.client)}</span>
  <span class="list-row__frames">${esc(collection.frames)}</span>
  <span class="list-row__cover" aria-hidden="true">
    <img src="${esc(collection.cover)}" alt="" loading="lazy" decoding="async">
  </span>
</a>`;
}

function filterPills() {
  const all = projects.concat(EXTRA);
  return `<div class="filters" role="group" aria-label="Filter projects">
    <button class="pill is-active" type="button" data-filter="all">All ${TOTAL}</button>
    ${ORDER.map(c => `<button class="pill" type="button" data-filter="${esc(c)}">${esc(c)} ${all.filter(p => p.category === c).length}</button>`).join('')}
  </div>`;
}

const COLUMN_GROUPS = {
  desktop: [4, 4, 4, 4],
  tablet: [6, 5, 5],
  mobile: [8, 8]
};

function extraColumns(variant) {
  const groups = COLUMN_GROUPS[variant];
  const cards = EXTRA.map(extraCard);
  const per = Math.ceil(cards.length / groups.length);
  return groups.map((_, i) => {
    const slice = cards.slice(i * per, (i + 1) * per);
    return slice.length ? `<div class="projects__column">\n      ${slice.join('\n      ')}\n    </div>` : '';
  }).filter(Boolean).join('\n    ');
}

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

function archiveSection() {
  return `<section class="archive-collections" aria-labelledby="field-archive-title">
    <p class="archive-collections__eyebrow">Field archive</p>
    <h2 id="field-archive-title">Newly sorted collections</h2>
    <div class="archive-collections__links">
      ${EXTRA.map(c => `<a href="/work/${esc(c.slug)}/"><span>${esc(c.title)}</span><span>${esc(c.category)}</span></a>`).join('\n      ')}
    </div>
  </section>`;
}

function indexPage(view) {
  const isList = view === 'list';
  const listRows = listProjects.map(listRow).concat(EXTRA.map(extraRow));
  const grid = isList
    ? `<div class="list-table">
    <div class="list-table__head" aria-hidden="true">
      <span>Year</span><span>Project</span><span>Category</span><span>Client</span><span>Frames</span>
    </div>
    <div class="list-table__rows">
      ${listRows.join('\n      ')}
    </div>
  </div>`
    : ['desktop', 'tablet', 'mobile'].map(variant => `<div class="projects projects--grid grid--${variant}">
    ${gridColumns(variant)}
  </div>
  <div class="projects projects--grid grid--${variant} added-collections" aria-label="Additional collections">
    ${extraColumns(variant)}
  </div>`).join('\n  ');
  const copy = `${TOTAL} projects since 2022, newest first.`;
  return `${head(isList ? 'Index — List' : 'Index', 'Every project by Sub-Shutters, still life, animals, architecture and landscape, filterable by category.')}
<body class="page page--index">
<div class="page-frame">
${header('index')}
<main class="page__main">
  <section class="index-hero">
    <div class="index-hero__title"><h1 class="display">${letters('Index')}</h1></div>
    <div class="index-hero__right">
      <div class="view-toggle">
        <a class="pill ${isList ? '' : 'is-active'}" href="/index/">Grid</a>
        <a class="pill ${isList ? 'is-active' : ''}" href="/index/list/">List</a>
      </div>
      <p class="body-copy">${copy} ${isList ? 'Hover a row to see the cover, click to open.' : 'Click a frame to open it.'}</p>
    </div>
  </section>
  ${isList ? '' : filterPills()}
  ${grid}
  ${isList ? '' : archiveSection()}
</main>
${footer()}
<script src="/site.js"></script>
<script src="/secondary.js"></script>
</div>
${menuOverlay('index')}
</body>
</html>
`;
}

function contactForm() {
  return `<form class="contact__form" action="mailto:sub-shutter@gmail.com" method="post" enctype="text/plain" data-contact-form data-endpoint="">
      <div class="contact__fields">
        <label><span>Name</span><input type="text" required name="name" placeholder="Your name" autocomplete="name"></label>
        <label><span>Email</span><input type="email" required name="email" placeholder="you@studio.com" autocomplete="email"></label>
        <label><span>Message</span><textarea required name="message" placeholder="A few lines about the project"></textarea></label>
      </div>
      <button class="pill pill--dark" type="submit">Send message</button>
      <p class="contact__status" role="status" aria-live="polite"></p>
      <div class="contact__hp" aria-hidden="true">
        <label>Leave this empty<input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label>
      </div>
    </form>`;
}

function aboutPage() {
  const info = [
    ['Practice', ['The Photo Gallery working mostly with still life, animals and architecture. Clients are brands, magazines and small publishers. Each project starts with a single lighting test and ends with a short edit, rarely more than twenty frames.']],
    ['Commissions', ['Editorial still life, Brand and product, Interiors, Books and prints']],
    ['Worked with', ['Pale Press, Half Light Weekly, Studio Nine Rooms, Northwind Quarterly, Oro Ceramics, Fold &amp; Field, Casa Maré Stays, Lowlight Books, Slow Kiln Review']],
    ['Shown at', ['Solo show, Galeria Vela, 2026. Desert Notes, Pale Press, 2024. Still Life Prize shortlist, 2023.']],
    ['Reach me', ['<a href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a>', '<a href="tel:+919876543210">9876543210</a>']],
    ['Social', ['<a href="https://instagram.com/sub.shutter" target="_blank" rel="noopener">@sub.shutter</a>']]
  ];
  return `${head('About', 'About Sub-Shutters, Photography by Nidhi, based in Karnataka: practice, commissions, exhibitions and contact.', SITE_URL + '/images/adiyogi-statue-bw.jpg')}
<body class="page page--about">
<div class="page-frame">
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
      <img src="/images/adiyogi-statue-bw.jpg" alt="Monochrome study of the Adiyogi statue against the sky" loading="lazy" decoding="async">
    </div>
  </div>
  <section class="contact">
    <div class="contact__heading">
      <p class="contact__kicker">Write to me</p>
      <p class="contact__title">Tell me about the brief, the dates and where the photographs will live.</p>
    </div>
    ${contactForm()}
  </section>
</main>
${footer()}
<script src="/site.js"></script>
<script src="/secondary.js"></script>
</div>
${menuOverlay('about')}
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
  return `${head(p.title, p.description, SITE_URL + '/images/' + esc(p.cover))}
<body class="page page--work">
<div class="page-frame">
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
<script src="/site.js"></script>
<script src="/secondary.js"></script>
</div>
${menuOverlay('work')}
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
