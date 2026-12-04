import type { JourneyStop } from "./types";

// Saturation describes the surrounding blood. Pressures are resting adult examples at sea level.
const mixedVenous = "Mixed venous blood about 75% (typical range 65–80%)";
const arterial = "About 98% (typical range 95–100% at sea level)";
const pulmonaryPressure = "Pulmonary artery about 25/10 mmHg (systolic/diastolic)";
const systemicPressure = "Aorta about 120/80 mmHg (systolic/diastolic)";

export const JOURNEY: JourneyStop[] = [
  {
    id: "superior-caval-return", structureId: "superior_vena_cava", title: "Return from the upper body",
    narration: "You descend through the superior vena cava carrying hemoglobin that released oxygen to the upper body. At the right atrium, the inferior vena cava brings blood from below the diaphragm and the coronary sinus returns blood from the heart muscle.",
    oxygenation: "deoxygenated", pressure: "Central venous pressure about 2–6 mmHg", saturation: "Upper-body venous blood about 70%, varying with oxygen extraction",
  },
  {
    id: "right-atrial-inflow", structureId: "right_cardiac_atrium", title: "Enter the right atrium",
    narration: "You drift into a low-pressure reservoir where the caval and coronary streams begin to mix. As the right ventricle relaxes, the pressure ahead of you falls below atrial pressure.",
    oxygenation: "deoxygenated", pressure: "Right atrial mean 2–6 mmHg", saturation: "About 70–75% in this example, with local variation as venous streams mix",
  },
  {
    id: "tricuspid-inflow", structureId: "tricuspid_valve", title: "Pass between the tricuspid leaflets",
    narration: "You pass between the open tricuspid leaflets during diastole. A small pressure difference is enough to carry you forward through the wide orifice.",
    oxygenation: "deoxygenated", pressure: "Right atrial mean 2–6 mmHg, with a small forward gradient during filling", saturation: "About 70–75% in the inflow stream",
  },
  {
    id: "right-ventricular-ejection", structureId: "right_ventricle", title: "Turn toward the pulmonary outflow tract",
    narration: "You sweep past muscular ridges into the smooth outflow tract. The tricuspid leaflets meet behind you as the ventricle contracts and raises the pressure around you.",
    oxygenation: "deoxygenated", pressure: "RV systolic 15–30 mmHg, end-diastolic 2–8 mmHg", saturation: mixedVenous,
  },
  {
    id: "pulmonary-valve", structureId: "pulmonary_valve", title: "Cross the pulmonary valve",
    narration: "When right ventricular pressure overtakes pulmonary arterial pressure, the three cusps open. You ride the systolic stream between them.",
    oxygenation: "deoxygenated", pressure: "RV and pulmonary artery nearly equal during ejection, peak about 25 mmHg", saturation: mixedVenous,
  },
  {
    id: "pulmonary-trunk", structureId: "pulmonary_trunk", title: "Reach the pulmonary bifurcation",
    narration: "You rise in front of the aortic root as the elastic pulmonary trunk expands. You approach the fork beneath the aortic arch.",
    oxygenation: "deoxygenated", pressure: pulmonaryPressure, saturation: mixedVenous,
  },
  {
    id: "right-pulmonary-artery", structureId: "pulmonary_artery_R", title: "Travel to the right lung",
    narration: "You turn right and pass behind the ascending aorta and superior vena cava. You follow progressively smaller arterial branches toward the right upper lobe.",
    oxygenation: "deoxygenated", pressure: pulmonaryPressure, saturation: mixedVenous,
  },
  {
    // Off-model title card. The required catalog ID anchors the departure for the lung passage.
    id: "alveolar-exchange", structureId: "pulmonary_artery_R", offModel: true, title: "Exchange gases in the lung",
    narration: "You squeeze through a capillary beside an air-filled alveolus. Carbon dioxide diffuses from blood into alveolar gas while oxygen diffuses the other way and binds to your hemoglobin.",
    oxygenation: "oxygenated", pressure: "Pulmonary capillary blood pressure about 10 mmHg at rest", saturation: "Rises from about 75% at entry to 97–100% at the oxygenated end",
  },
  {
    id: "right-superior-pulmonary-vein", structureId: "pulmonary_vein_R_sup", title: "Return from the right upper lobe",
    narration: "You leave the capillary bed through a venule and join the right superior pulmonary vein. You pass behind the superior vena cava again, now on your way to the left atrium.",
    oxygenation: "oxygenated", pressure: "Pulmonary venous pressure near left atrial mean, about 6–12 mmHg", saturation: arterial,
  },
  {
    id: "left-atrial-reservoir", structureId: "left_cardiac_atrium", title: "Arrive at the back of the heart",
    narration: "You enter the smooth posterior left atrium as blood from the other pulmonary veins converges. Ahead, the mitral leaflets open as ventricular pressure falls below atrial pressure.",
    oxygenation: "oxygenated", pressure: "Left atrial mean 6–12 mmHg", saturation: arterial,
  },
  {
    id: "mitral-inflow", structureId: "mitral_valve", title: "Cross the mitral valve",
    narration: "You pass between the anterior and posterior mitral leaflets during diastole. Chordae stretch from their undersides toward the papillary muscles below you.",
    oxygenation: "oxygenated", pressure: "Left atrial mean 6–12 mmHg, mean transmitral gradient usually below 2 mmHg at rest", saturation: arterial,
  },
  {
    id: "left-ventricular-ejection", structureId: "left_ventricle", title: "Enter the systemic pump",
    narration: "You turn toward the outflow tract beside the anterior mitral leaflet. The thick ventricular wall contracts around you, closing the mitral valve and building enough pressure to open the aortic valve.",
    oxygenation: "oxygenated", pressure: "LV about 120 mmHg peak systolic and 5–12 mmHg end-diastolic", saturation: arterial,
  },
  {
    id: "aortic-ejection", structureId: "aortic_valve", title: "Pass through the aortic cusps",
    narration: "You cross the open valve as ventricular pressure edges above aortic pressure. Behind you, the three cusps will meet when ejection ends.",
    oxygenation: "oxygenated", pressure: "LV and aorta nearly equal during ejection, peak about 120 mmHg", saturation: arterial,
  },
  {
    id: "ascending-aorta", structureId: "ascending_aorta", title: "Pass the coronary origins",
    narration: "You pass the first two arterial branches at the aortic root, where the right and left coronary ostia open from their sinuses. You stay in the main stream as it rises through the ascending aorta.",
    oxygenation: "oxygenated", pressure: systemicPressure, saturation: arterial,
  },
  {
    id: "arch", structureId: "aortic_arch", title: "Round the aortic arch",
    narration: "You curve backward above the left lung root. The brachiocephalic trunk, left common carotid artery and left subclavian artery branch in turn toward the head, neck and arms as you continue around the arch.",
    oxygenation: "oxygenated", pressure: systemicPressure, saturation: arterial,
  },
  {
    id: "descending-aorta", structureId: "descending_aorta_a", title: "Descend toward the systemic tissues",
    narration: "You turn down the left side of the vertebral column in the descending thoracic aorta. Beyond this segment, you can enter a systemic branch and deliver oxygen where it is consumed.",
    oxygenation: "oxygenated", pressure: systemicPressure, saturation: arterial,
  },
];
