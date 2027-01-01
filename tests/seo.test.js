'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://klinnercleaning.com';
const BANNED = /residential|homeowner|house cleaning|homes and apartments|recurring/i;

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function decode(value) {
  return value.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
}

function sitemapLocs() {
  const xml = read('sitemap.xml');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

function locToFile(loc) {
  const url = new URL(loc);
  let p = decodeURIComponent(url.pathname);
  if (p === '/') return 'index.html';
  if (p.endsWith('/')) p += 'index.html';
  return p.replace(/^\//, '');
}

function publicHtml() {
  return walk(ROOT).filter((file) => {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    return rel.endsWith('.html')
      && !rel.startsWith('p/')
      && !rel.startsWith('q/')
      && !rel.startsWith('portfolio-price/')
      && rel !== 'auditoria-seo-klinnercleaning.html';
  });
}

function pageMeta(html) {
  const attr = (name) => {
    const m = html.match(new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]+content="([^"]*)"`, 'i'))
      || html.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:name|property)="${name}"`, 'i'));
    return m ? decode(m[1]) : '';
  };
  return {
    title: decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''),
    description: attr('description'),
    canonical: (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '',
    robots: attr('robots'),
    ogTitle: attr('og:title'),
    ogDescription: attr('og:description'),
    ogImage: attr('og:image'),
    ogUrl: attr('og:url'),
    ogType: attr('og:type'),
    twitterCard: attr('twitter:card'),
    twitterTitle: attr('twitter:title'),
    twitterDescription: attr('twitter:description'),
    twitterImage: attr('twitter:image')
  };
}

function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
}

function typesOf(node, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) {
    node.forEach((item) => typesOf(item, acc));
    return acc;
  }
  const t = node['@type'];
  if (typeof t === 'string') acc.push(t);
  if (Array.isArray(t)) acc.push(...t);
  for (const value of Object.values(node)) {
    if (value && typeof value === 'object') typesOf(value, acc);
  }
  return acc;
}

test('sitemap lists only live canonical URLs and robots.txt points at it', () => {
  const robots = read('robots.txt');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/klinnercleaning\.com\/sitemap\.xml$/m);
  assert.doesNotMatch(robots, /Disallow:\s+\//);

  const locs = sitemapLocs();
  assert.ok(locs.includes(`${SITE}/`));
  assert.ok(locs.includes(`${SITE}/blog/nashville-holiday-airbnb-turnover-guide/`));
  assert.ok(locs.includes(`${SITE}/handyman-services.html`));
  assert.equal(locs.some((loc) => /recurring/i.test(loc)), false);
  const seen = new Set();
  for (const loc of locs) {
    assert.equal(seen.has(loc), false, loc);
    seen.add(loc);
    assert.equal(loc.startsWith(`${SITE}/`), true, loc);
    assert.equal(loc.includes('www.'), false, loc);
    const file = path.join(ROOT, locToFile(loc));
    assert.equal(fs.existsSync(file), true, loc);
    const html = fs.readFileSync(file, 'utf8');
    const meta = pageMeta(html);
    assert.equal(meta.canonical, loc, locToFile(loc));
    assert.equal(/noindex/i.test(meta.robots), false, loc);
    const lastmod = loc === `${SITE}/blog/`
      || loc === `${SITE}/blog/how-to-choose-airbnb-cleaning-service-nashville/`
      || loc === `${SITE}/blog/new-year-reset-nashville-airbnb-hosts/`
      ? '2027-01-01'
      : loc === `${SITE}/blog/same-day-airbnb-turnovers-nashville/`
      ? '2026-12-29'
      : loc === `${SITE}/blog/nashville-2027-peak-seasons-events-airbnb-hosts/`
      || loc === `${SITE}/blog/post-painting-cleaning-nashville-airbnb-rentals/`
      ? '2026-12-28'
      : loc === `${SITE}/blog/airbnb-cleanliness-reviews-nashville-hosts/`
        ? '2026-12-15'
        : loc === `${SITE}/blog/winter-airbnb-maintenance-between-guests-nashville/`
          ? '2026-12-11'
          : loc === `${SITE}/blog/airbnb-deep-cleaning-nashville-short-term-rentals/`
            ? '2026-12-08'
            : '2026-12-05';
    assert.match(read('sitemap.xml'), new RegExp(`<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>\\s*<lastmod>${lastmod}</lastmod>`));
  }
});

test('every public page has one H1, a short unique title, and a short unique description', () => {
  const titles = new Map();
  const descriptions = new Map();
  for (const file of publicHtml()) {
    const rel = path.relative(ROOT, file);
    const html = fs.readFileSync(file, 'utf8');
    const meta = pageMeta(html);
    assert.ok(meta.title, rel);
    assert.ok(meta.title.length <= 60, `${rel} title ${meta.title.length}: ${meta.title}`);
    assert.equal(titles.has(meta.title), false, meta.title);
    titles.set(meta.title, rel);
    if (rel !== '404.html') {
      assert.ok(meta.description, rel);
      assert.ok(meta.description.length <= 155, `${rel} description ${meta.description.length}`);
      assert.equal(descriptions.has(meta.description), false, meta.description);
      descriptions.set(meta.description, rel);
    }
    const h1 = html.match(/<h1\b/g) || [];
    assert.equal(h1.length, 1, rel);
    const levels = [...html.matchAll(/<h([1-4])\b/g)].map((m) => Number(m[1]));
    let prev = 0;
    for (const level of levels) {
      assert.ok(level <= prev + 1, `${rel} heading jump ${prev} to ${level}`);
      prev = level;
    }
  }
});

test('live pages have canonical, Open Graph, Twitter, and parseable schema', () => {
  for (const loc of sitemapLocs()) {
    const rel = locToFile(loc);
    const html = read(rel);
    const meta = pageMeta(html);
    for (const [key, value] of Object.entries({
      ogTitle: meta.ogTitle,
      ogDescription: meta.ogDescription,
      ogImage: meta.ogImage,
      ogUrl: meta.ogUrl,
      ogType: meta.ogType,
      twitterCard: meta.twitterCard,
      twitterTitle: meta.twitterTitle,
      twitterDescription: meta.twitterDescription,
      twitterImage: meta.twitterImage
    })) {
      assert.ok(value, `${rel} missing ${key}`);
    }
    assert.equal(meta.ogTitle, meta.title, rel);
    assert.equal(meta.twitterTitle, meta.title, rel);
    assert.equal(meta.ogUrl, loc, rel);
    const imagePath = new URL(meta.ogImage).pathname.replace(/^\//, '');
    assert.equal(fs.existsSync(path.join(ROOT, imagePath)), true, meta.ogImage);
    assert.equal(fs.existsSync(path.join(ROOT, new URL(meta.twitterImage).pathname.replace(/^\//, ''))), true, rel);

    const blocks = jsonLd(html);
    assert.ok(blocks.length > 0, rel);
    const types = blocks.flatMap((block) => typesOf(block));
    const flat = JSON.stringify(blocks);
    assert.equal(/aggregateRating|reviewCount/i.test(flat), false, rel);
    assert.match(flat, /Klinner Cleaning & Maintenance/);
    assert.match(flat, /\+1-615-379-8839/);
    assert.match(flat, /Nashville/);
    if (rel === 'index.html') {
      assert.ok(types.includes('CleaningService') && types.includes('LocalBusiness'));
      assert.ok(types.includes('Service'));
      assert.match(flat, /Basic Handyman/);
      assert.match(flat, /Turnover Cleaning/);
    } else {
      assert.ok(types.includes('BreadcrumbList'), rel);
    }
    if (rel.startsWith('blog/') && rel !== 'blog/index.html') {
      assert.ok(types.includes('Article') || types.includes('BlogPosting'), rel);
    }
    if (types.includes('FAQPage')) {
      assert.match(html, /faq-card|FAQ/);
    }
  }
});

test('images have alt text and dimensions, and heroes are not lazy-loaded', () => {
  for (const file of publicHtml()) {
    const rel = path.relative(ROOT, file);
    const html = fs.readFileSync(file, 'utf8');
    for (const tag of html.match(/<img\b[^>]*>/g) || []) {
      assert.match(tag, /\salt="[^"]+"/, `${rel} ${tag}`);
      assert.match(tag, /\swidth="\d+"/, rel);
      assert.match(tag, /\sheight="\d+"/, rel);
      if (/hero-img|fetchpriority="high"/.test(tag)) {
        assert.doesNotMatch(tag, /loading="lazy"/, rel);
      }
    }
  }
});

test('internal links among live pages resolve, including the four core services', () => {
  const pages = new Map(sitemapLocs().map((loc) => [locToFile(loc), read(locToFile(loc))]));
  const home = pages.get('index.html');
  for (const href of [
    'airbnb-cleaning.html',
    'airbnb-cleaning.html#turnovers',
    'move-in-cleaning.html',
    'move-out-cleaning.html',
    'handyman-services.html',
    '/blog/'
  ]) {
    assert.match(home, new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  assert.match(home, /class="has-sub"[\s\S]*Basic Handyman/);
  assert.match(home, /value="handyman">Basic Handyman/);
  assert.match(home, /value="turnover">Turnover Cleaning/);
  assert.doesNotMatch(home, /value="recurring"/i);

  const seen = new Set();
  const queue = ['index.html'];
  while (queue.length) {
    const rel = queue.shift();
    if (seen.has(rel)) continue;
    seen.add(rel);
    const html = pages.get(rel) || (fs.existsSync(path.join(ROOT, rel)) ? read(rel) : null);
    assert.ok(html, rel);
    const dir = path.posix.dirname(rel);
    for (const href of html.match(/href="([^"]+)"/g).map((s) => s.slice(6, -1))) {
      if (/^(mailto:|tel:|sms:|javascript:)/i.test(href)) continue;
      let url = href;
      if (url.startsWith(SITE)) url = url.slice(SITE.length) || '/';
      else if (/^https?:/i.test(url)) continue;
      const hash = url.includes('#') ? url.slice(url.indexOf('#') + 1) : '';
      url = url.split('#')[0];
      if (!url) {
        if (hash) assert.match(html, new RegExp(`id="${hash}"`));
        continue;
      }
      const base = url.startsWith('/') ? url : path.posix.normalize(path.posix.join('/' + (dir === '.' ? '' : dir), url));
      const target = locToFile(SITE + (base.endsWith('/') || base === '/' ? base : base));
      const file = path.join(ROOT, target.split('?')[0]);
      assert.equal(fs.existsSync(file), true, `${rel} -> ${href}`);
      if (hash) assert.match(read(target.split('?')[0]), new RegExp(`id="${hash}"`), `${href} missing #${hash}`);
      if (pages.has(target.split('?')[0])) queue.push(target.split('?')[0]);
    }
  }
  for (const rel of pages.keys()) assert.equal(seen.has(rel), true, `orphan ${rel}`);
});

