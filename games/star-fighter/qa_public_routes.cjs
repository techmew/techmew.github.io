'use strict';

const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const path = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const repo = path.resolve(__dirname, '../..');
const legacy = '/games/star-fighter/';
const lite = '/games/star-fighter-lite/';
const shops = [
  'https://himanekogames.booth.pm/items/9312636',
  'https://himanekogames.itch.io/star-fighter',
];

function findLinks(html) {
  return Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi), ([, url]) => url);
}

test('the public migration page and Lite route link to the intended storefronts', async () => {
  const server = createServer(async (req, res) => {
    const files = new Map([
      [legacy, legacy + 'index.html'],
      [lite, lite + 'index.html'],
      [legacy + 'legacy-save-export.js', legacy + 'legacy-save-export.js'],
    ]);
    const file = files.get(req.url);
    if (!file) {
      res.writeHead(404).end();
      return;
    }
    try {
      const body = await readFile(path.join(repo, file));
      res.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html' : 'application/javascript' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = 'http://127.0.0.1:' + server.address().port;
    const oldUrl = new URL(legacy, origin);
    const oldPage = await fetch(oldUrl);
    assert.equal(oldPage.status, 200);
    const oldHtml = await oldPage.text();
    assert.match(oldHtml, /移転のお知らせ/);
    assert.match(oldHtml, /id="backup"/);
    for (const shop of shops) {
      assert.ok(findLinks(oldHtml).includes(shop), 'legacy storefront link missing: ' + shop);
    }
    const liteLink = findLinks(oldHtml).find(href => new URL(href, oldUrl).href === origin + lite);
    assert.ok(liteLink, 'migration page must route to the public Lite entry');
    const litePage = await fetch(new URL(liteLink, oldUrl));
    assert.equal(litePage.status, 200);
    const liteHtml = await litePage.text();
    assert.match(liteHtml, /<canvas\b[^>]*\bid="game"/);
    for (const shop of shops) {
      assert.ok(findLinks(liteHtml).includes(shop), 'Lite storefront link missing: ' + shop);
    }
    const exporters = Array.from(oldHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi), ([, src]) => src)
      .filter(src => new URL(src, oldUrl).pathname === legacy + 'legacy-save-export.js');
    assert.equal(exporters.length, 1);
    const script = await fetch(new URL(exporters[0], oldUrl));
    assert.equal(script.status, 200);
    const code = await script.text();
    const stored = new Map([
      ['star_fighter_checkpoint_v1', '{"v":2}'],
      ['star_fighter_best', '4567'],
      ['star_fighter_lite_best', 'excluded'],
    ]);
    const status = { textContent: '' };
    let clickBackup, downloaded, exportBlob;
    runInNewContext(code, {
      document: {
        getElementById: id => id === 'status' ? status : {
          addEventListener: (event, cb) => { assert.equal(event, 'click'); clickBackup = cb; },
        },
        createElement: tag => {
          assert.equal(tag, 'a');
          return { click() { downloaded = this.download; }, remove() {} };
        },
        body: { appendChild() {} },
      },
      localStorage: {
        getItem: k => stored.get(k) ?? null,
        setItem() { assert.fail('legacy export cannot write to saves'); },
        removeItem() { assert.fail('legacy export cannot remove saves'); },
      },
      Blob,
      URL: {
        createObjectURL(blob) { exportBlob = blob; return 'blob:qa'; },
        revokeObjectURL() {},
      },
      setTimeout: cb => cb(),
    });
    assert.equal(typeof clickBackup, 'function');
    clickBackup();
    assert.equal(downloaded, 'STAR-FIGHTER-save.json');
    assert.equal(exportBlob.type, 'application/json');
    const exported = JSON.parse(await exportBlob.text());
    assert.equal(exported.format, 'star-fighter-save');
    assert.equal(exported.version, 3);
    assert.equal(Object.keys(exported.data).length, 11);
    assert.equal(exported.data.star_fighter_checkpoint_v1, '{"v":2}');
    assert.equal(exported.data.star_fighter_best, '4567');
    assert.ok(!Object.hasOwn(exported.data, 'star_fighter_lite_best'));
    assert.match(status.textContent, /Save export requested/);
    stored.clear();
    downloaded = null;
    clickBackup();
    assert.equal(downloaded, null);
    assert.match(status.textContent, /No legacy save found/);
  } finally {
    await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});
