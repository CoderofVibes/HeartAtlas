import type { Disease } from "../types";

export const VASCULAR: Disease[] = [
  {
    id: "aortic-dissection",
    name: "Aortic dissection",
    category: "vascular",
    summary: "Blood separates layers of the aortic media, creating a false lumen that may obstruct branches or rupture. Involvement of the ascending aorta defines Stanford type A dissection.",
    pathophysiology: [
      "An intimal tear allows pressurized blood to track through the media. Extension along the aorta or movement of the dissection flap can compromise branch perfusion, producing neurologic, limb, coronary or visceral ischemia.",
      "Proximal extension may distort the root and cause acute aortic regurgitation. Rupture into the pericardial sac can produce tamponade. A type B dissection spares the ascending aorta.",
    ],
    etiology: [
      "Long-standing hypertension.",
      "Heritable aortopathy, bicuspid aortic valve, pregnancy-associated risk in susceptible patients or prior aortic intervention.",
    ],
    symptoms: [
      "Abrupt severe chest or back pain, maximal at onset.",
      "Syncope, focal weakness or limb pain may signal complications.",
    ],
    signs: [
      "A pulse deficit or unequal arm pressures may accompany branch obstruction.",
      "A new diastolic murmur suggests aortic regurgitation. Hypotension may indicate rupture or tamponade.",
    ],
    hemodynamics: ["A false lumen may compress the true lumen and reduce distal organ flow despite preserved proximal pressure."],
    diagnostics: [
      {
        test: "CT angiography",
        finding: "Defines the flap, true and false lumens, branch involvement and extent in a stable patient.",
      },
      {
        test: "Transesophageal echo",
        finding: "Can rapidly assess proximal dissection, regurgitation and effusion at the bedside in unstable patients.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Urgent aortic-team assessment, analgesia and IV anti-impulse therapy reduce aortic wall stress when perfusion permits."],
      },
      {
        category: "medication",
        items: ["An IV beta blocker such as esmolol or labetalol controls heart rate and impulse. A vasodilator such as nicardipine can follow if pressure remains high."],
      },
      { category: "surgery", items: ["Acute type A disease requires emergency operative repair."] },
      {
        category: "procedure",
        items: ["Uncomplicated type B disease usually starts with medical management and imaging surveillance. Complicated type B disease often requires endovascular repair."],
      },
    ],
    complications: ["Rupture and tamponade.", "Stroke, coronary ischemia, mesenteric ischemia or limb malperfusion."],
    pearls: [
      "Any ascending involvement makes the dissection type A regardless of tear origin.",
      "A normal chest radiograph or symmetric pulses cannot exclude dissection.",
      "Rate control precedes isolated vasodilation to limit reflex tachycardia.",
    ],
    vitals: { bloodPressure: "Often elevated initially. Hypotension suggests a major complication." },
    affected: [
      {
        structureId: "ascending_aorta",
        role: "primary",
        severity: 3,
        effect: "The ascending segment contains the illustrated entry tear and false lumen.",
        symptoms: ["Abrupt wall injury causes sudden severe chest pain."],
      },
      {
        structureId: "aortic_arch",
        role: "secondary",
        severity: 2,
        effect: "Propagation into arch branches can obstruct cerebral or arm flow.",
        symptoms: ["Pulse deficits or focal neurologic signs may develop."],
      },
      {
        structureId: "aortic_valve",
        role: "secondary",
        severity: 2,
        effect: "Root distortion can prevent cusp coaptation.",
        symptoms: ["Acute regurgitation produces a diastolic murmur or pulmonary edema."],
        change: { type: "regurgitant" },
      },
      {
        structureId: "pericardium",
        role: "secondary",
        severity: 2,
        effect: "Bleeding through the proximal aortic wall may fill the pericardial space.",
        symptoms: ["Tamponade produces hypotension and distended neck veins."],
      },
    ],
    markers: [
      {
        id: "proximal-tear",
        kind: "tear",
        label: "Ascending aortic intimal tear",
        description: "The proximal tear opens a false lumen within the aortic wall.",
        anchor: { structureId: "ascending_aorta", t: 0.3 },
      },
      {
        id: "root-leak",
        kind: "jet",
        label: "Possible secondary aortic regurgitation",
        description: "Root disruption may allow diastolic backflow into the LV.",
        anchor: { structureId: "aortic_valve", dir: [0, -1, 0] },
        toward: { structureId: "left_ventricle", dir: [0.75, -0.6, 0.3] },
      },
    ],
    rhythmIds: ["sinus-tachycardia", "sinus-rhythm"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [
        {
          name: "Acute aortic regurgitation",
          timing: "diastolic",
          phase: "early",
          shape: "decrescendo",
          pitch: "high",
          grade: 2,
          quality: "Blowing, sometimes brief",
          bestHeardAt: "aortic",
          radiation: "Along the right sternal border",
        },
      ],
      description: "In this type A example, root involvement produces an early diastolic blowing murmur. Regurgitation from aortic root disease is often loudest along the right sternal border, unlike primary valve disease, which is usually loudest at the left sternal border.",
    },
    sourceIds: ["aorta-guideline", "braunwald", "bates"],
  },
  {
    id: "thoracic-aortic-aneurysm",
    name: "Thoracic aortic aneurysm",
    abbr: "TAA",
    category: "vascular",
    summary: "Pathologic dilation of the thoracic aorta may remain silent until valve dysfunction, compression, dissection or rupture occurs. The illustrated phenotype involves the root and ascending aorta.",
    pathophysiology: [
      "Degeneration of medial elastic tissue or a heritable wall defect reduces tensile strength. Pulsatile stress progressively enlarges the vessel, with risk influenced by size, growth, segment and underlying diagnosis.",
      "Root enlargement may pull the aortic cusps apart. Larger aneurysms can compress nearby structures, causing hoarseness or dysphagia depending on location.",
    ],
    etiology: [
      "Degenerative aortopathy and hypertension.",
      "Bicuspid aortic valve or heritable disorders such as Marfan syndrome.",
    ],
    symptoms: [
      "Frequently asymptomatic and discovered on imaging.",
      "Deep chest or back discomfort, hoarseness or dysphagia from expansion or compression.",
    ],
    signs: ["Often normal examination.", "A diastolic murmur or bounding pulses suggest associated aortic regurgitation."],
    hemodynamics: ["Isolated dilation can preserve flow. Associated root regurgitation creates diastolic runoff and LV volume loading."],
    diagnostics: [
      {
        test: "CT or MR angiography",
        finding: "Measures diameter perpendicular to the vessel axis and defines extent. Serial comparable measurements assess growth.",
      },
      {
        test: "Echocardiography",
        finding: "Assesses the aortic root, proximal ascending segment, valve morphology and regurgitation.",
      },
    ],
    treatment: [
      {
        category: "lifestyle",
        items: ["Smoking cessation, blood pressure control and individualized activity guidance reduce aortic stress."],
      },
      {
        category: "medication",
        items: ["A beta blocker such as metoprolol or an ARB such as losartan may be used for blood pressure control, with cause-specific selection."],
      },
      {
        category: "surgery",
        items: ["Root or ascending repair is guided by symptoms, size, growth and syndrome-specific risk. Valve-sparing repair is feasible in selected anatomy."],
      },
      {
        category: "procedure",
        items: ["Endovascular repair is appropriate for selected descending thoracic aneurysms."],
      },
    ],
    complications: ["Dissection or rupture.", "Aortic regurgitation or compression of mediastinal structures."],
    pearls: [
      "Intervention thresholds vary with location, inherited risk and growth.",
      "Bicuspid aortic valve warrants evaluation of the ascending aorta.",
      "An abrupt change to severe pain raises concern for dissection or rupture.",
    ],
    affected: [
      {
        structureId: "ascending_aorta",
        role: "primary",
        severity: 3,
        effect: "The proximal thoracic aorta enlarges as medial strength declines.",
        symptoms: ["The aneurysm is often an incidental imaging finding before pressure symptoms develop."],
        change: { type: "dilate", amount: 0.75 },
      },
      {
        structureId: "aortic_root",
        role: "primary",
        severity: 3,
        effect: "Associated root enlargement pulls the commissures apart.",
        symptoms: ["Loss of coaptation can produce a diastolic murmur."],
        change: { type: "dilate", amount: 0.5 },
      },
      {
        structureId: "aortic_valve",
        role: "secondary",
        severity: 1,
        effect: "The cusps can still coapt with modest root enlargement. Greater separation can eventually prevent diastolic closure.",
        symptoms: ["An aneurysm with competent cusps can be silent. A new diastolic murmur suggests regurgitation."],
      },
    ],
    markers: [
      {
        id: "ascending-aneurysm",
        kind: "aneurysm",
        label: "Ascending thoracic aneurysm",
        description: "Fusiform expansion is illustrated in the ascending thoracic segment.",
        anchor: { structureId: "ascending_aorta", t: 0.48 },
      },
    ],
    rhythmIds: ["sinus-rhythm"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "S1 and S2 can be normal in an isolated aneurysm. A diastolic murmur develops if root enlargement causes significant regurgitation.",
    },
    sourceIds: ["aorta-guideline", "braunwald", "bates"],
  },
  {
    id: "pulmonary-embolism",
    name: "Pulmonary embolism",
    abbr: "PE",
    category: "vascular",
    summary: "A venous thrombus obstructs pulmonary arterial flow. The resulting ventilation–perfusion mismatch and acute RV pressure load range from mild dyspnea to obstructive shock.",
    pathophysiology: [
      "A clot, usually from a deep leg or pelvic vein, passes through the right heart and lodges in the pulmonary arteries. Ventilated but underperfused regions increase dead space. Redistribution of perfusion and other gas-exchange changes can cause hypoxemia.",
      "Acute obstruction and vasoconstriction raise pulmonary vascular resistance. A dilating RV can shift the septum leftward, further reducing LV filling and systemic output. Peripheral infarction may irritate the pleura.",
    ],
    etiology: [
      "Venous stasis after immobility or surgery.",
      "Cancer, estrogen exposure, pregnancy or prior venous thromboembolism.",
    ],
    symptoms: [
      "Sudden unexplained dyspnea, pleuritic pain or hemoptysis.",
      "Syncope may accompany severe hemodynamic compromise.",
    ],
    signs: [
      "Tachypnea and tachycardia, sometimes with clear lungs.",
      "Unilateral leg swelling may point to a deep venous source.",
    ],
    hemodynamics: ["In severe PE, acute RV afterload rises, right atrial pressure increases and LV preload falls."],
    diagnostics: [
      {
        test: "Clinical probability and D-dimer",
        finding: "A validated probability assessment guides testing. A negative appropriately interpreted D-dimer can exclude PE in selected low- or intermediate-probability patients.",
      },
      {
        test: "CT pulmonary angiography",
        finding: "Shows an intraluminal arterial filling defect. Ventilation–perfusion scanning is an alternative when CT contrast is unsuitable.",
      },
      {
        test: "Echo and biomarkers",
        finding: "RV dysfunction and elevated troponin help stratify severity. In stable patients a normal echo cannot exclude PE.",
      },
    ],
    treatment: [
      {
        category: "medication",
        items: ["Anticoagulation such as apixaban or low-molecular-weight heparin is standard when bleeding risk permits. Agent and duration depend on clinical context."],
      },
      {
        category: "emergency",
        items: ["High-risk PE with persistent hemodynamic instability generally warrants urgent reperfusion, often systemic thrombolysis such as alteplase if eligible."],
      },
      {
        category: "procedure",
        items: ["Catheter-based or surgical reperfusion may be used when thrombolysis is contraindicated or fails."],
      },
    ],
    complications: ["Obstructive shock or cardiac arrest.", "Recurrent embolism or chronic thromboembolic pulmonary hypertension."],
    pearls: [
      "Sinus tachycardia is more common than the classic S1Q3T3 ECG pattern.",
      "A normal oxygen saturation does not exclude PE.",
      "Hemodynamic status and RV strain guide acute risk assessment more directly than clot location alone.",
    ],
    vitals: {
      heartRate: "Often tachycardic.",
      spo2: "May be reduced, particularly with greater physiologic impairment.",
      bloodPressure: "Persistent hypotension suggests high-risk PE.",
    },
    affected: [
      {
        structureId: "pulmonary_artery_R",
        role: "primary",
        severity: 3,
        effect: "The illustrated embolus lodges in the right pulmonary artery and restricts regional perfusion.",
        symptoms: ["Acute gas-exchange impairment produces dyspnea and tachypnea."],
        change: { type: "narrow", amount: 0.8 },
      },
      {
        structureId: "right_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Sudden afterload elevation dilates the RV and may impair contraction.",
        symptoms: ["Jugular venous distention and syncope suggest significant RV compromise."],
        change: { type: "dilate", amount: 0.65 },
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "A pressure-loaded RV can flatten or bow the septum leftward.",
        symptoms: ["Reduced LV filling contributes to hypotension."],
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Reduced pulmonary venous return and leftward septal shift limit LV filling.",
        symptoms: ["Low stroke volume causes presyncope or shock."],
      },
    ],
    markers: [
      {
        id: "pulmonary-clot",
        kind: "thrombus",
        label: "Pulmonary arterial embolus",
        description: "Embolized venous clot obstructs this proximal pulmonary artery.",
        anchor: { structureId: "pulmonary_artery_R", t: 0.35 },
      },
    ],
    rhythmIds: ["sinus-tachycardia", "right-bundle-branch-block"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "Cardiac auscultation may reveal only a rapid regular rate with normal S1 and S2 and no murmur.",
    },
    sourceIds: ["esc-pe", "braunwald", "harrisons"],
  },
  {
    id: "pulmonary-hypertension",
    name: "Pulmonary hypertension",
    abbr: "PH",
    category: "vascular",
    summary: "An elevated mean pulmonary arterial pressure increases RV afterload. Right heart catheterization establishes the diagnosis and distinguishes precapillary from postcapillary mechanisms.",
    pathophysiology: [
      "Pulmonary arterial remodeling, hypoxic vasoconstriction, chronic thromboembolic obstruction or passive transmission of high left atrial pressure can raise pulmonary pressure. Pulmonary arterial hypertension (PAH) is a specific precapillary subgroup.",
      "The RV hypertrophies against sustained resistance. When compensation fails it dilates, the tricuspid annulus enlarges and systemic venous congestion follows. Limited output during activity causes exertional presyncope.",
    ],
    etiology: [
      "Left heart disease, chronic lung disease or hypoxia, and chronic thromboembolic disease.",
      "Group 1 PAH may be idiopathic, heritable or associated with connective tissue disease or congenital shunts.",
    ],
    symptoms: ["Progressive exertional dyspnea, fatigue, chest pressure or syncope."],
    signs: ["Parasternal RV lift and a loud P2.", "Elevated jugular venous pressure and edema as RV failure develops."],
    hemodynamics: ["At rest, mean pulmonary arterial pressure exceeds 20 mmHg. Precapillary PH also requires a wedge pressure of 15 mmHg or less and pulmonary vascular resistance greater than 2 Wood units."],
    diagnostics: [
      {
        test: "Echocardiography",
        finding: "Estimates probability using tricuspid regurgitant velocity and right heart findings. It cannot by itself classify the hemodynamics.",
      },
      {
        test: "Right heart catheterization",
        finding: "Measures mean pulmonary artery pressure, wedge pressure and output to calculate pulmonary vascular resistance.",
      },
      {
        test: "Cause-directed testing",
        finding: "Ventilation–perfusion scanning screens for chronic thromboembolic disease. Lung function, imaging and left heart evaluation help define the group.",
      },
    ],
    treatment: [
      {
        category: "medication",
        items: [
          "Treat the cause and use loop diuretics such as furosemide for congestion. For selected group 1 PAH, specialist therapy includes an endothelin receptor antagonist such as macitentan and a PDE5 inhibitor such as tadalafil.",
          "Pulmonary vasodilators used for PAH are not routine treatment for pulmonary hypertension due to left heart disease.",
        ],
      },
      {
        category: "surgery",
        items: ["Operable chronic thromboembolic disease may be treated with pulmonary endarterectomy."],
      },
      {
        category: "procedure",
        items: ["Balloon pulmonary angioplasty is an option for selected chronic thromboembolic disease."],
      },
    ],
    complications: ["Progressive RV failure.", "Syncope and low-output death."],
    pearls: [
      "A loud P2 reflects forceful pulmonic closure under elevated arterial pressure.",
      "Wedge pressure helps distinguish left-sided back pressure from precapillary disease.",
      "A ventilation–perfusion scan can uncover potentially treatable chronic thromboembolic disease.",
    ],
    affected: [
      {
        structureId: "pulmonary_trunk",
        role: "primary",
        severity: 3,
        effect: "The pulmonary trunk carries blood at elevated pressure and may dilate. The distal resistance vessels responsible in PAH are outside the model.",
        symptoms: ["High pulmonary closing pressure produces an accentuated P2."],
        change: { type: "dilate", amount: 0.45 },
      },
      {
        structureId: "right_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Chronic pulmonary pressure overload produces RV hypertrophy and eventually dilation.",
        symptoms: ["A parasternal heave, exertional presyncope or fatigue reflects increased RV work."],
        change: { type: "hypertrophy", amount: 0.7 },
      },
      {
        structureId: "tricuspid_valve",
        role: "secondary",
        severity: 2,
        effect: "RV dilation can widen the annulus and prevent coaptation.",
        symptoms: ["Functional tricuspid regurgitation can produce a systolic murmur that increases with inspiration."],
        change: { type: "regurgitant" },
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Elevated RV diastolic pressure transmits to the right atrium.",
        symptoms: ["Systemic venous congestion causes jugular venous distention and edema."],
        change: { type: "dilate", amount: 0.5 },
      },
    ],
    markers: [
      {
        id: "pulmonary-pressure",
        kind: "focus",
        label: "Pulmonary arterial hypertension phenotype",
        description: "The pulmonary trunk marks the high-pressure circulation. Distal pulmonary arteriolar remodeling lies beyond the modeled vessels.",
        anchor: { structureId: "pulmonary_trunk", t: 0.55 },
      },
    ],
    rhythmIds: ["sinus-rhythm", "right-bundle-branch-block"],
    auscultation: {
      s1: "normal",
      s2: "loud-p2",
      extraSounds: [],
      murmurs: [
        {
          name: "Functional tricuspid regurgitation murmur",
          timing: "systolic",
          phase: "holo",
          shape: "plateau",
          pitch: "medium",
          grade: 2,
          quality: "Blowing",
          bestHeardAt: "tricuspid",
          maneuvers: "Louder with inspiration (Carvallo sign).",
        },
      ],
      description: "A loud P2 at the upper left sternal border is characteristic. RV dilation can add a holosystolic tricuspid regurgitation murmur at the lower left sternal border that grows louder with inspiration.",
    },
    sourceIds: ["esc-ph", "braunwald", "bates"],
  },
];
