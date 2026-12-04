# Job 05: regional coronary territories, review fixes, final polish

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, built for a Master's-level
Physician Assistant student's end-of-year project. It has three modes: Explore, Conditions and Heartbeat. This is the
last build job before it is published. **Read `docs/DESIGN.md` first, then `src/data/types.ts`, then the code you
will change: `src/features/conditions/` (especially `treatments.ts`, `surfaces.ts`, `scene.ts`),
`src/features/heartbeat/` (especially `displacement.ts` and `heartScene.ts`), and the engine's public methods
(`src/engine/HeartEngine.ts`, `geometry.ts`).** Everything passes `npm run check` today.

## Part A: coronary disease must show the right wall

Reviewing Conditions in a browser found a teaching error. In anterior STEMI and in inferior STEMI the infarct
mottling covers the whole left ventricle, so both look the same and the inferior infarct appears on the front of the
heart. A student would learn the wrong territory. The same applies to ischemia and hypokinesis from coronary disease,
and to the apical ballooning of Takotsubo cardiomyopathy. Make these effects regional.

1. **Culprit.** For a condition, the culprit artery is the coronary artery (catalog category `coronary-artery`)
   carrying a marker of kind `occlusion`, `plaque`, `thrombus` or `focus`; the marker's anchor `t` is where the
   lesion is. If there is no such marker, use an `affected` coronary artery with a `narrow` change, from `t = 0`.
2. **Downstream tree.** The culprit artery's centreline from the lesion to its distal end, plus every artery
   downstream of it, found by following `bloodFlow.sendsTo` in the structure content (`getStructureContent`)
   recursively. In this model: the LAD feeds the diagonal; the right coronary artery feeds the acute marginal, the
   posterior descending artery and the posterior left ventricular branch (right-dominant); the circumflex feeds the
   obtuse marginal; the left main feeds the LAD and circumflex. Use the geometry, not the mesh names.
3. **Territory.** For the left ventricle, right ventricle and interventricular septum, compute a per-vertex weight
   from 0 to 1: 1 within 16 mm of the downstream tree, falling smoothly to 0 at 24 mm. Use a spatial grid or similar
   so it runs in well under 100 ms; compute once per condition and cache it. Store it as a vertex attribute (or an
   equivalent) the shaders can read.
4. **Apply it.** An `ischemia`, `infarct` or `hypokinetic` change on the left ventricle, right ventricle or septum,
   in a condition that has a culprit, is weighted by the territory: full effect inside, normal tissue (not dimmed,
   not ghosted) outside, with a soft edge. Hypokinesis in Heartbeat also uses the weight: the territory moves much
   less (about 20% of normal motion) and the rest moves normally.
5. **Takotsubo and other landmark-led effects.** When a landmark is affected (for example `cardiac_apex` in
   Takotsubo, hypokinetic) and its anchor structure carries the same change, apply that change regionally around
   the landmark: for the apex, the apical 45% of the left ventricle along its long axis (mitral valve centroid to
   apex), with a soft edge. The base keeps contracting normally in Heartbeat (the classic apical ballooning picture).
6. **Point the camera at the lesion.** In the Conditions overview of a condition with a regional territory, turn the
   camera toward the territory: view direction = normalise(territory centroid − heart centre + 0.35 × anterior), so
   inferior STEMI shows the inferior wall and the student still has their bearings. Others keep the anterior view.
7. **Tests** (Node, against the real `public/models/heart.glb`, no WebGL): the anterior STEMI territory centroid lies
   anterior (+Z) of the left-ventricle centroid and toward the apex; the inferior STEMI territory centroid lies
   inferior (−Y) of the left-ventricle centroid; the inferior STEMI territory includes part of the right ventricle;
   each territory covers between 15% and 60% of left-ventricle vertices; the anterior and inferior territories
   overlap on under 20% of left-ventricle vertices; the Takotsubo region is apical; the weights are finite and in
   0..1.

## Part B: fixes from the code review of the Conditions and Heartbeat build

An independent review measured each of these against the real model. The fix described is the one wanted. Several
were missed because tests used made-up geometry: **every new test for geometry or motion loads the real
`public/models/heart.glb`** (as `src/engine/model.test.ts` does).

**Heartbeat motion**

1. **The great vessels, neck vessels and nerves move more than the heart** (`displacement.ts`, mirrored in
   `heartScene.ts`). Regions come only from the projection `h` onto the LV long axis, which in this model is nearly
   horizontal, and the radial terms grow without limit. Measured peaks: descending aorta 9 mm, left subclavian
   8 mm, arch 7 mm, sympathetic nerves 10.6 mm, versus 7.7 mm for the left ventricle. Fix:
   - multiply every term by a heart envelope `1 − smoothstep(R, R + 15 mm, distance(p, heartCentre))`, where R is
     the radius that encloses the four chambers;
   - base the atrial and ventricular weights on distance to the segments [apex, AV groove] and [AV groove, atrial
     centre], not on `h` alone;
   - clamp the radial length (`min(length(radial), rMax)`);
   - limit the arterial pulse to within about 10 mm of the aortic-root and pulmonary-trunk centrelines, dilating
     each vessel about its own centreline;
   - make the motion physiological: in systole the AV plane descends toward a nearly still apex (the apex moves
     under about 2 mm), and the walls thicken inward;
   - mirror every change line for line in the GLSL;
   - test on the real model: under 1 mm peak displacement for the arch branches, descending aorta, venae cavae,
     pulmonary veins and nerve trunks; 5–9 mm for the AV-plane region of the ventricles; under 2 mm at the apex.
