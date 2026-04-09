import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes efficiently, resolving conflicts.
 * Useful for conditional styling in components like Buttons and Cards.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a decimal confidence score (0.893) into a readable percentage (89.3%).
 */
export function formatConfidence(value: number | undefined): string {
  if (value === undefined || value === null) return "0%";
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Truncates long filenames for the MRI Upload Cards
 */
export function truncateFilename(name: string, length: number = 20): string {
  if (name.length <= length) return name;
  const ext = name.split(".").pop();
  return name.substring(0, length - 5) + "..." + ext;
}

/**
 * Returns a CSS color class based on GAT attention weights (0 to 1)
 */
export function getAttentionColor(weight: number): string {
  if (weight > 0.8) return "text-red-600 bg-red-50";
  if (weight > 0.5) return "text-orange-600 bg-orange-50";
  return "text-blue-600 bg-blue-50";
}