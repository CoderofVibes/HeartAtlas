// The canonical list of every structure in Heart Atlas: ids, display names, categories and how each is shown.
// Mesh ids are exactly the node names in public/models/heart.glb (checked by catalog.test.ts).
// Detailed write-ups live in structures.ts, keyed by the same ids.
import type { CatalogEntry, StructureCategory } from "./types";

const mesh = (id: string, name: string, category: StructureCategory, extra: Partial<CatalogEntry> = {}): CatalogEntry =>
  ({ id, name, category, kind: "mesh", meshes: [id], ...extra });
const schematic = (id: string, name: string, category: "conduction" | "nerve", extra: Partial<CatalogEntry> = {}): CatalogEntry =>
  ({ id, name, category, kind: "schematic", meshes: [], ...extra });
const landmark = (id: string, name: string, anchor: NonNullable<CatalogEntry["anchor"]>, extra: Partial<CatalogEntry> = {}): CatalogEntry =>
  ({ id, name, category: "landmark", kind: "landmark", meshes: [], anchor, ...extra });

export const CATALOG: CatalogEntry[] = [
  // Chambers and septum
  mesh("right_cardiac_atrium", "Right atrium", "chamber", { abbr: "RA" }),
  mesh("right_ventricle", "Right ventricle", "chamber", { abbr: "RV" }),
  mesh("left_cardiac_atrium", "Left atrium", "chamber", { abbr: "LA" }),
  mesh("left_ventricle", "Left ventricle", "chamber", { abbr: "LV" }),
  mesh("interventricular_septum", "Interventricular septum", "septum", { abbr: "IVS", internal: true }),

  // Valves
  mesh("tricuspid_valve", "Tricuspid valve", "valve", { abbr: "TV", internal: true }),
  mesh("pulmonary_valve", "Pulmonary valve", "valve", { abbr: "PV", internal: true }),
  mesh("mitral_valve", "Mitral valve", "valve", { abbr: "MV", internal: true }),
  mesh("aortic_valve", "Aortic valve", "valve", { abbr: "AV", internal: true }),

  // Papillary muscles (right ventricle: anterior, posterior, septal; left ventricle: anterolateral, posteromedial)
  mesh("papillary_muscle_of_heart_ant", "Anterior papillary muscle (right ventricle)", "papillary", { internal: true }),
  mesh("papillary_muscle_of_heart_pos", "Posterior papillary muscle (right ventricle)", "papillary", { internal: true }),
  mesh("papillary_muscle_of_heart_med", "Septal papillary muscle (right ventricle)", "papillary", { internal: true }),
  mesh("papillary_muscle_of_heart_antlat", "Anterolateral papillary muscle (left ventricle)", "papillary", { internal: true }),
  mesh("papillary_muscle_of_heart_posmed", "Posteromedial papillary muscle (left ventricle)", "papillary", { internal: true }),

  // Great arteries
  mesh("ascending_aorta", "Ascending aorta", "great-artery"),
  mesh("aortic_arch", "Aortic arch", "great-artery"),
  mesh("descending_aorta_a", "Descending thoracic aorta", "great-artery"),
  mesh("brachiocephalic_artery_a", "Brachiocephalic trunk", "great-artery"),
  mesh("left_common_carotid_artery_a", "Left common carotid artery", "great-artery"),
  mesh("left_subclavian_artery_a", "Left subclavian artery", "great-artery"),
  mesh("pulmonary_trunk", "Pulmonary trunk", "great-artery"),
  mesh("pulmonary_artery_L", "Left pulmonary artery", "great-artery", { abbr: "LPA" }),
  mesh("pulmonary_artery_R", "Right pulmonary artery", "great-artery", { abbr: "RPA" }),

  // Great veins
  mesh("superior_vena_cava", "Superior vena cava", "great-vein", { abbr: "SVC" }),
  mesh("inferior_vena_cava_a", "Inferior vena cava", "great-vein", { abbr: "IVC" }),
  mesh("pulmonary_vein_R_sup", "Right superior pulmonary vein", "great-vein"),
  mesh("pulmonary_vein_R_inf", "Right inferior pulmonary vein", "great-vein"),
  mesh("pulmonary_vein_L_sup", "Left superior pulmonary vein", "great-vein"),
  mesh("pulmonary_vein_L_inf", "Left inferior pulmonary vein", "great-vein"),

  // Coronary arteries
  mesh("left_coronary_artery", "Left main coronary artery", "coronary-artery", { abbr: "LMCA" }),
  mesh("left_anterior_descending_artery", "Left anterior descending artery", "coronary-artery", { abbr: "LAD" }),
  mesh("diagonal_branch_of_left_anterior_descending_artery", "Diagonal branch", "coronary-artery", { abbr: "D1" }),
  mesh("left_circumflex_artery", "Left circumflex artery", "coronary-artery", { abbr: "LCx" }),
  mesh("left_marginal_branch", "Obtuse marginal branch", "coronary-artery", { abbr: "OM" }),
  mesh("posterior_left_ventricular_branch", "Posterior left ventricular branch", "coronary-artery"),
  mesh("left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery", "Posterior descending artery", "coronary-artery", { abbr: "PDA" }),
  mesh("right_coronary_artery", "Right coronary artery", "coronary-artery", { abbr: "RCA" }),
  mesh("right_marginal_artery", "Acute marginal branch", "coronary-artery"),

  // Coronary veins
  mesh("coronary_sinus", "Coronary sinus", "coronary-vein"),
  mesh("great_cardiac_vein", "Great cardiac vein", "coronary-vein"),
  mesh("middle_cardiac_vein", "Middle cardiac vein", "coronary-vein"),
  mesh("small_cardiac_vein", "Small cardiac vein", "coronary-vein"),
  mesh("anterior_cardiac_vein", "Anterior cardiac veins", "coronary-vein"),
  mesh("left_marginal_vein", "Left marginal vein", "coronary-vein"),
  mesh("posterior_vein_of_left_ventricle", "Posterior vein of the left ventricle", "coronary-vein"),
  mesh("oblique_vein_of_left_atrium", "Oblique vein of the left atrium", "coronary-vein"),

  // Conduction system (schematic: drawn by the app, not part of the scanned model)
  schematic("sinoatrial_node", "Sinoatrial node", "conduction", { abbr: "SA node" }),
  schematic("internodal_pathways", "Internodal pathways", "conduction", { internal: true }),
  schematic("bachmann_bundle", "Bachmann's bundle", "conduction"),
  schematic("atrioventricular_node", "Atrioventricular node", "conduction", { abbr: "AV node", internal: true }),
  schematic("bundle_of_his", "Bundle of His", "conduction", { internal: true }),
  schematic("right_bundle_branch", "Right bundle branch", "conduction", { abbr: "RBB", internal: true }),
  schematic("left_bundle_branch", "Left bundle branch", "conduction", { abbr: "LBB", internal: true }),
  schematic("left_anterior_fascicle", "Left anterior fascicle", "conduction", { internal: true }),
  schematic("left_posterior_fascicle", "Left posterior fascicle", "conduction", { internal: true }),
  schematic("purkinje_fibers", "Purkinje fibers", "conduction", { internal: true }),

  // Autonomic nerves (schematic)
  schematic("vagus_cardiac_branches", "Vagus nerve (cardiac branches)", "nerve"),
  schematic("sympathetic_cardiac_nerves", "Sympathetic cardiac nerves", "nerve"),
  schematic("cardiac_plexus", "Cardiac plexus", "nerve"),

  // Landmarks (labeled pins). dir uses anatomical axes: +X patient's left, +Y superior, +Z anterior.
  landmark("cardiac_apex", "Cardiac apex", { structureId: "left_ventricle", dir: [0.75, -0.6, 0.3] }),
  landmark("left_atrial_appendage", "Left atrial appendage", { structureId: "left_cardiac_atrium", dir: [0.7, 0.3, 0.65] }, { abbr: "LAA" }),
  landmark("right_atrial_appendage", "Right atrial appendage", { structureId: "right_cardiac_atrium", dir: [0.2, 0.6, 0.75] }),
  landmark("fossa_ovalis", "Fossa ovalis and interatrial septum", { structureId: "right_cardiac_atrium", dir: [0.8, 0.1, -0.6] }, { internal: true }),
  landmark("aortic_root", "Aortic root and sinuses of Valsalva", { structureId: "ascending_aorta", t: 0.05 }),
  landmark("ligamentum_arteriosum", "Ligamentum arteriosum", { structureId: "pulmonary_artery_L", t: 0.1 }),
  landmark("chordae_tendineae", "Chordae tendineae", { structureId: "papillary_muscle_of_heart_antlat", dir: [-0.5, 0.8, -0.2] }, { internal: true }),
  landmark("moderator_band", "Moderator band", { structureId: "papillary_muscle_of_heart_ant", dir: [-0.3, 0.1, -0.9] }, { internal: true }),
  landmark("heart_wall_layers", "Heart wall: endocardium, myocardium, epicardium", { structureId: "left_ventricle", dir: [0.9, 0.2, -0.3] }),
  landmark("pericardium", "Pericardium", { structureId: "right_ventricle", dir: [0.1, -0.2, 1] }),
];

export const CATALOG_BY_ID: Record<string, CatalogEntry> = Object.fromEntries(CATALOG.map((e) => [e.id, e]));

/** Browser groups, in display order. */
export const CATEGORY_LABELS: Record<StructureCategory, string> = {
  "chamber": "Chambers",
  "septum": "Septum",
  "valve": "Valves",
  "papillary": "Papillary muscles",
  "great-artery": "Great arteries",
  "great-vein": "Great veins",
  "coronary-artery": "Coronary arteries",
  "coronary-vein": "Coronary veins",
  "conduction": "Conduction system",
  "nerve": "Autonomic nerves",
  "landmark": "Landmarks",
};
export const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS) as StructureCategory[];
