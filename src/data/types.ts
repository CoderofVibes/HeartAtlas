// The data contract for Heart Atlas. Content files and the app both build against these types.
// Content is written for Master's-level Physician Assistant students: correct terminology, real numbers with units,
// clinical correlation. US English.

/** snake_case. For mesh structures this is exactly the node name in public/models/heart.glb. */
export type StructureId = string;
export type DiseaseId = string; // kebab-case, e.g. "aortic-stenosis"
export type RhythmId = string; // kebab-case, e.g. "sinus-rhythm"
export type SourceId = string; // kebab-case

export type StructureCategory =
  | "chamber" | "septum" | "valve" | "papillary"
  | "great-artery" | "great-vein" | "coronary-artery" | "coronary-vein"
  | "conduction" | "nerve" | "landmark";

/** How the structure appears in the 3D view. */
export type StructureKind =
  | "mesh" // a real part of the atlas model (heart.glb)
  | "schematic" // drawn by the app as an illustration (conduction system, nerves): not in the scanned model
  | "landmark"; // a labeled pin on or inside the model (for example the fossa ovalis)

/** Anatomical axes of the model: +X = patient's left, +Y = superior, +Z = anterior. Units are metres. */
export type Vec3 = [number, number, number];

/**
 * A point on the model, described anatomically so content authors never need raw coordinates.
 * The app resolves it: start at the centroid of `structureId`, go in direction `dir` (anatomical axes above) to that
 * structure's outer surface. For long structures (vessels) `t` instead picks a point along the centreline:
 * 0 = the end nearest the heart's origin of that vessel (proximal), 1 = the far end (distal).
 */
export interface Anchor {
  structureId: StructureId;
  dir?: Vec3;
  t?: number;
}

export interface CatalogEntry {
  id: StructureId;
  name: string; // display name, sentence case
  abbr?: string; // e.g. "LV", "LAD"
  category: StructureCategory;
  kind: StructureKind;
  /** Node names in heart.glb. One entry for mesh structures, empty for schematic and landmark. */
  meshes: string[];
  /** Landmarks only: where the pin goes. */
  anchor?: Anchor;
  /** True for parts hidden inside the heart until a wall is ghosted or cut away. */
  internal?: boolean;
}

export interface Fact {
  label: string; // "Wall thickness"
  value: string; // "8–12 mm (end-diastole)"
  note?: string;
}

/** Detailed content for one catalog entry. Every catalog id has exactly one StructureContent. */
export interface StructureContent {
  id: StructureId;
  latin?: string; // Terminologia Anatomica name
  aka?: string[]; // synonyms and eponyms
  summary: string; // 1–2 sentences
  anatomy: string[]; // paragraphs: location, relations, surface and internal features
  function: string[]; // paragraphs
  bloodFlow?: {
    receivesFrom: StructureId[];
    sendsTo: StructureId[];
    oxygenation: "oxygenated" | "deoxygenated" | "mixed";
    note?: string;
  };
  supply?: { arterial?: string; venous?: string; innervation?: string };
  facts: Fact[]; // hard numbers with units
  clinical: string[]; // clinical correlations, one idea each
  examAndImaging?: string[]; // physical exam, ECG, echo, cath or CT correlates
  /** Honest note when the model differs from textbook anatomy or the structure is schematic. */
  modelNote?: string;
  related: StructureId[];
  sourceIds: SourceId[];
}

export interface Source {
  id: SourceId;
  citation: string; // author or organisation, title, publisher. No page numbers.
  url?: string; // only stable, well-known URLs. Never invented.
}

// ---------- Blood flow journey ----------

export interface JourneyStop {
  id: string;
  structureId: StructureId;
  title: string;
  narration: string; // 1–3 sentences, second person ("You squeeze through…")
  oxygenation: "oxygenated" | "deoxygenated";
  pressure?: string; // e.g. "RV 15–30 / 2–8 mmHg"
  saturation?: string; // e.g. "SvO2 ≈ 75%"
  /** True for a stop that is outside the model (the lungs): the app shows a title card. */
  offModel?: boolean;
}

