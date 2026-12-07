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

## 2026-12-07 17:09 JST — 0.12
- Matched WILD RECLAIM's final PS-style touch layout and color palette, compact real hitboxes, and joystick; kept Santa-specific mount/dash in vacant grid cells.
- Added automatic resolution scaling with FAST/HIGH overrides, static mesh instancing, reduced shadow refresh and particle load, and faster acceleration/turning.
- Added sidewalks, side windows, streetlights, crosswalks and five replayable jump stunt rings with combo points.
- Game commit: b3a44d325daa3e8d06319a87d7531ef856bced9b
- JavaScript syntax passed; remote blob verified: true. Browser/device FPS and touch tests not performed.
- Next: profile actual mobile FPS, improve impact physics and animation synchronization; tune stunt balance.

## 2026-12-07 JST — 0.13
- Reduced touch controls to four face buttons. Triangle/square alternate left/right punches/kicks per tap; rapid taps accelerate queued strikes. Extended arm segments. Mount/dismount via triangle+square near a vehicle; full stick for 0.55s enables sprint. Keyboard/gamepad auxiliary inputs remain.
- Changed the story objective to delivering gifts to all eight pedestrians within four minutes. Residents catch parcels, celebrate and carry gifts; chimney deliveries/dunks give optional bonuses. Added charged Christmas Wave with visible hand charge, blue projectile aura, predictive aim and swept NPC hit checks. Non-damaging gift catches count once per resident.
- Game commits: 6c5a75e8832fb2f6cc23e5e0d4588baf21c5f8d9, aa846ad31ee6c31124d2cd3353058727ab707ba9, be3040ea90a58847d1485853b75a06acadb15c9f.
- Syntax, isolated alternating-strike/rapid-tap and segment collision tests passed; remote blob verified: true. Four touch buttons confirmed. Browser/device render, full round and touch tests not performed.
- Next: test gift catches and movement in actual browser; tune attack poses, collision and charge feedback. Preserve the four-button layout and resident delivery goal.

## 2026-12-07 JST — 0.14
- Added 15/30/60-second score challenges, daily 60-second rule rotation, per-mode and per-day local top-five records, contextual titles and bilingual X share intents with mode-specific links.
- Added 1200x675 result cards using captured highlights, optional native image sharing/download, 15-second opt-in canvas recording/export where browser supports MediaRecorder, and blog/free-game navigation. No automatic social posting. Four touch action buttons and eight-person story objective retained.
- Game commit: 551a85c42fa0530d75e88a9f911b8bb3eceb9469
- Syntax, mode-limit/daily-rule/title tests passed; remote blob verified: true. URL/X intent, image export, video and browser/device performance not tested; test sandbox lacks browser URL API. Rankings are device-local only, not global; daily rule shared but gameplay is not seeded. Clips are video-only and require opt-in REC. Next: browser QA, link preview image, persistent achievement collection, secure server-backed global leaderboard and shareable highlights. Do not invent rankings or impressions.

## 2026-12-07 JST — 0.15: Chaos-first redesign
- User authorized changing earlier design choices in favor of fun. Default is now 60-second score attack; story/free/other short modes remain. First event begins at 3.5 seconds, rotating 16 unique events before reshuffling.
- Added low gravity, giant/ordinary hostile snowmen, reindeer strike, speeding traffic, gift parade, cat swarm, triple gift score, oversized gifts, earthquakes, wind, trampoline festival, domino mode, police amnesty, gift refill and disco effects. Five permanent bounce pads, giant landing shockwaves, chained car/house blasts, escalating combo points, slow motion and three new shareable titles.
- References: Goat Simulator 3 official https://www.goatsimulator3.com/ ; Untitled Goose Game developer Q&A https://www.gamedeveloper.com/design/behind-the-honk-an-i-untitled-goose-game-i-q-a ; Just Cause 3 physics interview https://www.gamesradar.com/just-cause-3s-tech-designer-talks-explosions-physics-why-rico-is-mario-in-disguise/ . Adapted design principles only.
- Game commit: eab28899d767df6c72a4dc3eae28b47765e38929. Syntax passed, 16-event no-repeat cycle and 18-entry shock queue tested; remote blob verified: true. Four-button controls, resident deliveries and social sharing remain. Full browser/device gameplay and FPS untested. Physics approximated, not a rigid-body engine; global rankings still not implemented.
- Next: browser playtest, tune comedy timing/physics, more interactive NPC reactions and achievement collection. Prioritize emergent fun over legacy design constraints; keep changes limited to this game.

