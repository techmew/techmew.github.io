# STAR FIGHTER Desktop — development candidate
Windows x64 first. Electron 45.6.1 (stable 2026-12-03), pinned exactly; refresh and audit before distribution. Electron MIT / Chromium notices shipped from the official runtime. No Steam, no storefront upload.

## Build on Windows x64 (installed runtime)
Install a supported Node.js LTS and npm on the **build machine** only. Open this desktop directory.
```powershell
npm install
npm test
npm start
npm run build:win
```
The first install requires internet. Review npm audit output and generated package-lock.json before release; this initial source commit does not contain a verified lockfile.
Output: dist/STAR-FIGHTER-win-x64-0.1.4.zip and .sha256. The builder validates the PE architecture and runtime version, records individual SHA-256 hashes in BUILD-MANIFEST.json, re-extracts the finished ZIP and verifies every file before publishing it to dist. All runtime assets are local, source HTML remains unchanged. The script refuses to overwrite previous output. Full Electron distribution is copied including licenses; no Node installation needed by the player. Development launch uses parent game assets; packaged launch uses resources/app/game.

## Cross-build from the official runtime (Windows / Linux / macOS)
Download the official electron-v45.6.1-win32-x64.zip and SHASUMS256.txt from https://github.com/electron/electron/releases/tag/v45.6.1 and verify that they are from the authentic Electron release. Linux/macOS need Node.js, zip and unzip; Windows uses PowerShell. No npm install is required for this archive-based build.
```sh
node qa_desktop.cjs
node build-win.cjs /path/to/electron-v45.6.1-win32-x64.zip /path/to/SHASUMS256.txt
```
The archive hash must match the official checksum exactly, the version and executable architecture must match, and the extracted output ZIP must pass individual file verification. A cross-build creates a Windows package, not a native Linux/macOS game. The installed-runtime option remains available on Windows; it does not independently verify the original runtime archive. Use the verified official-archive option for release.
Physical Windows execution, signing and security review remain mandatory; never treat successful cross-packaging as device QA.

Profile: %APPDATA%/STAR FIGHTER. Same stable origin and path across builds; separate from GitHub Pages browser storage. Use the title-screen How to play > Export save / Import save controls to transfer a v3 JSON snapshot (eleven allowlisted keys, including boss-mode checkpoints and bonus records). Import replaces existing progress only after confirmation and retains a pre-import backup, which can be exported. Close other instances/tabs; keep a separate copy. Physical-device transfer is not yet verified. Back up the whole profile while closed. Single-instance lock prevents two desktop processes using the same profile. Renderer crash offers restart from last checkpoint; there is no claim of recovering an exact mid-sector position.

Security: sandbox + context isolation, Node disabled, custom secure standard scheme, exact asset allowlist, no renderer HTTP/WS requests, CSP, navigation and popups denied except explicit X compose intent handed to default browser. No auto-post. Clipboard/PNG sharing is subject to platform capabilities. No new assets.

## Release gates (not passed)
- Actual Windows clean machine launch with network disabled, 8-stage play, restart, save retention, recovery, keyboard/controller, fullscreen, audio and screenshots.
- Verify ZIP extraction, hash, dependency lock and audit, third-party license contents and application copyright terms. Sign executable if feasible; unsigned SmartScreen warning is possible. Do not sell yet.
- Browser-to-desktop actual file-picker and restore validation (transfer code implemented and mock-tested); macOS/Linux builds and hardware QA separately.
- Physical-device P0 and English UI final validation remain open.

## Boss Rush preview
Both the browser and desktop builds include a title-screen Boss Battle duel selector (both ships take damage, victory or defeat and rematch) and a Boss Rush button for a 17-boss sequence. Campaign saves and achievements are isolated. Difficulty-specific personal records (bosses defeated, high score and fastest full clear) are now stored separately. Difficulty is locked during the rush. Portable save JSON v2 includes the rush and score attack records; importing legacy v1 does not erase them. Balance and physical-device validation are pending. Browser QA: https://techmew.github.io/games/star-fighter/?bossrush=1

## Score Attack preview
Three minutes of active play with fixed seed 53464131. Retry uses the same seed, difficulty is locked, and best scores are stored independently per difficulty. Campaign and Boss Rush records are untouched. Browser QA: https://techmew.github.io/games/star-fighter/?scoreattack=1 . Physical timing and balance validation pending.

## GitHub Actions build and smoke verification
[Windows candidate workflow](https://github.com/techmew/techmew.github.io/actions/workflows/star-fighter-windows-candidate.yml) builds on Windows Server 2022, downloads the exact official runtime archive and checksum, runs all headless regression tests, packages and verifies the ZIP, and launches the packaged executable with an isolated temporary profile for a real Electron renderer smoke test. It uploads the ZIP and SHA-256 only if all gates pass. No recurring schedule, no automatic store publication. Start a new run manually via Run workflow. Physical controller, device timing, audio, and Windows consumer-device QA remain separate gates.

Boss Mode: start from the first boss, shuffle all 17 without repeats, or resume the most recent boss checkpoint. Random/resumed runs do not modify ordered-run records. JSON v3 includes the boss-mode checkpoint; importing v1 or v2 preserves existing boss-mode checkpoints.
