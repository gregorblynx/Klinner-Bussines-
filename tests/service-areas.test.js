'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const areas = require('../data/service-areas.json');

const servicePages = [
  'airbnb-cleaning.html',
  'deep-cleaning.html',
  'handyman-services.html',
  'move-in-cleaning.html',
  'move-out-cleaning.html'
];
const readPage = page => fs.readFileSync(path.join(__dirname, '..', page), 'utf8');
const home = readPage('index.html');

function assertAreas(actual, source) {
  assert.deepEqual([...actual].sort(), [...areas].sort(), source);
}

function businessSchema(html) {
  return JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
}

function assertSchemaAreas(names, source) {
  assertAreas(names.map(name => name.replace(/(?:, Nashville)?, TN$/, '')), source);
}

test('the home coverage banner lists all 20 areas once', () => {
  assert.equal(areas.length, 20);
  assert.equal(new Set(areas).size, 20);

  const banner = home.match(/<section class="coverage-banner" id="service-area"[^>]*>([\s\S]*?)<\/section>/)[1];
  const homeAreas = [...banner.matchAll(/<span class="coverage-city">([\s\S]*?)<\/span>/g)]
    .map(([, label]) => label.replace(/<svg[\s\S]*?<\/svg>/, '').trim());
  assertAreas(homeAreas, 'home coverage banner');
});

test('each service page links to the full coverage list', () => {
  for (const page of servicePages) {
    const html = readPage(page);
    assert.match(html, /<a class="service-area-link" href="\/#service-area">View all 20 service areas<\/a>/, page);
    assert.doesNotMatch(html, /class="area-list"/, page);
  }
});

test('the required quote city field offers all areas and retains the Mount Juliet value', () => {
  const select = home.match(/<select id="city" name="city"[^>]* required>([\s\S]*?)<\/select>/)[1];
  assert.match(select, /<option value="" disabled selected>/);
  const options = [...select.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)];
  assertAreas(options.map(([, , label]) => label), 'quote dropdown');
  for (const [, value, label] of options) {
    assert.equal(value, label === 'Mt. Juliet' ? 'Mount Juliet' : label);
  }
});

test('page descriptions summarize coverage and structured data lists every area', () => {
  for (const page of ['index.html', 'our-work.html', ...servicePages]) {
    const html = readPage(page);
    const descriptions = [...html.matchAll(/<meta (?:name="description"|property="og:description"|name="twitter:description")\s+content="([^"]+)">/g)];
    assert.equal(descriptions.length, 3, page);
    for (const [, description] of descriptions) {
      assert.match(description, /Nashville metro area/, page);
      assert.ok(description.length < 160, page);
    }

    const schema = businessSchema(html);
    assertSchemaAreas(schema.areaServed, page);
    if (servicePages.includes(page)) {
      assertSchemaAreas(schema.provider.areaServed, `${page} provider`);
    }
    if (page === 'our-work.html') {
      for (const { itemOffered } of schema.hasOfferCatalog.itemListElement) {
        assertSchemaAreas(itemOffered.areaServed, itemOffered.name);
      }
    }
  }
});
