const fs = require('fs');
const path = require('path');

const root = __dirname;
const SITE_URL = (process.env.SITE_URL || 'https://sub-shutters.com').replace(/\/$/, '');
const image = n => typeof n === 'number' ? `/images/misc-m-${String(n).padStart(3, '0')}.jpg` : `/images/${n}`;

function ogBlock(title, description, imagePath) {
  const full = typeof title === 'string' ? title : '';
  const img = SITE_URL + imagePath;
  return [
    '<!-- og:start -->',
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="Sub-Shutters">',
    `<meta property="og:title" content="${full}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:alt" content="${full}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${full}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${img}">`,
    '<!-- og:end -->'
  ].join('\n');
}

const collections = [
  {
    slug: 'soft-animals', title: 'Soft Animals', category: 'Animals', year: '2026',
    description: 'Small encounters: cats, a dog, insects and birds, photographed at their own pace.',
    frames: [
      'orange-kitten-peeking.jpg',
      'soft-animals-kitten-front.jpeg',
      'soft-animals-kitten-profile.jpeg',
      'soft-animals-tabby-bw.jpeg',
      'soft-animals-tabby-colour.jpeg',
      3, 38, 39, 40, 43, 52, 56, 68
    ]
  },
  {
    slug: 'red-thread', title: 'Red Thread', category: 'Art', year: '2026',
    description: 'Two red studies made from layered thread and light.',
    frames: [4, 5]
  },
  {
    slug: 'garden-studies', title: 'Garden Studies', category: 'Botanical', year: '2026',
    description: 'Bright petals, new leaves and the occasional silhouette of a palm.',
    frames: [2, 13, 14, 15, 16, 17, 23, 33, 36, 41, 48, 49, 65]
  },
  {
    slug: 'built-forms', title: 'Built Forms', category: 'Architecture', year: '2026',
    description: 'Rooms, towers and temporary structures held against changing light.',
    frames: [6, 19, 20, 21, 24, 28, 29, 31, 45, 46, 47, 69, 70, 72, 73, 74]
  },
  {
    slug: 'quiet-figures', title: 'Quiet Figures', category: 'Portrait', year: '2026',
    description: 'A short study of people appearing briefly in the frame.',
    frames: [18, 32, 35, 54, 58]
  },
  {
    slug: 'dusk-lines', title: 'Dusk Lines', category: 'Landscape', year: '2026',
    description: 'Roads, trees, wires and open sky at the edge of evening.',
    frames: [1, 7, 8, 9, 10, 11, 12, 22, 25, 26, 27, 30, 34, 37, 42, 44, 50, 51, 53, 55, 57, 59, 60, 61, 62, 63, 64, 66, 67, 71, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90]
  }
];

function jpegSize(file) {
  const data = fs.readFileSync(file);
  for (let i = 2; i < data.length - 9;) {
    if (data[i] !== 0xff) { i++; continue; }
    const marker = data[i + 1];
    const length = data.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
    i += 2 + length;
  }
  throw new Error(`Could not read dimensions for ${file}`);
}

function letters(text) {
  let i = 0;
  return text.split(' ').map((word, wordIndex) => `<span class="word">${[...word].map(char => `<span class="letter" style="--i:${i++}"><span>${char}</span></span>`).join('')}</span>${wordIndex < text.split(' ').length - 1 ? '<span class="space"> </span>' : ''}`).join('');
}

function header() {
  return `<header class="header page__header" aria-label="Primary"><a class="name" href="/"><span>Sub-Shutters</span><span class="muted">Nidhi · The Photo Gallery</span></a><div class="status"><span class="site-clock" aria-label="Local time"><span class="site-clock__label">Local time </span><time data-clock>--:--</time></span><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false"><span class="theme-toggle__sun">Day</span><span class="theme-toggle__sep"> / </span><span class="theme-toggle__moon">Night</span></button></div><nav class="nav" aria-label="Sections"><a class="nav__link" href="/" aria-current="page"><span class="nav__link-roll"><span class="nav__link-text">Work</span><span class="nav__link-text" aria-hidden="true">Work</span></span></a><a class="nav__link" href="/index"><span class="nav__link-roll"><span class="nav__link-text">Index</span><span class="nav__link-text" aria-hidden="true">Index</span></span></a><a class="nav__link" href="/about"><span class="nav__link-roll"><span class="nav__link-text">About</span><span class="nav__link-text" aria-hidden="true">About</span></span></a><button class="menu-btn" type="button" data-menu-open aria-controls="site-menu" aria-expanded="false" aria-label="Open menu"><span class="menu-btn__roll"><span class="menu-btn__text">Menu</span><span class="menu-btn__text" aria-hidden="true">Menu</span></span></button></nav></header>`;
}

