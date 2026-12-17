# 2026-12-18 07:00 JST — A reason to keep a lighter weapon

The midgame vault used to rank equipment by damage alone. There was only one
correct choice after the starter duel: replace a worn/improved weapon with a
higher boss damage grade.

- Worn/improved weapons now shorten attack recovery after a confirmed ground
  counter on a regular Old Bear or Giant Boar at Lv6+. High-grade weapons keep
  higher damage and their normal recovery. Wait for the enemy miss, then
  physically connect a normal strike: merely dodging or swinging gives no bonus.
- The vault explains both roles and the existing in-combat text displays the
  light recovery effect. No new items or save fields, and no additional bonus
  for unused openings, basic attacks, aerial/special attacks, eastern guardians,
  apex variants, or the final boss. The early bear duel is unaffected.
- Engine fixture with ordinary stored weapons and the real dodge/attack code:
  from 0.48 seconds of remaining recovery, light takes 0.3024 seconds for 55
  damage; rare remains 0.48 seconds and applies 70 damage. A fresh attack at
  0.365 seconds starts only with light. The test also exercises real gear
  selection through the vault button on a DOM fixture and verifies ownership,
  known lost IDs and items survive. This is not a full human playthrough, Android
  device performance test, or a natural encounter frequency estimate.