// ---------- Rhythms (ECG) ----------

export interface Rhythm {
  id: RhythmId;
  name: string;
  /** Ventricular rate, beats per minute. */
  rate: number;
  /** Atrial rate when it differs from the ventricular rate (flutter, complete heart block). */
  atrialRate?: number;
  regularity: "regular" | "regularly-irregular" | "irregularly-irregular" | "chaotic";
  pWave: "normal" | "absent" | "fibrillatory" | "flutter" | "dissociated" | "retrograde" | "hidden";
  /** ms. null when there is no consistent PR interval. */
  prInterval: number | null;
  /** For Mobitz I: PR lengthens across the cycle from prInterval to this value before a dropped beat. */
  prIntervalMax?: number;
  /**
   * Atrial impulses per repeating group; the last one in each group is not conducted. 4 means 4:3 conduction
   * (4 P waves, 3 QRS), 2 means 2:1. Omit when every atrial impulse conducts or none does.
   */
  conductionRatio?: number;
  /** The lead the strip shows. Default "II". The waveform parameters below describe this lead. */
  lead?: "II" | "V1" | "V3" | "V5" | "V6";
  qrsDuration: number; // ms
  qrsMorphology: "narrow" | "rbbb" | "lbbb" | "delta" | "ventricular" | "fibrillation";
  st: "normal" | "elevation" | "depression" | "diffuse-elevation";
  tWave: "normal" | "inverted" | "peaked" | "flat";
  qtc?: number; // ms
  /** QRS amplitude. "alternans" = beat-to-beat alternation (large pericardial effusion). */
  voltage?: "normal" | "low" | "high" | "alternans";
  /** How the impulse travels, for the 3D conduction animation. */
  conduction: {
    /** Where each impulse starts. */
    origin: "sa-node" | "atrial-ectopic" | "atrial-chaotic" | "atrial-reentry" | "av-node-reentry" | "av-junction" | "ventricular" | "ventricular-chaotic";
    /** Where non-conducted impulses stop: the dropped beats of second-degree block, every atrial impulse in complete block. */
    blockedAt?: StructureId;
    /** Where conducted impulses slow (first-degree block, Mobitz I). */
    delayedAt?: StructureId;
    /** A bundle branch that never conducts (bundle branch block); its side of the ventricles activates late, muscle to muscle. */
    bundleBlock?: StructureId;
    /** True when the impulse also reaches the ventricles early through an accessory pathway (preexcitation). */
    accessoryPathway?: boolean;
  };
  /** How to read this strip, step by step: rate, rhythm, P, PR, QRS, ST/T. */
  interpretation: string[];
}

// ---------- Heart sounds ----------

export type AuscultationSite = "aortic" | "pulmonic" | "erbs-point" | "tricuspid" | "mitral";

export interface Murmur {
  name: string; // "Systolic ejection murmur"
  timing: "systolic" | "diastolic" | "continuous";
  phase: "early" | "mid" | "late" | "holo";
  shape: "crescendo-decrescendo" | "decrescendo" | "crescendo" | "plateau" | "rumble";
  pitch: "low" | "medium" | "high";
  grade: 1 | 2 | 3 | 4 | 5 | 6; // typical Levine grade
  quality?: string; // "harsh", "blowing"
  bestHeardAt: AuscultationSite;
  radiation?: string;
  maneuvers?: string; // effect of Valsalva, squatting, handgrip, inspiration
}

export interface Auscultation {
  /** "absent" when there is no organized ventricular contraction (ventricular fibrillation). */
  s1: "normal" | "loud" | "soft" | "variable" | "absent";
  s2: "normal" | "loud-p2" | "soft" | "soft-a2" | "single" | "wide-split" | "fixed-split" | "paradoxical-split" | "absent";
  extraSounds: Array<"s3" | "s4" | "opening-snap" | "ejection-click" | "midsystolic-click" | "friction-rub" | "pericardial-knock">;
  murmurs: Murmur[];
  description: string; // what the examiner hears, in one or two sentences
}

