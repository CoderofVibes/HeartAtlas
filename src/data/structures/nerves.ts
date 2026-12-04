import type { StructureContent } from "../types";
import { fact, schematicNote } from "./common";

export const nerves: StructureContent[] = [
  {
    id: "vagus_cardiac_branches",
    summary: "Cardiac branches of the vagus nerves provide parasympathetic input that slows the sinus rate and AV nodal conduction.",
    anatomy: [
      "Preganglionic parasympathetic fibers leave the medulla in the right and left vagus nerves. Cervical and thoracic cardiac branches reach the cardiac plexus and synapse in small ganglia in or near the atrial walls and epicardial fat pads.",
      "Short postganglionic fibers reach the nodes and atrial myocardium. The right vagus often has greater influence on sinus rate and the left on AV conduction, with considerable overlap. Vagal afferents also carry cardiovascular reflex information to the brainstem.",
    ],
    function: ["Acetylcholine at muscarinic M2 receptors slows phase 4 depolarization in the sinus node and prolongs AV nodal refractoriness. Resting vagal tone keeps the sinus rate below its rate after autonomic blockade."],
    facts: [
      fact("Cranial nerve", "X, the vagus"),
      fact("Autonomic efferent chain", "Two neurons, with the ganglion close to the heart"),
      fact("Cardiac effector receptor", "Muscarinic M2"),
      fact("Efferent neurotransmitter", "Acetylcholine at both ganglion and effector"),
      fact("Respiratory sinus arrhythmia", "Heart rate usually rises on inspiration and falls on expiration"),
    ],
    clinical: [
      "A vagal surge can cause sinus slowing or AV block, particularly during an inferior myocardial infarction.",
      "Transiently increased vagal tone can interrupt a reentrant tachycardia whose circuit depends on AV nodal conduction.",
      "During atrial flutter, transient AV slowing may expose flutter waves while the atrial circuit continues.",
      "A newly transplanted, denervated heart commonly has a higher resting sinus rate because tonic vagal restraint is lost.",
    ],
    examAndImaging: [
      "On ECG, respiratory variation in successive sinus intervals with a consistent P-wave morphology supports respiratory sinus arrhythmia.",
      "Telemetry during a reflex episode may show sinus slowing before AV block, a clue to a vagal mechanism.",
    ],
    modelNote: schematicNote,
    related: ["cardiac_plexus", "sinoatrial_node", "atrioventricular_node", "aortic_arch"],
    sourceIds: ["moore", "guyton", "braunwald", "marriott"],
  },
  {
    id: "sympathetic_cardiac_nerves",
    summary: "Sympathetic cardiac nerves increase heart rate, conduction speed and contractility. Cardiac pain afferents travel back along many of the same routes.",
    anatomy: [
      "Preganglionic neurons arise in the upper thoracic spinal cord and synapse in cervical or upper thoracic sympathetic ganglia. Postganglionic cardiac nerves descend or pass medially to the cardiac plexus and then follow vessels to the myocardium.",
      "Visceral afferents from ischemic myocardium return alongside sympathetic fibers to upper thoracic dorsal root ganglia. Convergence with somatic afferents in the spinal cord helps explain referred discomfort in the chest and medial upper limb.",
    ],
    function: ["Norepinephrine stimulates cardiac β1 receptors. Faster sinus firing, shorter AV nodal delay, stronger contraction and faster relaxation increase output during exercise or stress."],
    facts: [
      fact("Preganglionic origin", "Principally T1–T5 spinal segments"),
      fact("Common pain referral levels", "T1–T4, with overlap into adjacent upper thoracic segments"),
      fact("Preganglionic transmitter", "Acetylcholine at nicotinic receptors"),
      fact("Principal postganglionic transmitter", "Norepinephrine"),
      fact("Principal myocardial receptor", "β1 adrenergic receptor"),
    ],
    clinical: [
      "Spinal convergence allows myocardial ischemia to be perceived in the chest or arm even when the somatic tissues there are normal.",
      "Excess adrenergic drive increases myocardial oxygen demand by raising rate and contractility, which can exacerbate ischemia across a fixed stenosis.",
      "Sympathetic stimulation can promote ventricular ectopy through increased automaticity and calcium loading.",
      "Cardiac autonomic neuropathy can blunt pain perception and heart rate responses, contributing to silent ischemia or exercise intolerance.",
    ],
    examAndImaging: [
      "A rise in sinus rate and contractility during exertion reflects sympathetic recruitment after early vagal withdrawal.",
      "During ischemia, interpret referred pain together with ECG and biomarkers. Its location alone cannot identify the obstructed artery.",
    ],
    modelNote: schematicNote,
    related: ["cardiac_plexus", "vagus_cardiac_branches", "sinoatrial_node", "left_ventricle"],
    sourceIds: ["moore", "guyton", "lilly"],
  },
  {
    id: "cardiac_plexus",
    summary: "Autonomic fibers intermingle at the base of the heart before traveling to cardiac ganglia, vessels and myocardium.",
    anatomy: [
      "A superficial part lies beneath the aortic arch near the ligamentum arteriosum. A deeper part lies anterior to the tracheal bifurcation and posterior to the arch. Both receive fibers associated with the vagus and sympathetic trunks.",
      "Extensions follow the right and left coronary arteries and reach intrinsic cardiac ganglia. The plexus is a network with variable connections, and it also carries afferent fibers returning from the heart.",
    ],
    function: ["The plexus distributes extrinsic autonomic signals that adjust pacemaker activity, conduction and contraction. Intrinsic ganglia participate in local reflex control."],
    facts: [
      fact("Anatomical subdivisions", "Two, superficial and deep"),
      fact("Parasympathetic outflow", "Preganglionic fibers from cranial nerve X"),
      fact("Sympathetic outflow", "Preganglionic origin chiefly T1–T5, with postganglionic fibers reaching the plexus"),
      fact("Reflex afferents", "Many travel centrally with the vagus"),
      fact("Ischemic pain afferents", "Predominantly accompany sympathetic nerves to upper thoracic segments"),
    ],
    clinical: [
      "Cardiac transplantation interrupts extrinsic innervation. An early increase in heart rate with exercise is blunted, with later acceleration mediated by circulating catecholamines.",
      "Denervation can reduce typical anginal warning symptoms after transplantation even when coronary disease develops.",
      "Ablation near pulmonary vein antra can alter autonomic input because ganglionated plexuses lie in adjacent epicardial fat.",
      "Disruption of autonomic pathways during surgery at the great vessels can change sinus rate and atrial rhythm.",
    ],
    examAndImaging: [
      "Changes in heart rate with deep breathing or exertion assess the integrated autonomic response. Routine ECG cannot localize a lesion to one plexus subdivision.",
      "CT identifies the arch, pulmonary artery and tracheal bifurcation as regional landmarks. Individual cardiac autonomic fibers are below routine clinical image resolution.",
    ],
    modelNote: schematicNote,
    related: ["vagus_cardiac_branches", "sympathetic_cardiac_nerves", "aortic_arch", "ligamentum_arteriosum", "sinoatrial_node"],
    sourceIds: ["moore", "grays", "guyton", "braunwald"],
  },
];
