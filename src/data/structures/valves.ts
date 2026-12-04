import type { StructureContent } from "../types";
import { fact, flow } from "./common";

export const valves: StructureContent[] = [
  {
    id: "tricuspid_valve",
    summary: "The tricuspid valve guards the right ventricular inlet. Its septal insertion is closer to the apex than the mitral insertion.",
    anatomy: [
      "Anterior, posterior and septal leaflet groups attach to a nonplanar annulus. The septal leaflet lies beside the membranous septum. Chordae connect the leaflets to right ventricular papillary muscles, with additional attachments directly to the septum.",
      "The septal annulus borders the triangle of Koch, the right atrial region containing the atrioventricular node. The right coronary artery follows the adjacent atrioventricular groove along the free wall.",
    ],
    function: ["When right ventricular pressure falls below atrial pressure, the leaflets part. Rising ventricular pressure brings them together at the start of systole. Papillary tension limits leaflet prolapse."],
    bloodFlow: flow("deoxygenated", ["right_cardiac_atrium"], ["right_ventricle"]),
    supply: {
      arterial: "Small vessels enter near the annulus. Diffusion from chamber blood nourishes much of each leaflet.",
      venous: "Vascularized basal tissue drains toward adjacent annular and myocardial venules.",
      innervation: "Nerve fibers enter at the leaflet base. Closure follows the atrioventricular pressure gradient.",
    },
    facts: [
      fact("Leaflet groups", "Usually three"),
      fact("Normal opening area", "About 7–9 cm² in adults"),
      fact("Significant stenosis", "Mean diastolic gradient of at least 5 mmHg at a normal heart rate"),
      fact("Closure sound", "Tricuspid component of the first heart sound (S1)"),
      fact("Respiratory effect", "Inspiration increases systemic venous return and right-sided flow"),
    ],
    clinical: [
      "Right ventricular dilation pulls the leaflets apart and stretches the annulus, producing functional regurgitation even with intact leaflets.",
      "Systolic regurgitation generates prominent jugular v waves and can make the liver pulsatile.",
      "Vegetations on this valve can shed septic emboli into the pulmonary arteries.",
      "Apical displacement of the septal and posterior leaflets in Ebstein anomaly incorporates part of the ventricle into the functional atrium.",
    ],
    examAndImaging: [
      "Listen at the lower left sternal border for a holosystolic regurgitant murmur that usually grows louder with inspiration.",
      "An apical four-chamber view shows the septal insertion. Doppler can demonstrate systolic hepatic vein flow reversal with severe regurgitation.",
    ],
    related: ["right_cardiac_atrium", "right_ventricle", "papillary_muscle_of_heart_ant", "atrioventricular_node"],
    sourceIds: ["moore", "otto", "bates"],
  },
  {
    id: "pulmonary_valve",
    summary: "The pulmonary valve connects the right ventricular outflow tract to the pulmonary trunk.",
    anatomy: [
      "This semilunar valve lies anterior, superior and leftward relative to the aortic valve. Three pocket-shaped cusps attach at the junction between the infundibulum and the pulmonary root.",
      "Each cusp faces a sinus in the arterial wall. Their thin free margins meet centrally during diastole. Semilunar cusps support themselves through their attachments to the root and have no chordae or papillary muscles.",
    ],
    function: ["The cusps open when right ventricular pressure exceeds pulmonary arterial pressure. Brief reversal of flow at the end of ejection fills the pockets and closes the valve."],
    bloodFlow: flow("deoxygenated", ["right_ventricle"], ["pulmonary_trunk"]),
    supply: {
      arterial: "The thin normal cusps receive nutrients chiefly by diffusion from surrounding blood.",
      venous: "Avascular cusp tissue exchanges solutes directly with blood across its surface.",
      innervation: "Cardiac plexus fibers reach the outflow region. Cusp motion follows the pressure gradient.",
    },
    facts: [
      fact("Cusps", "Three, conventionally anterior, right and left"),
      fact("Downstream pressure", "15–30 mmHg systolic and 4–12 mmHg diastolic at rest"),
      fact("Normal systolic gradient", "Small, with nearly equal peak RV and pulmonary artery systolic pressures"),
      fact("Severe valvar stenosis", "Peak Doppler velocity above 4 m/s"),
      fact("Closure sound", "Pulmonary component of the second heart sound (P2), normally later on inspiration"),
    ],
    clinical: [
      "Congenital commissural fusion causes systolic doming and a high-velocity jet. Chronic obstruction produces right ventricular hypertrophy.",
      "Severe stenosis prolongs right ventricular ejection, delaying P2 and widening the split second sound.",
      "Pulmonary hypertension can dilate the root, producing a high-pitched early diastolic regurgitant murmur.",
      "Residual regurgitation after repair of tetralogy of Fallot volume-loads the right ventricle and can gradually impair its function.",
    ],
    examAndImaging: [
      "A systolic ejection murmur at the upper left sternal border suggests pulmonic outflow obstruction. Assess the timing and intensity of P2.",
      "Image the valve in a parasternal short-axis view at the great vessels. Align continuous-wave Doppler with the jet to estimate the peak gradient.",
    ],
    related: ["right_ventricle", "pulmonary_trunk", "pulmonary_artery_L", "aortic_valve"],
    sourceIds: ["grays", "otto", "bates", "lilly"],
  },
  {
    id: "mitral_valve",
    summary: "Two leaflets seal the left ventricular inlet under systemic pressure.",
    anatomy: [
      "The broad anterior leaflet forms part of the left ventricular outflow tract and shares fibrous continuity with the aortic valve. The posterior leaflet occupies more of the annular circumference and usually has three scallops.",
      "The saddle-shaped annulus changes shape with the cardiac cycle. Both papillary muscle groups send chordae to both leaflets. This arrangement supports the line where the leaflet edges meet.",
    ],
    function: ["The valve opens when left atrial pressure exceeds ventricular pressure. During systole the leaflets meet and the chordae restrain their free edges, directing the stroke volume toward the aorta."],
    bloodFlow: flow("oxygenated", ["left_cardiac_atrium"], ["left_ventricle"]),
    supply: {
      arterial: "Small coronary vessels reach the basal leaflet tissue. Much of the thin leaflet receives nutrients by diffusion.",
      venous: "Venules of the adjacent annular tissue return blood to the local cardiac venous system.",
      innervation: "Autonomic and sensory fibers enter the leaflets near their attachments.",
    },
    facts: [
      fact("Normal orifice area", "About 4–6 cm²"),
      fact("Normal mean gradient", "Usually below 2 mmHg at a normal resting heart rate"),
      fact("Clinically significant stenosis", "Valve area of 1.5 cm² or less"),
      fact("Leaflets", "Two, anterior and posterior"),
      fact("Papillary supports", "Two major groups, anterolateral and posteromedial"),
    ],
    clinical: [
      "Rheumatic commissural fusion limits filling. A faster heart rate shortens diastole and can sharply raise left atrial pressure.",
      "Papillary muscle rupture after infarction releases chordal support and can cause acute pulmonary edema before the atrium has time to dilate.",
      "Myxomatous leaflet redundancy and elongated chordae permit systolic prolapse, producing a midsystolic click followed by a late systolic murmur.",
      "Ventricular remodeling displaces the papillary muscles and tethers intact leaflets, causing secondary mitral regurgitation.",
    ],
    examAndImaging: [
      "At the apex in the left lateral position, listen with the bell for an opening snap followed by the low diastolic rumble of mobile stenotic leaflets.",
      "A holosystolic apical murmur often radiates toward the axilla in regurgitation. Use color Doppler and multiple echo views to localize the lesion.",
    ],
    related: ["left_cardiac_atrium", "left_ventricle", "chordae_tendineae", "papillary_muscle_of_heart_posmed"],
    sourceIds: ["moore", "otto", "bates", "lilly"],
  },
  {
    id: "aortic_valve",
    summary: "The aortic valve opens from the left ventricular outflow tract into the aortic root.",
    anatomy: [
      "Three semilunar cusps attach to the aortic root in a crown-shaped line. The right and left coronary cusps face sinuses containing the corresponding coronary ostia. The third cusp faces the noncoronary sinus.",
      "The anterior mitral leaflet is in fibrous continuity with the posterior aspect of the root. The membranous septum and penetrating conduction bundle lie close to the junction of the right and noncoronary cusps.",
    ],
    function: ["The valve opens during systolic ejection. As ventricular pressure falls, the cusps meet, sustaining aortic diastolic pressure and forward systemic and coronary flow."],
    bloodFlow: flow("oxygenated", ["left_ventricle"], ["ascending_aorta"], "Blood enters the aortic root, the proximal part of the ascending aorta. The coronary ostia lie just above the valve."),
    supply: {
      arterial: "Normal thin cusps receive nutrients chiefly by diffusion from blood on their surfaces.",
      venous: "Solutes diffuse directly into blood from the avascular portions of the cusps.",
      innervation: "Nerve fibers reach the cusp bases from the root. Cusp movement follows the transvalvular pressure gradient.",
    },
    facts: [
      fact("Normal valve area", "About 3–4 cm²"),
      fact("Normal peak velocity", "Usually below 2 m/s"),
      fact("Severe high-gradient stenosis", "Mean systolic gradient at least 40 mmHg"),
      fact("Severe stenosis by area", "Valve area typically 1.0 cm² or less, interpreted with flow and gradient"),
      fact("Closure sound", "Aortic component of the second heart sound (A2)"),
    ],
    clinical: [
      "Calcific narrowing pressure-loads the ventricle. A fixed obstruction limits the rise in cardiac output with exertion and can cause syncope.",
      "A congenital bicuspid valve is prone to early dysfunction and is associated with dilation of the ascending aorta.",
      "Regurgitation returns aortic blood to the ventricle during diastole. Chronic severe leakage can widen the pulse pressure.",
      "An aortic root abscess can extend toward the conduction bundle. New atrioventricular block during aortic valve endocarditis raises concern for extension.",
    ],
    examAndImaging: [
      "Listen in the second right intercostal space for a crescendo–decrescendo systolic murmur radiating toward the carotids. A delayed carotid upstroke supports severe stenosis.",
      "Short-axis echo shows the cusps in systole. Continuous-wave Doppler from multiple windows helps capture the highest jet velocity.",
    ],
    related: ["aortic_root", "ascending_aorta", "left_ventricle", "bundle_of_his"],
    sourceIds: ["moore", "otto", "bates", "lilly"],
  },
];
