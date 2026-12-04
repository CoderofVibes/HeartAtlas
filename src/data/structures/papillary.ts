import type { StructureContent } from "../types";
import { fact, pda } from "./common";

export const papillary: StructureContent[] = [
  {
    id: "papillary_muscle_of_heart_ant",
    summary: "The anterior papillary muscle is the largest group supporting the tricuspid valve.",
    anatomy: ["It projects from the anterior right ventricular free wall. The moderator band reaches its base from the septum. Chordae fan toward the anterior and posterior tricuspid leaflets."],
    function: ["Early systolic contraction tensions the chordae as the free wall shortens and prevents eversion of the leaflet edges."],
    supply: {
      arterial: "Right ventricular branches and septal perforators reaching the moderator band can both contribute.",
      venous: "Local venules return blood to the right ventricular venous system.",
      innervation: "Sympathetic fibers modulate force. Right bundle fibers in the moderator band deliver electrical activation.",
    },
    facts: [
      fact("Valve supported", "Tricuspid"),
      fact("Typical chordal distribution", "Two adjacent leaflet groups, anterior and posterior"),
      fact("Electrical connection", "Right bundle fibers reach the muscle along the moderator band"),
    ],
    clinical: [
      "Right ventricular dilation displaces the muscle and tethers leaflets away from the annular plane, contributing to functional regurgitation.",
      "Traumatic rupture can leave a flail tricuspid leaflet and cause systolic flow into the right atrium.",
    ],
    modelNote: "The atlas mesh name omits the ventricle. This is the anterior papillary muscle of the right ventricle.",
    related: ["right_ventricle", "tricuspid_valve", "moderator_band"],
    sourceIds: ["grays", "netter", "otto"],
  },
  {
    id: "papillary_muscle_of_heart_pos",
    summary: "The posterior papillary group supports the inferior portion of the tricuspid apparatus.",
    anatomy: ["One or more muscular heads arise from the inferior right ventricular wall and send chordae toward the posterior and septal tricuspid leaflets."],
    function: ["Contraction maintains chordal tension on the adjacent leaflet margins during systole."],
    supply: {
      arterial: "Regional inferior right ventricular branches supply the muscle with its wall of origin.",
      venous: "Venules drain with the inferior right ventricular wall.",
      innervation: "Cardiac sympathetic fibers modulate contraction of the muscle.",
    },
    facts: [
      fact("Ventricular surface", "Diaphragmatic wall of the right ventricle"),
      fact("Typical chordal distribution", "Two adjacent leaflet groups, posterior and septal"),
    ],
    clinical: [
      "Inferior right ventricular ischemia can impair regional motion and alter tricuspid leaflet support.",
      "Multiple small heads can resemble an intracavitary mass on a single echo slice. Their muscular continuity and attached chordae help identify them.",
    ],
    modelNote: "The atlas mesh name omits the ventricle. This is the posterior papillary muscle of the right ventricle.",
    related: ["right_ventricle", "tricuspid_valve", "papillary_muscle_of_heart_med"],
    sourceIds: ["moore", "netter", "otto"],
  },
  {
    id: "papillary_muscle_of_heart_med",
    summary: "The small septal papillary group anchors part of the tricuspid apparatus to the ventricular septum.",
    anatomy: ["Small, variable projections arise from the right surface of the septum near the outflow tract. Chordae may also arise directly from septal muscle."],
    function: ["The septal attachments stabilize the neighboring anterior and septal tricuspid leaflet margins during systole."],
    supply: {
      arterial: "Regional septal perforators supply the muscle from its septal base.",
      venous: "Local septal venules drain the tissue.",
      innervation: "Sympathetic fibers modulate the contractile response of septal myocardium.",
    },
    facts: [
      fact("Wall of origin", "Right ventricular face of the septum"),
      fact("Chordal arrangement", "Variable small heads and direct septal attachments"),
    ],
    clinical: [
      "Chordal attachments near a ventricular septal defect can complicate surgical exposure because their division compromises leaflet support.",
      "Shortened or adherent septal chordae can restrict leaflet motion in congenital tricuspid malformations.",
    ],
    modelNote: "The atlas calls this muscle medial and omits the ventricle. It is the septal papillary muscle of the right ventricle.",
    related: ["interventricular_septum", "tricuspid_valve", "right_ventricle"],
    sourceIds: ["grays", "netter", "otto"],
  },
  {
    id: "papillary_muscle_of_heart_antlat",
    summary: "The anterolateral group supports both mitral leaflets near their anterolateral commissure.",
    anatomy: ["Its heads project from the anterolateral left ventricular wall. Chordae from this group attach to the adjacent portions of both leaflets."],
    function: ["Systolic shortening keeps the mitral leaflet margins apposed as the ventricle changes shape."],
    supply: {
      arterial: "Usually dual supply from LAD diagonal and circumflex marginal branches.",
      venous: "Local LV veins return blood mainly through the great cardiac vein and coronary sinus.",
      innervation: "Ventricular sympathetic fibers modulate contraction.",
    },
    facts: [
      fact("Leaflets supported", "Both mitral leaflets"),
      fact("Usual arterial sources", "Two coronary territories, LAD and circumflex"),
    ],
    clinical: [
      "Dual supply makes isolated ischemic rupture less common than rupture of the posteromedial group.",
      "Lateral wall remodeling can displace this muscle, restrict leaflet closure and produce secondary mitral regurgitation.",
    ],
    modelNote: "The atlas mesh name omits the ventricle. This is the anterolateral mitral papillary muscle of the left ventricle.",
    related: ["mitral_valve", "chordae_tendineae", "papillary_muscle_of_heart_posmed", "left_marginal_branch"],
    sourceIds: ["moore", "otto", "braunwald"],
  },
  {
    id: "papillary_muscle_of_heart_posmed",
    summary: "The posteromedial mitral papillary group is particularly vulnerable to ischemic rupture.",
    anatomy: ["It projects from the inferomedial left ventricular wall and sends chordae to the posteromedial portions of both mitral leaflets."],
    function: ["Tension on its chordae maintains leaflet coaptation during ventricular systole."],
    supply: {
      arterial: "Usually a single dominant source through the posterior descending artery.",
      venous: "Inferior LV veins drain toward the middle cardiac vein and coronary sinus.",
      innervation: "Ventricular sympathetic fibers modulate contraction.",
    },
    facts: [
      fact("Leaflets supported", "Both mitral leaflets"),
      fact("Usual arterial source", "One dominant coronary territory, determined by the origin of the posterior descending artery"),
    ],
    clinical: [
      "Inferior infarction can interrupt the muscle’s sole major supply. Rupture is more frequent here than in the usually dually supplied anterolateral group.",
      "Abrupt loss of support produces a flail leaflet and acute mitral regurgitation. Pulmonary edema and shock can occur with only a short or soft murmur as atrial and ventricular pressures rapidly equalize.",
    ],
    modelNote: "The atlas mesh name omits the ventricle. This is the posteromedial mitral papillary muscle of the left ventricle.",
    related: ["mitral_valve", "chordae_tendineae", "papillary_muscle_of_heart_antlat", pda],
    sourceIds: ["moore", "otto", "lilly", "statpearls"],
  },
];
