# Heart Atlas

An interactive 3D atlas of the human heart for Physician Assistant students. It runs in any modern browser, with
nothing to install.

**Open it:** https://coderofvibes.github.io/HeartAtlas/

## What it does

- **Explore.** Turn the heart, pick any of 69 structures (chambers, valves, papillary muscles, great vessels, coronary
  arteries and veins, the conduction system, the cardiac nerves, and landmarks), and read its anatomy, function,
  blood flow, key numbers and clinical correlations. Everything else fades so the selection stands out. X-ray,
  cutaway planes (four-chamber, short axis, long axis and the body planes), view presets and labels.
- **Conditions.** 42 conditions across coronary disease, heart failure and cardiomyopathy, valve disease,
  arrhythmias, congenital disease, pericardial and inflammatory disease, and vascular disease. Picking one shows it
  on the heart; picking a structure then explains what the condition does there and which symptoms follow.
- **Heartbeat.** The heart beats while the electrical impulse travels the conduction system and a live ECG draws in
  time with it. 24 rhythms, from sinus rhythm to heart block, bundle branch block, preexcitation, atrial fibrillation
  and ventricular fibrillation. A selected condition sets the rhythm.

Links can point at a view, for example `#/explore/mitral_valve`, `#/conditions/aortic-stenosis` or
`#/heartbeat/third-degree-av-block`.

**Controls:** drag to turn, scroll to zoom, right-drag to pan. Ctrl + drag (Cmd + drag on Mac) or long-press and drag
on touch to pull a part out. Double-click it to put it back, or use **Pull out** and **Put back** in its info panel.
**Reassemble** returns all moved parts. With the 3D view focused, arrow keys turn, Shift with an arrow pans,
`+` and `−` zoom, `0` resets the camera, and Escape clears the selection. In Heartbeat, Space plays and pauses.

## Run it locally

```
npm install
npm run dev
```

`npm run check` runs the type check, the tests and a production build. The built site is the `dist/` folder, which
works from any web host or folder because every path is relative. Pushing to `main` publishes the site to GitHub
Pages (`.github/workflows/pages.yml`).

## How it is built

Vite, TypeScript, Preact and three.js. `docs/DESIGN.md` records the design decisions. Content lives in `src/data/`
(structure write-ups, conditions, rhythms and sources), the 3D engine in `src/engine/`, the interface in `src/app/`,
and the Conditions and Heartbeat modes in `src/features/`.

## Credits

3D heart and vessel geometry: HuBMAP Human Reference Atlas, CCF 3D Reference Object Library (Visible Human Female),
models created by Kristen Browne, NIAID. Browne, K., Schlehlein, H., Herr II, B. W., Quardokus, E., Bueckle, A.,
Börner, K. (2022). HuBMAP CCF 3D Reference Object Library. Licensed CC BY 4.0. Modified for this project: the heart
and its own vessels were extracted and combined into one file.

The conduction system and autonomic nerves are schematic illustrations drawn by this project; they are not part of
the scanned model. Rendered with three.js (MIT).

This is an educational project. It is not medical advice.
