# Job 05: the Blood flow mode

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, built for a Master's-level
Physician Assistant student's end-of-year project. **Read `docs/DESIGN.md` first, in full. Then read
`src/data/types.ts` and `src/data/journey.ts`, and the code you will build on: the mode registry in `src/app/` and
the engine's public methods in `src/engine/` (anchors, centrelines, overlays, the per-frame callback, camera
control).**

Explore and all content exist and pass `npm run check`. Another job is adding the Conditions and Heartbeat modes in
parallel in a different checkout, so keep your changes inside your own folder and make the smallest possible edits to
shared files.

## Your task: `src/features/journey/`

"Ride a red blood cell": the user follows one red blood cell on a full circuit through the heart, with narration at
each stop from `JOURNEY`.

**The path.** Build one smooth 3D curve through the stops in order. For a vessel, follow its centreline in the
direction of flow. For a chamber, pass through the middle of the cavity. For a valve, pass through the middle of the
orifice. Join the pieces with a smooth spline so there are no kinks. The lungs are not in the model: after the
pulmonary artery the curve leaves the model, loops out to the side of that lung, and returns into the pulmonary vein;
that stretch is the `offModel` stop. Write path building as pure functions of geometry and unit-test them against the
real `heart.glb` (finite points; each on-model stop's sample lies inside that structure's bounding box; the curve is
continuous; the direction through each vessel matches the direction of flow).

**The cell.** One red blood cell as a proper biconcave disc (a lathe profile), large enough to follow, softly
glowing. It tumbles gently as it moves. Its colour is the dark red of deoxygenated blood until the lungs, changes
during the lungs stop, and is bright red afterwards. A stream of a few hundred small instanced cells flows along the
same path for context (dark red on the right side of the heart, bright red on the left). Under reduced motion or the
Low quality setting, drop the stream.

**The view.** The heart is in X-ray so the path is visible through the walls; the structure of the current stop is
opaque and highlighted. A chase camera follows the cell smoothly from behind and slightly above, easing between
stops; the user can still orbit, and the camera resumes following a moment after they let go. Under
`prefers-reduced-motion`, there is no chase: the camera cuts to a framed view of each stop.

**The narration.** A card over the lower part of the canvas shows the stop's title, narration, pressure and
saturation, and a red or blue oxygenation chip. The lungs stop shows a simple inline SVG of gas exchange at an
alveolus (oxygen in, carbon dioxide out) with the narration. The right panel lists all stops as a stepper: the
current one is marked, and activating any stop jumps there. Announce each new stop through the live region.

**Controls.** Play/pause (space), previous and next stop (left and right arrows), speed, restart, and an "Explore
this structure" button that opens the current structure in Explore. The tour pauses at each stop by default, with an
auto-advance toggle.

**Routes.** `#/journey`, `#/journey/<stopId>`.

## Boundaries

- You may create and edit: everything under `src/features/journey/`, plus the single registration line in the mode
  registry. If you need an engine capability that does not exist, add it as a small, documented method in
  `src/engine/` and list it in your report.
- Do not touch: `src/data/`, `src/features/conditions/`, `src/features/heartbeat/`, `public/models/`,
  `source-models/`, `tools/`, `docs/`, `package.json`, `package-lock.json`.
- No network, no new packages, no external requests at runtime. Do not commit.
- Do not regress Explore.

## Proof

`npm run check` must pass. Do not weaken a check to make it pass.

## Report back

1. What you built, file by file, and the main design choices.
2. Exactly what you ran and the results.
3. Everything you could not verify without a browser, so a reviewer can look at each one.
4. Every change you made outside `src/features/journey/`, with the reason.
