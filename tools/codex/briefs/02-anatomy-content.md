# Job 02: anatomy content

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser, built for a Master's-level Physician
Assistant (PA) student's end-of-year project. **Read `docs/DESIGN.md` first (especially sections 2 and 8), then
`src/data/types.ts` and `src/data/catalog.ts`.** Another job is building the 3D viewer at the same time; you write
only data.

## Your task

Write the anatomy content the info panel shows when a structure is selected, and the narration for the blood-flow
journey. This is the substance a PA faculty member will read, so accuracy and clinical usefulness matter more than
volume.

### 1. `src/data/structures.ts`

Export `STRUCTURES: StructureContent[]` and `STRUCTURE_BY_ID: Record<string, StructureContent>`, with exactly one
entry for every id in `CATALOG` (69 entries). You may split the entries across files in `src/data/structures/` and
re-export from `structures.ts` if that keeps files manageable.

Depth:

- **Full treatment** for the four chambers, the septum, the four valves, the aorta segments, the pulmonary trunk, the
  venae cavae, the left main, LAD, circumflex, right coronary and posterior descending arteries, the coronary sinus,
  every conduction-system entry, the three nerve entries, and the landmarks: 2 to 4 `anatomy` paragraphs, 1 to 3
  `function` paragraphs, 5 to 8 `facts`, 4 to 6 `clinical` points, 2 to 4 `examAndImaging` points.
- **Compact treatment** for the remaining vessels and the papillary muscles: 1 to 2 `anatomy` paragraphs, 1
  `function` paragraph, 2 to 4 `facts`, 2 to 3 `clinical` points.

What good entries include (use what applies):

- Location and relations, surface and internal features, wall structure, and the embryological remnant where there is
  one (fossa ovalis, ligamentum arteriosum, oblique vein of the left atrium).
- `bloodFlow` for every chamber, valve and vessel: `receivesFrom` and `sendsTo` use catalog ids only. Leave out
  connections to things that are not in the catalog (the lungs, the body) and mention them in `note` instead.
- `supply`: arterial supply, venous drainage and innervation in one line each.
- `facts`: normal pressures (mmHg), volumes, ejection fraction, wall thickness, valve areas and gradients, vessel
  diameters, oxygen saturations, intrinsic pacemaker rates, conduction velocities and intervals. Each with units and
  a range where it varies.
- `clinical`: what goes wrong here and why it matters, tied to anatomy. Examples of the level expected: why the
  posteromedial papillary muscle ruptures more often than the anterolateral (single versus dual blood supply); which
  ECG leads map to which coronary territory; why the left atrial appendage matters in atrial fibrillation; which
  artery usually supplies the SA and AV nodes and what that means in an inferior infarction; referred pain and the
  T1 to T4 afferents.
- `examAndImaging`: auscultation posts, jugular venous findings, standard echo views, ECG correlates, what is seen at
  catheterisation or CT.
- `related`: 2 to 6 catalog ids worth visiting next.

Model notes (`modelNote`) are required for every schematic and landmark entry, and wherever the model differs from
what a reader would expect. In particular:

- All conduction and nerve entries: say plainly that the path is a schematic illustration placed from anatomical
  landmarks, because these tissues cannot be seen in the scan the model came from.
- `left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery`: the atlas mesh name calls this a
  circumflex branch, but in the geometry it is joined to the right coronary artery, so this model is right-dominant
  (corrected at review on 2026-12-03; the first version of this brief said left-dominant). Explain dominance and its
  usual proportions, and follow the geometry.
- `descending_aorta_a`, `inferior_vena_cava_a`, and the three arch-branch entries: the model shows only the segment
  nearest the heart.
- `anterior_cardiac_vein`: the name is singular in the atlas; there are usually several.
- The papillary muscle entries: the atlas names do not say which ventricle; the catalog display names do, and they
  are correct for this model.
- Landmarks: the pin marks an approximate location; the feature itself is not separately modelled.

### 2. `src/data/journey.ts`

Export `JOURNEY: JourneyStop[]`: the path of one red blood cell, in order, 14 to 18 stops. Start in the superior
vena cava (mention the inferior vena cava and coronary sinus as the other two inlets), then right atrium, tricuspid
valve, right ventricle, pulmonary valve, pulmonary trunk, a pulmonary artery, the lungs (an `offModel` stop: gas
exchange), a pulmonary vein, left atrium, mitral valve, left ventricle, aortic valve, ascending aorta (with the
coronary arteries leaving first, at the aortic root), aortic arch and its branches, descending aorta. Narration is
second person, vivid but accurate, 1 to 3 sentences, and each stop carries the pressure and the oxygen saturation
there.

### 3. `src/data/sources.anatomy.ts`

Export `ANATOMY_SOURCES: Source[]`: the general references the entries point to (8 to 15). Standard textbooks
(for example Moore's Clinically Oriented Anatomy, Gray's Anatomy for Students, Guyton and Hall, Netter, Lilly's
Pathophysiology of Heart Disease, Bates' Guide to Physical Examination) and reference sites (StatPearls on the NCBI
Bookshelf, AHA, NHLBI). Give author or organisation, title and publisher; no editions you are unsure of, no page
numbers. `url` only for an organisation's well-known stable address; never construct a deep link from memory.

### 4. `src/data/structures.test.ts`

Vitest checks that keep this data honest: one entry per catalog id and no extras; every id referenced anywhere
(`related`, `bloodFlow`, `sourceIds`, journey `structureId`) exists; no entry relates to itself; no empty strings or
empty required arrays; every paragraph and bullet is 90 words or fewer; every schematic and landmark entry has a
`modelNote`; blood-flow links are reciprocal (if A sends to B, B receives from A); the journey is in a physically
possible order (each on-model stop is connected to the previous on-model stop through `bloodFlow`, allowing the
off-model lungs in between); no placeholder text ("TODO", "TBD", "lorem").

## Rules for the writing

Follow DESIGN.md section 8. The points that matter most:

- Accuracy first. Use values that standard textbooks agree on. If you are not sure of a number, leave it out rather
  than guess. Do not invent statistics, study names, guideline years or URLs.
- Write for someone who will be examined on this: precise terms, eponyms defined at first use, the "why" behind each
  clinical point.
- US English, typographic quotes and apostrophes, en dashes in ranges, the ellipsis character.
- Short paragraphs. One idea per bullet.

## Boundaries

- You may create and edit only: `src/data/structures.ts`, `src/data/structures/` (optional), `src/data/structures.test.ts`,
  `src/data/journey.ts`, `src/data/sources.anatomy.ts`.
- Do not touch anything else, including `src/data/types.ts` and `src/data/catalog.ts`. If a type or a catalog entry
  looks wrong or is missing something you need, say so in your report and work within what exists.
- No network. Do not commit.

## Proof

`npx tsc --noEmit && npx vitest run src/data` must pass. Do not weaken a check to make it pass.

## Report back

1. What you wrote and how it is organised.
2. Exactly what you ran and the results.
3. A list of every fact you were less than fully confident in (structure id, field, the claim), so the reviewer can
   check those first. An honest list is more useful than a short one.
4. Anything in the catalog or types you think is anatomically wrong (names, ventricle assignments, anchors).
