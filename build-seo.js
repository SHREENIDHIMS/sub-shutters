/* Adds Open Graph / Twitter preview tags to every page and writes
   sitemap.xml + robots.txt.

   Change SITE_URL to the real domain before publishing; social previews
   need absolute URLs to work. */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SITE_URL = (process.env.SITE_URL || 'https://sub-shutters.com').replace(/\/$/, '');
const DEFAULT_IMAGE = '/images/misc-m-001.jpg';
const START = '<!-- og:start -->';
const END = '<!-- og:end -->';

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const sizeCache = new Map();
function imageSize(src) {
  if (sizeCache.has(src)) return sizeCache.get(src);
  let dim = null;
  try {
    const buf = fs.readFileSync(path.join(ROOT, decodeURIComponent(src).replace(/^\//, '')));
    if (/\.jpe?g$/i.test(src)) {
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
    } else if (/\.png$/i.test(src)) {
      dim = { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
  } catch (e) {}
  sizeCache.set(src, dim);
  return dim;
}

// Prefer a wide frame for link previews; fall back to the first local image.
function previewImage(html) {
  const local = [...html.matchAll(/<img\b[^>]*\bsrc="(\/images\/[^"]+)"/gi)].map(m => m[1]);
  const wide = local.find(src => {
    const dim = imageSize(src);
    return dim && dim.w > dim.h;
  });
  return wide || local[0] || DEFAULT_IMAGE;
}

function htmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const pages = htmlFiles(ROOT).filter(file => path.basename(file) !== '404.html').sort();
const urls = [];

for (const file of pages) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || 'Sub-Shutters';
  const description = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '';
  const image = previewImage(html);
  const dim = imageSize(image);
  const isWork = rel.startsWith('work/');

  const block = [
    START,
    `<meta property="og:type" content="${isWork ? 'article' : 'website'}">`,
    '<meta property="og:site_name" content="Sub-Shutters">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:image" content="${esc(SITE_URL + image)}">`,
    ...(dim ? [`<meta property="og:image:width" content="${dim.w}">`,
      `<meta property="og:image:height" content="${dim.h}">`] : []),
    `<meta property="og:image:alt" content="${esc(title)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(SITE_URL + image)}">`,
    END
  ].join('\n');

  let next;
  const existing = new RegExp(START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (existing.test(html)) {
    next = html.replace(existing, block);
  } else if (/<meta\s+name="description"[^>]*>/i.test(html)) {
    next = html.replace(/(<meta\s+name="description"[^>]*>)/i, '$1\n' + block);
  } else {
    next = html.replace(/<\/head>/i, block + '\n</head>');
  }
  if (next !== html) fs.writeFileSync(file, next);

  const route = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  urls.push(SITE_URL + route);
  console.log('seo ' + route);
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url => `  <url><loc>${esc(url)}</loc></url>`),
  '</urlset>',
  ''
].join('\n');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);

fs.writeFileSync(path.join(ROOT, 'robots.txt'), [
  'User-agent: *',
  'Allow: /',
  '',
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  ''
].join('\n'));

console.log(`wrote sitemap.xml (${urls.length} urls) and robots.txt`);
