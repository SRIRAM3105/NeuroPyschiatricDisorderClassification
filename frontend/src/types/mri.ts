// src/types/mri.ts

export type MRIModality = "sMRI" | "fMRI";

/**
 * .npy Pipeline Dimensions:
 * sMRI: [400] (Feature vector)
 * fMRI: [116, 116] (Connectivity matrix)
 */
export type MRIDimensions = number[];

export interface MRIValidationResponse {
  valid: boolean;
  message: string;
  modality?: MRIModality;
  dimensions?: MRIDimensions;
}

/**
 * This matches the JSON returned by your FastAPI /predict endpoint.
 * It includes the 4 class probabilities and labels.
 */
export interface PredictionData {
  success: boolean;
  prediction: number;      // The winning class index (0, 1, 2, or 3)
  confidence: number;      // The probability of the winning class
  probabilities: number[]; // Array of 4 floats (must sum to ~1.0)
  labels: string[];        // ["Class 0", "Class 1", "Class 2", "Class 3"]
  message?: string;
}