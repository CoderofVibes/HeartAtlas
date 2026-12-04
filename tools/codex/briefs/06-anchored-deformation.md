# Job 06: anchored deformation (dilation, aneurysm, heartbeat seams) and last fixes

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, for a Master's-level
Physician Assistant student's end-of-year project. Modes: Explore, Conditions, Heartbeat. **Read `docs/DESIGN.md`,
`src/data/types.ts`, then the code named below.** Everything passes `npm run check` today, but an independent review
measured three serious visual errors against the real model. This job fixes them. It is the last job before the site
is published, so prefer simple, robust geometry over clever geometry.

## The rule behind every fix: nothing that touches at rest may separate

The model's parts touch: vessels meet chambers and valves, valves sit in their annulus, the septum joins both
ventricles. Any deformation (dilation, aneurysm, narrowing, the heartbeat) must keep those contacts closed. Every
deformation in this job is therefore **anchored**: it is zero where a part meets a part that is not deforming the
same way, and it grows away from that contact.

Build one shared helper first, in `src/engine/` (for example `contact.ts`): a **voxel distance field** of selected
parts' surfaces (a uniform grid, about 2 mm cells, built once on demand and cached), with a query
`distanceTo(point)`. Use it wherever this job needs "distance to the heart" or "distance to a part". No BVH
`nearest()` per vertex, and no ray-parity `contains` (the scanned chambers are open shells, so inside/outside tests
by ray parity are unreliable; do not use `Surface.contains` for deformation).

Then add a **seam test** used by every part of this job: find the vertex pairs of different parts that are within
0.5 mm of each other at rest (precompute once on the real `public/models/heart.glb`); under a deformation, every such
pair must stay within 1.0 mm (allow up to 2.0 mm for pairs where one part is a valve leaflet free edge). Also test
that no vertex moves more than its stated maximum, and that no edge more than doubles in length. All geometry tests
load the real model. Move `src/engine/modelFixture.ts` to `src/test/heartFixture.ts` (it imports `node:fs`; it must
never be importable from app code) and update the imports.

## 1. Dilation (`src/engine/dilation.ts`, `src/engine/model.ts`, `src/features/conditions/treatments.ts`)

The current dilation pushes vessel vertices out of chambers with a ray-parity test and translates non-dilated
chambers away from the dilated one. Measured: a small cardiac vein vertex jumps 89 mm (a needle across the heart);
the coronary sinus jumps 8–23 mm when only the left atrium grows; in dilated cardiomyopathy the tricuspid valve
separates 15 mm from the right atrium, the venae cavae 11 mm, the septum 9 mm. Replace it:

- **Chambers** (`dilate`, `congested` on a chamber): scale the chamber about its **valve-plane anchor** (the centroid
  of its atrioventricular valve annulus for a ventricle or atrium; for the atria the same AV-valve annulus), with the
  existing gain of about 0.2 × amount. Do not translate any chamber. Do not move non-dilated chambers.
- **Everything attached to a dilated chamber moves with it, weighted by contact.** For each other part, a per-vertex
  attachment weight w = 1 within 3 mm of the dilated chamber's surface, falling smoothly to 0 at 15 mm (distance
  field). Displace each vertex by w × (the chamber's scale displacement at that point). This carries the coronary
  arteries and veins on that chamber's surface, the septum's face on that side, and the valve annulus. Where a part
  is attached to two dilated chambers, sum the two displacements. Vertices far from the chamber do not move, so
  the venae cavae, other valves and the great vessels stay joined to the undilated parts.
- Compute the per-condition displacement buffers on demand (first time a condition with dilation is shown), cache a
  few (for example the last 4 condition keys), and do not compute anything at page load. Reuse one displacement
  attribute per geometry and update its array; do not create new attributes per condition (replaced attributes leak
  GPU buffers).
- Remove `ChamberAttachments` from the `HeartModel` constructor (it costs about 260 ms of start-up for every visitor,
  in every mode).
- Tests: in dilated cardiomyopathy, right heart failure, HFrEF, tricuspid regurgitation, ASD and pulmonary
  embolism, no vertex of any part moves more than (scale − 1) × the chamber's radius + 2 mm; the seam test passes;
  the coronary arteries on a dilated chamber stay on its surface (their mean distance to the chamber surface changes
  by under 1 mm).

## 2. Vessel dilation and aneurysm (`src/features/conditions/territory.ts`, `surfaces.ts`, `narrowing.ts`)

Thoracic aortic aneurysm is now drawn wrong: the landmark rule makes `aortic_root` + `ascending_aorta` "regional",
the weight is 0 at the aneurysm marker, and the root is pushed 5 mm along the vessel into the valve. Fix:

- Restrict the landmark-regional rule to wall-motion and tissue changes (`hypokinetic`, `ischemia`, `infarct`) on the
  ventricles and septum. It must not apply to `dilate` or to vessels.
- `dilate` (and `congested`) on a **vessel** is a radial widening about the vessel's own centreline: the inverse of
  the existing local narrowing in `narrowing.ts`. Each vertex moves away from its nearest centreline sample by
  `radius × gain`, so the vessel gets wider, not longer. Anchor it: the widening is 0 within 10 mm of either end of
  the vessel (where it joins its valve, chamber or parent vessel) and full in between, with smooth ramps. When the
  condition has an `aneurysm` marker on that vessel, the widening peaks at the marker's `t` (gain up to about 0.6 ×
  amount) and tapers over about 25 mm either side, giving a fusiform bulge.
