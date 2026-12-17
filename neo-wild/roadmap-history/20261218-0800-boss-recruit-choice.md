# 2026-12-18 08:00 JST — Deliberate post-boss replacement

Exact live 7748774 was reproduced with three occupied owned boss slots.
Merely clicking the generic Recruit button caused the browser's preselected
first boss to be permanently retired. No replacement had been chosen.

The offer now starts empty. A replacement must be selected explicitly, previewed
by name together with the boss taking the slot, then confirmed in a separate
step displaying the permanent loss (including older saves). Back leaves
ownership untouched. A changed roster in another tab refreshes the options
without retiring anyone. Decline and ordinary recruitment with empty slots
remain available. Japanese and English are supported.

The regression uses production roster functions and dialog handlers on an
isolated DOM/storage fixture. It reproduces the original one-click loss and
checks explicit selection, no writes during review/back, stale-tab rejection,
quota rollback, precise retirement, the still-operative resurrection guard,
and empty-slot recruitment. No live player roster, save format, fight rules,
weapons, gear, or rewards are changed. It does not exercise device layout or
simulate a whole fight on a physical device.
