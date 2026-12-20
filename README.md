# Slingshot Siege — Siege Master Edition

![Slingshot Siege · Project House](assets/project-house-game-hero.webp)


A pixel-art, physics-based siege roguelite. Fling creatures from a slingshot, exploit material weaknesses, collapse fortresses, defeat guards and build a stronger squad between battles.

## Play

Serve this repository over HTTP and open the game in a modern browser with WebGL2 and hardware acceleration enabled. No build step, account, or backend is required. Run `python -m http.server 8000` and visit `http://localhost:8000`. The browser loader reconstructs the 14.6 MB HTML from 19 source parts. Requests time out after 15 seconds; only missing or invalid files are retried, twice automatically and then on request. The loader checks byte lengths and, when Web Crypto is available, SHA-256 digests. For a directly openable offline file, run `python assemble.py` and open `Slingshot-Siege-Standalone.html`.

A hosted play link will be added once deployment is published. The repository is prepared for static hosting, including GitHub Pages; it is not yet deployed.

## How to play

1. Select a game mode and difficulty. In Campaign and Endless, choose Safe, Elite or Treasure **once at the start of the run**; that route persists across floors.
2. Select a creature, pull back the sling, aim using the trajectory guide and release. On touch devices, drag the sling or use the directional aiming and Launch buttons. Hold an arrow to adjust the aim continuously.
3. Activate the creature's special ability in flight with the Ability control or by clicking the battlefield when appropriate. Match the creature's strengths to wood, stone, glass and guards.
4. Defeat all guards to advance. Choose boons between floors and manage your hearts, gold and remaining squad.
5. Use Squad to select another available creature, Cancel aim to abort an unlaunched shot, and Pause to access the siege record or restart an eligible floor.

## Modes

| Mode | Description |
| --- | --- |
| Campaign | Seven-floor run ending in a boss encounter, with a route chosen at the start. |
| Grand Siege | Extended run across the original and additional fortress environments. |
| Daily Challenge | Date-seeded challenge with standardized settings. |
| Endless | Escalating encounters and persistent best performance. |
| Conquest | Persistent territories, headquarters upgrades, preparation and creature evolution. |
| Training / custom | Practice battles and a level editor with JSON import and export. |
| Local competition | Local two-player competition; no online matchmaking. |

## Features

- Twelve creature types in total, with special abilities including shockwaves, freezing, phasing, burrowing, redirection, shards and gravity. Additional creature sprites are adaptations of existing artwork.
- Fifteen predefined fortress layouts, seeded variations, procedural encounters, six enemy types, material damage, debris, explosive chain reactions, and a boss.
- Four difficulty settings, relics, unlocks, experience, achievements, collection tracking, and headquarters upgrades.
- Siege preparation, sabotage, weather effects, and structural fatigue mechanics.
- Shot summaries, recent run history (up to 30), replays, checkpoint resume, and eligible floor restart.
- Desktop, tablet and phone layouts, portrait and landscape support, touch aiming, fullscreen toggle, reduced motion, contrast, and left-handed controls.

## Controls and display

| Action | Input |
| --- | --- |
| Aim / launch | Drag and release the slingshot, or use directional controls and Launch. |
| Special ability | Use Ability or the in-flight interaction. |
| Select creature | Squad menu or existing queue selection. |
| Cancel aim | Cancel aim control or Escape while aiming. |
| Pause | Pause control. |
| Fullscreen | Full screen control; automatic request on first interaction when supported. |

Browser fullscreen security policies may prevent automatic entry, particularly inside embedded views. Audio may also require a first user interaction. Display settings can adjust the layout and accessibility options. Use the built-in How to Play screens for original creature and material details.

## Data and privacy

Progress, settings, unlocked creatures, campaign checkpoints and run history are stored locally in the browser. Clearing site data can erase this progress. Saves resume from floor checkpoints, not mid-shot. Restart uses this run’s floor-start snapshot even when a second tab has saved a different run. A failed save shows a warning: restarting still works in that tab, but reloading cannot restore unsaved progress. Daily challenges are intended to use consistent seeded conditions; cross-device physics determinism has not been verified. Cloud saves, accounts, online multiplayer and a community level server are not implemented.

## Repository structure

```text
index.html   # Static browser loader with integrity verification
game-parts/  # Playable standalone HTML, stored in 19 parts
assemble.py  # Rebuild and verify the standalone HTML
README.md    # Documentation
.nojekyll    # Static hosting marker
```

The game is built with HTML, CSS, JavaScript and an embedded WebGL rendering/physics stack. Assets are embedded in the standalone page, so no dependency installation is required. The executable game logic, including checkpoint recovery, is in the last part. The split is solely a transport workaround for the repository connector. The complete SHA-256 is `9d724112ebbf3b391cab1757b2bbc08667c82dd944bd2d8729a31676b7e9a3a9`.

## Deployment

For GitHub Pages, create the repository, upload these files to `main`, then open **Settings → Pages → Build and deployment → Deploy from a branch**, select `main` and `/ (root)`, and save. Wait for GitHub to report the deployment URL. Add the verified URL to this README and the profile project index. Alternatively publish the static HTML through ChatGPT Sites if available, and use the actual published URL.

## Development and validation

- `python checks/test_assemble.py` verifies valid and tampered files under normal and optimized Python. A failed build leaves the previous standalone file untouched.
- `node --test checks/*.test.mjs` (Node 20+) exercises the real loader with stalled, corrupt and missing files, and the checkpoint extension with two tabs, failed writes and legacy saves.
- For browser QA, serve this folder as above and open `/checks/browser-smoke.html` on a **fresh test origin** in a WebGL2 browser. Click **Start smoke test** once. It checks all 19 parts, cancels a synthetic touch drag, progresses to floor 2, reloads, resumes and restarts. The page reports PASS or FAIL and sets `document.body.dataset.result` for a browser runner. Use a fresh browser context per run; it writes test saves and refuses to overwrite existing Slingshot data. Native touch capture and hardware performance still need device checks.
- After editing a part, update the matching byte count and SHA-256 in the loader, and the joined SHA-256 in the loader, `assemble.py`, and this README.

Before releasing, test title loading, all modes, one-time route selection, between-floor boons, save/resume, floor restart, touch/multitouch, orientation changes, fullscreen, and keyboard/controller behavior. Use a modern browser's developer console to investigate startup and rendering errors.

## Credits and licensing

This edition builds on the supplied original Slingshot Siege HTML, retaining its embedded art, audio, fonts, dependencies and existing credits. Original embedded notices are preserved. No new license is asserted for the original game or bundled assets: confirm their redistribution permissions before making the repository or hosted site public. Third-party components remain subject to their own licenses.
