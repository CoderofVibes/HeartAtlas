# Job 01: the core 3D viewer and the Explore mode

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, built for a Master's-level
Physician Assistant student's end-of-year project. **Read `docs/DESIGN.md` first, in full: it holds the decisions
(stack, code layout, colours, interaction rules, UI quality rules). Then read `src/data/types.ts` and
`src/data/catalog.ts`.**

A baseline already exists and passes `npm run check`: Vite + TypeScript + Preact + signals + three.js are installed,
`public/models/heart.glb` is built, and `src/main.tsx` is a placeholder you replace.

## Your task

Build the whole Explore experience described in DESIGN.md sections 3 to 7: the app shell, the 3D engine, selection
with ghosting and camera framing, views, layers, X-ray, cutaway, labels, the schematic conduction system and nerves,
landmark pins, and the right-hand info panel. Other jobs are writing the content and will add the other modes later,
so build the seams they need (listed below) but none of their features.

### A. Engine (`src/engine/`)

1. Load `heart.glb` with `GLTFLoader` (use a URL that works under Vite's `base: "./"`). Wrap the model in a group
   that recentres it on the origin and scales it to a convenient size. Keep the anatomical axes
   (+X patient's left, +Y superior, +Z anterior). The default camera looks at the anterior surface (from +Z).
2. Give each mesh a tissue material by catalog category, colours from DESIGN.md section 5. The four pulmonary veins
   use the pulmonary-vein colour, the pulmonary trunk and arteries the pulmonary-artery colour, the venae cavae the
   vena-cava colour. Materials are `DoubleSide` so a cut shell shows its inner wall.
3. Lighting and renderer as DESIGN.md section 5. Render on demand. Handle resize, device pixel ratio (cap 2), context
   loss, and a missing WebGL context (report it to the UI; do not throw).
4. Orbit controls with damping, sensible zoom limits, pan. Keyboard on the focused canvas: arrows orbit, `+`/`-` zoom,
   `0` resets.
5. Picking by raycast for click and hover. Thin schematic curves get an invisible, thicker pick proxy. Report
   `onPick(id | null)` and `onHover(id | null, screenPosition)`. Distinguish a click from the end of a drag.
6. Selection rendering: the selected structure stays opaque with a slight emissive lift; all others switch to a ghost
   material (about 14% opacity, `depthWrite: false`, a faint fresnel rim, correct draw order so the selected part is
   never hidden by its own ghosts). Clearing selection restores everything. X-ray mode ghosts every non-internal mesh
   (see `internal` in the catalog) while internal parts stay opaque.
7. Camera framing: a function that fits any structure (mesh, schematic or landmark) in view with padding that leaves
   room for the side panels, animated per DESIGN.md (interruptible; a cut under reduced motion). View presets:
   anterior, posterior, left, right, superior, inferior, reset.
8. Layers: show or hide by category.
9. Cutaway: one clipping plane applied to all model materials, with offset and flip. Planes:
   - four-chamber: contains the LV apex, the mitral valve centroid and the tricuspid valve centroid;
   - short axis: perpendicular to the LV long axis (mitral valve centroid to LV apex);
   - long axis: contains the LV long axis, perpendicular to the four-chamber plane;
   - coronal, transverse, sagittal: the body planes.
   Compute the landmarks from the geometry at load (LV apex = the left-ventricle vertex farthest from the mitral
   valve centroid). The selected structure is not clipped. Schematic overlays are clipped like the model.
10. Anchors: implement `resolveAnchor(anchor: Anchor)` from `types.ts` exactly as documented there. For `dir`, cast
    from the structure's centroid along the direction to the outermost surface hit. For `t`, build a centreline for
    the structure (for example sort vertices along the principal axis, average in slices) and take the point at `t`,
    where `t = 0` is the end nearest the structure it arises from: use the end nearest the heart's centre for
    arteries leaving the heart and veins entering it. Landmark pins: a small sphere on a short stalk plus an HTML
    label, selectable like any structure.
11. Labels: when on, show leader-line HTML labels for about ten major structures that face the camera and are not
    hidden; update them as the camera moves without layout thrash (transform only).
12. Seams for later jobs. Keep these as small, documented methods on the engine; do not build the features:
    - `setTint(overrides: Map<StructureId, { color?: string; emissive?: string; scale?: number; opacity?: number }>)`
      to recolour or scale individual structures (the Conditions mode will use it);
    - `addOverlay(object3d)` / `removeOverlay(object3d)` and access to `resolveAnchor` and structure centrelines;
    - `onFrame(callback)` to run a callback every frame while registered (this keeps the render loop alive);
    - `flyAlong(points, options)` or enough camera access to script one.

### B. Schematic conduction system and nerves (`src/engine/overlays/`)

These are not in the model. Generate them from the model's own geometry at load so they sit in the right place, as
smooth tubes (and small ellipsoids for the nodes), each one a selectable structure with the catalog id given. Use a
fixed random seed so the result is identical on every load. Positions below are anatomical targets: derive each one
from mesh centroids, nearest points and surface projection, never from hard-coded coordinates.

Conduction system (colour `--conduction`, gently emissive):

- `sinoatrial_node`: a spindle about 15 mm long and 3 to 4 mm wide lying just under the outer surface of the right
  atrium at its junction with the superior vena cava, on the anterolateral side (the upper end of the sulcus
  terminalis), long axis roughly superior to inferior.
- `atrioventricular_node`: a compact body about 6 x 4 x 3 mm in the floor of the right atrium on the atrial septum,
  in the triangle of Koch: just above the septal attachment of the tricuspid valve, in front of the coronary sinus
  opening (the end of `coronary_sinus` nearest the right atrium), behind and below the aortic valve.
- `internodal_pathways`: three thin bands (anterior, middle, posterior) running in the right atrial wall from the SA
  node to the AV node, following the atrial surface.
- `bachmann_bundle`: a band from the anterior internodal pathway near the SA node across the front of the
  interatrial groove onto the roof of the left atrium.
- `bundle_of_his`: from the AV node forward and down to the crest (basal edge) of the interventricular septum, then
  about 10 mm along the crest to the bifurcation.
- `right_bundle_branch`: from the bifurcation down the right-ventricular face of the septum toward the base of the
  anterior papillary muscle of the right ventricle (`papillary_muscle_of_heart_ant`), then on toward the RV apex.
- `left_bundle_branch`: a short, broad trunk from the bifurcation onto the left-ventricular face of the septum,
  ending where the fascicles separate. `left_anterior_fascicle` continues to the base of the anterolateral papillary
  muscle; `left_posterior_fascicle` to the base of the posteromedial papillary muscle.
- `purkinje_fibers`: a fine branching network on the inner (cavity) surface of both ventricles, spreading from the
  ends of the right bundle branch and the two fascicles from the apex toward the base. Keep it light: enough to read
  as a network, well under 30,000 triangles in total.

Autonomic nerves (thin tubes, about 0.7 mm radius):

- `vagus_cardiac_branches` (`--parasympathetic`): the right vagus descends beside the brachiocephalic trunk and the
  superior vena cava; the left vagus descends between the left common carotid and left subclavian arteries and crosses
  the front-left of the aortic arch. Start each about 40 mm above the arch. Both send branches to the cardiac plexus;
  from there fibres reach the SA node (mainly right vagus) and the AV node (mainly left vagus).
- `sympathetic_cardiac_nerves` (`--sympathetic`): from both sides behind and lateral to the great vessels (the
  paravertebral chain), down to the cardiac plexus, then on to the SA and AV nodes and along the right coronary
  artery, the left anterior descending artery and the circumflex (follow their centrelines, offset slightly from the
  vessel) onto the ventricles.
- `cardiac_plexus` (plexus colour): a small knot of interlacing fibres with a few ganglion beads, under the concavity
  of the aortic arch, in front of the right pulmonary artery.

Write the generators as pure functions of geometry (positions in, curves out) so they can be unit-tested without
WebGL. Tests should load the real `heart.glb` positions with a small GLB reader and assert, for example: every
generated point is finite; the SA node lies within 6 mm of both the right atrium and the superior vena cava; the AV
node lies within 10 mm of the tricuspid valve and of the coronary sinus; bundle-branch points stay within 4 mm of the
septum mesh; fascicle ends lie within 8 mm of their papillary muscles; the generators are deterministic.

### C. App shell and Explore UI (`src/app/`)

Layout at 1366x768 and wider: a top bar; a left sidebar (about 264 px) with the structure browser; the canvas; a
right info panel (about 360 px). The canvas fills the rest and the camera framing accounts for the panels. Below
1000 px wide the sidebar becomes a drawer and the info panel a bottom sheet. Follow DESIGN.md sections 5 and 7.

- **Top bar**: the title "Heart Atlas", mode tabs (only "Explore" exists now; build the tab strip from a small
  registry so later jobs add a mode by adding one entry: id, label, icon, panel components, and enter/leave hooks),
  a theme toggle, and an About button (dialog with the credits text from DESIGN.md section 9, verbatim).
- **Structure browser**: a search field (matches name, abbreviation and id) and the catalog grouped by category in
  `CATEGORY_ORDER`, each group collapsible with a show/hide (eye) toggle for its layer. Rows show the name, the
  abbreviation, and a small "schematic" or "landmark" tag where relevant. Arrow keys move through rows; Enter selects.
- **View toolbar** floating over the bottom of the canvas: view presets, X-ray, cutaway (plane menu, depth slider,
  flip, off), labels, reset, quality.
- **Info panel**: for the selected structure, render its `StructureContent` when present: name, abbreviation,
  Latin name, category chip, a "Schematic illustration" notice when relevant, summary, then sections for Anatomy,
  Function, Blood flow (clickable chips for receives-from and sends-to, coloured by oxygenation), Supply, Key numbers
  (a table from `facts`), Clinical correlations, Exam and imaging, Model note, Related structures (chips that
  select), and Sources. When nothing is selected, show a short welcome with how to use the viewer and three or four
  suggested starting points. Content is being written by another job: read it through one module,
  `src/app/content.ts`, which today exports `getStructureContent(id)` returning `undefined` and
  `getSource(id)` returning `undefined`. The panel must look right with no content (name, category, and a quiet
  "Details are on the way" line). Do not create `src/data/structures.ts`.
- **Hover label**, **aria-live announcements**, **loading state**, and **WebGL-unavailable state** per DESIGN.md.
- **Routing**: `#/explore` and `#/explore/<structureId>`; an unknown id falls back to `#/explore`. Back and forward work.
- Preferences (theme, quality, labels) persist in `localStorage`, guarded with try/catch.

## Boundaries

- You may create and edit: `index.html`, `src/main.tsx`, everything under `src/app/`, `src/engine/` and `src/features/`,
  `vite.config.ts`, `tsconfig.json`, `README.md`.
- Do not touch: anything under `src/data/`, `public/models/`, `source-models/`, `tools/`, `docs/`, `package.json`,
  `package-lock.json`. If you need a data type, a script or a dependency changed, say so in your report.
- No network: you cannot install packages. Use only what is in `node_modules` (three's `examples/jsm` addons are there).
- No external requests at runtime: no CDN, no web fonts, no remote images.
- Do not commit.

## Proof

`npm run check` must pass (type-check, tests, production build). Do not weaken a check, skip a test or loosen the
TypeScript config to make it pass. You cannot open a browser, so be careful with shader code and anything a test
cannot catch: prefer three's built-in materials and small, well-understood shader patches, and keep any optional
visual extra behind a single constant so it can be switched off.

## Report back

1. What you built, file by file, and the main design choices.
2. Exactly what you ran and the results.
3. Anything you could not verify without a browser, listed so a reviewer can look at each one.
4. Anything in DESIGN.md, the catalog or the types that you think is wrong or missing.