- `dilate` on a landmark (`aortic_root`) widens the anchor vessel radially around the landmark's `t` the same way.
- The Part A camera turn applies only to coronary territories and Takotsubo, not to aneurysm.
- Cap narrowing at `Math.min(0.8, amount × severity)` so an occluded artery looks pinched, not cut.
- Tests: in thoracic aortic aneurysm the ascending aorta's mean radius at the marker grows by at least 30% while its
  ends move under 0.5 mm, and its length changes by under 2%; the seam test passes; narrowing never takes the radius
  below 20% of rest.

## 3. Heartbeat seams (`src/features/heartbeat/displacement.ts` and its GLSL mirror in `heartScene.ts`)

The great vessels were stilled with a per-category constant (`coupling(id)` = 0.065), so motion depends on the part,
not the position, and touching parts tear apart on every beat. Measured openings at ventricular peak: pulmonary trunk
to right ventricle 6.6 mm, pulmonary trunk to pulmonary valve 7.1 mm, ascending aorta to aortic valve 6.5 mm, IVC to
right atrium 6.8 mm, left superior pulmonary vein to left atrium 5.0 mm; the left main and right coronary ostia move
4–6 mm off the aorta. The envelope radius (88.9 mm) does nothing. Fix:

- Remove `coupling(id)` and the ineffective envelope. Replace them with a per-vertex **attachment weight** for every
  non-chamber part (great vessels, nerves, coronary vessels, valves, papillary muscles, septum, overlays): 1 within
  3 mm of the four chambers' surfaces, falling smoothly to 0 at 20 mm (distance field to the four chambers). The
  chambers themselves have weight 1. Multiply the whole displacement by this weight. Precompute it once per part on
  first entry to Heartbeat (not at page load), store it as a vertex attribute, and mirror it in the TypeScript
  function so tests check the same field.
- Coronary arteries and veins lie on the chamber surface, so they get weight 1 and move with the wall; their ostia
  at the aortic root then move as the root does. Keep the local outflow pulse, with the same attachment rule.
- Keep everything else that the review confirmed (AV-plane descent 5–9 mm, a nearly still apex, inward thickening,
  regional hypokinesis).
- Tests on the real model: the seam test passes at the moments of peak atrial and peak ventricular contraction;
  vertices more than 20 mm from the chambers move under 0.5 mm; the AV-plane region still moves 5–9 mm and the apex
  under 2 mm. Restore a cross-part continuity test (the old valve-plane test now checks one part only).

## 4. Smaller fixes from the review

- `weakness().attribute` takes 210–340 ms inside the Heartbeat layout effect (BVH `nearest()` per vertex). Use the
  distance field; give parts whose bounds miss the source a shared all-zero attribute.
- Ghosted or X-rayed parts lose the condition colour (an infarcted left ventricle ghosts as healthy grey): keep the
  condition tint in the ghost material.
- `warmFeatureMaterials` compiles the simple and ghost variants even at High quality and keeps every clone forever:
  compile only the variants the current quality uses, and release the clones when the mode is left.
- Label displacement allocates about 15 `Vector3` per label per frame while playing: reuse scratch vectors.
- In flutter the AV-node flash lasts about 13 ms, shorter than a frame: give every conduction flash a minimum visible
  duration of about 60 ms (visual only; timing data unchanged).

## Boundaries

- You may create and edit: `src/**` except `src/data/`, and `README.md`.
- Do not touch: `src/data/`, `public/models/`, `source-models/`, `tools/`, `docs/`, `package.json`,
  `package-lock.json`, `.github/`.
- No network, no new packages, no external requests at runtime. Do not commit.
- Do not regress what works: Explore, the coronary territories, Takotsubo, narrowing, the Heartbeat rhythm model and
  ECG, the conduction animation, routes and disposal. All their tests stay green.

## Proof

`npm run check` must pass. Do not weaken, skip or loosen any test or check. New geometry tests use the real model.

## Report back

1. What you changed, file by file, and why.
2. Exactly what you ran and the results, including the measured numbers for each test above.
3. Anything you could not verify.
