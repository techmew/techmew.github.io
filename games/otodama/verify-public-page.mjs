import {setTimeout as sleep} from 'node:timers/promises';

const publicGameUrl = 'https://techmew.github.io/games/otodama/';

// Push runs can start before GitHub Pages finishes deploying the same commit.
// Manual checks must report the currently served page without waiting.
export async function waitForPublishedGame({
  expectedHtml,
  fetchPage = fetch,
  pause = sleep,
  log = console.log,
  attempts = 12,
} = {}) {
  const limit = expectedHtml === undefined ? 1 : attempts;
  let reason;
  for (let attempt = 1; attempt <= limit; attempt++) {
    const page = await fetchPage(
      publicGameUrl + '?online-check=' + Date.now(),
      {signal: AbortSignal.timeout(8000), cache: 'no-store'},
    );
    if (page.ok) {
      const gameHtml = await page.text();
      if (expectedHtml === undefined || gameHtml === expectedHtml) return gameHtml;
      reason = 'Game page is not serving the checked-out revision';
    } else {
      reason = 'Game page HTTP ' + page.status;
      if (page.status !== 404) throw new Error(reason);
      await page.body?.cancel();
    }

    if (attempt === limit) throw new Error(reason + (limit > 1 ? ' after ' + limit + ' attempts' : ''));
    log(reason + '; waiting for Pages (' + attempt + '/' + limit + ')');
    await pause(8000);
  }
}
