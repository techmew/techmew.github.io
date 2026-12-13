import assert from 'node:assert/strict';
import {waitForPublishedGame} from './verify-public-page.mjs';

const html = '<!doctype html><title>OTODAMA new</title>';
const stale = '<!doctype html><title>OTODAMA old</title>';
function fixture(...outputs) {
  const requests = [], waits = [], logs = [];
  const options = {
    fetchPage: async (url, opts) => {
      assert.match(url, /^https:\/\/techmew\.github\.io\/games\/otodama\/\?online-check=\d+$/);
      assert.ok(opts.signal instanceof AbortSignal);
      requests.push(url);
      const output = outputs.shift();
      assert.notEqual(output, undefined, 'unexpected retry');
      return typeof output === 'number' ? new Response('', {status: output}) : new Response(output);
    },
    pause: async ms => { waits.push(ms); },
    log: line => { logs.push(line); },
  };
  return {options, requests, waits, logs};
}

let test = fixture(404, stale, html);
assert.equal(await waitForPublishedGame({...test.options, expectedHtml: html}), html);
assert.equal(test.requests.length, 3);
assert.deepEqual(test.waits, [8000, 8000]);
assert.match(test.logs[0], /HTTP 404/);
assert.match(test.logs[1], /checked-out revision/);

test = fixture(404, 404, 404);
await assert.rejects(waitForPublishedGame({...test.options, expectedHtml: html, attempts: 3}), /HTTP 404 after 3 attempts/);
assert.deepEqual(test.waits, [8000, 8000]);

test = fixture(stale, stale);
await assert.rejects(waitForPublishedGame({...test.options, expectedHtml: html, attempts: 2}), /checked-out revision after 2 attempts/);
assert.equal(test.waits.length, 1);

test = fixture(403);
await assert.rejects(waitForPublishedGame({...test.options, expectedHtml: html}), /HTTP 403$/);
assert.equal(test.waits.length, 0);

test = fixture(404);
await assert.rejects(waitForPublishedGame(test.options), /HTTP 404$/);
assert.equal(test.waits.length, 0);

test = fixture(stale);
assert.equal(await waitForPublishedGame(test.options), stale);
assert.equal(test.waits.length, 0);

console.log('PUBLIC PAGE PASS | deployment wait bounded, permanent errors and manual checks remain visible');
