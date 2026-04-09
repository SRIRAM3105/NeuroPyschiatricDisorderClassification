import { create } from "zustand";

export interface PredictionData {
  success: boolean;       // Added this
  prediction: number;
  confidence: number;
  probabilities: number[];
  labels: string[];
  message?: string;       // Added this as optional
}

export interface MRIValidationResponse {
  valid: boolean;
  message: string;
  modality?: string;
  dimensions?: number[];
}

interface MRIState {
  sMRI: File | null;
  fMRI: File | null;
  validationResult: MRIValidationResponse | null;
  predictionData: PredictionData | null;

  setSMRI: (file: File | null) => void;
  setFMRI: (file: File | null) => void;
  setValidation: (res: MRIValidationResponse | null) => void;
  setPredictionData: (data: PredictionData | null) => void;
  reset: () => void;
}

export const useMRIStore = create<MRIState>((set) => ({
  sMRI: null,
  fMRI: null,
  validationResult: null,
  predictionData: null,

  setSMRI: (file) => set({ sMRI: file }),
  setFMRI: (file) => set({ fMRI: file }),
  setValidation: (res) => set({ validationResult: res }),
  setPredictionData: (data) => set({ predictionData: data }),
  
  reset: () => set({
    sMRI: null,
    fMRI: null,
    validationResult: null,
    predictionData: null,
  }),
}));