// ---------- Diseases ----------

export type DiseaseCategory =
  | "coronary" | "heart-failure-cardiomyopathy" | "valvular" | "arrhythmia-conduction"
  | "congenital" | "pericardial-inflammatory" | "vascular";

/** A visual cue the 3D view applies to one structure while a disease is selected. `amount` is 0..1. */
export type VisualChange =
  | { type: "dilate"; amount: number } // chamber or vessel enlarges
  | { type: "hypertrophy"; amount: number } // wall thickens
  | { type: "narrow"; amount: number } // stenosis
  | { type: "ischemia" } // dusky, under-perfused
  | { type: "infarct" } // necrotic
  | { type: "inflamed" }
  | { type: "calcified" }
  | { type: "regurgitant" } // backward jet through a valve
  | { type: "fibrillating" } // quivering, no organised contraction
  | { type: "blocked" } // conduction stops here
  | { type: "hypokinetic" } // moves poorly
  | { type: "congested" }; // engorged from back-pressure

export interface StructureEffect {
  structureId: StructureId;
  /** primary = the lesion is here. secondary = a consequence reaches here. */
  role: "primary" | "secondary";
  severity: 1 | 2 | 3;
  /** What happens to THIS structure in this disease. */
  effect: string;
  /** Symptoms and signs that come from this structure's involvement. */
  symptoms: string[];
  change?: VisualChange;
}

export interface LesionMarker {
  id: string;
  kind: "plaque" | "occlusion" | "thrombus" | "defect" | "shunt" | "vegetation" | "jet" | "block" | "aneurysm" | "tear" | "effusion" | "focus";
  label: string; // short, shown next to the marker
  description: string; // shown in the panel when the marker is clicked
  anchor: Anchor;
  /** For shunts and jets: where the abnormal flow goes. */
  toward?: Anchor;
}

export interface Disease {
  id: DiseaseId;
  name: string;
  abbr?: string;
  aka?: string[];
  category: DiseaseCategory;
  summary: string; // 1–2 sentences
  pathophysiology: string[]; // paragraphs
  etiology: string[]; // causes and risk factors
  symptoms: string[]; // what the patient reports
  signs: string[]; // what the examiner finds
  hemodynamics?: string[]; // pressures, volumes, output
  diagnostics: { test: string; finding: string }[];
  treatment: { category: "lifestyle" | "medication" | "procedure" | "surgery" | "device" | "emergency"; items: string[] }[];
  complications: string[];
  epidemiology?: string;
  pearls: string[]; // high-yield points
  /** Typical presenting vitals, when characteristic. */
  vitals?: { heartRate?: string; bloodPressure?: string; spo2?: string; other?: string };
  affected: StructureEffect[];
  markers: LesionMarker[];
  /** First entry is the default strip. More entries are variants the user can switch between. */
  rhythmIds: RhythmId[];
  auscultation: Auscultation;
  sourceIds: SourceId[];
}

// ---------- Case files ----------

export interface CaseClue {
  kind: "history" | "exam" | "ecg" | "auscultation" | "lab" | "imaging";
  label: string; // button text, e.g. "Listen to the heart"
  detail: string; // revealed text
}

export interface CaseFile {
  id: string;
  title: string; // no spoilers
  difficulty: 1 | 2 | 3;
  presentation: string; // age, sex, chief complaint, brief history
  vitals: { heartRate: string; bloodPressure: string; respiratoryRate: string; spo2: string; temperature: string };
  clues: CaseClue[];
  answerDiseaseId: DiseaseId;
  distractorDiseaseIds: DiseaseId[]; // 3 plausible alternatives
  explanation: string[]; // why the answer is right and each distractor is wrong
  teachingPoints: string[];
}
