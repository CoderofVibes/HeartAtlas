import type { StructureContent } from "../types";
import { fact, flow, pda } from "./common";

export const coronaryVeins: StructureContent[] = [
  {
    id: "coronary_sinus",
    summary: "The coronary sinus collects most myocardial venous return and empties directly into the right atrium.",
    anatomy: [
      "The sinus lies in the posterior atrioventricular groove between the left atrium and ventricle. The great cardiac vein continues into it near the entry of the oblique vein of the left atrium.",
      "Its ostium lies between the inferior vena cava and the septal tricuspid leaflet. A variable crescentic fold, the coronary sinus valve (Thebesian valve), partly covers the opening. The sinus develops largely from the left horn of the sinus venosus.",
    ],
    function: ["It returns oxygen-depleted blood from much of the myocardium to the right atrium. Anterior cardiac veins and small direct chamber veins provide additional routes."],
    bloodFlow: flow("deoxygenated", ["great_cardiac_vein", "middle_cardiac_vein", "small_cardiac_vein", "left_marginal_vein", "posterior_vein_of_left_ventricle", "oblique_vein_of_left_atrium"], ["right_cardiac_atrium"]),
    facts: [
      fact("Usual length", "About 2–4 cm"),
      fact("Resting coronary venous saturation", "Often about 30–40%, reflecting high myocardial oxygen extraction"),
      fact("Right atrial landmark", "Ostium adjacent to the base of the triangle of Koch"),
      fact("Large proximal continuation", "Great cardiac vein"),
      fact("Embryonic origin", "Predominantly the left sinus horn"),
    ],
    clinical: [
      "A persistent left superior vena cava draining into the sinus delivers additional flow and often enlarges it.",
      "The coronary sinus provides transvenous access to a lateral LV vein for a resynchronization pacing lead.",
      "An unroofed coronary sinus communicates with the left atrium and can create an interatrial shunt.",
      "A prominent ostial valve or a sharply angled tributary can obstruct a catheter. The thin venous wall is vulnerable to perforation.",
    ],
    examAndImaging: [
      "A posteriorly angled apical four-chamber echo view shows the sinus in the atrioventricular groove.",
      "Early coronary sinus opacification after agitated saline injection into a left arm vein suggests a persistent left superior vena cava draining there.",
    ],
    related: ["right_cardiac_atrium", "great_cardiac_vein", "middle_cardiac_vein", "oblique_vein_of_left_atrium", "atrioventricular_node"],
    sourceIds: ["moore", "langman", "otto", "guyton", "braunwald"],
  },
  {
    id: "great_cardiac_vein",
    summary: "The great cardiac vein ascends beside the LAD, then turns into the left atrioventricular groove.",
    anatomy: ["Beginning near the apex, it runs in the anterior interventricular groove and curves around the left side of the heart near the circumflex artery. Posteriorly it becomes the coronary sinus."],
    function: ["It collects blood from anterior ventricular and septal territories and conveys it to the sinus."],
    bloodFlow: flow("deoxygenated", [], ["coronary_sinus"], "Myocardial venules and smaller tributaries feed the vein. The left marginal vein may join it or enter the sinus directly."),
    facts: [
      fact("Anterior companion", "Left anterior descending artery"),
      fact("Lateral companion", "Left circumflex artery"),
    ],
    clinical: [
      "In coronary venography, a vessel ascending from the sinus toward the anterior interventricular groove defines the great cardiac vein route.",
      "The great vein can cross over or under adjacent coronary arteries. This relation matters when mapping or delivering energy for an epicardial arrhythmia from within the vein.",
    ],
    related: ["left_anterior_descending_artery", "left_circumflex_artery", "coronary_sinus"],
    sourceIds: ["netter", "moore", "braunwald"],
  },
  {
    id: "middle_cardiac_vein",
    summary: "The middle cardiac vein ascends in the posterior interventricular groove.",
    anatomy: ["It starts near the apex and accompanies the posterior descending artery toward the crux. It usually enters the coronary sinus close to the sinus ostium."],
    function: ["It drains venous blood from the inferior ventricular surfaces and adjoining posterior septum."],
    bloodFlow: flow("deoxygenated", [], ["coronary_sinus"], "Small inferior ventricular and septal veins converge on this channel."),
    facts: [
      fact("Other anatomical name", "Posterior interventricular vein"),
      fact("Companion artery", "Posterior descending artery, regardless of dominance"),
    ],
    clinical: [
      "A catheter entering this vein soon after sinus cannulation courses toward the apex in the posterior groove, which can be recognized on venography.",
      "During ablation near the crux, proximity of the companion coronary artery limits energy delivery from within the vein.",
    ],
    related: [pda, "coronary_sinus", "interventricular_septum"],
    sourceIds: ["moore", "netter", "braunwald"],
  },
  {
    id: "small_cardiac_vein",
    summary: "The small cardiac vein follows the right margin and posterior right atrioventricular groove.",
    anatomy: ["This variable channel accompanies the acute marginal artery or receives a right marginal tributary before coursing beside the RCA. It usually joins the coronary sinus near its right atrial end."],
    function: ["It drains parts of the right atrium and right ventricular free wall."],
    bloodFlow: flow("deoxygenated", [], ["coronary_sinus"], "Small right-sided myocardial veins feed this channel. Its size and termination vary."),
    facts: [
      fact("Usual terminal channel", "Coronary sinus"),
      fact("Groove companion", "Right coronary artery"),
    ],
    clinical: [
      "A small or absent channel on coronary venography may be a normal variant because the right ventricle also drains through anterior cardiac veins.",
      "Its course near the distal sinus matters during instrumentation because a catheter can enter the small tributary and injure its wall.",
    ],
    related: ["right_marginal_artery", "right_coronary_artery", "anterior_cardiac_vein", "coronary_sinus"],
    sourceIds: ["moore", "grays", "braunwald"],
  },
  {
    id: "anterior_cardiac_vein",
    summary: "Several small anterior cardiac veins normally empty directly into the right atrium.",
    anatomy: ["The veins ascend across the anterior right ventricular surface and cross the right atrioventricular groove. Their ostia open separately or through a common channel into the anterior right atrium."],
    function: ["They return part of the right ventricle’s venous effluent directly to the atrium, bypassing the coronary sinus."],
    bloodFlow: flow("deoxygenated", [], ["right_cardiac_atrium"], "Blood arrives from venules in the anterior right ventricular wall."),
    facts: [
      fact("Typical number", "Several small veins with a variable number of ostia"),
      fact("Principal territory", "Anterior right ventricular free wall"),
    ],
    clinical: [
      "A coronary sinus blood sample underrepresents anterior right ventricular venous return because these veins empty separately.",
      "Retrograde cardioplegia delivered through the coronary sinus may protect parts of the right ventricle less effectively because their veins drain directly to the atrium.",
    ],
    modelNote: "The atlas uses the singular mesh name “anterior cardiac vein.” There are usually several anterior cardiac veins.",
    related: ["right_cardiac_atrium", "right_ventricle", "small_cardiac_vein", "coronary_sinus"],
    sourceIds: ["moore", "grays", "braunwald"],
  },
  {
    id: "left_marginal_vein",
    summary: "The left marginal vein ascends along the rounded left ventricular margin.",
    anatomy: ["It accompanies the lateral ventricular arterial branches and turns toward the left atrioventricular groove. It commonly joins the great cardiac vein and can enter the coronary sinus directly, as depicted here."],
    function: ["It drains the lateral left ventricular wall into the coronary venous system."],
    bloodFlow: flow("deoxygenated", [], ["coronary_sinus"], "Lateral ventricular venules feed the marginal vein."),
    facts: [
      fact("Ventricular territory", "Lateral free wall"),
      fact("Neighboring artery", "Obtuse marginal branch of the circumflex"),
    ],
    clinical: [
      "A suitable marginal vein offers a route for a resynchronization lead to stimulate the lateral left ventricle.",
      "Pacing from a lateral venous branch can capture the adjacent left phrenic nerve and cause diaphragmatic twitching.",
    ],
    related: ["left_marginal_branch", "great_cardiac_vein", "coronary_sinus"],
    sourceIds: ["moore", "netter", "braunwald"],
  },
  {
    id: "posterior_vein_of_left_ventricle",
    summary: "A posterior left ventricular vein crosses the free wall toward the coronary sinus.",
    anatomy: ["One or more veins run between the middle cardiac vein in the posterior interventricular groove and the marginal veins on the lateral wall. They open into the sinus along its ventricular side."],
    function: ["These veins drain posterior and inferolateral left ventricular myocardium."],
    bloodFlow: flow("deoxygenated", [], ["coronary_sinus"], "Small intramyocardial venules provide inflow."),
    facts: [
      fact("Usual receiving vessel", "Coronary sinus"),
      fact("Main territory", "Left ventricular free wall lateral to the posterior interventricular groove"),
    ],
    clinical: [
      "A posterolateral tributary can provide a route to a delayed left ventricular region during resynchronization pacing.",
      "A narrow or sharply angulated origin may prevent passage of a pacing lead even when the main coronary sinus is readily accessible.",
    ],
    related: ["coronary_sinus", "middle_cardiac_vein", "posterior_left_ventricular_branch"],
    sourceIds: ["netter", "moore", "braunwald"],
  },
  {
    id: "oblique_vein_of_left_atrium",
    aka: ["Vein of Marshall"],
    summary: "This small embryonic venous remnant descends obliquely over the posterior left atrium.",
    anatomy: ["The oblique vein of the left atrium (vein of Marshall) descends in a fold near the left pulmonary veins and joins the proximal coronary sinus. It is a remnant of the embryonic left-sided caval pathway. Its obliterated superior continuation is the ligament of Marshall."],
    function: ["The patent venous portion carries a small amount of left atrial myocardial venous return."],
    bloodFlow: flow("deoxygenated", [], ["coronary_sinus"], "Small left atrial wall veins provide inflow."),
    facts: [
      fact("Embryonic association", "Regressing left cardinal venous system"),
      fact("Junction", "Near the transition from great cardiac vein to coronary sinus"),
    ],
    clinical: [
      "Nearby myocardial fibers can participate in left atrial arrhythmias and provide electrical connections that bypass a line of ablation.",
      "When the vein can be cannulated from the coronary sinus, targeted ethanol infusion is an adjunct for selected atrial arrhythmia procedures.",
    ],
    related: ["left_cardiac_atrium", "coronary_sinus", "great_cardiac_vein", "pulmonary_vein_L_sup"],
    sourceIds: ["moore", "langman", "braunwald"],
  },
];
