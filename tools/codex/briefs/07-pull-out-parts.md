# Job 07: pull a part out of the heart (Ctrl + drag), snap it back (double-click)

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, for a Master's-level
Physician Assistant student's end-of-year project. Modes: Explore, Conditions, Heartbeat. **Read `docs/DESIGN.md`
(sections 5–7: motion, interaction and UI quality rules), then `src/engine/HeartEngine.ts` (pointer handling, picking,
`onPick`, controls), `src/engine/model.ts` (each `Part` has a `group`; `style()` sets `group.position` and scale, and
landmark pins follow their parent part's group), `src/engine/camera.ts`, `src/app/InfoPanel.tsx`,
`src/app/Toolbar.tsx`, `src/app/state.ts`.** Everything passes `npm run check` today.

## The feature (decisions already made)

The student can lift any heart component out of the heart to look at it on its own, the way you lift a piece out of
a physical anatomy model, and put it back.

1. **Ctrl + drag pulls a part out.** With Ctrl held (Cmd on a Mac), pressing on a mesh structure and dragging moves
   that part across the screen. It moves in the plane through the part's centre facing the camera, so it follows the
   pointer exactly. The camera does not orbit during this drag (disable the orbit controls for the drag only). The
   part stays wherever it is dropped, including after the camera is turned afterwards (the offset is in world space).
   Only mesh structures (the 46 parts of the scanned model) can be moved; schematic overlays and landmark pins
   cannot be dragged, but pins anchored on a moved part move with it (they already follow their parent's group).
2. **Double-click a moved part to snap it back.** It animates home over about 350 ms (ease-out), or jumps
   instantly under `prefers-reduced-motion`. Double-clicking a part that is not moved does nothing new.
3. **Selection.** A Ctrl+press on a part also selects it (as a normal click does), so its write-up shows while it is
   held. A moved part keeps working like any part: hover, select, ghosting (a moved part that is not selected ghosts
   like the rest), labels.
4. **Show where it came from.** While a part is out, draw a faint ghost of it at its home position (the existing
   ghost material style, lower opacity), so the gap in the heart reads clearly. The home ghost is not pickable.
5. **Cursor and hint.** Holding Ctrl over a movable part shows the `grab` cursor, `grabbing` during the drag. A short
   line in the Explore welcome panel's "Viewer controls" list: "Pull a part out: Ctrl + drag · Put it back:
   double-click".
6. **Put everything back.** A "Reassemble" button in the view toolbar (icon + label; disabled when nothing is moved)
   returns every moved part home with the same animation. The Reset view button (and `0`) resets the camera only,
   as now.
7. **Keyboard and touch alternatives** (UI rule: no gesture-only actions). When a mesh structure is selected, the
   info panel shows a "Pull out" button (and "Put back" when that part is moved). "Pull out" moves the part out along
   the direction from the heart's centre through the part's centre by about 1.2 × the heart's bounding radius,
   animated like the snap-back. On touch screens, a long press (about 450 ms, without moving more than 8 px) on a
   part starts the same drag as Ctrl + drag. Announce "<name> pulled out" and "<name> put back" through the existing
   `aria-live` region.
8. **Modes and state.** Moved parts stay moved when switching between Explore, Conditions and Heartbeat. Conditions
   tints and deformations and Heartbeat motion still apply to a moved part (the pull offset is added after the
   existing posing in `style()`, so it composes with dilation and the condition pose). Moved parts are not clipped by
   the cutaway, so they are always seen whole. Nothing persists across a page reload, and the URL does not change.
9. **Implementation notes.** Keep the pull offsets in the engine (a `Map<StructureId, Vector3>`), add it to the part
   group's position inside `style()` after the existing posing, and update `worldBounds` so picking, framing and
   labels use the moved position. Expose small engine methods (`pullOut(id)`, `putBack(id)`, `reassemble()`,
   `isPulled(id)`, and an `onPullChange` callback) for the UI. During a drag, set `user-select: none` on the page,
   render on demand only while moving, and allocate nothing per pointer move (reuse vectors and the plane).
   A Ctrl+click without movement (under 5 px) just selects, as now.

## Tests

Node tests, no WebGL, on the real `public/models/heart.glb` (use `src/test/heartFixture.ts`): pulling a part out
moves its world bounds by the requested offset and leaves every other part where it was; pins anchored on that part
move with it; `putBack` and `reassemble` restore the exact rest position; the drag-plane maths maps a pointer move to
a world offset in the plane facing the camera; a pulled part's offset composes with a condition pose (its posed
geometry plus the offset). Keep all existing tests green.

## Boundaries

- You may create and edit: `src/**` except `src/data/`, and `README.md` (add the new controls to its Controls line).
- Do not touch: `src/data/`, `public/models/`, `source-models/`, `tools/`, `docs/`, `package.json`,
  `package-lock.json`, `.github/`.
- No network, no new packages. Do not commit.

## Proof

`npm run check` must pass. Do not weaken, skip or loosen any test or check.

## Report back

1. What you changed, file by file.
2. Exactly what you ran and the results.
3. Anything you could not verify without a real browser and mouse.