2. **Atrial fibrillation intervals are too short** (`rhythmModel.ts`): uniform ±69% spread gives R-R down to 169 ms,
   QRS on the T wave, and the ventricles snap from contracted to relaxed in one frame in 70 of 236 beats. Fix: a
   refractory floor of about 300 ms and a coefficient of variation near 0.25 (renormalised so a minute still holds
   `rate` beats); make `cycle()` continuous (carry the previous beat's residual shortening, or derive each S2 from
   that beat's own preceding R-R). Test: maximum step in `cycle().ventricular` sampled at 1 ms stays small for every
   rhythm in `RHYTHMS`.
3. **Hypokinesis spreads far past its structure** (`heartScene.ts`: radius 0.53 × bounding-box diagonal, 82 mm for
   the LV, so the RV and septum weaken as much as the LV). For coronary conditions use the Part A territory weights.
   Otherwise use a per-part strength, blended only within about 10–15 mm of that part's surface; landmarks about
   20–25 mm (Takotsubo uses the Part A apical region). Mirror in the TS function and test on the real model.
4. **Flutter animation implies the sinus node firing 300 times a minute** (`conduction.ts`), and blocked flutter
   waves light the AV node longer than conducted ones. Fix: for `atrial-reentry` and `atrial-ectopic`, keep the
   internodal and Bachmann paths dark (or drive them from the circuit phase) and show the wave circling the
   tricuspid annulus; use the same AV-node window for conducted and blocked waves, with the blocked one ending at
   the node.
5. **Mobitz I** (`rhythmModel.ts`): PR rises in equal steps, so the R-R stays constant before the pause. Classic
   Wenckebach has decreasing PR increments, so the R-R shortens before the pause. Fix and test.
6. **LVH strip**: the V5 R wave reaches only about 21 mm, below the voltage criteria the interpretation cites, and the
   ST depression is flat. Raise the "high" voltage gain so R in V5 exceeds 26 mm, and make the ST segment
   downsloping into the inverted T. Test both on the sampled voltage.
7. **Ventricular fibrillation** shows "0 bpm": show "No organised rate" instead.
8. **Untested morphology**: add sampled-voltage tests for RBBB in V1 (rSR′, inverted T), LBBB in V6 (broad notched
   R, no q, discordant ST-T), anterior STEMI in V3 (ST elevation into a tall T), flutter (sawtooth at 300/min, 2:1),
   and torsades (amplitude waxing and waning).

**Conditions visuals**

9. **`narrow` shrinks the whole vessel or valve about its centroid** (`treatments.ts`, group scale in
   `model.ts`), so the occluded LAD moves 20–27 mm and sinks into the ventricle, the RCA leaves the aortic root,
   the coarcted aorta leaves a gap at the arch, and the mitral valve leaves its annulus. Never group-scale a vessel or
   valve for `narrow`. Keep the colour and the pinch glyph, and add a local narrowing in the vertex shader: move
   vertices toward the nearest centreline sample by `amount × severity`, within a window of about 10 mm along the
   centreline around the lesion anchor (for valves, a slight inward pull of the leaflet free edges instead). Test that
   the vessel's ends do not move.
10. **`dilate` and `congested` bury the epicardial vessels**: in dilated cardiomyopathy every LAD vertex and most
    circumflex vertices end up inside the scaled LV, and the RV is half swallowed. Build an "attached" table once
    (each coronary artery and cardiac vein, and each landmark, to the chamber nearest most of its vertices); compose
    attached vessels with their chamber's scale about the chamber centroid, as pins already are. Lower the dilation
    gain to about 0.2, and keep neighbouring chambers from interpenetrating more than at rest. Test on the real model
    that no coronary vertex ends up inside its dilated chamber.
11. **Conditions overview is costly on integrated graphics**: about 60 double-sided transparent physical materials
    are drawn twice per frame with program parameters rebuilt each draw. Set `forceSinglePass = true` whenever tint
    opacity is below 1 (as the ghost material already does), or draw dimmed parts with the ghost material.
12. **Shaders recompile on entering Heartbeat, on every rhythm change and on every Conditions selection.** Key the
    conduction-path programs by their shader variant only (node, chaotic, blocked), not by path id; build the new
    scene before disposing the old one, or keep the patched materials and update uniforms; warm the patched variants
    with `compileAsync`.
13. **Labels are recomputed every frame while the heart beats** (26 raycasts plus occlusion sweeps). While the clock
    plays, update label positions only, and run the occlusion test at most every 10th frame or when the camera moves.

**Small interface fixes**

14. `styles.css`: the hover rule beats `:focus-visible`, so a keyboard-focused button under the mouse loses its focus
    ring. Add `:not(:focus-visible)` to the hover rule.
15. `camera.ts`: OrbitControls fires `start` on pointerdown, so a simple click marks the view as user-adjusted.
    Mark it only on the first `change` after `start`.
16. Heartbeat rate slider: each input event rebuilds the model and 196 KB of buffers and jumps the beat phase.
    Debounce the rebuild and keep the phase continuous.
17. The Layers state in Heartbeat shows conduction as visible while the mode force-hides it. Make the two agree.

## Boundaries

- You may create and edit: `src/features/**`, `src/engine/**`, `src/app/**`, `index.html`, `README.md`.
- Do not touch: `src/data/` (list any content problem in your report), `public/models/`, `source-models/`, `tools/`,
  `docs/`, `package.json`, `package-lock.json`.
- No network, no new packages, no external requests at runtime. Do not commit.
- Do not regress anything that works: Explore, Conditions and Heartbeat behaviour and their tests stay green.

## Proof

`npm run check` must pass. Do not weaken a check, skip a test or loosen the TypeScript config to make it pass.

## Report back

1. What you changed, file by file, and why.
2. Exactly what you ran and the results.
3. Anything you could not verify, so a reviewer can look at each one.
