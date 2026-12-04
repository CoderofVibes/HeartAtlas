# Job 06: the Listen mode and the Case files mode

## The project

Heart Atlas is an interactive 3D heart anatomy atlas that runs in a browser as a static site, built for a Master's-level
Physician Assistant student's end-of-year project. **Read `docs/DESIGN.md` first, in full. Then read
`src/data/types.ts`, skim `src/data/diseases/` and `src/data/rhythms.ts`, and read the code you will build on: the
mode registry in `src/app/`, `src/features/heartbeat/` (the rhythm model, the shared cardiac clock and the ECG strip),
and `src/features/conditions/` (the app-wide active condition).**

Explore, Conditions, Heartbeat, Blood flow and all content exist and pass `npm run check`. You add the last two
modes and the case content.

## Part 1: Listen (`src/features/listen/`)

A digital stethoscope. Every sound is synthesised in the browser with the Web Audio API; there are no audio files.

**Sound model (`soundModel.ts`, pure, no Web Audio).** From an `Auscultation`, a listening post, the chest piece
(bell or diaphragm) and one beat's event times from the rhythm model (S1 at the start of ventricular systole, S2 at
its end), produce a list of sound events for that beat: start time, duration, centre frequency, bandwidth, envelope
shape and gain. Cover:

- S1 and S2, with the `s1` and `s2` variants: loud, soft, variable; a loud P2; a soft A2; a single S2; wide, fixed
  and paradoxical splitting (A2 and P2 as separate components whose gap follows a slow simulated breathing cycle,
  except fixed splitting).
- Extra sounds: S3 (low, early diastole), S4 (low, just before S1), opening snap (high, shortly after S2), ejection
  click, midsystolic click, pericardial friction rub (scratchy, up to three components per cycle), pericardial knock.
- Murmurs from each `Murmur`: timing and phase place it in the cycle; `shape` sets the envelope (crescendo-
  decrescendo, decrescendo, crescendo, plateau, rumble); `pitch` sets the band; `grade` sets loudness; `quality`
  nudges the timbre.
- Listening post: a sound is loudest at the post where it is best heard and attenuated at the others (use a simple
  post-to-post distance table; aortic-area sounds carry toward the right upper sternal border, mitral toward the
  apex). The bell favours low-pitched sounds (S3, S4, the mitral stenosis rumble); the diaphragm favours high-pitched
  ones.
- Unit tests: a normal heart gives exactly S1 and S2 per beat and nothing else; aortic stenosis gives a mid-systolic
  crescendo-decrescendo event that is loudest at the aortic post; mitral stenosis gives an opening snap and a
  diastolic rumble favoured by the bell at the mitral post; every event lies inside its beat; gains are bounded.

**Audio engine.** Schedule the events on an `AudioContext` slightly ahead of time, in sync with the shared cardiac
clock, so the sound stays locked to the beating model and the ECG. Tones are short enveloped oscillators; murmurs and
rubs are band-passed noise. Heart sounds are low-pitched and laptop speakers cannot reproduce them, so the default
voicing adds harmonics in the 100 to 300 Hz range so the sounds are clearly audible on small speakers, and a
"Headphones" toggle switches to a truer low-frequency voicing. A master volume with a limiter protects against
clipping. Audio starts only from a user action (a "Start listening" button) and stops when the user leaves the mode
or the tab is hidden.

**Interface.**

- An inline SVG diagram of the anterior chest (sternum, ribs and intercostal spaces drawn schematically) with the
  five posts as real buttons: aortic (right second intercostal space), pulmonic (left second), Erb's point (left
  third), tricuspid (left lower sternal border), mitral (apex, left fifth intercostal space in the midclavicular
  line). A stethoscope head marks the chosen post and can also be moved with the arrow keys or dragged; between posts
  the mix blends by distance.
