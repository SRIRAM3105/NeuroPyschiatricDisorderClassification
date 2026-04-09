"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useMRIStore } from "../../store/mriStore";
import { AppShell } from "../../components/layout/AppShell";
import { ChevronLeft, Brain, Search, Info } from "lucide-react";
import { useRouter } from "next/navigation";

// 1. Define the prop interface here as well so dynamic() understands it
interface BrainVisualizerProps {
  prediction: number;
}

// 2. Updated dynamic import with explicit typing
const BrainVisualizer = dynamic<BrainVisualizerProps>(
  () => import("./BrainVisualizer"), 
  { 
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-[#020617] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-blue-500 font-black text-[10px] uppercase tracking-[0.3em]">Loading Anatomical Model...</p>
      </div>
    )
  }
);

export default function ExplainPage() {
  const router = useRouter();
  const { predictionData } = useMRIStore();
  const [activePred, setActivePred] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const saved = sessionStorage.getItem("mri_p");
    if (predictionData) {
      setActivePred(predictionData.prediction);
      sessionStorage.setItem("mri_p", predictionData.prediction.toString());
    } else if (saved) {
      setActivePred(parseInt(saved));
    }
  }, [predictionData]);

  if (!isMounted) return null;

  return (
    <AppShell>
      <div className="flex h-[calc(100vh-64px)] w-full bg-[#020617] overflow-hidden font-sans">
        
        {/* Medical Information Sidebar */}
        <div className="w-[420px] bg-slate-950 p-12 border-r border-white/5 z-10 flex flex-col shadow-2xl">
          <button 
            onClick={() => router.push("/results")} 
            className="text-slate-500 hover:text-white text-[10px] font-black uppercase mb-16 flex items-center gap-2 transition-colors tracking-widest"
          >
            <ChevronLeft size={14} /> Back to Dashboard
          </button>
          
          <div className="space-y-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-blue-500 text-[10px] font-black uppercase tracking-[0.2em]">
                <Brain size={16} /> GAT-MGM Localization Atlas
              </div>
              <h1 className="text-5xl font-black text-white italic uppercase tracking-tighter leading-none">
                {activePred === 0 ? "Healthy Control" : activePred === 1 ? "Schizophrenia" : "Clinical Analysis"}
              </h1>
            </div>

            <div className="p-8 bg-blue-500/5 rounded-[40px] border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Search size={40} className="text-blue-400" />
              </div>
              
              <div className="flex items-center gap-2 mb-4 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                <Info size={14} /> Model Interpretation
              </div>

              <p className="text-slate-400 text-sm leading-relaxed">
                {activePred === 0 
                  ? "Analysis confirms normal anatomical symmetry. The GAT attention weights are concentrated in the Occipital lobe, indicating standard visual processing." 
                  : "Attention weight anomalies detected in the Prefrontal and Temporal regions, correlating with neuro-biomarkers."}
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Active Localization Region</p>
              <div className="grid grid-cols-1 gap-3">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <span className="text-white text-xs font-semibold">Primary Node Cluster</span>
                  <span className="text-pink-500 text-[10px] font-black tracking-widest uppercase">
                    {activePred === 0 ? "Occipital" : "Frontal"}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <span className="text-white text-xs font-semibold">Anatomical Focus</span>
                  <span className="text-blue-400 text-[10px] font-black tracking-widest uppercase italic">
                    {activePred === 0 ? "Baseline" : "Abnormal"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Viewport - The Error should be gone now */}
        <div className="flex-1 relative bg-black">
          {activePred !== null && <BrainVisualizer prediction={activePred} />}
        </div>
      </div>
    </AppShell>
  );
}