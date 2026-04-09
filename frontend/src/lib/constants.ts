/**
 * Global UI Theme Constants
 * Used for consistent status reporting across the GAT-MGM pipeline
 */

// Success / Valid States
export const VALID_COLOR = "text-green-600";
export const VALID_BG = "bg-green-50";
export const VALID_BORDER = "border-green-200";

// Error / Invalid States
export const ERROR_COLOR = "text-red-600";
export const ERROR_BG = "bg-red-50";
export const ERROR_BORDER = "border-red-200";

// Processing / Active States
export const ACTIVE_COLOR = "text-blue-600";
export const ACTIVE_BG = "bg-blue-50";
export const ACTIVE_BORDER = "border-blue-200";

// Warning / Pending States
export const WARNING_COLOR = "text-amber-600";
export const WARNING_BG = "bg-amber-50";
export const WARNING_BORDER = "border-amber-200";

/**
 * Model Specific Constants
 * Expected dimensions for the .npy feature extraction
 */
export const EXPECTED_SMRI_DIMS = 400; // Schaefer-400 Parcellation
export const EXPECTED_FMRI_DIMS = [116, 116]; // AAL Atlas or similar matrix

/**
 * Animation Variants for Framer Motion
 */
export const FADE_IN_UP = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: "easeOut" }
};