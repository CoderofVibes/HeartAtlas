# Job 04: the Conditions mode and the Heartbeat mode

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, built for a Master's-level
Physician Assistant student's end-of-year project. **Read `docs/DESIGN.md` first, in full. Then read
`src/data/types.ts`, skim `src/data/diseases/` and `src/data/rhythms.ts`, and read the engine and app code you will
build on: `src/engine/` and `src/app/` (start with the mode registry and the engine's public methods).**

The Explore mode, the 3D engine and all content exist and pass `npm run check`. Content reaches the UI through
`src/app/content.ts`; conditions and rhythms are imported from `src/data/diseases` and `src/data/rhythms`. You add two modes. Each mode lives in
its own folder under `src/features/` and registers itself in the mode registry. These are the last two modes of this
build: Explore, Conditions and Heartbeat make up the finished app. (Listen, Blood flow and Case files in DESIGN.md
are shelved for a later build. Do not build them or leave placeholders for them in the interface.)

## Part 0: fix Explore first

These came out of reviewing Explore in a real browser at 1366x768. Fix them before building the new modes; the new
modes reuse this code.

1. **Selection framing is far too tight.** Selecting the left ventricle fills the whole canvas; selecting the
   mitral valve or the SA node fills it with one part and the surrounding anatomy is lost, so the student loses their
   bearings. Frame so the selected structure's bounding sphere spans about 45% of the smaller visible canvas
   dimension (the canvas between the side panels), and never closer than the distance at which a sphere of 35% of
   the whole heart's bounding radius would fill that same 45%. Small parts then sit in context; large chambers show
   most of the heart. Keep the animation and its interruptibility.
2. **Landmark pin labels are always on** and clutter every view, including over a selected structure. Show a pin's
   label only when the pin is hovered or selected, or when the Labels toggle is on. Make unselected pins small and
   quiet (a dot with a short stalk), hide pins whose anchor structure's layer is hidden, and while something is
   selected show only the selected pin and pins anchored on the selected structure.
3. **Tissue reads salmon, not muscle.** Rendered ventricles come out around a light coral, far lighter than the
   `#9c3b34` token in DESIGN.md. Lower the tone-mapping exposure and the environment-light intensity (and check the
   tissue colours are set as sRGB) until the lit mid-tone of a ventricle is close to its token, while specular
   highlights stay visible. Same check for the blue vessels.
4. **The vagus and sympathetic trunks** run straight up above the arch like wires. Fade the upper 40% of each trunk
   to transparent (they continue out of view toward the neck) rather than ending abruptly.
5. **Toolbar**: labels must not wrap ("X-ray" breaks onto two lines): `white-space: nowrap` on `.tool-text`.
6. **Interface guidelines**: give the native `<select>` an explicit `background-color` and `color` from the tokens
   (Windows dark mode); the search input gets `name="structure-search"`, `autocomplete="off"`, `spellcheck={false}`
   and the placeholder "Search structures…" (with the ellipsis character); every button and link has a visible
   hover state that is distinct from its rest state.

From a code review of the engine (each finding is verified; the fix described is the one wanted):

7. **Resizing throws away the user's camera** (`HeartEngine.ts` `resize()` calls `frameSelection`). Opening the
   bottom sheet, F11 or DevTools snaps the camera back. In `CameraRig.fit`, remember `lastFit = { box, view }`; set a
   `userAdjusted` flag on the controls' `start` event and in keyboard moves, cleared at the end of each fit. In
   `resize()`, after resizing: if a camera animation is running, re-run the last fit animated; else if not
   `userAdjusted`, re-run it instantly; otherwise only update the aspect ratio. Remove the `frameSelection` call.
8. **Clicking the canvas while loading, after a model error or with the context lost clears the selection**
   (`pointerUp` calls `onPick(null)`). Return early from `pointerUp` when there is no model or the context is lost.
9. **Hiding the selected structure's layer leaves an invisible selection.** In `toggleLayer`, when the category being
   hidden is the selected structure's category, clear the selection.
10. **An `onFrame` callback that throws freezes rendering for good.** Wrap each callback in try/catch: log the error,
    remove that callback, carry on rendering. (Heartbeat depends on this seam.)
11. **`setTint` opacity is ignored by picking and label occlusion.** Treat a part whose tint opacity is below 1 like
    a ghost in `isGhost`, so dimmed parts do not block clicks on, or hide labels of, the parts behind them.
    (Conditions depends on this.)
12. **"Try again" reuses the same canvas and WebGL context.** Key the canvas on the attempt number so each attempt
    gets a fresh canvas; call `renderer.forceContextLoss()` in `dispose()` after `renderer.dispose()`; show Try again
    in the lost state after about 5 s.
13. **Engine code changes do not hot-reload in development.** Add the `HeartEngine` class to the Viewer effect's
    dependencies so a hot-swapped class rebuilds the engine.
14. **A saved light theme flashes dark on load.** Apply `data-theme` and the theme-color meta in a module-level
    `effect` in `state.ts` that runs before the first render; `palette` only reads the colours.
15. **Start-up on weak laptops.** Building the model takes about 0.4 s on a fast PC and may take 2 s on a school
    laptop with the input frozen. Yield to the browser between building the surfaces and generating the schematics,
    and after load warm the shaders that are compiled on first use (ghost, clipped, transparent tissue) with
    `renderer.compileAsync` so the first selection, X-ray and cutaway do not hitch.

## Part 1: Conditions (`src/features/conditions/`)

The library of diseases, shown on the heart.

**Library (left sidebar in this mode).** A search field and the conditions grouped by category, in this order and
with these labels: Coronary artery disease; Heart failure and cardiomyopathy; Valvular disease; Arrhythmias and
conduction; Congenital heart disease; Pericardial and inflammatory; Vascular. Rows show the name and abbreviation.

**Overview on the heart (a condition is selected, no structure selected).** This is the "general overview of the
disease" view:

- Affected structures keep full opacity and take a visual treatment from their `StructureEffect.change`, scaled by
  `severity`. Unaffected structures are desaturated and dimmed (not fully ghosted: the heart should still read as a
  heart) so the affected ones stand out. Map each `VisualChange` to something visible and distinct:
  `dilate` and `congested` enlarge about the structure's centroid (congested also shifts toward a dusky blue-violet);
  `hypertrophy` thickens slightly and darkens; `narrow` shrinks the valve or vessel and adds a pinch marker;
  `ischemia` dusky grey-violet; `infarct` pale, mottled-dark necrotic colour; `inflamed` saturated red with a soft
  glow; `calcified` chalky off-white; `regurgitant` a backward jet; `fibrillating` a fine shimmer (static sparkle
  under reduced motion); `blocked` a break marker; `hypokinetic` a muted colour (and reduced motion in Heartbeat).
  Keep the mapping in one table so it is easy to tune. Use the engine's tint/override seam; extend the engine only
  where the seam is not enough, and keep extensions small and documented.
- Some `affected` entries are landmarks (for example `cardiac_apex`, `aortic_root`, `pericardium`), which have no mesh
  of their own. Show those as the landmark pin in the affected colour, and apply any `change` to the region of the
  pin's anchor structure nearest the pin (or, if that is not practical, to the anchor structure as a whole).
  Schematic entries (conduction system, nerves) take the change on their overlay.
- `markers`: draw each `LesionMarker` at its resolved anchor as a small 3D glyph by `kind` with an HTML label; jets
  and shunts draw an arrow or cone from `anchor` toward `toward`. Markers are focusable and clickable; activating one
  shows its description in the panel.
- A **Healthy / Condition** switch flips the whole visual treatment off and on for a quick comparison.

**Panel (right).** For the condition: name, abbreviation, category, summary, then sections: Pathophysiology,
Causes and risk factors, Symptoms, Signs, Hemodynamics, Workup (a two-column table from `diagnostics`), Treatment
(grouped by category), Complications, High-yield pearls, Typical vitals, Rhythm (name and a "See it beat" button that
opens Heartbeat with this rhythm), Heart sounds (the `auscultation.description` and a compact murmur table), Affected
structures (a list; activating one selects that structure), Sources. Use a sticky in-panel section nav or tabs so a
long condition is easy to move around; long text must stay readable.

**Structure selected while a condition is active.** The camera frames the structure as in Explore, and the panel
leads with a card titled "<structure> in <condition>": primary or secondary involvement, severity, the `effect`, and
the `symptoms` that arise from this structure. Below it, the structure's normal write-up, collapsed by default, and a
"Back to overview" button. If the structure is not in `affected`, say "Not directly affected in <condition>" and show
the normal summary.

**Global state.** The active condition is app-wide: it persists when the user switches modes. Show it as a chip in
the top bar with a clear button. Explore, Heartbeat and later modes read it.

**Routes.** `#/conditions`, `#/conditions/<diseaseId>`, `#/conditions/<diseaseId>/<structureId>`.

## Part 2: Heartbeat (`src/features/heartbeat/`)

The heart beats, the impulse travels the conduction system, and a live ECG draws in time with it. The active
condition's first rhythm is the default; with no condition it is sinus rhythm.

**Rhythm model (`rhythmModel.ts`, pure, no DOM, no three.js).** From a `Rhythm`, produce a deterministic (seeded)
timeline of atrial and ventricular activations, and an ECG voltage for any time `t`:

- Beat timing from `rate`, `regularity`, `atrialRate`, `conductionRatio`, `prInterval` and `prIntervalMax`:
  irregularly irregular R-R for atrial fibrillation; progressive PR lengthening then a dropped QRS for Mobitz I;
  fixed PR with dropped beats for Mobitz II; independent atrial and ventricular clocks for third-degree block; 2:1
  conduction for flutter. Read the `conductionRatio` comment in `types.ts` carefully: it is the number of atrial
  impulses per group, the last of which is not conducted (4 means 4:3, 2 means 2:1), so the ventricular rate is
  `atrialRate × (ratio − 1) / ratio`. Ventricular fibrillation has `rate: 0` and `qrsDuration: 0`: no beats.
- Waveform as a sum of smooth components (P, Q, R, S, T) on an isoelectric baseline, in millivolts, for the lead in
  `lead` (default II; also V1, V3, V5, V6), and label the strip with that lead. Lead shapes that matter: in V1 a
  normal QRS is a small r and deep S, and right bundle branch block is rSR′ with an inverted T; in V5 and V6 a normal
  QRS is a small q and tall R, and left bundle branch block is a broad notched R with no q and a discordant ST and T;
  V3 is roughly equiphasic. PR from the model; QRS width from `qrsDuration`; morphology variants (`rbbb`, `lbbb`,
  `delta` with a slurred upstroke and short PR, `ventricular` wide and bizarre with discordant T, `fibrillation`
  chaotic with no complexes);
  `pWave` variants (absent, fibrillatory baseline, flutter sawtooth, dissociated, retrograde, hidden); `st`
  (elevation, depression, diffuse elevation), `tWave` (inverted, peaked, flat), `voltage` (low, high, alternans);
  torsades as a wide-complex rhythm whose amplitude waxes and wanes.
- Mechanical events derived from the electrical ones: atrial systole follows each P, ventricular systole follows each
  QRS (duration shortens with rate), with S1 at its start and S2 at its end. Export these event times; the cardiac
  cycle readout uses them.
- Unit tests: R-peak count per minute matches `rate`; measured PR and QRS match the parameters; atrial fibrillation
  R-R variability is high and sinus rhythm low; third-degree block has unrelated atrial and ventricular rates;
  Mobitz I shows lengthening PR then a dropped beat at the stated ratio; flutter shows 2:1; output is finite and
  within ±3 mV; the same seed gives the same strip.

**Clock (`cardiacClock.ts`).** One shared, pausable clock (play, pause, speed 1x / 0.5x / 0.25x, seek) that everything
in this mode reads. Export it so other modes can subscribe.

**ECG strip.** A panel along the bottom of the canvas area: a scrolling trace on a 2D canvas over standard ECG paper
(25 mm/s, 10 mm/mV, small squares 40 ms by 0.1 mV, large squares bold), crisp on high-DPI screens, drawn only while
visible. Beside it: rhythm name, ventricular rate (tabular numbers), PR, QRS and QTc when defined. A text alternative
for screen readers summarises the rhythm (use the `interpretation` steps).

**Mechanical beat on the model.** Atria contract after each P wave, ventricles after each QRS. Everything attached
must move together (valves, papillary muscles, coronary vessels on the surface, the schematic overlays), so drive the
motion with one shared displacement applied to every model and overlay material: a small vertex-shader patch through
`onBeforeCompile` that moves each vertex toward the long axis of its region by an amount set by uniforms (atrial
phase, ventricular phase), with regions and axes computed once from the model's landmarks, a smooth blend at the
atrioventricular groove, and a slight pulse in the great arteries after ejection. Keep the amplitude modest and
believable (the ventricles shorten and narrow by roughly a tenth). You cannot see the result, so: write the
displacement as a pure TypeScript function first, unit-test it (finite, bounded, zero at rest, continuous across the
groove), then mirror it in GLSL line for line; guard the patch with one constant so it can be turned off. Rhythm
effects: no organised atrial contraction in atrial fibrillation (a fine quiver instead); ventricular fibrillation
quivers with no ejection; `hypokinetic` structures of the active condition move less.

**Conduction animation.** With each activation, a bright band travels the conduction overlay in physiological order
and timing: SA node, across the atria (internodal pathways and Bachmann's bundle), the AV node (where it pauses for the
PR interval), the bundle of His, both bundle branches and the fascicles, then the Purkinje network. Give each
schematic curve an activation time along its length so the band moves smoothly. Follow the rhythm's `conduction`
(read its field comments in `types.ts`): non-conducted impulses (dropped beats, or every atrial impulse in complete
block) stop at `blockedAt` while conducted ones pass; conducted impulses linger at `delayedAt`; a `bundleBlock`
branch never lights, and its side of the ventricles activates late, spreading slowly from the septum; start in the
ventricles for a ventricular origin, with the atria running on their own clock when the P waves are dissociated;
circle within the AV node for nodal re-entry; circle the tricuspid annulus for flutter; flicker chaotically over the
atria for atrial fibrillation and over the ventricles for ventricular fibrillation. When `accessoryPathway` is true,
draw a schematic bypass tract across the lateral left atrioventricular groove (at the lateral mitral annulus) and
send part of each impulse down it early, so the lateral left ventricle starts before the rest. The right panel
explains what is happening in plain steps (`interpretation`).

**Cardiac cycle readout.** A compact strip showing the current phase (atrial systole, isovolumetric contraction,
ejection, isovolumetric relaxation, ventricular filling) and which valves are open, updating with the clock.

**Controls.** Play/pause (space), speed, a rhythm picker (all rhythms, grouped; the condition's rhythms first), a
heart-rate slider for sinus rhythms (40 to 180 bpm), and a toggle for the conduction overlay's visibility. Under
`prefers-reduced-motion`, start paused with a clear Play button.

**Routes.** `#/heartbeat`, `#/heartbeat/<rhythmId>`.

## Boundaries

- You may create and edit: everything under `src/features/conditions/` and `src/features/heartbeat/`; the mode
  registry and shared app files under `src/app/` where a mode needs wiring; `src/engine/` for small, documented
  extensions.
- Do not touch: `src/data/` (if content is wrong or a type is missing something, list it in your report),
  `public/models/`, `source-models/`, `tools/`, `docs/`, `package.json`, `package-lock.json`.
- No network, no new packages, no external requests at runtime. Do not commit.
- Do not regress Explore: its behaviour and tests stay as they are.

## Proof

`npm run check` must pass. Do not weaken a check to make it pass.

## Report back

1. What you built, file by file, and the main design choices.
2. Exactly what you ran and the results.
3. Everything you could not verify without a browser (shader patches first), so a reviewer can look at each one.
4. Any content problems you noticed in `src/data/` while using it.
