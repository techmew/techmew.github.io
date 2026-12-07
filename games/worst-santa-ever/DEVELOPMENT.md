# Development history

## 2026-12-07 16:00 JST — 0.10
- Added 8 pedestrians, 3 dogs and 3 cats, articulated gait, acceleration, local separation, obstacle avoidance and panic reactions.
- Game commit: aa2ef1bfdc6adc02779b0868764914f060ab7bb6
- JavaScript syntax check passed; remote blob verified: true. Browser/device testing not performed.
- Known limitations: simple local steering, no full pathfinding or traffic simulation. Next: collision feedback and traffic, performance testing.

## 2026-12-07 17:00 JST — 0.11
- Added six civilian cars on outer roads, acceleration/braking, obstacle and pedestrian avoidance, radar markers, and collision impulses with spin and damping. Punches can displace traffic cars; giant or mounted impacts damage cars.
- Game commit: f9e033bbe4c280ee0d4c4b4ccb86266f9f77d646
- JavaScript syntax passed; remote blob verified: true. Browser/device tests not performed.
- Limitations: simplified traffic lanes and collision approximations; no rigid-body engine. Ordinary car contact is nonlethal. Next: collision separation, debris interaction, animation synchronization and browser testing.