## 2026-12-07 JST — 0.16: Santa open-world mayhem
- Turkey now grants 35-second random superpowers: 13 standard forms (giant, flight, bazooka, six clones, thunder, magnet, tornado, rubber, sonic, bomb, mini, freeze, warp), plus rare God Santa at 0.5% per draw. God combines flight, bazooka, clones, thunder, sonic and blast; standard forms draw without repetition within a round until exhausted. Normal gifts cannot trigger the charged wave. Flight has extended arms, climb on jump hold, hover/descent and airborne delivery. Clones assist strikes and gift delivery. First turkey moved closer to spawn; second remains distant; 150-second respawn retained.
- Pedestrians, dogs and cats react to melee/ram with non-gory tumble, bounce, recovery and group retaliation. Gift reception calms people. Civilian parked and moving cars can be entered/exited with triangle+square; car ram, acceleration and parked state added. Existing short challenges, four face controls, 16 chaos events, score sharing and story delivery goal remain.
- Game commits: fd6b0b03e84c07276dad1dd9bee707f5a431c903, ef679a31306ef679a32e341384e1dd9adfce37d6. Syntax passed; deterministic superpower draw, uniqueness, mode gating and expiration, rare God branch verified. Remote blob verified: true. Browser/device flight, driving and NPC interactions not yet tested; approximate physics. Additional rideable vehicles (motorcycle, helicopter, tank), interiors, global ranking and further 20+ powers remain future work. Maintain chaos-first GTA-inspired direction, no copied game assets.

## 2026-12-07 JST — 0.17–0.18: free-roam Santa sandbox
- The intervening 0.16 build already implemented random powers, civilian-car driving and NPC tumble/retaliation. Retained these changes rather than reverting concurrent work.
- Default mode changed to unlimited free roam; timed modes, four action buttons, gift deliveries and X sharing retained. Added finish-and-share in the free-mode pause menu.
- Added drivable motorbike, tank and helicopter with separate speeds, helicopter lift and a cartoon shockwave attack for the tank. Faster police escalation.
- Expanded chaos events to 24: UFO abduction, falling cars, rolling giant snowballs, impostor Santas, gift storm, dancing residents, riot and fireworks. Shockwaves now knock down NPCs, with nonlethal comic recovery.
- Expanded random Turkey modes to 20: gravity, pogo, earthquake, gift machine, ghost and friendly reindeer added to the existing 14. Rare God mode retained at 0.5%. Ordinary Santa cannot fire the wave; Bazooka/God modes can. Preserved 35-second transformations and two pickups.
- Game commits: a29221c0e8a803a89ed9ed60cc57be7e49d667d8, 1bcc56304dd7c7212dcc8c72ab75968f140bf578.
- JS syntax passed; 20 distinct power IDs, 24 distinct event IDs, ordinary-wave disabled and God-wave enabled checks passed. Remote blob verified: true. Browser/mobile playtest and FPS unverified; simplified collisions rather than a full rigid-body engine. No indoor exploration or global ranking yet.
- User's latest direction supersedes earlier constraints: prioritize emergent absurd sandbox fun. Continue quality, collision, NPC interactions, vehicle behavior, replayable chaos and shareability; keep controls simple and avoid graphic gore.

