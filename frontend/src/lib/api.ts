const API_BASE_URL = "http://127.0.0.1:8000";

export interface PredictionResponse {
  success: boolean;
  prediction: number;
  confidence: number;
  probabilities: number[];
  labels: string[];
  message?: string;
}

/**
 * Sends both sMRI and fMRI .npy files to the backend for final inference.
 */
export async function predictMRI(smriFile: File, fmriFile: File): Promise<PredictionResponse> {
  const formData = new FormData();
  
  // Ensure these keys match your FastAPI endpoint parameters exactly
  formData.append("file1", smriFile);
  formData.append("file2", fmriFile);

  try {
    const res = await fetch(`${API_BASE_URL}/predict_sample`, {
      method: "POST",
      body: formData,
      // Note: Do NOT set Content-Type header manually when sending FormData.
      // Fetch will automatically set it with the correct boundary string.
    });

    if (!res.ok) {
      const errorData = await res.json();
      // Better error stringification to catch FastAPI validation lists
      const errorMessage = typeof errorData.detail === 'object' 
        ? JSON.stringify(errorData.detail) 
        : (errorData.detail || "Server error during inference");
        
      throw new Error(errorMessage);
    }

    return await res.json();
  } catch (error) {
    console.error("Inference Error:", error);
    return {
      success: false,
      prediction: -1,
      confidence: 0,
      probabilities: [],
      labels: [],
      message: error instanceof Error ? error.message : "Connection failed",
    };
  }
}

export async function checkBackendStatus() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}