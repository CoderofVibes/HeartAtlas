# Heart Atlas: design decisions

Read this before any work on the project. It records decisions that are already made. If something here blocks you,
say so in your report instead of choosing differently.

## 1. What this is

An interactive 3D atlas of the human heart that runs in a browser. It is an end-of-year project for a Master's-level
Physician Assistant (PA) student, so the content is clinical-depth and the tool must be reliable when demonstrated
on a school computer.

- Runs as a static site (GitHub Pages). No server, no accounts, no analytics.
- Must work offline once loaded: no CDN scripts, no web fonts, no external requests at runtime. Everything ships in the build.
- Target device: a school laptop or Chromebook, 1366x768, integrated graphics, Chrome. It must stay smooth there.
  Tablets and phones should be usable, but are second priority.
- Educational, not medical advice. The About dialog says so.

## 2. The 3D model

`public/models/heart.glb` (3.3 MB, 46 meshes, about 181,000 triangles) is built by `tools/build-model.mjs` from the
NIH HuBMAP Human Reference Atlas (Visible Human Female, CC BY 4.0). Do not edit or regenerate it.

- Units are metres (the heart is about 0.14 m across). Geometry is not centred on the origin.
- Axes: **+X = patient's left, +Y = superior (toward the head), +Z = anterior (toward the sternum).**
- Meshes have POSITION and NORMAL only. **There are no UVs**, no textures, one placeholder material.
- Mesh node names are the structure ids in `src/data/catalog.ts` (a test enforces this).
- The chambers are hollow shells: cut one open and you see the cavity, the valve and the papillary muscles inside.
- Not in the model, so the app draws them as **schematic** illustrations: the conduction system and the autonomic
  nerves. Smaller features (fossa ovalis, atrial appendages, chordae) are **landmark** pins. The UI always labels
  schematic items as schematic.
- Coronary dominance: the atlas names one mesh `left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery`,
  but the geometry shows that posterior descending artery welded to the right coronary artery and 58 mm from the
  circumflex. So this model is **right-dominant** (the common pattern), and all content follows the geometry, not
  the mesh name. The id stays because it is the node name in `heart.glb`.

Run `node tools/inspect-glb.mjs public/models/heart.glb` to list parts, triangle counts and bounding boxes.

## 3. Features

| Area | What it does |
|---|---|
| Explore | Orbit the heart. Click or pick a structure from the list: the camera frames it, everything else fades to a translucent ghost, and the right-hand panel shows its write-up. View presets, layers, X-ray, cutaway planes, labels. |
| Conditions | A library of diseases. Picking one tints and marks the affected structures for an overview; clicking a structure then explains what the disease does there and which symptoms follow. |
| Heartbeat | The heart beats; the electrical impulse travels the conduction system in time with a live ECG trace. A condition changes the rhythm (atrial fibrillation, heart block and so on). |

**Shelved for a later build** (decided 2026-12-03). Do not build these or leave placeholders for them in the interface:

| Area | Idea | Already prepared |
|---|---|---|
| Listen | A digital stethoscope: heart sounds synthesised with Web Audio; murmurs follow the condition and the listening post. | `auscultation` data on every condition; brief in `tools/codex/briefs/later/` |
| Blood flow | Ride one red blood cell from the venae cavae through the lungs to the aorta, with narration. | `src/data/journey.ts`; brief in `tools/codex/briefs/later/` |
| Case files | Mystery patients: reveal clues, make the diagnosis, see it on the heart. | brief in `tools/codex/briefs/later/` |

## 4. Stack and layout of the code

Vite + TypeScript (strict) + Preact + `@preact/signals` + three.js. Plain CSS with custom properties. No other
runtime dependencies. Packages cannot be installed from inside a build job: use what is in `node_modules`.

```
src/main.tsx            entry
src/data/               types.ts (the contract), catalog.ts (every structure), content files, tests
src/engine/             three.js only. No Preact imports. One HeartEngine class owns the renderer, scene and camera.
src/app/                Preact UI: components, state (signals), hash router, styles
src/features/<name>/    one folder per mode after Explore (conditions, heartbeat)
```

- The UI never touches three.js objects. It sets state (signals); the engine subscribes and renders. The engine
  reports picks and hovers through callbacks.
- Render on demand: draw a frame only when something changed or an animation is running. No idle render loop.
- Cap `devicePixelRatio` at 2. A quality setting (High / Low) lowers pixel ratio and material cost.
- State that matters is in the URL hash so a view can be linked and survives reload:
  `#/explore/<structureId>`, `#/conditions/<diseaseId>/<structureId>`.
- Tests are Vitest, colocated as `*.test.ts`. Test logic and data, not pixels: there is no WebGL in the test runner.

## 5. Visual language

The look is a modern medical illustration: smooth, anatomically coloured, softly lit. Not photoreal, not cartoon.

**Theme.** Dark is the default (the model reads best on dark); a light theme is available from a toggle. All colours
are CSS custom properties in one tokens file.

| Token | Dark | Light |
|---|---|---|
| `--bg` | `#0b0f14` | `#f4f6f9` |
| `--surface` | `#121821` | `#ffffff` |
| `--surface-2` | `#18212c` | `#eef1f5` |
| `--text` | `#e8eef5` | `#16202b` |
| `--text-dim` | `#9fb0c3` | `#52606f` |
| `--accent` | `#ff6b7d` | `#c8283e` |
| `--oxygenated` | `#e5484d` | `#c62a2f` |
| `--deoxygenated` | `#5b9bff` | `#2f6fd6` |
| `--conduction` | `#ffd166` | `#a86b00` |
| `--parasympathetic` | `#38d6c4` | `#0c8f80` |
| `--sympathetic` | `#b48cff` | `#6f42c1` |

