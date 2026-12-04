import type { StructureContent } from "../types";
import { fact, flow } from "./common";

export const greatVeins: StructureContent[] = [
  {
    id: "superior_vena_cava",
    summary: "The superior vena cava is a short, valveless conduit from the upper body to the right atrium.",
    anatomy: [
      "The right and left brachiocephalic veins unite behind the right first costal cartilage. The cava descends to the right of the ascending aorta, receives the arch of the azygos vein and enters the superior aspect of the right atrium.",
      "The right phrenic nerve descends along its lateral side. The lower caval segment lies within the pericardium, and the sinus node lies near the anterolateral cavoatrial junction.",
    ],
    function: ["Upper-body venous return flows down a small pressure gradient to the atrium. Changes in intrathoracic and atrial pressure are transmitted toward the neck veins."],
    bloodFlow: flow("deoxygenated", [], ["right_cardiac_atrium"], "The brachiocephalic and azygos veins return blood from the head, neck, upper limbs and thorax."),
    facts: [
      fact("Typical adult length", "About 6–8 cm"),
      fact("Principal roots", "Two brachiocephalic veins"),
      fact("Terminal valve", "Usually absent"),
      fact("Central venous pressure", "Near mean right atrial pressure, about 2–6 mmHg at rest"),
      fact("Oxygen sampling", "Central venous blood here samples the upper body. Full mixed venous saturation is measured in the pulmonary artery."),
    ],
    clinical: [
      "Mediastinal tumor or thrombosis can obstruct return, causing facial plethora, neck vein distention and upper-extremity edema.",
      "With chronic obstruction, collateral veins enlarge. The azygos entry level helps determine the direction blood takes around the obstruction.",
      "Thrombosis around a central catheter or pacing lead can narrow the lumen and impair drainage.",
      "A persistent left superior vena cava commonly drains into an enlarged coronary sinus, changing the course of a catheter inserted from the left.",
    ],
    examAndImaging: [
      "Chest CT with venous contrast can show the level of obstruction and collateral channels.",
      "A transesophageal bicaval view shows the superior caval entry, atrial septum and inferior caval entry in one plane.",
    ],
    related: ["right_cardiac_atrium", "sinoatrial_node", "inferior_vena_cava_a", "coronary_sinus"],
    sourceIds: ["moore", "otto", "braunwald", "guyton"],
  },
  {
    id: "inferior_vena_cava_a",
    summary: "The inferior vena cava returns lower-body blood to the inferior right atrium.",
    anatomy: [
      "The common iliac veins unite in the abdomen to form the cava. It ascends to the right of the aorta, receives renal and hepatic return, and crosses the diaphragm’s central tendon just before entering the right atrium.",
      "A variable endocardial fold at its atrial opening, the valve of the inferior vena cava (Eustachian valve), directed fetal blood toward the foramen ovale. It has little valvular function in adults.",
    ],
    function: ["This highly compliant vein conveys blood from the abdomen, pelvis and lower limbs. In a spontaneously breathing adult, inspiration normally increases forward flow and reduces the caliber of its upper abdominal segment."],
    bloodFlow: flow("deoxygenated", [], ["right_cardiac_atrium"], "The iliac, renal, hepatic and other systemic tributaries lie outside the model."),
    facts: [
      fact("Common iliac confluence", "Approximately L5"),
      fact("Diaphragmatic opening", "Typically T8"),
      fact("Low right atrial pressure pattern", "IVC diameter at most 2.1 cm and inspiratory collapse greater than 50% with a sniff in a spontaneously breathing adult"),
      fact("Pressure estimate for that pattern", "About 3 mmHg, with a usual estimate range of 0–5 mmHg"),
      fact("Portal blood route", "Hepatic sinusoids to hepatic veins to inferior vena cava"),
    ],
    clinical: [
      "High right atrial pressure commonly dilates the cava and blunts inspiratory collapse, producing systemic venous congestion.",
      "Positive-pressure ventilation changes the respiratory pressure gradient, limiting routine echo estimates of right atrial pressure from caval collapse.",
      "Thrombus from the lower limbs can travel through the cava and right heart to obstruct a pulmonary artery.",
      "Late in pregnancy the supine uterus can compress the cava, reducing right ventricular preload and systemic arterial pressure.",
    ],
    examAndImaging: [
      "From a subcostal long-axis view, measure the intrahepatic cava near the right atrium at end expiration, then observe its response to a sniff.",
      "Hepatic vein Doppler samples the adjacent venous system. Systolic reversal can support severe tricuspid regurgitation.",
    ],
    modelNote: "Only the segment nearest the heart is shown. Most of the inferior vena cava lies below the diaphragm.",
    related: ["right_cardiac_atrium", "tricuspid_valve", "superior_vena_cava", "fossa_ovalis"],
    sourceIds: ["moore", "otto", "guyton", "langman"],
  },
  {
    id: "pulmonary_vein_R_sup",
    summary: "The right superior pulmonary vein normally drains the right upper and middle lobes.",
    anatomy: ["Tributaries from the upper and usually the middle lobe join near the right hilum. The vein passes behind the superior vena cava to the right side of the posterior left atrium."],
    function: ["It returns oxygenated capillary blood to the left atrium down a low pressure gradient."],
    bloodFlow: flow("oxygenated", [], ["left_cardiac_atrium"], "Blood arrives from the right lung’s upper and usually middle lobe capillaries."),
    facts: [
      fact("Usual lobar drainage", "Two lobes, upper and middle"),
      fact("Pulmonary venous saturation", "Approximately 95–100% in healthy adults at sea level"),
    ],
    clinical: [
      "Anomalous connection of a right upper pulmonary vein to the superior vena cava can accompany a superior sinus venosus defect and volume-load the right ventricle.",
      "During right superior pulmonary vein isolation, the nearby right phrenic nerve is vulnerable to thermal injury, which can weaken the diaphragm.",
    ],
    related: ["left_cardiac_atrium", "superior_vena_cava", "pulmonary_artery_R", "pulmonary_vein_R_inf"],
    sourceIds: ["moore", "braunwald", "guyton"],
  },
  {
    id: "pulmonary_vein_R_inf",
    summary: "The right inferior pulmonary vein usually drains the right lower lobe.",
    anatomy: ["Lower-lobe tributaries converge at the inferior part of the right lung root. The short extrapulmonary vein runs medially to a low opening on the posterior right side of the left atrium."],
    function: ["It conducts oxygenated blood from the right lower lobe into the left atrial reservoir."],
    bloodFlow: flow("oxygenated", [], ["left_cardiac_atrium"], "Right lower lobe capillaries drain through venules into this vein."),
    facts: [
      fact("Typical territory", "One lobe, the right lower lobe"),
      fact("Normal destination", "Left atrium, mean pressure about 6–12 mmHg"),
    ],
    clinical: [
      "An anomalous right pulmonary vein descending to the inferior vena cava creates a left-to-right shunt and may produce the curved vascular shadow called the scimitar sign.",
      "Loss of venous outflow from a lower lobe raises capillary pressure locally and can cause focal edema or hemoptysis.",
    ],
    related: ["left_cardiac_atrium", "pulmonary_artery_R", "pulmonary_vein_R_sup", "inferior_vena_cava_a"],
    sourceIds: ["grays", "braunwald", "guyton"],
  },
  {
    id: "pulmonary_vein_L_sup",
    summary: "The left superior pulmonary vein returns blood from the left upper lobe, including the lingula.",
    anatomy: ["It runs from the upper part of the left lung root to the posterosuperior left atrium. An atrial ridge separates its ostium from the anteriorly placed left atrial appendage."],
    function: ["The vein delivers oxygenated upper-lobe blood to the atrium during both ventricular systole and diastole."],
    bloodFlow: flow("oxygenated", [], ["left_cardiac_atrium"], "The left upper lobe and lingular capillaries feed this vein."),
    facts: [
      fact("Usual territory", "One lobe, including its lingular segments"),
      fact("Pulmonary venous saturation", "Approximately 95–100% in healthy adults at sea level"),
    ],
    clinical: [
      "A muscular ridge between the ostium and appendage can resemble a mass on transesophageal echo. Its fixed position helps identify normal tissue.",
      "Atrial muscle extends onto the proximal vein. Firing within these sleeves can trigger atrial fibrillation, motivating electrical isolation around the venous antrum.",
    ],
    related: ["left_cardiac_atrium", "left_atrial_appendage", "pulmonary_artery_L"],
    sourceIds: ["grays", "otto", "braunwald"],
  },
  {
    id: "pulmonary_vein_L_inf",
    summary: "The left inferior pulmonary vein carries left lower lobe blood to the posterior left atrium.",
    anatomy: ["At the left hilum, lower-lobe venous branches converge inferiorly. The vein turns medially and usually enters through a separate opening below the left superior vein."],
    function: ["It carries freshly oxygenated blood from the lower lobe into the left heart."],
    bloodFlow: flow("oxygenated", [], ["left_cardiac_atrium"], "Blood arrives from the capillaries of the left lower lobe."),
    facts: [
      fact("Typical territory", "One lobe, the left lower lobe"),
      fact("Ostial variation", "The left superior and inferior veins may share a common left atrial opening"),
    ],
    clinical: [
      "Ablation injury that narrows the vein can produce exertional dyspnea, localized pulmonary congestion or hemoptysis.",
      "A common left venous trunk changes the anatomy for pulmonary vein isolation. Cross-sectional imaging can delineate the ostia before ablation.",
    ],
    related: ["pulmonary_vein_L_sup", "left_cardiac_atrium", "pulmonary_artery_L"],
    sourceIds: ["grays", "otto", "braunwald"],
  },
];
