/**
 * Validation Utility for GAT-MGM Multimodal Pipeline
 * Handles checks for .npy (NumPy) and .nii (NIfTI) files
 */

const NPY_EXTENSION = ".npy";
const NIFTI_EXTENSIONS = [".nii", ".nii.gz"];

/**
 * Validates NumPy files (.npy) which contain pre-extracted 
 * structural vectors or functional connectivity matrices.
 */
export function isValidNpyFile(file: File): boolean {
  const name = file.name.toLowerCase();
  
  // 1. Extension Check
  if (!name.endsWith(NPY_EXTENSION)) return false;

  // 2. MIME Type Check 
  // Browsers often see .npy as octet-stream or x-python-code
  const allowedMimeTypes = [
    "application/octet-stream",
    "application/x-python-code",
    "", 
  ];

  if (file.type && !allowedMimeTypes.includes(file.type)) {
    return false;
  }

  // 3. Size Check
  // .npy feature vectors (e.g., 400 floats) are small (~5-10 KB)
  // Connectivity matrices (116x116) are larger (~100 KB)
  const MIN_SIZE_BYTES = 1024; // 1 KB minimum for a valid header + data
  if (file.size < MIN_SIZE_BYTES) {
    return false;
  }

  return true;
}

/**
 * Legacy Support: Frontend-level sanity check for NIfTI files.
 */
export function isValidNiftiFile(file: File): boolean {
  const name = file.name.toLowerCase();
  const hasValidExtension = NIFTI_EXTENSIONS.some((ext) => name.endsWith(ext));

  if (!hasValidExtension) return false;

  const MIN_SIZE_BYTES = 50 * 1024; // 50 KB (NIfTI volumes are large)
  if (file.size < MIN_SIZE_BYTES) {
    return false;
  }

  return true;
}

/**
 * Orchestrator: Validates files based on expected modality
 */
export function validateMRIFile(file: File, mode: 'npy' | 'nifti' = 'npy'): { 
  valid: boolean; 
  error?: string 
} {
  if (mode === 'npy') {
    const ok = isValidNpyFile(file);
    return ok 
      ? { valid: true } 
      : { valid: false, error: "Please upload a valid .npy NumPy array." };
  } else {
    const ok = isValidNiftiFile(file);
    return ok 
      ? { valid: true } 
      : { valid: false, error: "Please upload a valid .nii or .nii.gz volume." };
  }
}