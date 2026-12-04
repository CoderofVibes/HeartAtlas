# Job 03: clinical content (conditions and rhythms)

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser, built for a Master's-level Physician
Assistant (PA) student's end-of-year project. **Read `docs/DESIGN.md` first (especially sections 2, 3 and 8), then
`src/data/types.ts` and `src/data/catalog.ts`.** Other jobs are building the 3D viewer and the anatomy write-ups at
the same time; you write only data.

## How this data is used

- Picking a condition in the library tints and marks the affected structures on the 3D heart (`affected`,
  `markers`) and shows the overview in the side panel.
- Clicking a structure while a condition is active shows that structure's `StructureEffect`: what the disease does
  there, and which symptoms and signs follow from it.
- The Heartbeat mode draws a live ECG and animates the impulse from the condition's `Rhythm`.
- The Listen mode synthesises heart sounds and murmurs from the condition's `Auscultation`.

So the structured fields are not decoration: they drive what the student sees and hears. Fill them with care.

## Your task

### 1. `src/data/rhythms.ts`

Export `RHYTHMS: Rhythm[]` and `RHYTHM_BY_ID`. Include at least: `sinus-rhythm`, `sinus-tachycardia`,
`sinus-bradycardia`, `atrial-fibrillation`, `atrial-flutter` (2:1 conduction), `avnrt`, `wpw-preexcitation`,
`ventricular-tachycardia`, `torsades-de-pointes`, `ventricular-fibrillation`, `first-degree-av-block`,
`mobitz-type-1`, `mobitz-type-2`, `third-degree-av-block`, `right-bundle-branch-block`, `left-bundle-branch-block`,
`anterior-stemi`, `inferior-stemi`, `ischemic-st-depression`, `pericarditis`, `lv-hypertrophy-strain`,
`electrical-alternans`, and any others your conditions need. Parameters describe a lead II style strip. Every field
must be internally consistent (for example atrial flutter: atrial rate about 300, ventricular rate about 150, flutter
waves, no measurable PR). `interpretation` walks through the strip the way a clinician reads it: rate, rhythm, P
waves, PR, QRS, ST and T, conclusion. In `conduction`, `blockedAt` and `delayedAt` are conduction-system catalog ids.

### 2. `src/data/diseases/`

One file per category plus `index.ts` exporting `DISEASES: Disease[]` and `DISEASE_BY_ID`. Write these conditions,
with these ids:

- **coronary**: `chronic-coronary-disease` (stable angina), `unstable-angina-nstemi`, `anterior-stemi`,
  `inferior-stemi`, `vasospastic-angina`
- **heart-failure-cardiomyopathy**: `heart-failure-reduced-ef`, `heart-failure-preserved-ef`,
  `right-heart-failure` (including cor pulmonale), `dilated-cardiomyopathy`, `hypertrophic-cardiomyopathy`,
  `restrictive-cardiomyopathy`, `takotsubo-cardiomyopathy`, `hypertensive-heart-disease`
- **valvular**: `aortic-stenosis`, `aortic-regurgitation`, `mitral-stenosis`, `mitral-regurgitation`,
  `mitral-valve-prolapse`, `tricuspid-regurgitation`, `pulmonic-stenosis`
- **arrhythmia-conduction**: `atrial-fibrillation`, `atrial-flutter`, `paroxysmal-svt`, `wolff-parkinson-white`,
  `ventricular-tachycardia` (torsades as a second rhythm), `ventricular-fibrillation`, `sick-sinus-syndrome`,
  `atrioventricular-block` (first-degree, Mobitz I, Mobitz II and third-degree as selectable rhythms),
  `bundle-branch-block` (right and left as selectable rhythms)
- **congenital**: `atrial-septal-defect`, `ventricular-septal-defect`, `patent-ductus-arteriosus`,
  `tetralogy-of-fallot`, `coarctation-of-the-aorta`
- **pericardial-inflammatory**: `acute-pericarditis`, `cardiac-tamponade`, `infective-endocarditis`, `myocarditis`
- **vascular**: `aortic-dissection`, `thoracic-aortic-aneurysm`, `pulmonary-embolism`, `pulmonary-hypertension`

For each condition:

- `summary`, `pathophysiology` (2 to 3 paragraphs: the mechanism, step by step), `etiology`, `symptoms` (what the
  patient reports), `signs` (what the examiner finds), `hemodynamics` where they are characteristic, `diagnostics`
  (ECG, labs, echo, imaging, catheterisation: the test and its typical finding), `treatment` grouped by category
  (drug classes with one or two example agents; do not give doses), `complications`, `pearls` (3 to 5 high-yield
  points of the kind tested on the PANCE), `vitals` when the presentation is characteristic.