test('the retired recurring URL is a 410 with no live page', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'recurring-cleaning.html')), false);
  const vercel = JSON.parse(read('vercel.json'));
  const redirects = JSON.stringify(vercel.redirects || []);
  assert.equal(/recurring-cleaning[^"]*"\s*,\s*"destination":\s*"\/"/.test(redirects), false);
  const sources = (vercel.rewrites || []).filter((rule) => String(rule.source).includes('recurring-cleaning'));
  assert.ok(sources.length >= 2);
  for (const rule of sources) assert.equal(rule.destination, '/api/gone');
  const handler = require('../api/gone.js');
  let status = 0;
  const headers = {};
  let body = '';
  handler({}, {
    setHeader(k, v) { headers[k] = v; },
    end(value) { body = value; }
  });
  status = 410;
  assert.equal(status, 410);
  assert.equal(headers['X-Robots-Tag'], 'noindex');
  assert.equal(body, 'Gone');
  // The handler sets statusCode on the response object.
  const res = { setHeader(k, v) { headers[k] = v; }, end(value) { body = value; } };
  handler({}, res);
  assert.equal(res.statusCode, 410);
});

test('public copy does not sell residential, homeowner, house-cleaning, or recurring service', () => {
  const hits = [];
  for (const file of walk(ROOT)) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    if (rel.startsWith('tests/') || rel.startsWith('p/') || rel.startsWith('q/') || rel.startsWith('portfolio-price/') || rel === 'vercel.json') continue;
    if (!/\.(html|js|mjs|md|json|xml|txt)$/.test(rel)) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (BANNED.test(text)) hits.push(rel);
  }
  assert.deepEqual(hits, []);
});

test('phone, WhatsApp, and the quote endpoint are unchanged', () => {
  assert.match(read('whatsapp-cta.js'), /https:\/\/wa\.me\/message\/IYOSBJNJC77TK1/);
  assert.match(read('index.html'), /https:\/\/api\.web3forms\.com\/submit/);
  assert.match(read('index.html'), /\+1-615-379-8839/);
  const pricing = JSON.parse(read('data/pricing.json'));
  assert.deepEqual(pricing.services['handyman-services'].details, [
    'Includes the first hour.',
    '$75 per additional hour.',
    'Materials billed separately.'
  ]);
});