- On the 3D heart, the valve nearest the chosen post is highlighted.
- A scrolling phonocardiogram (the sound's amplitude envelope) with S1, S2, extra sounds and murmurs labeled as they
  pass, aligned under the ECG strip from Heartbeat (reuse that component).
- Controls: Start/Stop, volume, bell or diaphragm, Headphones, half speed, and a condition picker (the app-wide
  active condition by default, or Normal).
- The right panel describes what is being heard in words (`auscultation.description`, the S1 and S2 findings, each
  extra sound, and each murmur's timing, shape, pitch, grade, location, radiation and response to maneuvers). This
  text is the accessible equivalent of the audio and must always be present.

**Routes.** `#/listen`, `#/listen/<diseaseId>`.

## Part 2: Case files

### Content: `src/data/cases.ts` and `src/data/cases.test.ts`

Export `CASES: CaseFile[]`: 14 mystery patients, a spread of difficulty and categories. Answers, one each:
`anterior-stemi`, `aortic-stenosis`, `atrial-fibrillation`, `acute-pericarditis`, `cardiac-tamponade`,
`heart-failure-reduced-ef`, `mitral-stenosis`, `atrioventricular-block` (third-degree), `aortic-dissection`,
`pulmonary-embolism`, `hypertrophic-cardiomyopathy`, `infective-endocarditis`, `wolff-parkinson-white`,
`coarctation-of-the-aorta`.

- `title` and `presentation` give nothing away. The presentation is a realistic clinical vignette: age, sex, chief
  complaint, a few lines of history.
- 5 to 7 `clues`, at least one each of history, exam, ECG, auscultation, and lab or imaging. Clue text describes
  findings, never the diagnosis (an ECG clue says what the strip shows, not what it means).
- `distractorDiseaseIds`: three conditions a student could reasonably confuse with the answer.
- `explanation`: why the answer fits, and for each distractor the finding that rules it out. `teachingPoints`: 3 to 4.
- Every case must be consistent with that condition's entry in `src/data/diseases/` (its signs, rhythm, auscultation
  and diagnostics). Follow the content rules in DESIGN.md section 8: accuracy first, no invented numbers.
- Tests: ids unique; answer and distractors exist and are distinct; every clue kind requirement is met; the answer's
  name and abbreviation do not appear in the title, presentation or clues; word limits as in the other content tests.

### Mode: `src/features/cases/`

- **Case board**: cards with title, difficulty and solved state (stars earned). Progress is saved in `localStorage`
  (guarded), with a "Reset progress" button that asks for confirmation.
- **A case**: the presentation and vitals; then clue buttons grouped by kind. Revealing a clue shows its text and
  counts toward the score. An ECG clue also draws the answer condition's rhythm on the ECG strip; an auscultation
  clue also plays the answer condition's heart sounds with a play button. Neither shows the rhythm or condition name.
- **Diagnosis**: four choices (the answer and the three distractors, shuffled). A wrong pick is marked, explained
  briefly, and the user can try again; each wrong pick costs a star. Three stars for a correct first pick with three
  or fewer clues, down to one star.
- **Debrief**: the explanation, teaching points, and a "See it on the heart" button that opens the condition in
  Conditions.
- The whole flow works from the keyboard, focus moves sensibly between steps, and results are announced through the
  live region.

**Routes.** `#/cases`, `#/cases/<caseId>`.

## Part 3: finishing touches

- A Help dialog (a "?" button in the top bar): what each mode does in one line each, and the mouse, touch and
  keyboard controls.
- A fullscreen button for presenting.
- `README.md`: what the project is, how to run it locally (`npm install`, `npm run dev`), how to build
  (`npm run build`), the project layout in a few lines, and the credits from DESIGN.md section 9.

## Boundaries

- You may create and edit: `src/features/listen/`, `src/features/cases/`, `src/data/cases.ts`,
  `src/data/cases.test.ts`, `README.md`, the mode registry and shared app files under `src/app/` where wiring is
  needed, and small, documented extensions to `src/features/heartbeat/` and `src/engine/` where reuse needs them.
- Do not touch: the rest of `src/data/`, `public/models/`, `source-models/`, `tools/`, `docs/`, `package.json`,
  `package-lock.json`.
- No network, no new packages, no audio or image files, no external requests at runtime. Do not commit.
- Do not regress the existing modes.

## Proof

`npm run check` must pass. Do not weaken a check to make it pass.

## Report back

1. What you built, file by file, and the main design choices.
2. Exactly what you ran and the results.
3. Everything you could not verify without a browser or speakers, so a reviewer can check each one.
4. For the case content: every claim you were less than fully confident in.