## 2026-12-07 JST — 0.19: JUST DODGE / Bullet Time
- Police at wanted level 2+ fire visible stylized projectiles. Near-impact movement change, jump or swipe triggers a timed JUST dodge; earlier warning and 9-second cooldown. Grounded normal-size unmounted Santa only; incompatible flight/giant/time-stop/vehicle/dunk situations excluded.
- Cinematic frontal camera, approximately 5.6 real seconds with four incoming slow projectiles, very responsive independent upper-body lean/duck, three fading afterimages, slow snow, swipe and keyboard/gamepad directional input, per-shot bonuses and perfect-dodge title. World simulation is suspended during the sequence. Existing four action buttons, free roam and social sharing retained.
- Game commits: 13c6c907167e84784a3d8d40e954495ba5de974f, 2836382216a2f82b2716fbae8c808e53f55ef04f. JavaScript syntax and isolated swept segment / straight hit / left-right-duck avoidance tests passed. Remote blob verified: true. Browser rendering, gesture feel, transition timing and FPS not tested; hitbox is an approximation. Next: actual playtest and adjust cinematic camera, difficulty, and feedback.

## 2026-12-07 JST — 0.20: mobile-first controls and screenshot sharing
- Removed all random end-of-run jokes and generated titles, including their dictionaries. End screens show clear/game over/time up/results and numeric score, gifts and duration. Screenshot overlay and X text use factual stats only.
- Main X share button sends PNG screenshot plus text/link to the OS share sheet where file sharing is available. The user chooses X. Unsupported browsers save the image and open X composer for manual attachment (Web Intent cannot attach local PNG). Screenshot preview and save button available; no automatic posting. Source: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share .
- Kept joystick and four main buttons. Replaced punch+kick boarding and jump+gift dunk with a single context button that appears for ride/exit/dunk as applicable. Stick auto sprint retained; swipe bullet-time controls unchanged. No simultaneous-button commands required for mobile core gameplay.
- Commit 134a4db355faa82d7301217b352c582aace9c4c0. Syntax and contextual action selection tests passed; remote blob verified: true. Four buttons verified, no legacy joke/title or chord references. Actual Android/iOS X share target behavior, image attachment and browser playtest not verified. Keep phone-first, single-button actions, clean result screen in future updates.

## 2026-12-07 JST — 0.21–0.22: interactive sandbox playground
- Added 9 explosive toy barrels, 4 stunt ramps, 4 gift/health refill stations, and single-tap contextual grab/throw. Kick crates, barrels and snowmen into moving props, NPCs or buildings; projectile collisions, bounce, chain explosions and scoring. Thrown props capped at 8. Barrel respawn after 22 seconds in free roam when player is away. Turkey pickup moved nearer spawn; respawn changed from 150 to 48 seconds; transformation duration stays 35 seconds.
- Improved ordinary attack power and rapid combo damage, carry pose, ramp momentum/landing distance score, quick mobile gift/jump tap capture and police arrival countdown. Police can receive gifts instead of fighting: reduce wanted meter by 24, officer retires, +250 score, no resident delivery count inflation. Existing 20 powers, 24 events, bullet time, four face buttons, contextual single taps, factual result screen and screenshot-first X share preserved.
- Commits: 0ec4a4f8b706ae7d5642455598315235a66fd70f, 12689e2a5deea9d6ae8aa135c44470d62c6c2ccf. Syntax, context selector and throw-vector/duplicate/cap tests passed; remote blob verified: true. Browser/mobile play, collision tuning, image sharing and FPS remain unverified. No full rigid-body engine. Continue actual playtesting and quality rather than adding unbounded effects.

## 2026-12-07 18:01 JST — 0.23: NPC movement polish
- Pedestrians and pets now pause intermittently; pets vary their walking lanes. Anticipatory lateral avoidance of approaching traffic, bounded desired velocity, interpolated limb and torso movement. Existing reactions and combat retained.
- Commit 187a99be2751ec34d606915912f46713fb74a21c. JavaScript syntax and five traffic avoidance direction/range/disabled-car tests passed. Remote blob verified: true. Browser playtest, mobile FPS and visual gait quality remain unverified. Next priority: actual playtest, traffic collisions and animation synchronization.
- Retained latest explicit user decisions (single-tap controls, clean results, 20 random powers and 48-second turkey respawn) rather than restoring superseded automation defaults.

