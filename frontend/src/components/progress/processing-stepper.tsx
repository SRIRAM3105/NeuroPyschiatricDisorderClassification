"use client";

import { CheckCircle2, Loader2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Updated steps for the GAT-MGM Pipeline
const STEPS = [
  "Verifying .npy dimensions",
  "Initializing GAT-MGM architecture",
  "Constructing functional graph nodes",
  "Calculating cross-modal attention weights",
  "Performing structural-functional fusion",
  "Generating diagnostic probabilities",
  "Finalizing explainability mapping",
];

interface ProcessingStepperProps {
  /** zero-based index of the currently running step */
  activeStep: number;
}

export function ProcessingStepper({
  activeStep,
}: ProcessingStepperProps) {
  return (
    <div className="space-y-3 py-4">
      {STEPS.map((step, index) => {
        const isCompleted = index < activeStep;
        const isActive = index === activeStep;

        return (
          <motion.div
            key={step}
            initial={{ opacity: 0.5 }}
            animate={{ 
              opacity: isActive || isCompleted ? 1 : 0.4,
              x: isActive ? 4 : 0 
            }}
            className="flex items-center gap-4 p-2 rounded-lg transition-colors"
          >
            {/* ICON WITH ANIMATION */}
            <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {isCompleted ? (
                  <motion.div
                    key="completed"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <CheckCircle2
                      className="h-5 w-5 text-green-500"
                      aria-label="Completed"
                    />
                  </motion.div>
                ) : isActive ? (
                  <motion.div
                    key="active"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  >
                    <Loader2
                      className="h-5 w-5 text-blue-500"
                      aria-label="Processing"
                    />
                  </motion.div>
                ) : (
                  <Circle
                    key="pending"
                    className="h-4 w-4 text-slate-300"
                    aria-hidden
                  />
                )}
              </AnimatePresence>
            </div>

            {/* LABEL */}
            <div className="flex flex-col">
              <span
                className={`text-sm font-semibold transition-colors duration-300 ${
                  isCompleted
                    ? "text-slate-500 line-through decoration-slate-300"
                    : isActive
                    ? "text-blue-600"
                    : "text-slate-400"
                }`}
              >
                {step}
              </span>
              {isActive && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10px] text-blue-400 font-mono animate-pulse uppercase tracking-tighter"
                >
                  Running GAT-MGM Layer...
                </motion.span>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}