Text meets WCAG AA contrast on its surface. The canvas background is a soft radial gradient from `--surface-2` to `--bg`.

**Tissue colours** (conventional atlas colouring: red carries oxygenated blood, blue deoxygenated):

| Structures | Colour |
|---|---|
| Ventricles | `#9c3b34` |
| Atria | `#b0524a` |
| Interventricular septum | `#8f3a3a` |
| Papillary muscles | `#a8473c` |
| Valves | `#e9dcc9` |
| Aorta and arch branches | `#c8413b` |
| Pulmonary veins | `#c9544d` |
| Coronary arteries | `#e0483f` |
| Pulmonary trunk and arteries | `#4a6fb5` |
| Venae cavae | `#3f5fa8` |
| Coronary veins and sinus | `#3d63b8` |
| Conduction system | `#ffd166`, gently emissive |
| Vagus branches / sympathetic nerves / plexus | `#38d6c4` / `#b48cff` / `#e6d38a` |

**Materials and light.** `MeshPhysicalMaterial` for tissue: roughness about 0.5, a light clearcoat for a moist
look, no metalness. Image-based light from three's built-in `RoomEnvironment` (no HDR files) plus a key, fill and
rim light. ACES filmic tone mapping, sRGB output. No post-processing passes by default.

**Type.** System font stack only. Sentence case for headings, buttons and labels (not Title Case). Numbers that
update use `font-variant-numeric: tabular-nums`. Headings use `text-wrap: balance`, body text `text-wrap: pretty`.

**Shape.** Panels are surfaces with a soft layered shadow, not boxes with borders; borders are for dividers and for
selected or focused state. Nested radii are concentric (outer = inner + padding). Icons are inline SVG, one stroke
weight (1.5 px), coloured with `currentColor`.

**Motion.** Camera moves take about 600 ms, ease in-out, and can be interrupted by the next input. UI transitions
are 150 to 200 ms on `opacity` and `transform` only, never `transition: all`. Buttons press to `scale(0.96)`.
Everything honours `prefers-reduced-motion`: camera moves become cuts, nothing auto-rotates or loops.

## 6. Interaction rules

- **Select** (click a part, or pick it in the list): camera frames it; it stays fully opaque; every other part
  becomes a ghost (about 14% opacity with a faint rim so the silhouette still reads); the info panel fills in.
  Ghosts stay clickable. Escape or clicking empty space clears the selection and restores the full heart.
- **Hover**: a light highlight and a small name label at the pointer.
- **Internal parts** (valves, papillary muscles, septum, most of the conduction system) are hidden inside opaque
  walls. Selecting one works because the walls ghost. An **X-ray** toggle ghosts the walls without selecting anything.
- **Layers**: each category can be shown or hidden.
- **Views**: Anterior, Posterior, Left, Right, Superior, Inferior, and Reset.
- **Cutaway**: a clipping plane with a depth slider and a flip button. Planes: four-chamber, short axis, long axis
  (computed from the model's own landmarks), and coronal, transverse, sagittal.
- **Labels**: an optional set of leader-line labels for the major structures facing the camera.
- Everything can be done from the keyboard. The structure list is the keyboard route to selection; the canvas takes
  arrow keys to orbit and +/- to zoom.

## 7. UI quality rules

- Real `<button>`, `<a>`, `<label>`, `<input>` elements. No clickable `<div>` or `<span>`.
- Icon-only buttons have an `aria-label`; decorative icons have `aria-hidden="true"`.
- Visible `:focus-visible` ring on every interactive element. Never remove an outline without a replacement.
- Interactive targets are at least 40x40 px (44x44 on touch layouts), and neighbours never overlap.
- Selection changes are announced through an `aria-live="polite"` region.
- Headings are hierarchical; there is a skip link to the main content.
- Long text never breaks layout: flex children get `min-width: 0`; long names wrap or truncate with a title.
- Empty and loading states are designed ("Loading the model…" with a real ellipsis character), and a failed WebGL
  context shows a clear message with the structure list still usable.
- `color-scheme` is set on `<html>`; `<meta name="theme-color">` matches the background.
- `touch-action: manipulation` on controls; panels that scroll use `overscroll-behavior: contain`.
- No `user-scalable=no`. No `autofocus`.
- Lists longer than 50 rows use `content-visibility: auto`.

## 8. Content rules

- Audience: PA students. Use correct anatomical and clinical terms, and define an eponym the first time it appears.
- Every number has a unit and, where it varies, a range. Use values that standard textbooks and guidelines agree on.
  If you are not sure of a number, leave it out. Never invent statistics, trial names, guideline years or URLs.
- Short paragraphs (60 words or fewer). One idea per bullet.
- US English. Typographic quotes and apostrophes, en dashes in ranges (60–100 bpm), the ellipsis character.
- Sources are general references for further reading (standard textbooks, StatPearls, AHA/ACC, NHLBI), not
  per-sentence citations.
- Where the model simplifies or differs from textbook anatomy, say so in `modelNote`.

## 9. Credits (shown in the About dialog and the README)

> 3D heart and vessel geometry: HuBMAP Human Reference Atlas, CCF 3D Reference Object Library (Visible Human Female),
> models created by Kristen Browne, NIAID. Browne, K., Schlehlein, H., Herr II, B. W., Quardokus, E., Bueckle, A.,
> Börner, K. (2022). HuBMAP CCF 3D Reference Object Library. Licensed CC BY 4.0. Modified for this project: the heart
> and its own vessels were extracted and combined into one file.
>
> The conduction system and autonomic nerves are schematic illustrations drawn by this project; they are not part of
> the scanned model. Rendered with three.js (MIT).
>
> This is an educational project. It is not medical advice.
