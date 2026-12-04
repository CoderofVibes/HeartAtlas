import type { Disease } from "../types";

export const PERICARDIAL_INFLAMMATORY: Disease[] = [
  {
    id: "acute-pericarditis",
    name: "Acute pericarditis",
    category: "pericardial-inflammatory",
    summary: "Inflamed pericardial surfaces cause pleuritic positional chest pain and may generate a friction rub. Superficial myocardial involvement produces characteristic widespread ECG changes.",
    pathophysiology: [
      "Inflamed pericardial layers rub against each other as the heart moves. Stretching the inflamed tissue during inspiration or lying flat can intensify pain, sometimes referred to the trapezius ridge through phrenic afferents.",
      "Inflammation adjacent to atrial and ventricular epicardium alters repolarization. A serous or inflammatory effusion may collect between the layers, with hemodynamic compromise if pressure rises sufficiently.",
    ],
    etiology: [
      "Often idiopathic or presumed viral.",
      "Other causes include autoimmune disease, uremia, bacterial infection or injury following myocardial infarction or cardiac procedures.",
    ],
    symptoms: [
      "Sharp pleuritic chest pain worse supine and relieved by sitting forward.",
      "Pain may radiate to the trapezius ridge.",
    ],
    signs: [
      "Transient scratchy friction rub near the lower left sternal border.",
      "Fever may accompany systemic inflammation.",
    ],
    hemodynamics: ["Filling usually remains adequate in uncomplicated inflammation. A rapidly accumulating effusion can cause tamponade."],
    diagnostics: [
      {
        test: "Clinical examination and ECG",
        finding: "Diagnosis needs at least two of four features: typical pain, a rub, new widespread ST elevation or PR depression, and a new or worsening effusion. Reciprocal ST depression may appear in aVR and sometimes V1.",
      },
      {
        test: "Echo and biomarkers",
        finding: "Echo evaluates effusion and tamponade physiology. CRP may be elevated. Troponin elevation suggests associated myocardial injury.",
      },
    ],
    treatment: [
      {
        category: "medication",
        items: ["For uncomplicated idiopathic or presumed viral disease, an anti-inflammatory agent such as ibuprofen or aspirin plus colchicine treats inflammation and lowers recurrence risk. Etiology and contraindications guide therapy."],
      },
      {
        category: "lifestyle",
        items: ["Restrict strenuous activity during active inflammation and reassess symptoms and inflammatory activity before return."],
      },
      {
        category: "procedure",
        items: ["Drainage is indicated for tamponade or selected effusions requiring etiologic diagnosis, such as suspected purulent infection."],
      },
    ],
    complications: ["Recurrent pericarditis.", "Effusion, tamponade or later constriction, depending on cause."],
    pearls: [
      "A pericardial rub can persist while the patient holds their breath.",
      "Diffuse ST elevation and PR depression favor pericarditis over a single regional infarct pattern.",
      "A normal echocardiogram does not exclude uncomplicated pericarditis.",
    ],
    affected: [
      {
        structureId: "pericardium",
        role: "primary",
        severity: 3,
        effect: "Inflammation sensitizes the parietal pericardium and roughens the apposed surfaces.",
        symptoms: ["Pleuritic positional pain and a scratchy friction rub follow."],
        change: { type: "inflamed" },
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Inflammation along the adjacent ventricular epicardium alters superficial electrical recovery.",
        symptoms: ["Widespread ST elevation may appear on ECG."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Atrial epicardial involvement changes atrial repolarization.",
        symptoms: ["PR depression can be visible in inferior leads during acute inflammation."],
      },
    ],
    markers: [
      {
        id: "pericardial-surface",
        kind: "focus",
        label: "Inflamed pericardial surfaces",
        description: "The anterior RV surface anchors the label for the overlying pericardial layers, which have no separate mesh.",
        anchor: { structureId: "right_ventricle", dir: [0.1, -0.2, 1] },
      },
    ],
    rhythmIds: ["pericarditis", "sinus-rhythm"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: ["friction-rub"],
      murmurs: [],
      description: "A high-frequency scratching rub is heard near the left sternal border, often best leaning forward. It may have one, two or three components.",
    },
    sourceIds: ["esc-myopericardial", "braunwald", "bates"],
  },
  {
    id: "cardiac-tamponade",
    name: "Cardiac tamponade",
    category: "pericardial-inflammatory",
    summary: "Pericardial pressure impairs chamber filling and reduces stroke volume. The speed of fluid accumulation matters as much as its volume.",
    pathophysiology: [
      "A sudden increment of blood or fluid in a relatively noncompliant sac raises intrapericardial pressure. Low-pressure right heart chambers are compressed first, limiting venous return and ventricular filling.",
      "During inspiration, increased RV filling within the constrained sac shifts the septum toward the LV. LV stroke volume and systolic arterial pressure fall excessively, producing pulsus paradoxus.",
    ],
    etiology: [
      "Hemopericardium after trauma, a cardiac procedure, ventricular free-wall rupture or type A dissection.",
      "Malignancy, infection or inflammatory effusion.",
    ],
    symptoms: ["Breathlessness, chest pressure, weakness or presyncope."],
    signs: [
      "Tachycardia, jugular venous distention and hypotension.",
      "Quiet heart sounds and an exaggerated inspiratory systolic pressure drop may be present.",
    ],
    hemodynamics: ["Diastolic pressures tend to converge as compression increases. Pulsus paradoxus is an inspiratory fall in systolic pressure greater than 10 mmHg during spontaneous breathing."],
    diagnostics: [
      {
        test: "Bedside echocardiography",
        finding: "An effusion with right atrial collapse during ventricular systole, RV collapse in early diastole, a plethoric IVC and respiratory variation in inflow supports tamponade physiology.",
      },
      {
        test: "ECG",
        finding: "Sinus tachycardia is common. Low voltage or electrical alternans can accompany a large effusion.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Hemodynamic compromise requires urgent decompression. Avoid unnecessary preload reduction and positive-pressure ventilation before drainage when feasible."],
      },
      {
        category: "procedure",
        items: ["Echo-guided pericardiocentesis relieves pressure in appropriate effusions."],
      },
      {
        category: "surgery",
        items: ["Operative drainage or repair is generally needed for traumatic bleeding, free-wall rupture or ascending aortic dissection."],
      },
    ],
    complications: ["Obstructive shock.", "Pulseless electrical activity and death."],
    pearls: [
      "A small rapidly accumulating hemopericardium can be more dangerous than a large chronic effusion.",
      "The classic triad of hypotension, jugular distention and muffled heart sounds may be incomplete.",
      "Electrical alternans suggests a swinging heart in effusion. Hemodynamic compromise establishes tamponade.",
    ],
    vitals: {
      heartRate: "Usually tachycardic.",
      bloodPressure: "Systolic pressure may fall, with a narrow pulse pressure and pulsus paradoxus.",
    },
    affected: [
      {
        structureId: "pericardium",
        role: "primary",
        severity: 3,
        effect: "Fluid under pressure constrains the heart within the pericardial sac.",
        symptoms: ["Reduced stroke volume causes presyncope and hypotension."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "External pressure can exceed atrial pressure during atrial relaxation.",
        symptoms: ["Atrial collapse appears on echo and impaired venous entry distends the neck veins."],
      },
      {
        structureId: "right_ventricle",
        role: "secondary",
        severity: 2,
        effect: "External pressure transiently exceeds RV pressure during early diastole.",
        symptoms: ["Early diastolic free-wall collapse signals impaired filling."],
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "Inspiratory RV expansion shifts the septum left within the constrained sac.",
        symptoms: ["Reduced LV filling exaggerates the inspiratory fall in systolic pressure."],
      },
      {
        structureId: "inferior_vena_cava_a",
        role: "secondary",
        severity: 2,
        effect: "Elevated right atrial pressure restricts systemic venous drainage.",
        symptoms: ["A dilated IVC with reduced inspiratory collapse supports venous congestion."],
        change: { type: "congested" },
      },
    ],
    markers: [
      {
        id: "pressurized-effusion",
        kind: "effusion",
        label: "Pressurized pericardial effusion",
        description: "The anterior RV surface anchors fluid in the adjacent pericardial space.",
        anchor: { structureId: "right_ventricle", dir: [0.1, -0.2, 1] },
      },
    ],
    rhythmIds: ["sinus-tachycardia", "electrical-alternans"],
    auscultation: {
      s1: "soft",
      s2: "soft",
      extraSounds: [],
      murmurs: [],
      description: "Heart sounds may be globally distant through the effusion. The rate is usually rapid without an intrinsic murmur.",
    },
    sourceIds: ["braunwald", "harrisons", "bates"],
  },
  {
    id: "infective-endocarditis",
    name: "Infective endocarditis",
    abbr: "IE",
    category: "pericardial-inflammatory",
    summary: "Microorganisms establish infected vegetations on an endocardial surface, usually a valve. Persistent bacteremia, valve destruction and embolization link cardiac infection to systemic findings.",
    pathophysiology: [
      "Circulating organisms adhere to susceptible endocardium, prosthetic material or an injured platelet–fibrin surface. Virulent organisms can also infect previously normal valves. Fibrin, platelets and organisms build a friable vegetation.",
      "Invasion can perforate a leaflet, rupture chordae or form a periannular abscess. Fragments of left-sided vegetations embolize systemically, while right-sided infection can seed the lungs.",
    ],
    etiology: [
      "Staphylococcus aureus, viridans group streptococci and enterococci are important causes.",
      "Risk rises with prosthetic valves, prior endocarditis, injection drug use or sustained bacteremia.",
    ],
    symptoms: ["Fever, chills, fatigue or night sweats.", "Dyspnea with valve failure or focal symptoms from emboli."],
    signs: [
      "Fever and a new or changing regurgitant murmur.",
      "Splinter hemorrhages, painless palm or sole lesions (Janeway lesions) or tender digital nodules (Osler nodes) may occur.",
    ],
    hemodynamics: ["Acute valve destruction can abruptly increase regurgitant volume and precipitate heart failure."],
    diagnostics: [
      {
        test: "Multiple blood culture sets",
        finding: "Obtain cultures from separate draws before antibiotics when feasible. Persistent growth of a typical organism strongly supports infection.",
      },
      {
        test: "Echocardiography",
        finding: "TTE assesses vegetation and regurgitation. TEE is more sensitive and is indicated when TTE is negative despite high suspicion, when prosthetic material is present, or to assess abscess and other local complications.",
      },
    ],
    treatment: [
      {
        category: "medication",
        items: ["Prompt IV bactericidal antibiotics are tailored to cultures, susceptibilities and valve type. Examples include cefazolin for susceptible S. aureus and vancomycin for methicillin-resistant S. aureus."],
      },
      {
        category: "surgery",
        items: ["Early valve-team assessment is important for heart failure due to valve destruction, uncontrolled infection, abscess or selected high embolic risk vegetations."],
      },
    ],
    complications: [
      "Septic embolic stroke.",
      "Periannular abscess, conduction block or acute valve failure.",
      "Immune complex glomerulonephritis.",
    ],
    pearls: [
      "A negative initial transthoracic study cannot exclude infection when suspicion is high.",
      "New AV conduction delay during aortic valve infection raises concern for a root abscess.",
      "Right-sided vegetations can present with septic pulmonary emboli.",
    ],
    vitals: { other: "Fever is common, although it can be absent." },
    affected: [
      {
        structureId: "mitral_valve",
        role: "primary",
        severity: 3,
        effect: "A representative mitral vegetation erodes leaflet tissue and impairs closure.",
        symptoms: ["A new apical systolic murmur and dyspnea may accompany leaflet destruction."],
        change: { type: "regurgitant" },
      },
      {
        structureId: "left_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Acute mitral regurgitation raises left atrial systolic pressure.",
        symptoms: ["Pulmonary edema produces crackles and orthopnea."],
      },
      {
        structureId: "chordae_tendineae",
        role: "secondary",
        severity: 2,
        effect: "Infection can weaken chordae and produce a flail mitral leaflet.",
        symptoms: ["Sudden worsening regurgitation causes acute breathlessness."],
      },
    ],
    markers: [
      {
        id: "mitral-vegetation",
        kind: "vegetation",
        label: "Atrial-side mitral vegetation",
        description: "The infected mass sits on the atrial surface of the mitral leaflet and may embolize systemically.",
        anchor: { structureId: "mitral_valve", dir: [0, 1, -0.4] },
      },
    ],
    rhythmIds: ["sinus-tachycardia", "sinus-rhythm"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [
        {
          name: "Mitral regurgitation from leaflet injury",
          timing: "systolic",
          phase: "holo",
          shape: "plateau",
          pitch: "high",
          grade: 3,
          quality: "Blowing",
          bestHeardAt: "mitral",
          radiation: "Left axilla",
        },
      ],
      description: "This mitral example has a new blowing systolic murmur at the apex radiating toward the axilla.",
    },
    sourceIds: ["esc-endocarditis", "braunwald", "bates"],
  },
  {
    id: "myocarditis",
    name: "Myocarditis",
    category: "pericardial-inflammatory",
    summary: "Myocardial inflammation injures myocytes and may present as infarct-like chest pain, new heart failure or an arrhythmia.",
    pathophysiology: [
      "Infection, immune activation or a toxin injures myocytes and recruits inflammatory cells. Edema and cellular injury impair contraction and release cardiac troponin.",
      "Patchy inflammation disrupts electrical propagation, causing arrhythmias or block. Extensive dysfunction raises filling pressures and may progress to shock or later dilated cardiomyopathy.",
    ],
    etiology: [
      "Often follows a viral illness.",
      "Autoimmune disease, drug hypersensitivity or immune checkpoint inhibitor therapy are important alternatives.",
    ],
    symptoms: ["Chest pain, breathlessness, fatigue or palpitations, sometimes after a febrile illness."],
    signs: [
      "Tachycardia, crackles or an S3 with ventricular dysfunction.",
      "Hypotension and cool extremities in fulminant disease.",
    ],
    hemodynamics: ["Acute contractile dysfunction can reduce stroke volume and raise biventricular filling pressures."],
    diagnostics: [
      {
        test: "ECG and troponin",
        finding: "ST–T changes, arrhythmias or conduction block may accompany elevated troponin. Ischemic causes must be evaluated when appropriate.",
      },
      {
        test: "Echocardiography and cardiac MRI",
        finding: "Echo assesses function and effusion. MRI may show edema and nonischemic subepicardial or midwall injury.",
      },
      {
        test: "Endomyocardial biopsy",
        finding: "Selected high-risk presentations or suspected treatable subtypes warrant tissue diagnosis.",
      },
    ],
    treatment: [
      {
        category: "lifestyle",
        items: ["Strenuous exercise is restricted during active disease. Reassessment of rhythm, inflammation and function guides return."],
      },
      {
        category: "medication",
        items: [
          "Loop diuretics such as furosemide relieve congestion. Once hemodynamically stable, patients with reduced EF receive disease-modifying heart failure therapy as tolerated.",
          "Immune checkpoint inhibitor myocarditis calls for urgent specialist assessment and typically corticosteroid therapy such as methylprednisolone.",
        ],
      },
      {
        category: "emergency",
        items: ["Fulminant shock or malignant arrhythmias require intensive care and possible temporary mechanical circulatory support."],
      },
    ],
    complications: ["Ventricular arrhythmias or high-grade AV block.", "Dilated cardiomyopathy or cardiogenic shock."],
    pearls: [
      "Chest pain with troponin elevation can mimic acute coronary syndrome.",
      "A noncoronary distribution of MRI injury supports myocarditis.",
      "New ventricular arrhythmias or AV block with rapidly worsening heart failure are high-risk findings.",
    ],
    affected: [
      {
        structureId: "left_ventricle",
        role: "primary",
        severity: 3,
        effect: "Inflamed myocardium becomes edematous and contracts less effectively.",
        symptoms: ["Chest pain, troponin release and systolic dysfunction can accompany the injury."],
        change: { type: "inflamed" },
      },
      {
        structureId: "right_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Diffuse inflammation may also impair RV systolic performance.",
        symptoms: ["Biventricular disease can add venous distention and edema."],
        change: { type: "hypokinetic" },
      },
      {
        structureId: "bundle_of_his",
        role: "secondary",
        severity: 2,
        effect: "Inflammation extending into septal conduction tissue can interrupt impulse transmission.",
        symptoms: ["High-grade block may cause presyncope or syncope."],
      },
    ],
    markers: [
      {
        id: "myocardial-inflammation",
        kind: "focus",
        label: "Inflamed LV myocardium",
        description: "This focal marker represents one patch of injury in a potentially multifocal process.",
        anchor: { structureId: "left_ventricle", dir: [1, -0.25, -0.4] },
      },
    ],
    rhythmIds: ["sinus-tachycardia", "ventricular-tachycardia"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: ["s3"],
      murmurs: [],
      description: "With systolic dysfunction, an apical S3 may accompany tachycardia. Myocardial inflammation alone has no characteristic murmur.",
    },
    sourceIds: ["esc-myopericardial", "braunwald", "bates"],
  },
];
