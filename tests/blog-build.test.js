'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { renderIndex } = require('../build-blog.js');

const ROOT = path.join(__dirname, '..');
const HOLIDAY_SLUG = 'nashville-holiday-airbnb-turnover-guide';

function post(overrides = {}) {
  return {
    meta: {
      title: 'Example Cleaning Guide',
      date: '2026-07-17',
      description: 'A test description for the blog card.',
      excerpt: 'A test excerpt for the blog card.',
      slug: 'example-cleaning-guide',
      ...overrides
    }
  };
}

test('blog cards without an image do not create whitespace-only lines', () => {
  const html = renderIndex([post()]);

  assert.doesNotMatch(html, /^[\t ]+$/m);
  assert.match(html, /<a class="blog-card" href="\/blog\/example-cleaning-guide\/">\n          <div class="card-body">/);
});

test('blog cards render an approved image without changing card indentation', () => {
  const html = renderIndex([post({ image: '/images/blog/example.webp' })]);

  assert.doesNotMatch(html, /^[\t ]+$/m);
  assert.match(html, /<div class="thumb"><img src="\/images\/blog\/example.webp"/);
});

test('holiday turnover guide is registered with local SEO and the approved facts', () => {
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${HOLIDAY_SLUG}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', HOLIDAY_SLUG, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const checklist = fs.readFileSync(path.join(ROOT, 'blog', 'airbnb-turnover-cleaning-checklist-nashville', 'index.html'), 'utf8');
  const service = fs.readFileSync(path.join(ROOT, 'airbnb-cleaning.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${HOLIDAY_SLUG}/`;
  const image = `/images/blog/${HOLIDAY_SLUG}.jpg`;
  const alt = 'Guest-ready living room with a fireplace after Nashville Airbnb turnover cleaning';
  const phrases = [
    'Nashville Airbnb turnover cleaning',
    'short-term rental cleaning Nashville',
    'holiday turnover Nashville TN'
  ];

  assert.match(markdown, new RegExp(`slug: ${HOLIDAY_SLUG}`));
  assert.match(markdown, /date: 2026-12-04/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.equal((body.match(/\$/g) || []).length, 1);
  assert.match(body, /Turnover cleaning starts at \$85\./);
  assert.match(body, /\]\(\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(\/airbnb-cleaning\.html\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/our-work\.html\)/);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\]\(sms:\+16153798839\)/);
  assert.match(body, /\]\(\/index\.html#quote\)/);
  assert.match(body, /text us at \[\+1 \(615\) 379-8839\]\(sms:\+16153798839\)/);
  assert.match(body, /Nashville and nearby metro areas/);
  assert.doesNotMatch(body, /Middle Tennessee|homeowner|residential/i);
  assert.doesNotMatch(body, /^# /m);
  for (const phrase of phrases) assert.match(body, new RegExp(phrase));
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /<meta name="description" content="Holiday turnover Nashville TN guide for short-term rental cleaning Nashville hosts: tighter schedules, winter mess, decor, heating, and guest-ready resets\.">/);
  assert.match(html, /<title>Holiday Airbnb Turnover Nashville \| Klinner<\/title>/);
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>Holiday Turnover Nashville TN for Airbnb Hosts<\/h1>/);
  assert.match(html, /<h2>Why holiday turnover Nashville TN feels different<\/h2>/);
  assert.match(html, /<h2>1\. Lock in your Nashville Airbnb turnover cleaning schedule early<\/h2>/);
  assert.match(html, /<h2>Let Klinner handle short-term rental cleaning Nashville hosts book<\/h2>/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, /"@type":\["CleaningService","LocalBusiness"\]/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /"@id":"https:\/\/klinnercleaning\.com\/#business"/);
  assert.match(html, /"telephone":"\+1-615-379-8839"/);
  assert.match(html, /"name":"Klinner Cleaning & Maintenance"/);
  assert.match(html, new RegExp(`"@id":"${url}"`));
  assert.match(html, new RegExp(`alt="${alt}"`));
  assert.match(html, /href="\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(html, /href="\/airbnb-cleaning\.html"/);
  assert.match(html, /href="https:\/\/klinnercleaning\.com\/our-work\.html"/);
  assert.match(html, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(html, /href="sms:\+16153798839"/);
  assert.match(html, /or text us at <a href="sms:\+16153798839">\+1 \(615\) 379-8839<\/a>/);
  assert.match(html, /<a href="\/index\.html#quote">request a quote<\/a> through our quote request form/);

  assert.match(index, new RegExp(`href="/blog/${HOLIDAY_SLUG}/"`));
  assert.match(index, /Nashville Airbnb turnover cleaning/);
  assert.match(checklist, new RegExp(`href="/blog/${HOLIDAY_SLUG}/"`));
  assert.match(checklist, /holiday turnover Nashville TN guide/);
  assert.match(service, new RegExp(`href="/blog/${HOLIDAY_SLUG}/"`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-05</lastmod>`));
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/<\/loc>\s*<lastmod>2026-12-11<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/winter-airbnb-maintenance-between-guests-nashville\/<\/loc>\s*<lastmod>2026-12-11<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/<\/loc>\s*<lastmod>2026-12-08<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/<\/loc>\s*<lastmod>2026-12-05<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/airbnb-cleaning\.html<\/loc>\s*<lastmod>2026-12-05<\/lastmod>/);
  assert.equal(history.posts.some((item) => item.slug === HOLIDAY_SLUG), true);
  assert.equal(topics.topics.some((item) => item.slug === HOLIDAY_SLUG), true);
});

test('winter maintenance guide is published from the approved copy', () => {
  const slug = 'winter-airbnb-maintenance-between-guests-nashville';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Clean, guest-ready Nashville short-term rental kitchen prepared by Klinner';

  assert.match(markdown, /title: "Winter Maintenance Between Guests: A Nashville Airbnb Host's Guide"/);
  assert.match(markdown, /seo_title: "Winter Airbnb Maintenance Tips for Nashville Hosts"/);
  assert.match(markdown, /date: 2026-12-11/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.doesNotMatch(body, /^# /m);
  assert.equal((body.match(/\$/g) || []).length, 1);
  assert.match(body, /Handyman visits start at \$125, including the first hour\./);
  assert.match(body, /\]\(\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.match(body, /\]\(https:\/\/www\.ready\.gov\/winter-weather\)/);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, new RegExp(`<title>Winter Airbnb Maintenance Tips for Nashville Hosts</title>`));
  assert.match(html, /<meta name="description" content="Winter maintenance checks Nashville Airbnb hosts can do between guests: heating, pipes, detectors, doors and small fixes before they hit reviews\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>Winter Maintenance Between Guests: A Nashville Airbnb Host's Guide<\/h1>/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}"`));
  assert.match(html, /href="\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(html, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.match(html, /href="https:\/\/www\.ready\.gov\/winter-weather"/);
  assert.match(html, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(index, new RegExp(`<div class="blog-grid">\\s*<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-11</lastmod>`));
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2026-12-11'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});