function menuOverlay() {
  return `<div class="site-menu" id="site-menu" data-site-menu aria-hidden="true"><div class="site-menu__top"><a class="name" href="/"><span>Sub-Shutters</span><span class="muted">Nidhi A� The Photo Gallery</span></a><button class="site-menu__close" type="button" data-menu-close aria-label="Close menu">Close</button></div><nav class="site-menu__tiles" aria-label="Mobile"><a class="site-menu__tile" href="/" aria-current="page" style="background-image:url('/images/amber-horizon-tree.jpg')"><span class="site-menu__tile-kicker">01</span><span class="site-menu__tile-title">Work</span><span class="site-menu__tile-meta">Selected photographs</span></a><a class="site-menu__tile" href="/index/" style="background-image:url('/images/bare-branches-blue-sky.jpg')"><span class="site-menu__tile-kicker">02</span><span class="site-menu__tile-title">Index</span><span class="site-menu__tile-meta">Archive view</span></a><a class="site-menu__tile" href="/about/" style="background-image:url('/images/adiyogi-statue-sky.jpg')"><span class="site-menu__tile-kicker">03</span><span class="site-menu__tile-title">About</span><span class="site-menu__tile-meta">About Nidhi</span></a></nav><div class="site-menu__bottom"><span class="site-clock" aria-label="Local time"><span class="site-clock__label">Local time </span><time data-clock>--:--</time></span><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false"><span class="theme-toggle__sun">Day</span><span class="theme-toggle__sep"> / </span><span class="theme-toggle__moon">Night</span></button></div></div>`;
}

function footer() {
  return `<footer class="footer"><div class="footer__columns"><div class="footer__column"><span class="footer__strong">Sub-Shutters</span><span>Photography by Nidhi</span><span>© 2026</span></div><div class="footer__column"><span>Reach me</span><a href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a><span>9876543210</span></div><div class="footer__column"><span>Based in</span><span>Karnataka, India</span></div><div class="footer__column footer__column--right"><span>Social</span><a href="https://instagram.com/sub.shutter" target="_blank" rel="noopener">@sub.shutter</a></div></div><a class="footer__email" href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a><div class="footer__fit" aria-label="sub-shutter@gmail.com"><svg viewBox="0 0 1067.84 96" role="link" tabindex="0" aria-label="sub-shutter@gmail.com"><foreignObject width="100%" height="100%" class="footer__fit-object" transform="scale(1)"><h2 class="footer__fit-text"><a href="mailto:sub-shutter@gmail.com">sub-shutter@gmail.com</a></h2></foreignObject></svg></div></footer>`;
}

function page(collection, next) {
  const frames = collection.frames.map((number, index) => {
    const file = path.join(root, image(number));
    const [width, height] = jpegSize(file);
    const span = width / height > 1.25 ? 2 : 1;
    const label = `${collection.title} ${String(index + 1).padStart(2, '0')}`;
    return `<figure class="bend-gallery__item" style="grid-column:span ${span}"><div class="bend-gallery__ph" role="button" tabindex="0" aria-label="Open ${label}" style="--frame-ratio:${width}/${height}"><img src="${image(number)}" alt="${label}" width="${width}" height="${height}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async"></div><figcaption class="bend-gallery__cap"><span>${label}</span><span class="bend-gallery__num">${String(index + 1).padStart(2, '0')}</span></figcaption></figure>`;
  }).join('\n');
  const nextCover = image(next.frames[0]);
  const [nw, nh] = jpegSize(path.join(root, nextCover));
  const themeInit = `<script>(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${themeInit}<title>${collection.title} — Sub-Shutters</title><meta name="description" content="${collection.description}">${ogBlock(collection.title + ' — Sub-Shutters', collection.description, image(collection.frames[0]))}<link rel="icon" href="/images/favicon.png"><link rel="apple-touch-icon" href="/images/favicon.png"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://framerusercontent.com" crossorigin><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/secondary.css"></head><body class="page page--work page--curated"><div class="page-frame">${header()}<main class="page__main work"><div class="work__heading"><div class="work__eyebrow">${collection.category} <span class="work__dash"> — </span> ${collection.year}</div><h1 class="display display--work">${letters(collection.title)}</h1></div><div class="work__info"><div class="work__info-row"><div class="work__meta-row"><div class="work__meta-item"><span class="work__meta-label">Year</span><span>${collection.year}</span></div><div class="work__meta-item"><span class="work__meta-label">Collection</span><span>Field archive</span></div><div class="work__meta-item"><span class="work__meta-label">Frames</span><span>${collection.frames.length}</span></div></div><p class="work__description">${collection.description}</p></div></div><div class="bend-gallery"><div class="bend-gallery__container"><div class="bend-gallery__grid">${frames}</div></div></div><a class="next-project" href="/work/${next.slug}/"><span class="next-project__title-group"><span class="next-project__title">${next.title}</span></span><span class="next-project__cover"><span class="next-project__frame"><img src="${nextCover}" alt="${next.title}" loading="lazy" decoding="async" width="${nw}" height="${nh}"></span><span class="next-project__caption"><span>Next collection</span><span>→</span></span></span></a></main>${footer()}<script src="/site.js"></script><script src="/secondary.js"></script></div>${menuOverlay()}</body></html>`;
}

collections.forEach((collection, index) => {
  const next = collections[(index + 1) % collections.length];
  const output = path.join(root, 'work', collection.slug, 'index.html');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, page(collection, next));
  console.log(`wrote ${path.relative(root, output)}`);
});
