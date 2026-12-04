import type { StructureContent } from "../types";
import { fact, flow } from "./common";

export const chambers: StructureContent[] = [
  {
    id: "right_cardiac_atrium",
    summary: "Systemic and coronary venous blood meet in the right atrium before crossing the tricuspid valve.",
    anatomy: [
      "The right atrium forms the right cardiac border. The superior and inferior venae cavae open into its smooth posterior portion. The coronary sinus opens between the inferior caval orifice and the septal tricuspid leaflet.",
      "The terminal crest separates the smooth wall, derived from the sinus venosus, from the ridged pectinate muscles of the anterior wall and appendage. The oval fossa is visible on the septal wall. The sinus node lies near the upper end of the crest.",
    ],
    function: ["The atrium stores venous return during ventricular systole, conducts it into the relaxing ventricle, then contracts to complete filling. These events generate pressure waves transmitted to the jugular veins."],
    bloodFlow: flow("deoxygenated", ["superior_vena_cava", "inferior_vena_cava_a", "coronary_sinus", "anterior_cardiac_vein"], ["tricuspid_valve"], "Minute intramyocardial veins, the smallest cardiac veins, also empty directly into the chamber."),
    supply: {
      arterial: "Predominantly right coronary atrial branches.",
      venous: "Small atrial veins drain directly or through the coronary venous system.",
      innervation: "Sympathetic and vagal fibers reach the atrium through the cardiac plexus.",
    },
    facts: [
      fact("Mean pressure", "2–6 mmHg at rest"),
      fact("a wave", "Atrial contraction just before ventricular systole"),
      fact("v wave", "Venous filling against the closed tricuspid valve"),
      fact("y descent", "Emptying after the tricuspid valve opens"),
      fact("Major venous inlets", "Two caval openings and one coronary sinus opening"),
    ],
    clinical: [
      "An absent organized jugular a wave supports atrial fibrillation because coordinated atrial contraction is lost.",
      "Intermittent cannon a waves occur when the atrium contracts against a closed tricuspid valve during atrioventricular dissociation.",
      "Elevated mean right atrial pressure distends the neck veins and transmits congestion to the liver.",
      "Typical atrial flutter circulates around the tricuspid annulus. The strip of atrium between the annulus and inferior vena cava is an ablation target.",
    ],
    examAndImaging: [
      "Inspect the right internal jugular venous pulsation with the torso elevated to estimate right atrial pressure.",
      "An apical four-chamber view shows the atrium above the tricuspid valve. A subcostal view aligns the beam across the interatrial septum.",
    ],
    related: ["superior_vena_cava", "coronary_sinus", "fossa_ovalis", "tricuspid_valve", "sinoatrial_node"],
    sourceIds: ["moore", "guyton", "bates", "braunwald", "nhlbi-heart"],
  },
  {
    id: "right_ventricle",
    summary: "The right ventricle drives blood through the low-resistance pulmonary circuit. It forms most of the heart’s anterior surface.",
    anatomy: [
      "The trabeculated inlet wraps around the left ventricle in a crescent. Coarse muscular ridges and the moderator band distinguish the right ventricular cavity. Chordae link its tricuspid leaflets to papillary muscles or directly to the septum.",
      "A muscular crest separates the inlet from the smooth infundibulum, the funnel leading superiorly to the pulmonary valve. The free wall lies immediately behind the sternum.",
    ],
    function: ["Free-wall motion toward the septum and longitudinal shortening eject a stroke volume comparable to the left ventricle’s at a much lower pressure."],
    bloodFlow: flow("deoxygenated", ["tricuspid_valve"], ["pulmonary_valve"]),
    supply: {
      arterial: "Right coronary branches supply most of the free wall. The LAD supplies the anterior septum.",
      venous: "Anterior cardiac veins drain directly to the right atrium. Other veins reach the coronary sinus.",
      innervation: "Cardiac plexus sympathetic fibers increase contractility.",
    },
    facts: [
      fact("Peak systolic pressure", "15–30 mmHg"),
      fact("End-diastolic pressure", "2–8 mmHg"),
      fact("Free-wall thickness", "About 2–5 mm at end-diastole"),
      fact("Normal outflow", "Essentially the same systolic pressure as the pulmonary artery across a healthy open valve"),
      fact("Longitudinal motion", "Tricuspid annular plane systolic excursion above 17 mm generally indicates preserved longitudinal shortening in adults"),
    ],
    clinical: [
      "Acute pulmonary embolism abruptly raises outflow resistance. The thin free wall dilates, and the septum can shift toward the left ventricle, reducing systemic output.",
      "An inferior infarct extending into the right ventricle may cause hypotension and elevated jugular pressure with clear lungs because less blood reaches the left heart.",
      "Chronic pulmonary hypertension increases wall thickness and can produce a sustained left parasternal heave.",
      "Severe tricuspid regurgitation returns part of each stroke volume to the atrium, dilating the right-sided chambers.",
    ],
    examAndImaging: [
      "In an RV-focused apical four-chamber view, follow the lateral tricuspid annulus in systole to measure longitudinal excursion.",
      "Right-sided lead V4R may show ST elevation in acute right ventricular infarction.",
    ],
    related: ["tricuspid_valve", "moderator_band", "pulmonary_valve", "interventricular_septum", "right_coronary_artery"],
    sourceIds: ["grays", "otto", "ase-chambers", "guyton", "lilly"],
  },
  {
    id: "left_cardiac_atrium",
    summary: "Returning pulmonary venous blood fills this posterior chamber immediately anterior to the esophagus.",
    anatomy: [
      "The largely smooth left atrium forms most of the base of the heart. Pulmonary veins enter its posterior wall. Its narrow, muscular appendage projects anteriorly beside the pulmonary trunk and contains most of the atrium’s pectinate muscles.",
      "The floor leads to the mitral orifice. On the septal side, the thin flap derived from the embryonic primary atrial septum covers the former fetal interatrial opening.",
    ],
    function: ["During ventricular systole the atrium acts as a reservoir. Early in diastole it channels pulmonary venous flow through the mitral valve. Its final contraction adds filling volume, especially when the ventricle is stiff."],
    bloodFlow: flow("oxygenated", ["pulmonary_vein_R_sup", "pulmonary_vein_R_inf", "pulmonary_vein_L_sup", "pulmonary_vein_L_inf"], ["mitral_valve"]),
    supply: {
      arterial: "Atrial branches arise mainly from the circumflex, with variable right coronary contributions.",
      venous: "Atrial veins drain into the coronary venous system and directly into cardiac chambers.",
      innervation: "Vagal and sympathetic fibers enter through the cardiac plexus and around the pulmonary veins.",
    },
    facts: [
      fact("Mean pressure", "About 6–12 mmHg at rest"),
      fact("Pulmonary venous inlets", "Usually four separate ostia"),
      fact("Upper reference limit for volume", "34 mL/m² by adult two-dimensional biplane echo at ventricular end-systole"),
      fact("v wave", "Peaks near the end of ventricular systole"),
      fact("Resting oxygen saturation", "About 95–100% in healthy adults at sea level"),
    ],
    clinical: [
      "Mitral stenosis elevates upstream pressure, which can cause pulmonary congestion and atrial dilation.",
      "A dilated atrium favors atrial fibrillation. Stasis in its appendage promotes thrombus that can embolize to the brain.",
      "Acute mitral regurgitation forces blood into a relatively noncompliant atrium during systole and can generate tall v waves and pulmonary edema.",
      "Myocardial sleeves at the pulmonary vein ostia can generate ectopic beats that initiate atrial fibrillation.",
    ],
    examAndImaging: [
      "Transesophageal echocardiography places the transducer close to the posterior atrium and resolves the appendage for thrombus assessment.",
      "In an appropriate lung zone, a properly wedged pulmonary artery catheter estimates mean left atrial pressure at end expiration.",
    ],
    related: ["left_atrial_appendage", "mitral_valve", "pulmonary_vein_L_sup", "fossa_ovalis"],
    sourceIds: ["moore", "otto", "ase-chambers", "braunwald", "langman"],
  },
  {
    id: "left_ventricle",
    summary: "The thick-walled left ventricle forms the apex and supplies the systemic circulation.",
    anatomy: [
      "The left ventricular cavity is roughly circular in short axis. Fine trabeculae line the inflow region. Two papillary muscle groups tether both mitral leaflets. The septum and anterior mitral leaflet border the smooth outflow tract beneath the aortic valve.",
      "The free wall forms the left border and much of the diaphragmatic surface. Myocardial fibers change orientation through the wall, producing longitudinal shortening, wall thickening and torsion during ejection.",
    ],
    function: ["Relaxation allows filling at low atrial pressure. Once ventricular pressure exceeds aortic diastolic pressure, the aortic valve opens. Stroke volume is the difference between end-diastolic and end-systolic volumes."],
    bloodFlow: flow("oxygenated", ["mitral_valve"], ["aortic_valve"]),
    supply: {
      arterial: "LAD, circumflex and dominant coronary branches supply the anterior, lateral and inferior territories.",
      venous: "Great, middle and posterior cardiac veins return blood through the coronary sinus.",
      innervation: "Sympathetic cardiac fibers increase contractility and speed relaxation.",
    },
    facts: [
      fact("Peak systolic pressure", "About 90–140 mmHg at rest"),
      fact("End-diastolic pressure", "About 5–12 mmHg"),
      fact("End-diastolic volume index", "About 29–61 mL/m² in women and 34–74 mL/m² in men by adult two-dimensional biplane echo"),
      fact("Resting stroke volume", "About 60–100 mL/beat in adults, depending on body size and loading"),
      fact("Ejection fraction", "Roughly 55–70% in healthy adults"),
      fact("Posterior wall thickness", "About 6–10 mm at end-diastole on adult echo"),
      fact("Cardiac output", "About 4–8 L/min at rest"),
    ],
    clinical: [
      "Chronic systemic hypertension increases afterload. Concentric hypertrophy helps limit wall stress but impairs filling.",
      "A dilated, poorly contracting ventricle leaves more blood behind after systole and may displace the apical impulse laterally.",
      "Rising end-diastolic pressure transmits backward to the pulmonary veins and can cause orthopnea even with a preserved ejection fraction.",
      "An akinetic apex after infarction favors mural thrombus, a potential source of systemic emboli.",
    ],
    examAndImaging: [
      "Trace endocardial borders in nonforeshortened apical four- and two-chamber views at end-diastole and end-systole to calculate biplane ejection fraction.",
      "Palpate the apical impulse near the left fifth intercostal space. A sustained impulse suggests pressure loading.",
    ],
    related: ["cardiac_apex", "mitral_valve", "aortic_valve", "left_anterior_descending_artery", "interventricular_septum"],
    sourceIds: ["guyton", "otto", "ase-chambers", "lilly", "bates"],
  },
  {
    id: "interventricular_septum",
    summary: "The shared ventricular wall contributes to both pumps and carries the bundle branches.",
    anatomy: [
      "Most of the septum is thick muscle that normally bows toward the lower-pressure right ventricle. A small membranous portion lies beneath the aortic root beside the septal tricuspid leaflet.",
      "The lower insertion of the tricuspid valve places part of the membranous septum between the left ventricle and right atrium. The atrioventricular conduction bundle runs close to the junction of the muscular and membranous portions.",
    ],
    function: ["The septum separates the pulmonary and systemic pressure circuits. Its contraction contributes to ejection from both ventricles, so a pressure or volume load on one side can compromise filling on the other."],
    supply: {
      arterial: "LAD septal perforators supply roughly the anterior two-thirds. Posterior descending perforators supply the posterior third.",
      venous: "Septal veins reach the great and middle cardiac veins or drain directly into the chambers.",
      innervation: "Sympathetic fibers modulate septal contraction. Bundle branches distribute ventricular excitation.",
    },
    facts: [
      fact("Adult basal thickness", "About 6–10 mm at end-diastole on echo"),
      fact("Tissue components", "One muscular portion and one small membranous portion"),
      fact("Normal early activation", "Left to right across the septum"),
      fact("Normal systolic contour", "Convex toward the right ventricle in short axis"),
      fact("Restrictive defect", "A large LV-to-RV systolic pressure difference produces a fast left-to-right jet"),
    ],
    clinical: [
      "A small restrictive ventricular septal defect can produce a loud holosystolic murmur because the pressure gradient drives a high-velocity jet.",
      "Infarcted septal muscle can rupture, abruptly shunting blood into the right ventricle and causing shock.",
      "Repair of a perimembranous defect can injure the nearby atrioventricular bundle and cause complete heart block.",
      "Basal septal hypertrophy can narrow the left ventricular outflow tract and promote systolic anterior motion of the mitral valve.",
    ],
    examAndImaging: [
      "Use color Doppler across the septum in multiple views to localize a shunt. A left-to-right defect produces an oxygen saturation step-up from right atrium to right ventricle on catheterization.",
      "Septal flattening on parasternal short-axis echo suggests right ventricular pressure loading in systole or volume loading predominantly in diastole.",
    ],
    related: ["bundle_of_his", "left_anterior_descending_artery", "left_ventricle", "right_ventricle", "aortic_root"],
    sourceIds: ["moore", "otto", "lilly"],
  },
];
