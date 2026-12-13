# STAR FIGHTER public migration

This path is the browser migration page and the read-only legacy save exporter.
The free, playable browser edition is at `/games/star-fighter-lite/`. The published
full-edition storefront links are exposed by both public pages; full buyer
entitlement, login, and private runtime tests are not part of this public tree.

The old public buyer-access workflow pointed at `mobile-sale/`, intentionally
removed from the public repository during migration. It now checks the supported
public purchase routes, migration, save export, and actual Lite game logic. This
does **not** certify a completed BOOTH or itch.io purchase or private buyer access.

The public Windows candidate workflow is retired because the desktop package is
not distributed from this browser-only tree. No Windows build is run or uploaded.
The previous Actions history remains available for diagnostics. See
[the migration plan](../star-fighter-lite/MIGRATION.md) for the paid source boundary.

Run from repository root:
```sh
node --test games/star-fighter/qa_public_routes.cjs
node games/star-fighter-lite/qa_lite.cjs
```