## 2026-12-07 JST — 0.24: tank capture, audio and clean bullet-time stage
- Nearby deployed hostile tank is now stealable using the single contextual button. The same model is transferred to a player-driveable tank object, removed from hostile behavior and preserved across police reset; no duplicate capture. Kick fires the tank's stylized blast, including short touch taps. Four main action buttons preserved.
- Bullet time now temporarily hides all town root children except Santa and afterimages; new bullet visuals remain visible, snow hidden, dark plain background and no fog. Ordinary HUD hidden; original visibility states, background and fog restored at end/cancel/reset.
- Added original five-state procedural music (menu/calm/chase/power/slow), layered synthesized SFX (impacts, explosion, shots, slow bullet, dodge, gifts, transformation, landing, snow steps, animals, vehicle engine), compressor, fast bilingual Web Speech NPC/Santa/police/radio utterances with rate/pitch variations, distance-limited ambient voices and cooldown. Animal calls synthesized rather than spoken. Audio starts on user gesture, mute stops speech/engine. No external audio samples or copyrighted tracks.
- Commit c849aafe5846d3df751f0773591b7447d06e0b58. Syntax, isolated tank capture/duplicate prevention/model identity and bullet-stage visibility restore tests passed; remote blob verified: true. Actual browser rendering/audio, Android/iOS speech availability, sound balance and FPS not tested. Voice availability depends on browser/device. Keep single-tap mobile operation and clean result sharing.

## 2026-12-07 JST — 0.25: kick hold sprint and automatic bullet time
- Short kick release (<260 ms) attacks; long hold (>=260 ms) sprints without firing a kick on release. Holding alone runs forward; joystick directs sprint. Removed automatic full-stick sprint; keyboard/gamepad dash alternatives retained. Tank short tap still fires; hold boosts movement. Highlight kick button while sprinting; cancel input on pause/reset/bullet-time/end.
- Bullet time now rolls once per eligible approaching police projectile (45% chance), without a required just-dodge gesture. Existing 9-second cooldown and safe normal-size unmounted grounded eligibility retained, swipe evasion and isolated dark stage unchanged. Ordinary non-triggering bullets retain collision damage. No pre-trigger timing prompt.
- Commit 73f112b57776f1afdc87ec9001325f3019b990e1. Syntax, tap/hold boundary, release cancellation and once-per-projectile trigger source checks passed; remote blob verified. Mobile/browser actual input feel, spawn frequency and FPS untested. Keep phone-first single-button controls.

## 2026-12-07 JST — 0.26: repeatable free-roam challenges
- Nine optional timed side jobs in free mode, covering delivery, destruction, transformation, stunt landing, object throwing, riding, chimney dunk, trampoline and police pursuit. Relevant eligibility checks, visible progress, score/health/gift rewards. No new action buttons. First challenge is delivery when eligible.
- After all eight residents receive gifts, free mode gives +750 and starts a new delivery cycle after 12 seconds; total deliveries preserved for screenshot/share/results. Timed mode scoring unchanged. Broken houses excluded from chimney dunk selection.
- Commit 16b56b035e64965d75941fab90722fee12f27a02. Syntax and isolated job eligibility/progress checks passed; remote blob verified: true. Browser/device gameplay, HUD overlap, FPS, audio and sharing still need end-to-end testing. Release gate: mobile controls, 20 transformations/24 events, vehicles, bullet-time transitions, long session/reset stability, image sharing. Do not claim release readiness without device testing.

## 2026-12-07 JST — 0.27–0.28: vehicle handling and Christmas audio
- Removed transformation boarding restriction, increased nearby boarding radius to 5.2, lock mobile target on pointer-down and use pointer-up; hostile deer and floating cars can also be boarded. Active Turkey form/time retained, visual body scale capped while mounted, restored on exit. Picking up Turkey no longer forces dismount. Excluded own mount from selected super effects.
- Distinct ride handling: car 32, deer 30, motorbike 36, sleigh 23, tank 14, helicopter 28 game units/s before boosts. Directional steering with inertial slip and dust, swept contact with civilians/animals/police/props, vehicle-specific short kick actions (tank projectile, helicopter gift drop, car nitro, deer charge, bike hop, sleigh refill/shock) and hold boost. Context button labels and kick label adapt. No chord controls.
- Removed emergency-announcement voice lines. Added ordinary bilingual reactions, stable per-character voice selection/pitch/rate, varied synthesized animal calls. Christmas BGM uses synthesized public-domain Jingle Bells and Deck the Halls melodies with situation-dependent tempo and bell layers. No external recordings.
- Commits afb2317edc98791219878a6d95190bba108cb3c6 and 660d8100ecf2a7e6418fea64a94c8410dfb014d1. Syntax and isolated boarding eligibility/vehicle profile checks passed. Remote verified: true. Actual mobile boarding, drift feel, rendered collisions, speech and musical quality still require device tests. New user requirement: never cancel or prohibit riding merely because transformed; preserve natural dialogue and Christmas BGM in future revisions.

