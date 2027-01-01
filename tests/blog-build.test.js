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
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/<\/loc>\s*<lastmod>2027-01-01<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/airbnb-cleanliness-reviews-nashville-hosts\/<\/loc>\s*<lastmod>2026-12-15<\/lastmod>/);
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
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-11</lastmod>`));
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2026-12-11'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});

test('cleanliness reviews guide is published from the approved copy', () => {
  const slug = 'airbnb-cleanliness-reviews-nashville-hosts';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Guest-ready Nashville apartment kitchen with stainless appliances and a Tennessee-shaped board';
  const bed = '/images/blog/airbnb-cleanliness-reviews-nashville-hosts-bedroom.jpg';
  const bedAlt = 'Made bed with white linens in a Nashville apartment bedroom';
  const living = '/images/blog/airbnb-cleanliness-reviews-nashville-hosts-living-room.jpg';
  const livingAlt = 'Guest-ready Nashville apartment living room with a gray sectional and wood floors';

  assert.match(markdown, /title: "Cleanliness and Guest Reviews: A Guide for Nashville Airbnb Hosts"/);
  assert.match(markdown, /seo_title: "How Cleaning Shapes Airbnb Reviews in Nashville"/);
  assert.match(markdown, /date: 2026-12-15/);
  assert.match(markdown, /description: "How Nashville Airbnb hosts can protect cleanliness ratings: what guests notice first, turnover habits that help, and how to handle complaints\."/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.match(markdown, new RegExp(`image_alt: "${alt}"`));
  assert.doesNotMatch(markdown, /^(status|suggested_photo|photos_confirmed|sources):/m);
  assert.doesNotMatch(body, /^# /m);
  assert.equal((body.match(/\$/g) || []).length, 0);
  assert.match(body, /Every Nashville host knows the feeling:/);
  assert.match(body, /\]\(\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/\)/);
  assert.match(body, /\]\(https:\/\/www\.airbnb\.com\/help\/article\/1257\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.doesNotMatch(body, /our-work\.html/);
  assert.match(body, /See real photos of our work on our \[portfolio\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)\./);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.match(body, new RegExp(`!\\[${bedAlt}\\]\\(${bed.replace(/\//g, '\\/')}\\)`));
  assert.match(body, new RegExp(`!\\[${livingAlt}\\]\\(${living.replace(/\//g, '\\/')}\\)`));
  const noticed = body.indexOf('## What guests notice in the first five minutes');
  const bedAt = body.indexOf(bed);
  const habits = body.indexOf('## Turnover habits that protect your reviews');
  const livingAt = body.indexOf(living);
  const deep = body.indexOf("## Don't let deep cleaning slip");
  assert.ok(noticed < bedAt && bedAt < habits, 'bed photo belongs with the first-five-minutes section');
  assert.ok(habits < livingAt && livingAt < deep, 'living room photo belongs after the turnover habits');
  for (const file of [image, bed, living]) {
    assert.equal(fs.existsSync(path.join(ROOT, file.slice(1))), true);
  }

  assert.match(html, /<title>How Cleaning Shapes Airbnb Reviews in Nashville<\/title>/);
  assert.match(html, /<meta name="description" content="How Nashville Airbnb hosts can protect cleanliness ratings: what guests notice first, turnover habits that help, and how to handle complaints\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>Cleanliness and Guest Reviews: A Guide for Nashville Airbnb Hosts<\/h1>/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}" width="1600" height="2133"`));
  assert.match(html, new RegExp(`<figure><img src="${bed}" alt="${bedAlt}" width="1600" height="2133" loading="lazy"></figure>`));
  assert.match(html, new RegExp(`<figure><img src="${living}" alt="${livingAlt}" width="1600" height="2133" loading="lazy"></figure>`));
  const htmlNoticed = html.indexOf('<h2>What guests notice in the first five minutes</h2>');
  const htmlBed = html.indexOf(bed);
  const htmlHabits = html.indexOf('<h2>Turnover habits that protect your reviews</h2>');
  const htmlLiving = html.indexOf(living);
  const htmlDeep = html.indexOf("<h2>Don't let deep cleaning slip</h2>");
  assert.ok(htmlNoticed < htmlBed && htmlBed < htmlHabits);
  assert.ok(htmlHabits < htmlLiving && htmlLiving < htmlDeep);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  assert.match(article, /href="\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(article, /href="\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.doesNotMatch(article, /our-work\.html/);
  assert.match(article, /See real photos of our work on our <a href="https:\/\/klinnercleaning\.com\/portfolio-price\/">portfolio<\/a>\./);
  assert.match(article, /href="https:\/\/www\.airbnb\.com\/help\/article\/1257"/);
  assert.match(html, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-15</lastmod>`));
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/<\/loc>\s*<lastmod>2027-01-01<\/lastmod>/);
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2026-12-15'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});

test('post-painting cleaning guide is published from the approved copy', () => {
  const slug = 'post-painting-cleaning-nashville-airbnb-rentals';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Guest-ready Nashville short-term rental bedroom with freshly painted dark accent walls and crisp white baseboards cleaned by Klinner';

  assert.match(markdown, /title: "Post-Painting Cleaning for Nashville Airbnb & Rental Properties"/);
  assert.match(markdown, /seo_title: "Post-Painting Cleaning for Nashville Airbnb Rentals"/);
  assert.match(markdown, /date: 2026-12-28/);
  assert.match(markdown, /description: "Repainting your Nashville Airbnb or rental between bookings\? Use this post-painting cleaning checklist to clear dust, splatters, and odor before check-in\."/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.match(markdown, new RegExp(`image_alt: "${alt}"`));
  assert.doesNotMatch(markdown, /^(status|suggested_photo|photos_confirmed|sources):/m);
  assert.doesNotMatch(body, /^# /m);
  assert.match(body, /Winter and slower booking weeks/);
  assert.match(body, /deep cleaning starts at \$249/);
  assert.match(body, /basic handyman service starts at \$125/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.doesNotMatch(body, /our-work\.html/);
  assert.match(body, /See real photos of our finished work on our \[portfolio and pricing page\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)\./);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/#quote\)/);
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, /<title>Post-Painting Cleaning for Nashville Airbnb Rentals<\/title>/);
  assert.match(html, /<meta name="description" content="Repainting your Nashville Airbnb or rental between bookings\? Use this post-painting cleaning checklist to clear dust, splatters, and odor before check-in\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>Post-Painting Cleaning for Nashville Airbnb &amp; Rental Properties<\/h1>/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}" width="1200" height="1600"`));
  assert.match(html, /\.post-featured img \{ width: 100%; height: auto; \}/);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.doesNotMatch(article, /our-work\.html/);
  assert.match(article, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-28</lastmod>`));
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2026-12-28'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});

test('2027 Nashville peak seasons guide is published from the approved copy', () => {
  const slug = 'nashville-2027-peak-seasons-events-airbnb-hosts';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Bright, spotless Nashville short-term rental dining and living area prepared for guests by Klinner';

  assert.match(markdown, /title: "2027 Nashville Peak Seasons and Events: A Turnover Guide for Airbnb Hosts"/);
  assert.match(markdown, /seo_title: "2027 Nashville Events & Peak Seasons for Airbnb Hosts"/);
  assert.match(markdown, /date: 2026-12-28/);
  assert.match(markdown, /description: "Plan your 2027 Nashville Airbnb calendar around CMA Fest, Rock 'n' Roll Marathon, Tin Pan South & AMERICANAFEST with smart turnover and deep-clean timing\."/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.match(markdown, new RegExp(`image_alt: "${alt}"`));
  assert.doesNotMatch(markdown, /^(status|suggested_photo|photos_confirmed|sources):/m);
  assert.doesNotMatch(body, /^# /m);
  assert.equal((body.match(/\$/g) || []).length, 0);
  assert.match(body, /For short-term rental hosts and property managers in Nashville and Middle Tennessee/);
  assert.match(body, /\]\(\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/\)/);
  assert.match(body, /\]\(\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/www\.visitmusiccity\.com\/media\/press-release\/2026\/antiques-garden-show-nashville-returns-january-8-10-2027\)/);
  assert.match(body, /\]\(https:\/\/musicrow\.com\/2026\/12\/tin-pan-south-songwriters-festival-unveils-2027-details\/\)/);
  assert.match(body, /\]\(https:\/\/nissanstadium\.com\/event\/cma-fest-2027\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.doesNotMatch(body, /our-work\.html/);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/#quote\)/);
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, /<title>2027 Nashville Events &amp; Peak Seasons for Airbnb Hosts<\/title>/);
  assert.match(html, /<meta name="description" content="Plan your 2027 Nashville Airbnb calendar around CMA Fest, Rock 'n' Roll Marathon, Tin Pan South &amp; AMERICANAFEST with smart turnover and deep-clean timing\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>2027 Nashville Peak Seasons and Events: A Turnover Guide for Airbnb Hosts<\/h1>/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}" width="1200" height="1600"`));
  assert.match(html, /\.post-featured img \{ width: 100%; height: auto; \}/);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  assert.match(article, /href="\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/"/);
  assert.match(article, /href="\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.doesNotMatch(article, /our-work\.html/);
  assert.match(article, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-28</lastmod>`));
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2026-12-28'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});

test('same-day Airbnb turnovers playbook is published from the approved copy', () => {
  const slug = 'same-day-airbnb-turnovers-nashville';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Freshly made bed with white linens and folded towels in a Nashville short-term rental prepared by Klinner';

  assert.match(markdown, /title: "Same-Day Airbnb Turnovers in Nashville: A Practical Playbook for Hosts"/);
  assert.match(markdown, /seo_title: "Same-Day Airbnb Turnovers in Nashville: Host Playbook"/);
  assert.match(markdown, /date: 2026-12-29/);
  assert.match(markdown, /description: "Back-to-back checkout and check-in\? A practical same-day turnover playbook for Nashville Airbnb hosts: timing, supplies, photo reports and backup plans\."/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.match(markdown, new RegExp(`image_alt: "${alt}"`));
  assert.doesNotMatch(markdown, /^(status|suggested_photo|photos_confirmed|sources|word_count):/m);
  assert.doesNotMatch(body, /^# /m);
  assert.match(body, /If you host a short-term rental in Nashville/);
  assert.match(body, /Turnover cleaning starts at \*\*\$85\*\*/);
  assert.match(body, /handyman visits start at \*\*\$125\*\*/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/nashville-2027-peak-seasons-events-airbnb-hosts\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/winter-airbnb-maintenance-between-guests-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.doesNotMatch(body, /our-work\.html/);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/#quote\)/);
  assert.doesNotMatch(body, /residential|homeowner|house cleaning/i);
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, /<title>Same-Day Airbnb Turnovers in Nashville: Host Playbook<\/title>/);
  assert.match(html, /<meta name="description" content="Back-to-back checkout and check-in\? A practical same-day turnover playbook for Nashville Airbnb hosts: timing, supplies, photo reports and backup plans\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>Same-Day Airbnb Turnovers in Nashville: A Practical Playbook for Hosts<\/h1>/);
  assert.match(html, /Published December 29, 2026/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}" width="1200" height="1600"`));
  assert.match(html, /\.post-featured img \{ width: 100%; height: auto; \}/);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/nashville-2027-peak-seasons-events-airbnb-hosts\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/winter-airbnb-maintenance-between-guests-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.doesNotMatch(article, /our-work\.html/);
  assert.match(article, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/#quote"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2026-12-29</lastmod>`));
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/<\/loc>\s*<lastmod>2027-01-01<\/lastmod>/);
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2026-12-29'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});

test('how to choose an Airbnb cleaning service guide is published from the approved copy', () => {
  const slug = 'how-to-choose-airbnb-cleaning-service-nashville';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Guest-ready short-term rental living area with blue walls and a leather sofa prepared by Klinner';

  assert.match(markdown, /title: "How to Choose an Airbnb Cleaning Service in Nashville: 10 Questions to Ask"/);
  assert.match(markdown, /seo_title: "Hiring an Airbnb Cleaner in Nashville: 10 Questions"/);
  assert.match(markdown, /date: 2027-01-01/);
  assert.match(markdown, /description: "Hiring an Airbnb cleaner in Nashville\? Ask these 10 questions about turnovers, linens, photo reports, supplies and backup plans before you sign on\."/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.match(markdown, new RegExp(`image_alt: "${alt}"`));
  assert.doesNotMatch(markdown, /^(status|suggested_photo|photos_confirmed|sources|word_count|meta_description):/m);
  assert.doesNotMatch(body, /^# /m);
  assert.equal((body.match(/\$/g) || []).length, 0);
  assert.match(body, /A new year is a natural time to look at how your short-term rental runs/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/airbnb-cleanliness-reviews-nashville-hosts\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/same-day-airbnb-turnovers-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/nashville-2027-peak-seasons-events-airbnb-hosts\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/winter-airbnb-maintenance-between-guests-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/airbnb-cleaning\.html\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.doesNotMatch(body, /our-work\.html/);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\]\(sms:\+16153798839\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/#quote\)/);
  assert.doesNotMatch(body, /residential|homeowner|house cleaning/i);
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, /<title>Hiring an Airbnb Cleaner in Nashville: 10 Questions<\/title>/);
  assert.match(html, /<meta name="description" content="Hiring an Airbnb cleaner in Nashville\? Ask these 10 questions about turnovers, linens, photo reports, supplies and backup plans before you sign on\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>How to Choose an Airbnb Cleaning Service in Nashville: 10 Questions to Ask<\/h1>/);
  assert.match(html, /Published January 1, 2027/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}" width="1200" height="1600"`));
  assert.match(html, /\.post-featured img \{ width: 100%; height: auto; \}/);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/airbnb-cleanliness-reviews-nashville-hosts\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/same-day-airbnb-turnovers-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/nashville-2027-peak-seasons-events-airbnb-hosts\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/winter-airbnb-maintenance-between-guests-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/airbnb-cleaning\.html"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.doesNotMatch(article, /our-work\.html/);
  assert.match(article, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(article, /href="sms:\+16153798839"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/#quote"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2027-01-01</lastmod>`));
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/<\/loc>\s*<lastmod>2027-01-01<\/lastmod>/);
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2027-01-01'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});

test('new year reset guide is published from the approved copy', () => {
  const slug = 'new-year-reset-nashville-airbnb-hosts';
  const markdown = fs.readFileSync(path.join(ROOT, 'content', 'blog', `${slug}.md`), 'utf8');
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const html = fs.readFileSync(path.join(ROOT, 'blog', slug, 'index.html'), 'utf8');
  const index = fs.readFileSync(path.join(ROOT, 'blog', 'index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const history = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-history.json'), 'utf8'));
  const topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog-topics.json'), 'utf8'));
  const url = `https://klinnercleaning.com/blog/${slug}/`;
  const image = `/images/blog/${slug}.jpg`;
  const alt = 'Bright, guest-ready living room with a beige sofa, matching armchair, and round wall mirror';

  assert.match(markdown, /title: "A New Year Reset for Nashville Airbnb Hosts: Your 2027 Cleaning and Turnover Plan"/);
  assert.match(markdown, /seo_title: "New Year Reset for Nashville Airbnb Hosts \(2027 Plan\)"/);
  assert.match(markdown, /date: 2027-01-01/);
  assert.match(markdown, /description: "Start 2027 strong: a practical New Year reset plan for Nashville Airbnb hosts covering a January deep clean, turnover standards, supplies, and scheduling\."/);
  assert.match(markdown, /schema: BlogPosting/);
  assert.match(markdown, new RegExp(`slug: ${slug}`));
  assert.match(markdown, new RegExp(`image: ${image.replace(/\//g, '\\/')}`));
  assert.match(markdown, new RegExp(`image_alt: "${alt}"`));
  assert.doesNotMatch(markdown, /^(status|suggested_photo|photos_confirmed|sources|word_count|meta_description|photo):/m);
  assert.doesNotMatch(body, /^# /m);
  assert.equal((body.match(/\$/g) || []).length, 0);
  assert.match(body, /Happy New Year from Nashville!/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/nashville-2027-peak-seasons-events-airbnb-hosts\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/same-day-airbnb-turnovers-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/blog\/how-to-choose-airbnb-cleaning-service-nashville\/\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/airbnb-cleaning\.html\)/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/portfolio-price\/\)/);
  assert.doesNotMatch(body, /our-work\.html/);
  assert.match(body, /\]\(https:\/\/wa\.me\/message\/IYOSBJNJC77TK1\)/);
  assert.match(body, /\]\(sms:\+16153798839\)/);
  assert.match(body, /\+1 615 379 8839/);
  assert.match(body, /\]\(https:\/\/klinnercleaning\.com\/#quote\)/);
  assert.doesNotMatch(body, /residential|homeowner|house cleaning/i);
  assert.equal(fs.existsSync(path.join(ROOT, image.slice(1))), true);

  assert.match(html, /<title>New Year Reset for Nashville Airbnb Hosts \(2027 Plan\)<\/title>/);
  assert.match(html, /<meta name="description" content="Start 2027 strong: a practical New Year reset plan for Nashville Airbnb hosts covering a January deep clean, turnover standards, supplies, and scheduling\.">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
  assert.match(html, /"@type":\["BlogPosting","Article"\]/);
  assert.match(html, /<h1>A New Year Reset for Nashville Airbnb Hosts: Your 2027 Cleaning and Turnover Plan<\/h1>/);
  assert.match(html, /Published January 1, 2027/);
  assert.match(html, new RegExp(`<meta property="og:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="https://klinnercleaning.com${image}">`));
  assert.match(html, new RegExp(`alt="${alt}" width="1200" height="1600"`));
  assert.match(html, /\.post-featured img \{ width: 100%; height: auto; \}/);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/airbnb-deep-cleaning-nashville-short-term-rentals\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/airbnb-turnover-cleaning-checklist-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/nashville-2027-peak-seasons-events-airbnb-hosts\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/same-day-airbnb-turnovers-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/blog\/how-to-choose-airbnb-cleaning-service-nashville\/"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/airbnb-cleaning\.html"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/portfolio-price\/"/);
  assert.doesNotMatch(article, /our-work\.html/);
  assert.match(article, /href="https:\/\/wa\.me\/message\/IYOSBJNJC77TK1"/);
  assert.match(article, /href="sms:\+16153798839"/);
  assert.match(article, /href="https:\/\/klinnercleaning\.com\/#quote"/);
  assert.match(html, /\+1 615 379 8839/);
  assert.match(html, /class="cta-band"/);
  assert.match(html, /class="btn btn-primary">Request Free Quote<\/a>/);

  assert.match(index, new RegExp(`<div class="blog-grid">\\s*<a class="blog-card" href="/blog/${slug}/">`));
  assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>2027-01-01</lastmod>`));
  assert.match(sitemap, /<loc>https:\/\/klinnercleaning\.com\/blog\/<\/loc>\s*<lastmod>2027-01-01<\/lastmod>/);
  assert.equal(history.posts.some((item) => item.slug === slug && item.publicationDate === '2027-01-01'), true);
  assert.equal(topics.topics.some((item) => item.slug === slug && item.status === 'published'), true);
});
