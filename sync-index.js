/* Keeps /index/list and the archive links in sync with the grid in
   /index/index.html.

   The grid is treated as the source of truth: every card there produces a
   list row, sorted newest first. Client names and frame counts are taken
   from the existing list rows where possible, otherwise from each work page.

   Usage:
     node sync-index.js           rewrite the generated parts
     node sync-index.js --check   report drift and exit 1 without writing
*/
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const GRID_FILE = path.join(ROOT, 'index', 'index.html');
const LIST_FILE = path.join(ROOT, 'index', 'list', 'index.html');
const checkOnly = process.argv.includes('--check');

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const unesc = s => String(s == null ? '' : s)
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
  'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen', 'twenty'];

function countWord(n) {
  if (n <= 20) return NUMBERS[n];
  if (n < 30) return 'twenty-' + NUMBERS[n - 20];
  return String(n);
}

function collectCards(html, wantExtra) {
  const cards = [];
  const blockRe = /<div class="projects projects--grid ([^"]*)"[^>]*>([\s\S]*?)(?=<div class="projects projects--grid |<section class="archive-collections"|<\/main>)/g;
  let block;
  while ((block = blockRe.exec(html))) {
    const classes = block[1];
    if (!classes.includes('grid--desktop')) continue;
    const isExtra = classes.includes('added-collections');
    if (isExtra !== wantExtra) continue;
    const cardRe = /<a class="project-card[^"]*" href="\/work\/([^/"]+)\/" data-category="([^"]+)">([\s\S]*?)<\/a>/g;
    let card;
    while ((card = cardRe.exec(block[2]))) {
      const slug = card[1];
      const category = unesc(card[2]);
      const body = card[3];
      const title = unesc((body.match(/project-caption__title">([\s\S]*?)<\/span>/) || [])[1] || slug);
      const meta = unesc((body.match(/project-caption__meta">([\s\S]*?)<\/span>/) || [])[1] || '');
      const cover = (body.match(/<img[^>]*\bsrc="([^"]+)"/) || [])[1] || '';
      const year = (meta.match(/(\d{4})\s*$/) || [])[1] || '';
      cards.push({ slug, category, title, year, cover, isExtra });
    }
  }
  return cards;
}

function existingRows(html) {
  const rows = new Map();
  const re = /<a class="list-row" href="\/work\/([^/"]+)\/" data-category="[^"]+">([\s\S]*?)<\/a>/g;
  let match;
  while ((match = re.exec(html))) {
    const body = match[2];
    rows.set(match[1], {
      client: unesc((body.match(/list-row__client">([\s\S]*?)<\/span>/) || [])[1] || 'Self-initiated'),
      frames: unesc((body.match(/list-row__frames">([\s\S]*?)<\/span>/) || [])[1] || '')
    });
  }
  return rows;
}

function frameCount(slug) {
  const file = path.join(ROOT, 'work', slug, 'index.html');
  if (!fs.existsSync(file)) return '';
  const html = fs.readFileSync(file, 'utf8');
  return String((html.match(/<figure class="bend-gallery__item/g) || []).length);
}

const sizeCache = new Map();
function imageSize(src) {
  if (sizeCache.has(src)) return sizeCache.get(src);
  let dim = null;
  try {
    const file = path.join(ROOT, decodeURIComponent(src).replace(/^\//, ''));
    const buf = fs.readFileSync(file);
    if (/\.jpe?g$/i.test(file)) {
      for (let i = 2; i + 9 < buf.length;) {
        if (buf[i] !== 0xFF) { i++; continue; }
        const marker = buf[i + 1];
        const length = buf.readUInt16BE(i + 2);
        if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC) {
          dim = { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
          break;
        }
        i += 2 + length;
      }
    } else if (/\.png$/i.test(file)) {
      dim = { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
  } catch (e) {}
  sizeCache.set(src, dim);
  return dim;
}

function listRow(card, known) {
  const dim = imageSize(card.cover);
  const dims = dim ? ` width="${dim.w}" height="${dim.h}"` : '';
  return `<a class="list-row" href="/work/${esc(card.slug)}/" data-category="${esc(card.category)}">
  <span class="list-row__year">${esc(card.year)}</span>
  <span class="list-row__project">${esc(card.title)}</span>
  <span class="list-row__category">${esc(card.category)}</span>
  <span class="list-row__client">${esc(known.client)}</span>
  <span class="list-row__frames">${esc(known.frames)}</span>
  <span class="list-row__cover" aria-hidden="true">
    <img src="${esc(card.cover)}" alt="" loading="lazy" decoding="async"${dims}>
  </span>
</a>`;
}

function replaceOnce(source, pattern, replacement, label) {
  if (!pattern.test(source)) throw new Error('Could not find ' + label);
  return source.replace(pattern, replacement);
}

const gridHtml = fs.readFileSync(GRID_FILE, 'utf8');
const listHtml = fs.readFileSync(LIST_FILE, 'utf8');
const NL = listHtml.includes('\r\n') ? '\r\n' : '\n';

const cards = collectCards(gridHtml, false).concat(collectCards(gridHtml, true));
const seen = new Set();
const unique = cards.filter(card => {
  if (seen.has(card.slug)) return false;
  seen.add(card.slug);
  return true;
});
const order = new Map(unique.map((card, i) => [card.slug, i]));
const sorted = unique.slice().sort((a, b) => {
  const diff = Number(b.year) - Number(a.year);
  return diff || order.get(a.slug) - order.get(b.slug);
});
const known = existingRows(listHtml);
const total = sorted.length;
const word = countWord(total);

const rows = sorted.map(card => {
  const previous = known.get(card.slug) || {};
  return listRow(card, {
    client: previous.client || 'Self-initiated',
    frames: previous.frames || frameCount(card.slug)
  });
}).join(NL + '      ');

let nextList = replaceOnce(
  listHtml,
  /(<div class="list-table__rows">\r?\n)[\s\S]*?(\r?\n    <\/div>\r?\n  <\/div>)/,
  '$1      ' + rows + '$2',
  'list rows'
);

const listCopy = `${word.charAt(0).toUpperCase() + word.slice(1)} projects since 2022, newest first. Hover a row to see the cover, click to open.`;
nextList = nextList.replace(
  /(<p class="body-copy">)[^<]*(<\/p>)/,
  '$1' + listCopy + '$2'
);

// Pills and the archive section are generated from the same card list.
const counts = new Map();
for (const card of unique) counts.set(card.category, (counts.get(card.category) || 0) + 1);
let nextGrid = gridHtml.replace(
  /(<button class="pill is-active" type="button" data-filter="all">)[^<]*(<\/button>)/,
  `$1All ${total}$2`
);
nextGrid = nextGrid.replace(
  /(<button class="pill" type="button" data-filter="([^"]+)">)([^<]*)(<\/button>)/g,
  (match, open, category, label, close) =>
    counts.has(category) ? `${open}${category} ${counts.get(category)}${close}` : match
);
const gridCopy = `${word.charAt(0).toUpperCase() + word.slice(1)} projects since 2022, newest first. Click a frame to open it.`;
nextGrid = nextGrid.replace(
  /(<p class="body-copy">)[^<]*(<\/p>)/,
  '$1' + gridCopy + '$2'
);

const extras = unique.filter(card => card.isExtra);
if (extras.length) {
  const links = extras.map(card =>
    `      <a href="/work/${esc(card.slug)}/"><span>${esc(card.title)}</span><span>${esc(card.category)}</span></a>`
  ).join(NL);
  nextGrid = nextGrid.replace(
    /(<div class="archive-collections__links">\r?\n)[\s\S]*?(\r?\n    <\/div>)/,
    '$1' + links + '$2'
  );
}

const changed = [];
if (nextGrid !== gridHtml) changed.push('index/index.html');
if (nextList !== listHtml) changed.push('index/list/index.html');

if (!changed.length) {
  console.log('index views already in sync (' + total + ' projects).');
  process.exit(0);
}
if (checkOnly) {
  console.error('Out of sync: ' + changed.join(', '));
  process.exit(1);
}
if (nextGrid !== gridHtml) fs.writeFileSync(GRID_FILE, nextGrid);
if (nextList !== listHtml) fs.writeFileSync(LIST_FILE, nextList);
console.log('synced ' + changed.join(' and ') + ' — ' + total + ' projects.');
