import type { Disease } from "../types";
import { CORONARY } from "./coronary";
import { HEART_FAILURE_CARDIOMYOPATHY } from "./heart-failure-cardiomyopathy";
import { VALVULAR } from "./valvular";
import { ARRHYTHMIA_CONDUCTION } from "./arrhythmia-conduction";
import { CONGENITAL } from "./congenital";
import { PERICARDIAL_INFLAMMATORY } from "./pericardial-inflammatory";
import { VASCULAR } from "./vascular";

export const DISEASES: Disease[] = [
  ...CORONARY,
  ...HEART_FAILURE_CARDIOMYOPATHY,
  ...VALVULAR,
  ...ARRHYTHMIA_CONDUCTION,
  ...CONGENITAL,
  ...PERICARDIAL_INFLAMMATORY,
  ...VASCULAR,
];

export const DISEASE_BY_ID: Record<string, Disease> = Object.fromEntries(
  DISEASES.map((disease) => [disease.id, disease]),
);