## 2026-12-07 19:02 JST — 0.29: high-speed ride contact
- Replaced global prop impact cooldown with per-object 0.32-second cooldowns, checking the swept path each frame so fast vehicles can strike successive distinct objects. NPC and traffic impulses now originate near the closest path contact, and house impacts slow the vehicle and shake the camera.
- Commit 84af7449ee4da30ca111906b7be6b85e83169060; remote content SHA verified. JavaScript syntax and four isolated contact geometry tests passed (midpoint, miss, stationary, endpoint). First patch attempt failed on an unnecessary unmatched replacement; retried successfully before commit. Browser/device play, actual collision feel and FPS not tested. Next: opening gameplay density and end-to-end mounted controls, then performance profiling. Preserve transformed riding, Christmas music and existing four-button controls.

## 2026-12-07 19:08 JST — 0.30: compact title and dedicated help
- User requested less explanation on title. Home now contains title, short free-game tagline, six mode choices (free first), start, How to Play, and Records/Share. Moved detailed bilingual instructions and social/records information into separate in-game screens, with a back button. Hide gameplay HUD and irrelevant toolbar buttons on title; compact landscape layout and scrollable help. Preserve selected mode and language across navigation, restore HUD on reset. Keyboard/gamepad confirmation returns from detail screens without starting a game.
- Code commit 0a3e17a5b9ba5f847f680cbd9ee38f67d658c875. Remote HTML blob 65c7a121cb4384d8cd37c8f8361755ecaaa488c1 verified. Full JS syntax compilation passed, 6 source checks and 8 isolated mocked-DOM navigation/translation/confirmation checks passed. No actual browser, phone viewport or physical controller test; visual layout, touch scrolling, FPS and full gameplay remain unverified. Next: real mobile menu and boarding regression tests, then opening gameplay density. No gameplay mechanics, monetization, other games or tasks changed.

## 2026-12-07 JST — 0.31: black enemy Santa
- Enemy impostors alone now use charcoal-black clothing and dark gray accessories, retaining light beard/trim. Player and allied clones retain red clothing; enemy behavior unchanged. Version display updated.
- Code commit 3d24b163dfbbcd5d4eda89804352b4fdc0ecfbea. Syntax compilation passed; isolated model test verified all 11 red clothing meshes become black for enemies, zero remaining red clothing meshes, unchanged white trim and default red player/clone palette. Remote source verified. Browser rendering, device performance and Pages deployment not yet verified. Next: visual enemy contrast and mobile gameplay regression checks.

## 2026-12-07 19:57 JST — 0.32: visible opening chaos
- Free roam starts its first event after 2.5 seconds instead of 3.5. First event is randomly selected from ten existing physical/visible incidents (including black enemy Santas, UFO, falling cars, snowball, reindeer and domino shock). Removes selected event from shuffled bag, retaining all 24 events without duplicates per cycle. Other modes retain original timing and selection. No new objects or effects added.
- Code commit 7d02e2dec95d6017a212d0603d5e8cf3952fd4ea. Full JavaScript syntax compilation passed; 500 simulated event cycles verified all ten opening choices occur, all 24 events retained exactly once, and daily selection unchanged. Black enemy palette retained. Remote code verified. Browser/device rendering, actual first-five-second visibility, gameplay feel and FPS not measured. Next: verify mobile controls and physical event interactions in browser, then improve opening spatial placement if needed.
