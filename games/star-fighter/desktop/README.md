# STAR FIGHTER Desktop — development candidate
Windows x64 first. Electron 45.6.1 (stable 2026-12-03), pinned exactly; refresh and audit before distribution. Electron MIT / Chromium notices shipped from the official runtime. No Steam, no storefront upload.

## Build on Windows x64
Install a supported Node.js LTS and npm on the **build machine** only. Open this desktop directory.
```powershell
npm install
npm test
npm start
npm run build:win
```
The first install requires internet. Review npm audit output and generated package-lock.json before release; this initial source commit does not contain a verified lockfile.
Output: dist/STAR-FIGHTER-win-x64-0.1.0.zip and .sha256. All runtime assets are local, source HTML remains unchanged. The script refuses to overwrite previous output. Full Electron distribution is copied including licenses; no Node installation needed by the player. Development launch uses parent game assets; packaged launch uses resources/app/game.

Profile: %APPDATA%/STAR FIGHTER. Same stable origin and path across builds; separate from GitHub Pages browser storage. Use the title-screen How to play > Export save / Import save controls to transfer a JSON snapshot (eight allowlisted keys). Import replaces existing progress only after confirmation and retains a pre-import backup, which can be exported. Close other instances/tabs; keep a separate copy. Physical-device transfer is not yet verified. Back up the whole profile while closed. Single-instance lock prevents two desktop processes using the same profile. Renderer crash offers restart from last checkpoint; there is no claim of recovering an exact mid-sector position.

Security: sandbox + context isolation, Node disabled, custom secure standard scheme, exact asset allowlist, no renderer HTTP/WS requests, CSP, navigation and popups denied except explicit X compose intent handed to default browser. No auto-post. Clipboard/PNG sharing is subject to platform capabilities. No new assets.

## Release gates (not passed)
- Actual Windows clean machine launch with network disabled, 8-stage play, restart, save retention, recovery, keyboard/controller, fullscreen, audio and screenshots.
- Verify ZIP extraction, hash, dependency lock and audit, third-party license contents and application copyright terms. Sign executable if feasible; unsigned SmartScreen warning is possible. Do not sell yet.
- Browser-to-desktop actual file-picker and restore validation (transfer code implemented and mock-tested); macOS/Linux builds and hardware QA separately.
- Physical-device P0 and English UI final validation remain open.
