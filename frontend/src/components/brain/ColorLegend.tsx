"use client";

import { motion } from "framer-motion";
import { Info, Target } from "lucide-react";

/**
 * ColorLegend: Interprets the GAT-MGM attention weights.
 * Provides clinical context for the colors visualized on the 3D BrainMap.
 */
export function ColorLegend() {
  const regions = [
    { 
      color: "bg-red-500", 
      label: "High Attention", 
      desc: "Primary diagnostic nodes", 
      score: "> 0.8",
      glow: "shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
    },
    { 
      color: "bg-orange-400", 
      label: "Moderate", 
      desc: "Supporting connectivity", 
      score: "0.5 - 0.8",
      glow: "shadow-[0_0_8px_rgba(251,146,60,0.4)]" 
    },
    { 
      color: "bg-blue-400", 
      label: "Baseline", 
      desc: "Structural context", 
      score: "< 0.5",
      glow: "shadow-[0_0_8px_rgba(96,165,250,0.3)]" 
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-6 backdrop-blur-sm shadow-xl">
      
      {/* Header */}
      <header className="flex items-center gap-2 border-b border-slate-800 pb-4">
        <Target className="h-4 w-4 text-blue-400" />
        <h3 className="text-sm font-bold tracking-widest text-slate-100 uppercase">
          Attention Mapping
        </h3>
      </header>

      {/* Gradient Bar Visual - Now includes a neon "glow" effect */}
      <div className="space-y-3">
        <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-blue-400 via-orange-400 to-red-500 shadow-inner overflow-hidden">
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute inset-0 bg-white/10"
          />
        </div>
        <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-tighter">
          <span>Structural</span>
          <span>Fusion Layers</span>
          <span>Biomarkers</span>
        </div>
      </div>

      {/* Legend List */}
      <div className="space-y-4">
        {regions.map((item, index) => (
          <motion.div 
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between group cursor-default"
          >
            <div className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${item.color} ${item.glow} group-hover:scale-150 transition-transform duration-300`} />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-200 group-hover:text-blue-400 transition-colors">
                  {item.label}
                </span>
                <span className="text-[10px] text-slate-500 leading-none">
                  {item.desc}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-400/10 border border-blue-400/20 px-2 py-0.5 rounded-md shadow-sm">
              {item.score}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Technical Note */}
<motion.div 
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ delay: 0.5 }}
  className="flex gap-2 rounded-xl bg-blue-500/5 p-3 border border-blue-500/10"
>
  <Info className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
  <p className="text-[10px] text-slate-400 leading-relaxed italic">
    Scores represent normalized <strong>attention coefficients</strong> ($\alpha$) 
    from the GAT fusion layer. These values highlight the spatial nodes ($V$) 
    most predictive of the target phenotype.
  </p>
</motion.div>
    </section>
  );
}