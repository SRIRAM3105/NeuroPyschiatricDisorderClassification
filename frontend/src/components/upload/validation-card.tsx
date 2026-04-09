"use client";

import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ValidationStatusProps {
  valid: boolean;
  message: string;
}

export function ValidationStatus({
  valid,
  message,
}: ValidationStatusProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={valid ? "valid" : "invalid"}
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={`flex items-start gap-3 p-4 rounded-xl border-2 shadow-sm ${
          valid
            ? "border-green-100 bg-green-50/50 text-green-800"
            : "border-red-100 bg-red-50/50 text-red-800"
        }`}
      >
        <div className="mt-0.5 shrink-0">
          {valid ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-red-600" />
          )}
        </div>
        
        <div className="flex flex-col gap-1">
          <p className="text-sm font-bold uppercase tracking-wider opacity-70">
            {valid ? "System Ready" : "Validation Error"}
          </p>
          <span className="text-sm leading-relaxed font-medium">
            {message}
          </span>
        </div>

        {valid && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="ml-auto flex items-center gap-1.5 px-2 py-0.5 bg-green-200/50 rounded text-[10px] font-black uppercase"
          >
            <Loader2 className="h-3 w-3 animate-spin" />
            Verified
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}