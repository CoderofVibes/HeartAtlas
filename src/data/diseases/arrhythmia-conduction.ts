import type { Disease } from "../types";

export const ARRHYTHMIA_CONDUCTION: Disease[] = [
  {
    id: "atrial-fibrillation",
    name: "Atrial fibrillation",
    abbr: "AF",
    category: "arrhythmia-conduction",
    summary: "Disorganized atrial activity abolishes coordinated atrial contraction. Variable AV nodal conduction produces an irregularly irregular ventricular response.",
    pathophysiology: [
      "Triggers often arise in atrial muscle sleeves at the pulmonary vein ostia. Atrial dilation, fibrosis and electrical remodeling allow disorganized activation to persist.",
      "The AV node filters the many arriving wave fronts at irregular intervals. Loss of atrial emptying reduces ventricular filling and promotes blood stasis in the left atrial appendage.",
    ],
    etiology: [
      "Hypertension, valvular disease, heart failure, hyperthyroidism or alcohol exposure.",
      "Age, obesity and obstructive sleep apnea promote atrial remodeling.",
    ],
    symptoms: [
      "Palpitations, exertional dyspnea or fatigue.",
      "Some episodes are silent until stroke or incidental pulse examination.",
    ],
    signs: [
      "Irregularly irregular pulse with variable S1 intensity.",
      "A pulse deficit can occur when short filling cycles generate weak peripheral beats.",
    ],
    hemodynamics: ["Fast, irregular cycles shorten filling time. Loss of atrial contraction particularly affects a stiff LV."],
    diagnostics: [
      { test: "ECG", finding: "Irregular R–R intervals without consistent discrete P waves establish the rhythm." },
      {
        test: "Echo and laboratory testing",
        finding: "Assess chamber size and valve disease, thyroid function and electrolytes for associated conditions.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Hemodynamic instability attributable to AF requires synchronized cardioversion."],
      },
      {
        category: "medication",
        items: [
          "Metoprolol or, with preserved systolic function, diltiazem can control rate. Stroke risk guides anticoagulation.",
          "Direct oral anticoagulants such as apixaban are generally preferred when eligible. Warfarin is used with mechanical valves or moderate-to-severe rheumatic mitral stenosis.",
        ],
      },
      {
        category: "procedure",
        items: ["Rhythm control may include cardioversion or catheter ablation. Arrhythmia duration, anticoagulation and assessment for atrial thrombus guide elective cardioversion."],
      },
    ],
    complications: ["Embolic stroke.", "Tachycardia-mediated cardiomyopathy."],
    pearls: [
      "Pulse irregularity should be confirmed electrocardiographically.",
      "Stroke prevention follows thromboembolic risk even when AF is paroxysmal.",
      "A very rapid irregular wide-complex rhythm may represent preexcited AF and changes acute drug selection.",
    ],
    vitals: { heartRate: "Irregular, often above 100 bpm before rate control." },
    affected: [
      {
        structureId: "left_cardiac_atrium",
        role: "primary",
        severity: 3,
        effect: "Chaotic activation replaces coordinated contraction.",
        symptoms: ["Loss of atrial contribution to LV filling causes fatigue or dyspnea."],
        change: { type: "fibrillating" },
      },
      {
        structureId: "pulmonary_vein_L_sup",
        role: "secondary",
        severity: 2,
        effect: "Atrial sleeves near pulmonary venous ostia are common arrhythmia triggers.",
        symptoms: ["Ectopic bursts can initiate sudden palpitations."],
      },
      {
        structureId: "atrioventricular_node",
        role: "secondary",
        severity: 2,
        effect: "Variable filtering of atrial impulses creates irregular ventricular intervals.",
        symptoms: ["The examiner feels an irregularly irregular pulse."],
      },
      {
        structureId: "left_atrial_appendage",
        role: "secondary",
        severity: 2,
        effect: "Poor appendage emptying promotes stasis and thrombus.",
        symptoms: ["Embolization can cause acute focal neurologic deficits."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Disorganized activity commonly extends across both atria.",
        symptoms: ["Absent organized atrial contraction eliminates discrete jugular a waves."],
        change: { type: "fibrillating" },
      },
    ],
    markers: [
      {
        id: "venous-trigger",
        kind: "focus",
        label: "Pulmonary venous trigger",
        description: "Myocardial sleeves at a pulmonary vein ostium can initiate fibrillation.",
        anchor: { structureId: "pulmonary_vein_L_sup", t: 0.04 },
      },
      {
        id: "appendage-thrombus",
        kind: "thrombus",
        label: "Potential appendage thrombus",
        description: "The atrial anchor points toward the left atrial appendage, a common site of stasis.",
        anchor: { structureId: "left_cardiac_atrium", dir: [0.7, 0.3, 0.65] },
      },
    ],
    rhythmIds: ["atrial-fibrillation"],
    auscultation: {
      s1: "variable",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "S1 varies with diastolic filling time. The cadence is irregularly irregular without an intrinsic murmur.",
    },
    sourceIds: ["af-guideline", "marriott", "lilly"],
  },
  {
    id: "atrial-flutter",
    name: "Atrial flutter",
    category: "arrhythmia-conduction",
    summary: "Typical atrial flutter is a large reentrant circuit in the right atrium. With 2:1 AV conduction, a regular ventricular rate near 150 bpm can conceal the atrial rhythm.",
    pathophysiology: [
      "An organized wave circles the tricuspid annulus and passes through the isthmus between the annulus and inferior vena cava. Each revolution depolarizes the atrium again.",
      "The AV node commonly conducts alternate waves. Rapid ventricular activation shortens filling time, while ineffective atrial emptying increases thromboembolic risk.",
    ],
    etiology: [
      "Right or left atrial enlargement, chronic lung disease or heart failure.",
      "Atrial surgery or ablation can create alternative reentrant circuits.",
    ],
    symptoms: ["Regular rapid palpitations, exercise intolerance or dyspnea."],
    signs: ["A rapid regular pulse with fixed block.", "Variable AV conduction may make the pulse irregular."],
    hemodynamics: ["Shortened diastole and impaired atrial transport may lower output."],
    diagnostics: [
      {
        test: "12-lead ECG",
        finding: "Typical counterclockwise flutter produces negative sawtooth waves in II, III and aVF. Two flutter waves for each QRS yield a ventricular rate near 150 bpm.",
      },
      {
        test: "Transient AV nodal slowing",
        finding: "In a monitored regular narrow-complex tachycardia, transient block can expose ongoing flutter activity.",
      },
    ],
    treatment: [
      { category: "emergency", items: ["Synchronized cardioversion treats instability attributable to flutter."] },
      {
        category: "medication",
        items: ["AV nodal agents such as metoprolol control ventricular rate when appropriate. Anticoagulation uses a stroke-risk approach as in AF."],
      },
      {
        category: "procedure",
        items: ["Cavotricuspid isthmus ablation interrupts typical flutter. Elective cardioversion requires assessment of duration and thromboembolic risk."],
      },
    ],
    complications: ["Thromboembolism.", "Tachycardia-mediated ventricular dysfunction."],
    pearls: [
      "A regular narrow-complex tachycardia near 150 bpm should prompt a search for flutter waves.",
      "Adenosine may expose the circuit by blocking the AV node briefly.",
      "Atrial fibrillation can coexist or emerge after successful flutter ablation.",
    ],
    vitals: { heartRate: "About 150 bpm with 2:1 conduction of atrial activity at 300 bpm." },
    affected: [
      {
        structureId: "right_cardiac_atrium",
        role: "primary",
        severity: 3,
        effect: "A reentrant wave travels around the tricuspid annulus through the inferior isthmus.",
        symptoms: ["Repeated activation generates the continuous sawtooth atrial signal."],
      },
      {
        structureId: "tricuspid_valve",
        role: "secondary",
        severity: 2,
        effect: "The tricuspid annulus forms the central boundary of typical flutter.",
        symptoms: ["The annular circuit sustains rapid palpitations despite structurally normal leaflets."],
      },
      {
        structureId: "atrioventricular_node",
        role: "secondary",
        severity: 2,
        effect: "The node conducts every other atrial impulse in this example.",
        symptoms: ["The ventricular pulse stays regular near 150 bpm."],
      },
    ],
    markers: [
      {
        id: "flutter-isthmus",
        kind: "focus",
        label: "Cavotricuspid isthmus",
        description: "The critical tissue bridge lies in the inferior right atrium between the tricuspid annulus and caval orifice.",
        anchor: { structureId: "right_cardiac_atrium", dir: [0.2, -1, 0.2] },
      },
    ],
    rhythmIds: ["atrial-flutter"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "Fixed 2:1 conduction gives a rapid regular cadence with normal S1 and S2 and no intrinsic murmur.",
    },
    sourceIds: ["svt-guideline", "marriott", "af-guideline"],
  },
  {
    id: "paroxysmal-svt",
    name: "Paroxysmal supraventricular tachycardia",
    abbr: "PSVT",
    category: "arrhythmia-conduction",
    summary: "An abruptly starting and stopping regular tachycardia commonly uses AV nodal reentry. The illustrated rhythm is typical AV nodal reentrant tachycardia (AVNRT).",
    pathophysiology: [
      "In typical AVNRT a premature atrial impulse encounters a refractory fast pathway and travels forward down a slow pathway. The fast pathway recovers in time to carry the impulse backward, completing a circuit near the AV node.",
      "Atrial and ventricular activation occur almost simultaneously. The normal His–Purkinje system usually produces narrow QRS complexes, while retrograde atrial contraction against closed AV valves may cause neck pounding.",
    ],
    etiology: [
      "Dual AV nodal pathway physiology with a triggering premature beat.",
      "Other causes of paroxysmal SVT include accessory-pathway reentry and atrial tachycardia.",
    ],
    symptoms: ["Sudden racing heartbeat, lightheadedness or neck pounding."],
    signs: [
      "Regular rapid pulse with abrupt onset and termination.",
      "Prominent pulsations in the neck may accompany near-simultaneous atrial and ventricular contraction.",
    ],
    hemodynamics: ["Rapid rates reduce diastolic filling and may cause hypotension."],
    diagnostics: [
      {
        test: "ECG during symptoms",
        finding: "Regular narrow complexes with hidden or immediately retrograde P waves favor typical AVNRT.",
      },
      {
        test: "Ambulatory monitoring or electrophysiology study",
        finding: "Captures intermittent episodes or defines the reentrant mechanism before ablation.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["Use synchronized cardioversion when the tachycardia causes hemodynamic instability."],
      },
      {
        category: "procedure",
        items: [
          "Vagal maneuvers such as modified Valsalva can interrupt stable, regular narrow-complex SVT.",
          "Slow-pathway catheter ablation is a definitive option for recurrent symptomatic AVNRT.",
        ],
      },
      {
        category: "medication",
        items: ["IV adenosine transiently blocks the AV node and can terminate stable regular AV node-dependent tachycardia."],
      },
    ],
    complications: [
      "Syncope or ischemia during prolonged tachycardia.",
      "Tachycardia-mediated dysfunction with sustained or frequent episodes.",
    ],
    pearls: [
      "Abrupt onset and offset favor reentry over physiologic sinus tachycardia.",
      "A retrograde P may appear as a tiny terminal deflection in the QRS.",
      "Transient AV block with persistent atrial flutter waves reveals a different mechanism.",
    ],
    vitals: { heartRate: "Typically a regular rapid pulse, 180 bpm in the example." },
    affected: [
      {
        structureId: "atrioventricular_node",
        role: "primary",
        severity: 3,
        effect: "A circuit using fast and slow nodal pathways repeatedly reactivates the AV junction.",
        symptoms: ["The patient feels abrupt regular palpitations."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Retrograde atrial activation can occur against a closed tricuspid valve.",
        symptoms: ["Venous pressure waves cause visible neck pulsations."],
      },
      {
        structureId: "bundle_of_his",
        role: "secondary",
        severity: 2,
        effect: "Antegrade impulses recruit the His–Purkinje system normally but at high frequency.",
        symptoms: ["Rapid narrow QRS complexes correspond to the fast regular pulse."],
      },
    ],
    markers: [
      {
        id: "nodal-reentry",
        kind: "focus",
        label: "AV nodal reentry",
        description: "Typical AV nodal reentry travels forward down the slow pathway and backward up the fast pathway.",
        anchor: { structureId: "atrioventricular_node", dir: [0, -1, 0] },
      },
    ],
    rhythmIds: ["avnrt"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "The cadence is very fast and regular with little audible diastolic pause and no characteristic murmur.",
    },
    sourceIds: ["svt-guideline", "braunwald", "marriott"],
  },
  {
    id: "wolff-parkinson-white",
    name: "Wolff–Parkinson–White syndrome",
    abbr: "WPW",
    category: "arrhythmia-conduction",
    summary: "An accessory atrioventricular connection bypasses AV nodal delay. Preexcitation in sinus rhythm plus symptomatic tachyarrhythmia constitutes the syndrome.",
    pathophysiology: [
      "An atrioventricular muscle bridge activates a portion of ventricular myocardium early. Slow initial cell-to-cell spread creates a delta wave until usual His–Purkinje activation merges with it.",
      "The connection can provide one limb of a reentrant circuit. During atrial fibrillation a rapidly conducting pathway can deliver impulses to the ventricles at dangerous rates.",
    ],
    etiology: ["Congenital accessory pathway across an AV annulus. The illustrated pathway crosses the left free wall."],
    symptoms: ["Abrupt episodic palpitations, dizziness or syncope."],
    signs: [
      "Normal examination between episodes.",
      "A rapid regular pulse during orthodromic reentry or a very rapid irregular pulse during preexcited AF.",
    ],
    diagnostics: [
      {
        test: "Sinus ECG",
        finding: "Short PR, slurred initial QRS (delta wave) and widened QRS indicate manifest preexcitation.",
      },
      {
        test: "Electrophysiology study",
        finding: "Localizes the pathway and evaluates its ability to conduct rapidly.",
      },
    ],
    treatment: [
      {
        category: "procedure",
        items: ["Catheter ablation is definitive treatment for a symptomatic accessory pathway."],
      },
      {
        category: "emergency",
        items: ["Unstable preexcited AF requires synchronized cardioversion. Avoid isolated AV nodal blockade in preexcited AF."],
      },
      {
        category: "medication",
        items: ["IV procainamide or ibutilide is an option for stable preexcited AF under monitoring."],
      },
    ],
    complications: [
      "Accessory-pathway reentrant tachycardia.",
      "Ventricular fibrillation following rapid preexcited atrial fibrillation.",
    ],
    pearls: [
      "A delta wave during sinus rhythm is a clue to antegrade accessory conduction.",
      "Orthodromic reentry usually has a narrow QRS because antegrade conduction uses the AV node.",
      "An irregular wide-complex tachycardia with preexcitation changes the safety of AV nodal drugs.",
    ],
    affected: [
      {
        structureId: "mitral_valve",
        role: "primary",
        severity: 3,
        effect: "An accessory muscle bridge crosses the left atrioventricular groove at the lateral mitral annulus, bypassing the fibrous insulation of the AV ring. The valve leaflets themselves are normal.",
        symptoms: ["Participation in reentry produces sudden racing palpitations."],
      },
      {
        structureId: "left_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "An atrial impulse can reach the ventricular insertion early through the bypass tract.",
        symptoms: ["Rapid transmission of fibrillation may cause presyncope or collapse."],
      },
      {
        structureId: "left_ventricle",
        role: "secondary",
        severity: 2,
        effect: "Early local depolarization fuses with normal ventricular activation.",
        symptoms: ["A short PR and slurred QRS upstroke appear on the resting ECG."],
      },
      {
        structureId: "atrioventricular_node",
        role: "secondary",
        severity: 2,
        effect: "The normal AV node can serve as the forward limb during orthodromic reentry.",
        symptoms: ["A regular narrow-complex tachycardia may accompany palpitations."],
      },
    ],
    markers: [
      {
        id: "accessory-bridge",
        kind: "focus",
        label: "Left free-wall accessory pathway",
        description: "The mitral annulus anchors a schematic location for an accessory muscle bridge absent from the catalog.",
        anchor: { structureId: "mitral_valve", dir: [1, 0, 0] },
      },
    ],
    rhythmIds: ["wpw-preexcitation"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "Sinus preexcitation usually produces normal S1 and S2 without a murmur.",
    },
    sourceIds: ["svt-guideline", "marriott", "af-guideline"],
  },
  {
    id: "ventricular-tachycardia",
    name: "Ventricular tachycardia",
    abbr: "VT",
    category: "arrhythmia-conduction",
    summary: "Rapid ventricular activation can produce a perfusing rhythm or cardiac arrest. Monomorphic VT often reflects scar reentry. Torsades de pointes is polymorphic VT associated with prolonged repolarization.",
    pathophysiology: [
      "Slow conduction through surviving muscle in or around a scar can establish reentry. Ventricular depolarization outside the usual conduction sequence yields broad complexes and can dissociate from atrial activity.",
      "In long-QT states, triggered activity during delayed repolarization can initiate torsades, with changing QRS axis. Rapid ineffective contraction lowers stroke volume and can degenerate into ventricular fibrillation.",
    ],
    etiology: [
      "Prior infarction, cardiomyopathy or acute ischemia.",
      "Congenital long QT, QT-prolonging drugs, hypokalemia or hypomagnesemia predispose to torsades.",
    ],
    symptoms: ["Racing heart, chest discomfort, breathlessness or syncope."],
    signs: [
      "Rapid pulse with possible hypotension or loss of pulse.",
      "Intermittent cannon jugular a waves can accompany AV dissociation.",
    ],
    hemodynamics: ["Rapid uncoordinated ejection limits filling time and may eliminate effective output."],
    diagnostics: [
      {
        test: "ECG",
        finding: "AV dissociation, capture beats or fusion beats during a regular broad-complex tachycardia favor VT. Twisting polymorphic complexes preceded by a prolonged QT favor torsades.",
      },
      {
        test: "Electrolytes and structural assessment",
        finding: "Assess potassium, magnesium, ischemia, ventricular function and scar substrate.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: [
          "Pulseless VT requires CPR and defibrillation. Unstable monomorphic VT with a pulse requires synchronized cardioversion.",
          "Sustained polymorphic VT requires an unsynchronized shock because synchronization is unreliable.",
        ],
      },
      {
        category: "medication",
        items: [
          "A monitored antiarrhythmic such as procainamide or amiodarone is an option for selected stable monomorphic VT.",
          "For torsades, give IV magnesium, correct electrolytes and withdraw QT-prolonging agents.",
        ],
      },
      {
        category: "device",
        items: ["An implantable defibrillator protects eligible survivors of sustained VT from sudden death after reversible causes have been assessed."],
      },
      {
        category: "procedure",
        items: ["Catheter ablation can interrupt scar-related circuits in recurrent monomorphic VT."],
      },
    ],
    complications: ["Ventricular fibrillation.", "Cardiogenic shock or sudden death."],
    pearls: [
      "A wide-complex tachycardia in structural heart disease should be presumed ventricular until clarified.",
      "Torsades specifically requires a prolonged QT on the underlying rhythm.",
      "The presence of a pulse and rhythm morphology determine the electrical intervention.",
    ],
    vitals: {
      heartRate: "180 bpm in the monomorphic example. A peripheral pulse may be absent.",
      bloodPressure: "Ranges from maintained pressure to circulatory collapse.",
    },
    affected: [
      {
        structureId: "left_ventricle",
        role: "primary",
        severity: 3,
        effect: "Scar-border myocardium supports the illustrated monomorphic circuit.",
        symptoms: ["A fast ventricular rhythm produces palpitations and may cause syncope."],
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "The activation wave spreads across the septum outside the usual synchronized sequence.",
        symptoms: ["Slow myocardial spread contributes to a wide QRS on ECG."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Sinus activity may continue independently of the rapid ventricles.",
        symptoms: ["Atrial systole against a closed tricuspid valve produces intermittent cannon a waves."],
      },
    ],
    markers: [
      {
        id: "scar-circuit",
        kind: "focus",
        label: "LV scar reentry",
        description: "This marker depicts one monomorphic scar circuit. Torsades has a different repolarization-dependent mechanism.",
        anchor: { structureId: "left_ventricle", dir: [1, 0, -0.4] },
      },
    ],
    rhythmIds: ["ventricular-tachycardia", "torsades-de-pointes", "prolonged-qt"],
    auscultation: {
      s1: "variable",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "In perfusing VT the rhythm is rapid, with varying S1 intensity when the atria and ventricles are dissociated.",
    },
    sourceIds: ["aha-resuscitation", "braunwald", "marriott"],
  },
  {
    id: "ventricular-fibrillation",
    name: "Ventricular fibrillation",
    abbr: "VF",
    category: "arrhythmia-conduction",
    summary: "Chaotic ventricular electrical activity abolishes coordinated ejection, producing sudden pulseless cardiac arrest.",
    pathophysiology: [
      "Ischemia, scar or an electrical disorder can break an activation wave into multiple disorganized fronts. Ventricular regions activate asynchronously instead of producing a unified systole.",
      "Aortic pressure and coronary perfusion rapidly collapse. Cerebral hypoperfusion causes loss of consciousness and agonal gasps or apnea.",
    ],
    etiology: [
      "Acute coronary occlusion or degeneration of VT.",
      "Cardiomyopathy, inherited electrical disease or severe electrolyte disturbance.",
    ],
    symptoms: [
      "No ongoing symptoms can be reported after loss of consciousness.",
      "Some patients report chest discomfort or palpitations immediately before collapse.",
    ],
    signs: ["Sudden unresponsiveness with absent pulse.", "Agonal gasps or absent normal breathing."],
    hemodynamics: ["There is no effective stroke volume or spontaneous perfusing pulse."],
    diagnostics: [
      {
        test: "Monitor or defibrillator tracing",
        finding: "Chaotic irregular oscillations lack identifiable QRS complexes. Clinical assessment confirms pulseless arrest.",
      },
    ],
    treatment: [
      {
        category: "emergency",
        items: ["High-quality CPR and prompt unsynchronized defibrillation take priority. Resume compressions immediately after each shock."],
      },
      {
        category: "medication",
        items: ["Epinephrine is used during the arrest algorithm. Amiodarone or lidocaine may be used for shock-refractory VF."],
      },
      {
        category: "procedure",
        items: ["After return of circulation, persistent ST elevation suggesting acute coronary occlusion warrants emergency coronary angiography with reperfusion when indicated."],
      },
    ],
    complications: ["Hypoxic–ischemic brain injury.", "Death without timely return of circulation."],
    pearls: [
      "VF and pulseless VT are shockable arrest rhythms.",
      "Agonal gasps can occur during cardiac arrest.",
      "Synchronized cardioversion requires identifiable QRS complexes and cannot synchronize to VF.",
    ],
    vitals: {
      heartRate: "No organized ventricular rate or palpable pulse.",
      bloodPressure: "No effective spontaneous blood pressure.",
    },
    affected: [
      {
        structureId: "left_ventricle",
        role: "primary",
        severity: 3,
        effect: "Disorganized contraction prevents systemic ejection.",
        symptoms: ["Loss of cerebral perfusion causes abrupt unresponsiveness."],
        change: { type: "fibrillating" },
      },
      {
        structureId: "right_ventricle",
        role: "primary",
        severity: 3,
        effect: "Chaotic activation also abolishes effective pulmonary flow.",
        symptoms: ["Rapid loss of circulation produces collapse and agonal breathing."],
        change: { type: "fibrillating" },
      },
      {
        structureId: "ascending_aorta",
        role: "secondary",
        severity: 2,
        effect: "No coordinated LV stroke volume reaches the aorta.",
        symptoms: ["Carotid and peripheral pulses are absent."],
      },
    ],
    markers: [
      {
        id: "ventricular-disorder",
        kind: "focus",
        label: "Disorganized ventricular activation",
        description: "The marker identifies involved myocardium. Chaotic wave fronts are distributed across the ventricles.",
        anchor: { structureId: "left_ventricle", dir: [1, -0.2, 0.3] },
      },
    ],
    rhythmIds: ["ventricular-fibrillation"],
    // The associated rhythm has zero organized beats, so there are no heart sounds.
    auscultation: {
      s1: "absent",
      s2: "absent",
      extraSounds: [],
      murmurs: [],
      description: "There are no organized S1 or S2 sounds and no murmur during pulseless ventricular fibrillation.",
    },
    sourceIds: ["aha-resuscitation", "braunwald", "marriott"],
  },
  {
    id: "sick-sinus-syndrome",
    name: "Sinus node dysfunction",
    aka: ["Sick sinus syndrome"],
    category: "arrhythmia-conduction",
    summary: "A diseased sinus node fires too slowly, pauses or fails to increase rate with exercise. Some patients alternate between atrial tachyarrhythmias and symptomatic bradycardia.",
    pathophysiology: [
      "Fibrosis of the sinus node or surrounding atrial tissue impairs automaticity or impulse exit. Symptoms reflect the duration of the pause and the reliability of escape pacemakers.",
      "Atrial remodeling also favors tachyarrhythmias. Suppression of sinus automaticity during AF may leave a prolonged pause when the tachyarrhythmia terminates.",
    ],
    etiology: [
      "Age-related nodal and atrial fibrosis.",
      "Reversible contributors include rate-slowing drugs, hypothyroidism and sleep-disordered breathing.",
    ],
    symptoms: [
      "Fatigue on exertion, dizziness or syncope.",
      "Tachycardia–bradycardia episodes may cause palpitations followed by near-syncope.",
    ],
    signs: ["Inappropriately slow pulse, pauses or a limited heart-rate response to activity."],
    hemodynamics: ["When rate fails to rise during exercise, cardiac output cannot meet demand."],
    diagnostics: [
      {
        test: "ECG and ambulatory monitoring",
        finding: "Sinus bradycardia, pauses or postconversion pauses should correlate with symptoms.",
      },
      {
        test: "Exercise testing and cause assessment",
        finding: "A blunted rate response supports chronotropic incompetence. Review medications, thyroid function and other reversible factors.",
      },
    ],
    treatment: [
      { category: "medication", items: ["Withdraw or adjust contributory rate-slowing agents when appropriate."] },
      {
        category: "emergency",
        items: ["Unstable symptomatic bradycardia may require atropine and temporary pacing or adrenergic support."],
      },
      {
        category: "device",
        items: ["Permanent pacing treats symptomatic dysfunction when reversible factors have been addressed."],
      },
    ],
    complications: ["Recurrent syncope with injury.", "Atrial fibrillation and associated embolic risk."],
    pearls: [
      "Symptom–rhythm correlation guides pacing decisions.",
      "An asymptomatic low resting rate can be physiologic.",
      "A long pause after AF terminates is a classic tachycardia–bradycardia clue.",
    ],
    vitals: { heartRate: "Inappropriately low for the activity level or intermittently interrupted by pauses." },
    affected: [
      {
        structureId: "sinoatrial_node",
        role: "primary",
        severity: 3,
        effect: "Impaired impulse formation or exit slows the native atrial rate.",
        symptoms: ["Bradycardia and pauses cause fatigue, presyncope or syncope."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Surrounding atrial fibrosis can impair impulse exit and promote atrial tachyarrhythmias.",
        symptoms: ["Palpitations may alternate with a slow pulse."],
      },
      {
        structureId: "atrioventricular_node",
        role: "secondary",
        severity: 2,
        effect: "A junctional escape can take over during prolonged sinus pauses.",
        symptoms: ["A delayed or slow escape allows transient hypotension and lightheadedness."],
      },
    ],
    markers: [
      {
        id: "sinus-dysfunction",
        kind: "focus",
        label: "Sinus node dysfunction",
        description: "The schematic node marks the origin of slow sinus activity.",
        anchor: { structureId: "sinoatrial_node", dir: [0, 1, 0] },
      },
    ],
    rhythmIds: ["sinus-bradycardia", "atrial-fibrillation"],
    auscultation: {
      s1: "normal",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "During isolated sinus bradycardia, normal S1 and S2 recur slowly without a characteristic murmur.",
    },
    sourceIds: ["braunwald", "marriott", "bradycardia-guideline"],
  },
  {
    id: "atrioventricular-block",
    name: "Atrioventricular block",
    abbr: "AV block",
    category: "arrhythmia-conduction",
    summary: "Atrial impulses encounter delay, intermittent failure or complete interruption between atria and ventricles. The PR sequence and atrial–ventricular relationship identify the degree of block.",
    pathophysiology: [
      "Nodal delay may prolong every PR interval or progressively lengthen PR until a beat drops (Mobitz I). Disease in the His–Purkinje system can interrupt conduction abruptly despite a constant PR on conducted beats (Mobitz II).",
      "Complete block leaves atria and ventricles under independent pacemakers. A junctional escape may be narrow and relatively reliable. A distal ventricular escape is usually slower and wider.",
    ],
    etiology: [
      "Age-related conduction fibrosis, ischemia or infarction.",
      "AV nodal drugs, Lyme carditis and infiltrative disease can impair conduction.",
    ],
    symptoms: [
      "Often asymptomatic in first-degree block.",
      "Fatigue, presyncope or syncope with dropped beats or slow escape.",
    ],
    signs: ["Slow pulse or pauses.", "Variable S1 and intermittent cannon a waves in complete block."],
    hemodynamics: ["Bradycardia limits cardiac output. Complete block also loses AV synchrony."],
    diagnostics: [
      {
        test: "12-lead ECG",
        finding: "First-degree block has PR over 200 ms with 1:1 conduction. Mobitz I shows progressive PR lengthening then a dropped QRS. Mobitz II drops QRS complexes with fixed conducted PR intervals. Complete block shows independent atrial and ventricular rhythms.",
      },
      {
        test: "Telemetry and reversible causes",
        finding: "Monitor intermittent block and evaluate ischemia, drug effects, electrolytes and exposure history.",
      },
    ],
    treatment: [
      {
        category: "medication",
        items: ["Address reversible causes, including offending drugs or infection when identified."],
      },
      {
        category: "emergency",
        items: ["Symptomatic unstable bradycardia requires urgent stabilization. Atropine may help nodal block. Prepare pacing promptly in high-grade or suspected infranodal block."],
      },
      {
        category: "device",
        items: ["Acquired Mobitz II, high-grade or complete block without a reversible or physiologic cause generally warrants permanent pacing even without symptoms."],
      },
    ],
    complications: ["Asystole or sudden death if the escape fails.", "Injury from syncope."],
    pearls: [
      "A 2:1 block alone usually cannot distinguish Mobitz I from Mobitz II.",
      "A wide QRS raises concern for infranodal disease.",
      "In complete block, P waves march through QRS complexes at their own rate.",
    ],
    vitals: { heartRate: "May be normal in first-degree block or profoundly slow with a distal escape." },
    affected: [
      {
        structureId: "atrioventricular_node",
        role: "primary",
        severity: 3,
        effect: "Nodal delay commonly causes first-degree or Mobitz I block.",
        symptoms: ["Intermittent nodal failure may cause grouped pulses or pauses."],
      },
      {
        structureId: "bundle_of_his",
        role: "primary",
        severity: 3,
        effect: "His or distal conduction disease can abruptly block otherwise timely impulses.",
        symptoms: ["Dropped ventricular beats can cause presyncope or syncope."],
        change: { type: "blocked" },
      },
      {
        structureId: "purkinje_fibers",
        role: "secondary",
        severity: 2,
        effect: "A distal escape focus may take over if no impulses conduct.",
        symptoms: ["A slow broad-complex escape can cause hypotension."],
      },
      {
        structureId: "right_cardiac_atrium",
        role: "secondary",
        severity: 2,
        effect: "Sinus atrial activity continues independently in complete block.",
        symptoms: ["Atrial contraction against a closed tricuspid valve causes intermittent cannon a waves."],
      },
    ],
    markers: [
      {
        id: "nodal-delay",
        kind: "focus",
        label: "Nodal conduction delay",
        description: "A common level of first-degree or Mobitz I delay.",
        anchor: { structureId: "atrioventricular_node", dir: [0, -1, 0] },
      },
      {
        id: "distal-block",
        kind: "block",
        label: "Infranodal conduction failure",
        description: "The His bundle marks one possible site of advanced block.",
        anchor: { structureId: "bundle_of_his", dir: [0, -1, 0] },
      },
    ],
    rhythmIds: ["first-degree-av-block", "mobitz-type-1", "mobitz-type-2", "third-degree-av-block"],
    auscultation: {
      s1: "soft",
      s2: "normal",
      extraSounds: [],
      murmurs: [],
      description: "With first-degree block S1 may be soft because the AV valves drift toward closure during the long PR interval. Complete block can instead vary S1 intensity.",
    },
    sourceIds: ["braunwald", "marriott", "bradycardia-guideline"],
  },
  {
    id: "bundle-branch-block",
    name: "Bundle branch block",
    abbr: "BBB",
    category: "arrhythmia-conduction",
    summary: "Interruption of one bundle branch delays depolarization of its ventricle, widening the QRS and altering repolarization.",
    pathophysiology: [
      "The intact branch activates its ventricle first. The impulse then spreads more slowly through myocardium to the opposite side, prolonging the adult QRS to at least 120 ms in complete block.",
      "Delayed ejection changes semilunar valve closure timing. Right bundle block delays P2, while left bundle block can delay A2 beyond P2 and reverse the normal split.",
    ],
    etiology: [
      "Conduction system fibrosis or structural heart disease.",
      "RV strain may accompany right block. Cardiomyopathy, ischemic disease or hypertension may accompany left block.",
    ],
    symptoms: [
      "Isolated block is frequently asymptomatic.",
      "Dyspnea or chest discomfort suggests the associated disease. Syncope raises concern for additional conduction disease.",
    ],
    signs: ["Wide S2 split in right block or paradoxical split in left block."],
    diagnostics: [
      {
        test: "12-lead ECG",
        finding: "RBBB typically shows a terminal R′ in V1 and broad S in I or V6. LBBB produces a broad lateral R wave and predominantly negative V1 with secondary ST–T discordance.",
      },
      { test: "Echocardiography", finding: "Assesses structural disease, particularly with newly identified LBBB." },
    ],
    treatment: [
      {
        category: "device",
        items: ["Isolated asymptomatic block generally requires observation. Cardiac resynchronization is indicated in selected patients with symptomatic systolic failure and a sufficiently wide QRS, especially LBBB."],
      },
    ],
    complications: [
      "Progression to advanced block in more extensive conduction disease.",
      "Mechanical dyssynchrony contributing to heart failure, especially with LBBB.",
    ],
    pearls: [
      "Use V1 and lateral leads to classify a wide QRS.",
      "New LBBB alone does not diagnose acute coronary occlusion.",
      "Syncope with bundle disease warrants evaluation for intermittent high-grade block.",
    ],
    affected: [
      {
        structureId: "right_bundle_branch",
        role: "primary",
        severity: 3,
        effect: "Right branch interruption delays RV activation in the right-block variant.",
        symptoms: ["Delayed pulmonic closure produces wide splitting of S2."],
        change: { type: "blocked" },
      },
      {
        structureId: "left_bundle_branch",
        role: "primary",
        severity: 3,
        effect: "In the left-block variant (choose it from the rhythm list), the left bundle is interrupted instead and LV activation is delayed. The overview shows the right-block variant.",
        symptoms: ["Delayed aortic closure can produce paradoxical S2 splitting."],
      },
      {
        structureId: "interventricular_septum",
        role: "secondary",
        severity: 2,
        effect: "Septal activation changes direction in LBBB, altering contraction timing.",
        symptoms: ["Abnormal septal motion is visible on echocardiography."],
      },
      {
        structureId: "right_ventricle",
        role: "secondary",
        severity: 2,
        effect: "In RBBB, late cell-to-cell activation delays RV ejection.",
        symptoms: ["Late P2 widens the split heard at the pulmonic post."],
      },
    ],
    markers: [
      {
        id: "right-block",
        kind: "block",
        label: "Right bundle variant",
        description: "Interrupted right bundle conduction delays RV activation.",
        anchor: { structureId: "right_bundle_branch", dir: [0, -1, 0] },
      },
      {
        id: "left-block",
        kind: "block",
        label: "Left bundle variant",
        description: "This alternative lesion delays LV activation in LBBB.",
        anchor: { structureId: "left_bundle_branch", dir: [0, -1, 0] },
      },
    ],
    rhythmIds: ["right-bundle-branch-block", "left-bundle-branch-block"],
    auscultation: {
      s1: "normal",
      s2: "wide-split",
      extraSounds: [],
      murmurs: [],
      description: "In the illustrated right bundle variant, P2 is delayed and S2 is widely split. The left bundle variant may instead produce paradoxical splitting.",
    },
    sourceIds: ["braunwald", "marriott", "bradycardia-guideline"],
  },
];
