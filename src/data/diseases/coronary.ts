import type { Disease } from "../types";

export const CORONARY: Disease[] = [
  {
    id: "chronic-coronary-disease",
    name: "Chronic coronary disease (stable angina)",
    category: "coronary",
    summary: "A fixed epicardial stenosis limits the increase in coronary flow during exertion. Predictable exertional chest pressure subsides when myocardial oxygen demand falls.",
    pathophysiology: [
      "An atherosclerotic plaque encroaches on the lumen. Downstream arterioles dilate to preserve resting flow, using up part of the coronary flow reserve.",
      "Exercise raises wall stress and heart rate while shortening diastolic perfusion time. Subendocardial oxygen supply falls behind demand, causing reversible dysfunction and angina.",
    ],
    etiology: ["Atherosclerosis associated with smoking, diabetes, dyslipidemia and hypertension."],
    symptoms: [
      "Substernal pressure on climbing stairs, sometimes spreading to the jaw or arm, resolves with rest.",
      "Exertional breathlessness can be an anginal equivalent.",
    ],
    signs: [
      "Examination is often normal between episodes.",
      "A transient fourth heart sound may accompany ischemic stiffening during pain.",
    ],
    hemodynamics: ["Resting output can be preserved despite reduced coronary flow reserve."],
    diagnostics: [
      {
        test: "Resting and exercise ECG",
        finding: "The resting ECG may be normal. Exercise can reproduce pain with horizontal or downsloping ST depression.",
      },
      {
        test: "Coronary CT angiography or stress imaging",
        finding: "CT shows coronary plaque and stenosis. Stress imaging can demonstrate reversible regional ischemia.",
      },
    ],
    treatment: [
      {
        category: "lifestyle",
        items: ["Smoking cessation, exercise training and control of blood pressure and diabetes reduce cardiovascular risk."],
      },
      {
        category: "medication",
        items: [
          "High-intensity statin therapy (atorvastatin or rosuvastatin) and antiplatelet therapy, usually aspirin, reduce events when indicated.",
          "A beta blocker such as metoprolol or a calcium channel blocker such as amlodipine reduces angina. Sublingual nitroglycerin relieves attacks.",
        ],
      },
      {
        category: "procedure",
        items: ["Revascularization is considered for lifestyle-limiting symptoms despite medical therapy or prognostically important anatomy."],
      },
    ],
    complications: ["Acute coronary syndrome after plaque disruption.", "Ischemic ventricular dysfunction."],
    pearls: [
      "A reproducible exertional threshold favors stable angina.",
      "A change to rest pain or a lower exertional threshold warrants evaluation for acute coronary syndrome.",
      "Relief with nitroglycerin alone is nonspecific.",
    ],
    affected: [
      {
        structureId: "left_anterior_descending_artery",
        role: "primary",
        severity: 3,
        effect: "The representative fixed plaque limits flow reserve in the anterior circulation.",
        symptoms: ["Increased demand during activity brings on predictable chest pressure."],
        change: { type: "narrow", amount: 0.55 },
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Subendocardial ischemia transiently impairs relaxation.",
        symptoms: ["Higher filling pressure during exertion contributes to breathlessness."],
        change: { type: "ischemia" },
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "LAD septal perforators share the reduced perfusion reserve.",
        symptoms: ["Transient septal dysfunction may appear as reduced thickening on stress echo."],
        change: { type: "ischemia" },
      },
    ],
    markers: [
      {
        id: "fixed-plaque",
        kind: "plaque",
        label: "Stable LAD plaque",
        description: "Luminal narrowing limits the increase in flow during exertion.",
        anchor: { structureId: "left_anterior_descending_artery", t: 0.2 },
      },
    ],
    rhythmIds: ["sinus-rhythm", "ischemic-st-depression"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "At rest, S1 and S2 are normal and there is no characteristic murmur.",
    },
    sourceIds: ["chronic-coronary-guideline", "lilly"],
  },
  {
    id: "unstable-angina-nstemi",
    name: "Unstable angina and non–ST-elevation myocardial infarction",
    abbr: "NSTE-ACS",
    category: "coronary",
    summary: "An acute reduction in coronary flow causes rest or crescendo ischemia. A rise or fall in troponin with evidence of ischemia distinguishes infarction from unstable angina.",
    pathophysiology: [
      "Plaque rupture or erosion exposes thrombogenic material. Platelet aggregation and thrombin formation produce a dynamic obstruction that may shed emboli downstream.",
      "Subendocardial muscle is especially vulnerable because systolic compression limits its perfusion. Brief ischemia can resolve without necrosis. Sustained injury releases cardiac troponin.",
    ],
    etiology: ["Acute atherothrombosis complicating coronary atherosclerosis."],
    symptoms: [
      "New or worsening chest pressure at rest or with minimal activity.",
      "Dyspnea, nausea or sweating may accompany ischemia.",
    ],
    signs: [
      "Diaphoresis and pallor reflect adrenergic activation.",
      "Crackles suggest elevated left-sided filling pressure.",
    ],
    hemodynamics: ["Ischemic loss of relaxation raises LV end-diastolic pressure."],
    diagnostics: [
      {
        test: "Serial ECGs",
        finding: "Dynamic ST depression or T-wave inversion may occur. An initial normal ECG does not exclude acute coronary syndrome.",
      },
      {
        test: "Serial high-sensitivity troponin",
        finding: "NSTEMI requires a rise or fall with a value above the assay’s 99th percentile and clinical evidence of ischemia. Unstable angina lacks acute myocardial injury.",
      },
      {
        test: "Coronary angiography",
        finding: "Defines the culprit and guides revascularization in patients selected for an invasive strategy.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Monitored assessment includes serial ECGs, troponin and ischemic and bleeding risk evaluation."],
      },
      {
        category: "medication",
        items: ["Aspirin, parenteral anticoagulation such as unfractionated heparin and a high-intensity statin are standard components. P2Y12 inhibition is tailored to bleeding risk and the invasive plan."],
      },
      {
        category: "procedure",
        items: ["Recurrent ischemia or instability calls for urgent invasive assessment. Other patients undergo risk-guided angiography."],
      },
    ],
    complications: ["Recurrent infarction.", "Ventricular arrhythmia or acute heart failure."],
    pearls: [
      "Troponin elevation alone establishes myocardial injury. Infarction also requires evidence of ischemia.",
      "Serial ECGs can reveal changes absent at presentation.",
      "Fibrinolysis has no role in routine NSTE-ACS management.",
    ],
    affected: [
      {
        structureId: "left_anterior_descending_artery",
        role: "primary",
        severity: 3,
        effect: "A disrupted plaque with superimposed thrombus is shown in the LAD as one possible culprit.",
        symptoms: ["Abrupt reduction in flow produces pressure at rest or at a lower exertional threshold."],
        change: { type: "narrow", amount: 0.7 },
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Subendocardial ischemia impairs contraction and relaxation.",
        symptoms: ["Rising filling pressure produces dyspnea and crackles."],
        change: { type: "ischemia" },
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "A proximal LAD lesion may reduce flow to septal myocardium.",
        symptoms: ["Regional septal hypokinesis can be visible on echo during ischemia."],
        change: { type: "ischemia" },
      },
    ],
    markers: [
      {
        id: "mural-thrombus",
        kind: "thrombus",
        label: "Platelet-rich coronary thrombus",
        description: "Thrombus on disrupted plaque intermittently restricts flow.",
        anchor: { structureId: "left_anterior_descending_artery", t: 0.24 },
      },
    ],
    rhythmIds: ["ischemic-st-depression", "sinus-rhythm"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "S1 and S2 can be normal with no murmur in uncomplicated ischemia.",
    },
    sourceIds: ["braunwald", "acs-guideline", "marriott"],
  },
  {
    id: "anterior-stemi",
    name: "Anterior ST-elevation myocardial infarction",
    abbr: "Anterior STEMI",
    category: "coronary",
    summary: "Acute LAD occlusion injures the anterior LV wall and often the anterior septum. The threatened muscle mass makes rapid reperfusion critical.",
    pathophysiology: [
      "A thrombus interrupts flow through the LAD. Injury currents from the anterior wall generate ST elevation in adjacent precordial leads. Necrosis progresses if flow is not restored.",
      "Loss of contracting myocardium reduces stroke volume and raises LV filling pressure. Septal injury can interrupt conduction or weaken the septum enough to rupture.",
    ],
    etiology: ["Acute thrombotic LAD occlusion after plaque rupture or erosion."],
    symptoms: [
      "Persistent substernal pressure with arm or jaw discomfort.",
      "Dyspnea, nausea and sweating are common accompaniments.",
    ],
    signs: [
      "Cool clammy skin reflects sympathetic activation.",
      "Pulmonary crackles or hypotension may accompany a large infarct.",
    ],
    hemodynamics: ["A large anterior infarct lowers cardiac output while increasing pulmonary venous pressure."],
    diagnostics: [
      {
        test: "12-lead ECG",
        finding: "Regional ST elevation in V1–V4, often extending laterally, localizes anterior injury. Inferior leads may show reciprocal depression.",
      },
      {
        test: "Troponin and echocardiography",
        finding: "Troponin rises with necrosis. Echo shows anterior, septal or apical regional dysfunction.",
      },
      {
        test: "Emergency coronary angiography",
        finding: "Identifies the culprit LAD obstruction and allows immediate intervention.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Activate emergency reperfusion on the diagnostic ECG. Troponin results need not precede reperfusion."],
      },
      {
        category: "procedure",
        items: ["Primary percutaneous coronary intervention (PCI) is preferred when timely."],
      },
      {
        category: "medication",
        items: [
          "Aspirin plus a P2Y12 inhibitor (ticagrelor or prasugrel with primary PCI; clopidogrel with fibrinolysis) and parenteral anticoagulation accompany reperfusion. The reperfusion strategy and bleeding risk guide agent selection.",
          "When timely PCI is unavailable, eligible patients presenting early may receive a fibrinolytic such as tenecteplase followed by transfer to a PCI center.",
          "A high-intensity statin such as atorvastatin reduces the risk of further atherosclerotic events.",
        ],
      },
    ],
    complications: [
      "Cardiogenic shock or ventricular fibrillation.",
      "Apical mural thrombus with systemic embolism.",
      "Septal rupture with an acute left-to-right shunt.",
    ],
    pearls: [
      "Contiguous precordial ST elevation localizes the injury.",
      "A new harsh systolic murmur and shock after infarction suggest septal rupture.",
      "Akinetic apical muscle promotes mural thrombosis.",
    ],
    vitals: { bloodPressure: "May fall with extensive LV injury." },
    affected: [
      {
        structureId: "left_anterior_descending_artery",
        role: "primary",
        severity: 3,
        effect: "Proximal acute occlusion abruptly cuts flow to anterior and septal muscle.",
        symptoms: ["Sustained ischemia produces persistent chest pressure and diaphoresis."],
        change: { type: "narrow", amount: 1 },
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Anterior and apical myocardium loses contraction as necrosis evolves.",
        symptoms: ["Reduced output produces hypotension, and elevated filling pressure produces crackles."],
        change: { type: "infarct" },
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "Septal perforator flow is lost downstream of the culprit.",
        symptoms: ["Septal rupture can cause a new harsh systolic murmur with abrupt shock."],
        change: { type: "infarct" },
      },
      {
        structureId: "cardiac_apex",
        role: "secondary",
        severity: 2,
        effect: "An akinetic apex provides a low-flow surface for mural clot.",
        symptoms: ["Embolization can cause sudden focal neurologic deficits."],
        change: { type: "hypokinetic" },
      },
    ],
    markers: [
      {
        id: "lad-occlusion",
        kind: "occlusion",
        label: "Proximal LAD occlusion",
        description: "An occlusive thrombus threatens the anterior wall and septum.",
        anchor: { structureId: "left_anterior_descending_artery", t: 0.14 },
      },
    ],
    rhythmIds: ["anterior-stemi", "ventricular-tachycardia"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "S1 and S2 may be normal without a murmur early in an uncomplicated infarction.",
    },
    sourceIds: ["braunwald", "acs-guideline", "marriott"],
  },
  {
    id: "inferior-stemi",
    name: "Inferior ST-elevation myocardial infarction",
    abbr: "Inferior STEMI",
    category: "coronary",
    summary: "Acute inferior LV injury usually follows occlusion of a dominant RCA. Associated right ventricular infarction or AV nodal ischemia changes the bedside presentation.",
    pathophysiology: [
      "The posterior descending artery supplies the inferior wall and the posterior third of the septum. It arises from the RCA in most people (right dominance), as in this model. In a left-dominant heart it comes from the circumflex, which can then be the culprit in an inferior infarct.",
      "A proximal RCA occlusion can also compromise RV branches. Poor RV output limits LV preload despite elevated systemic venous pressure. AV nodal ischemia and increased vagal tone can slow the pulse.",
    ],
    etiology: ["Atherothrombotic occlusion of a dominant RCA or, in left dominance, the circumflex."],
    symptoms: [
      "Prolonged chest or epigastric discomfort with nausea and sweating.",
      "Lightheadedness may reflect bradycardia or reduced RV output.",
    ],
    signs: [
      "With RV infarction, hypotension and elevated jugular venous pressure can coexist with clear lungs.",
      "Bradycardia or AV block may accompany inferior injury.",
    ],
    hemodynamics: ["RV involvement raises right atrial pressure while reducing LV filling."],
    diagnostics: [
      {
        test: "12-lead and right-sided ECG",
        finding: "ST elevation in II, III and aVF with reciprocal depression in aVL supports inferior injury. ST elevation in V4R suggests RV involvement.",
      },
      {
        test: "Troponin and echo",
        finding: "Acute troponin change and inferior hypokinesis support infarction. Echo assesses RV function and new mitral regurgitation.",
      },
      { test: "Coronary angiography", finding: "Determines dominance, identifies the culprit and permits PCI." },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Activate emergency reperfusion. In hypotensive RV infarction, cautious fluid administration with reassessment can support preload when lungs are clear."],
      },
      {
        category: "procedure",
        items: ["Emergency angiography with timely primary PCI restores flow to the culprit territory."],
      },
      {
        category: "medication",
        items: [
          "Aspirin, a P2Y12 inhibitor (ticagrelor or prasugrel with primary PCI; clopidogrel with fibrinolysis), anticoagulation and high-intensity statin therapy accompany reperfusion.",
          "Fibrinolysis with transfer to a PCI center is an alternative for eligible early presenters when timely primary PCI is unavailable.",
          "Nitrates reduce venous return and are avoided in hypotension or preload-dependent RV infarction.",
        ],
      },
    ],
    complications: [
      "AV block.",
      "RV failure with shock.",
      "Posteromedial papillary muscle rupture with acute mitral regurgitation.",
    ],
    pearls: [
      "Record right-sided leads when inferior STEMI accompanies hypotension.",
      "The posterior descending artery determines dominance.",
      "Acute pulmonary edema after inferior infarction can signal papillary muscle rupture.",
    ],
    vitals: {
      heartRate: "May be slow with vagal activation or AV nodal ischemia.",
      bloodPressure: "May be low with RV involvement.",
    },
    affected: [
      {
        structureId: "right_coronary_artery",
        role: "primary",
        severity: 3,
        effect: "In the usual right-dominant anatomy, RCA thrombosis interrupts inferior wall perfusion.",
        symptoms: ["Persistent inferior ischemia causes chest or epigastric pressure."],
        change: { type: "narrow", amount: 1 },
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Inferior LV muscle becomes akinetic downstream of the culprit.",
        symptoms: ["Loss of stroke volume causes weakness and hypotension."],
        change: { type: "infarct" },
      },
      {
        structureId: "right_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Proximal RCA occlusion may also infarct the RV free wall.",
        symptoms: ["Systemic venous pressure rises, distending neck veins despite clear lungs."],
        change: { type: "hypokinetic" },
      },
      {
        structureId: "atrioventricular_node",
        role: "secondary",
        severity: 2,
        effect: "AV nodal perfusion can fall in a dominant RCA infarct.",
        symptoms: ["Conduction delay or block causes a slow pulse and presyncope."],
      },
      {
        structureId: "papillary_muscle_of_heart_posmed",
        role: "secondary",
        severity: 2,
        effect: "The posteromedial papillary muscle often depends on a single posterior descending arterial supply.",
        symptoms: ["Rupture causes abrupt dyspnea and pulmonary edema from acute mitral regurgitation."],
        change: { type: "ischemia" },
      },
      {
        structureId: "left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery",
        role: "secondary",
        severity: 2,
        effect: "In this right-dominant model the posterior descending artery continues from the RCA. It lies downstream of the occlusion, so the inferior wall and posterior septum lose flow.",
        symptoms: ["Loss of flow in this territory produces inferior wall hypokinesis on echo."],
        change: { type: "ischemia" },
      },
    ],
    markers: [
      {
        id: "rca-occlusion",
        kind: "occlusion",
        label: "Usual culprit: proximal RCA",
        description: "A proximal RCA occlusion. In this right-dominant model it also cuts off flow to the posterior descending artery and the inferior wall.",
        anchor: { structureId: "right_coronary_artery", t: 0.16 },
      },
    ],
    rhythmIds: ["inferior-stemi", "mobitz-type-1"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "An uncomplicated inferior infarct can have normal S1 and S2 without a murmur.",
    },
    sourceIds: ["braunwald", "acs-guideline", "marriott"],
  },
  {
    id: "vasospastic-angina",
    name: "Vasospastic angina",
    aka: ["Variant angina", "Prinzmetal angina"],
    category: "coronary",
    summary: "Transient epicardial coronary spasm causes rest ischemia, often with temporary ST elevation during pain.",
    pathophysiology: [
      "Hyperreactive vascular smooth muscle contracts in an epicardial artery. Flow can fall abruptly even where fixed stenosis is mild or absent.",
      "Transient ischemia creates regional ST changes and can destabilize cardiac conduction. Relaxation of the artery restores flow and usually relieves the episode.",
    ],
    etiology: [
      "Coronary vasomotor hyperreactivity, often associated with tobacco use.",
      "Cocaine or other vasoconstrictors can precipitate spasm.",
    ],
    symptoms: ["Recurrent chest tightness at rest, often overnight or early in the morning."],
    signs: [
      "The examination between episodes is often normal.",
      "A transient arrhythmia during spasm may produce an irregular pulse.",
    ],
    hemodynamics: ["Dynamic narrowing reduces flow at rest and resolves as vascular tone normalizes."],
    diagnostics: [
      {
        test: "ECG during pain",
        finding: "Transient regional ST elevation or depression resolves with relief of spasm.",
      },
      {
        test: "Coronary angiography",
        finding: "Assesses fixed disease. In selected patients, monitored specialist provocation can reproduce spasm, symptoms and ischemic ECG changes.",
      },
    ],
    treatment: [
      {
        category: "lifestyle",
        items: ["Smoking cessation and avoidance of vasoconstricting triggers reduce recurrences."],
      },
      {
        category: "medication",
        items: [
          "Calcium channel blockers such as diltiazem or amlodipine prevent spasm. Nonselective beta blockers can worsen spasm and are avoided.",
          "Sublingual nitroglycerin relieves episodes. A long-acting nitrate may be added for persistent symptoms.",
        ],
      },
    ],
    complications: ["Myocardial infarction after sustained spasm.", "Ventricular arrhythmia or transient AV block."],
    pearls: [
      "Circadian rest pain is a classic clue.",
      "A normal angiogram between attacks can occur.",
      "Persistent ST elevation during acute pain requires urgent assessment for coronary occlusion.",
    ],
    affected: [
      {
        structureId: "right_coronary_artery",
        role: "primary",
        severity: 3,
        effect: "Smooth muscle constriction transiently narrows this representative epicardial artery.",
        symptoms: ["Spontaneous flow reduction explains chest pressure at rest."],
        change: { type: "narrow", amount: 0.8 },
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "The inferior wall becomes transiently underperfused during the illustrated spasm.",
        symptoms: ["Regional ischemia produces reversible inferior ST changes."],
        change: { type: "ischemia" },
      },
      {
        structureId: "atrioventricular_node",
        role: "secondary",
        severity: 2,
        effect: "Spasm proximal to an RCA-derived nodal branch can transiently impair conduction.",
        symptoms: ["Transient heart block may produce presyncope during pain."],
      },
    ],
    markers: [
      {
        id: "spastic-segment",
        kind: "focus",
        label: "Reversible RCA spasm",
        description: "The illustrated narrowing is dynamic and may disappear between attacks.",
        anchor: { structureId: "right_coronary_artery", t: 0.35 },
      },
    ],
    rhythmIds: ["transient-st-elevation", "sinus-rhythm"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "Between attacks S1 and S2 are normal without a murmur.",
    },
    sourceIds: ["braunwald", "harrisons"],
  },
];