- `affected`: every structure the condition involves, 3 to 8 entries, using catalog ids. At least one `primary`.
  For each: `effect` says what happens to that structure; `symptoms` lists the symptoms and signs that arise from
  that structure's involvement (this is what the student sees after clicking it, so make the link from structure
  to symptom explicit, for example left atrium in mitral stenosis: pressure rises, the atrium dilates, which leads to
  atrial fibrillation and to pulmonary congestion with exertional dyspnea). Add a `change` when there is a clear
  visual cue (dilate, hypertrophy, narrow, infarct, and so on), with `amount` between 0 and 1.
- `markers`: 1 to 4 lesion markers placed with an `Anchor` (read its documentation in `types.ts`): for example a
  plaque at `t: 0.2` along the LAD, an occlusion, a septal defect on the septum with `toward` pointing into the
  receiving chamber, a vegetation on a valve, a regurgitant jet from a valve `toward` the chamber behind it. Use
  `dir` in anatomical axes (+X patient's left, +Y superior, +Z anterior). Lesions that are not on a catalog structure
  (the ductus arteriosus, the pericardial sac) are anchored on the nearest structure and the label says what they are.
- `rhythmIds`: the strip or strips for this condition; `["sinus-rhythm"]` when the rhythm is typically normal.
- `auscultation`: what is actually heard, structured. Normal S1 and S2 with no murmurs when that is the case.
- `sourceIds`.

Anatomy to respect in this model: the atlas mesh name calls the posterior descending artery a circumflex branch, but
the geometry joins it to the right coronary artery, so the model is right-dominant (corrected at review on 2026-12-03;
the first version of this brief said left-dominant). For `inferior-stemi`, describe the right-coronary culprit and
note the left-dominant alternative in other people; mark the lesion on `right_coronary_artery`.

### 3. `src/data/sources.clinical.ts`

Export `CLINICAL_SOURCES: Source[]` (10 to 20): for example Harrison's Principles of Internal Medicine, Braunwald's
Heart Disease, Lilly's Pathophysiology of Heart Disease, CURRENT Medical Diagnosis and Treatment, Bates' Guide to
Physical Examination, Dubin's Rapid Interpretation of EKGs, StatPearls (NCBI Bookshelf), AHA/ACC clinical practice
guidelines (by topic, without a year unless you are certain), NHLBI. Author or organisation, title, publisher; no
page numbers. `url` only for an organisation's well-known stable address; never construct a deep link from memory.

### 4. Tests: `src/data/diseases.test.ts` and `src/data/rhythms.test.ts`

Vitest checks: unique ids; every condition listed above exists and sits in the stated category; every referenced
structure id is in the catalog, every rhythm id in `RHYTHMS`, every source id in `CLINICAL_SOURCES`; each condition
has at least one primary affected structure and at least one marker; `blockedAt` and `delayedAt` are
conduction-category ids; anchors are valid (`t` within 0 to 1, `dir` non-zero, structure is a mesh or schematic
entry); `amount` within 0 to 1; no empty strings or empty required arrays; paragraphs and bullets are 90 words or
fewer; rhythm numbers are physiologically sane and consistent (rates, intervals, a `prInterval` of null exactly when
there is no consistent PR); no placeholder text.

## Rules for the writing

Follow DESIGN.md section 8. The points that matter most:

- Accuracy first. This will be read by PA faculty. Use what standard textbooks and current major guidelines agree on.
  If you are not sure of a number or a recommendation, leave it out rather than guess. Do not invent statistics,
  trial names, guideline years or URLs. No drug doses.
- Teach the mechanism: why each symptom, sign and finding follows from the lesion.
- US English, typographic quotes and apostrophes, en dashes in ranges, the ellipsis character.
- Short paragraphs. One idea per bullet.
- This is education, not advice: describe standard management, do not address the reader as a patient.

## Boundaries

- You may create and edit only: `src/data/rhythms.ts`, `src/data/rhythms.test.ts`, `src/data/diseases/`,
  `src/data/diseases.test.ts`, `src/data/sources.clinical.ts`.
- Do not touch anything else, including `src/data/types.ts` and `src/data/catalog.ts`. If a type cannot express
  something important (a field or an enum value is missing), say so in your report and choose the closest fit.
- No network. Do not commit.

## Proof

`npx tsc --noEmit && npx vitest run src/data` must pass. Do not weaken a check to make it pass.

## Report back

1. What you wrote and how it is organised.
2. Exactly what you ran and the results.
3. A list of every claim you were less than fully confident in (condition id, field, the claim), so the reviewer can
   check those first. An honest list is more useful than a short one.
4. Places where the types forced an awkward fit.
