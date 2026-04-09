"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMRIStore, PredictionData } from "../../store/mriStore";
import { Button } from "../../components/ui/button";
import { Brain, Activity, ArrowLeft, ShieldCheck, ChevronRight, Info } from "lucide-react";
import { motion } from "framer-motion";

const CLASS_MAP: Record<number, string> = {
  0: "Healthy Control",
  1: "Schizophrenia",
  2: "Bipolar Disorder",
  3: "ADHD"
};

const CLINICAL_INSIGHTS: Record<number, string> = {
  0: "Neural connectivity patterns appear within standard physiological ranges. No significant biomarkers for specified disorders detected.",
  1: "Attention weights indicate structural variance in the prefrontal and temporal lobes, commonly associated with dopaminergic dysregulation.",
  2: "Multimodal fusion identifies significant clustering in the limbic circuit and mood-regulation nodes.",
  3: "Executive function nodes show decreased functional connectivity density, correlating with typical diagnostic biomarkers."
};

const THEME_MAP: Record<number, { text: string; bg: string; icon: string }> = {
  0: { text: "text-green-500", bg: "bg-green-600", icon: "text-green-400" },
  1: { text: "text-blue-500", bg: "bg-blue-600", icon: "text-blue-400" },
  2: { text: "text-purple-500", bg: "bg-purple-600", icon: "text-purple-400" },
  3: { text: "text-cyan-500", bg: "bg-cyan-600", icon: "text-cyan-400" },
};

export default function ResultsPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const { predictionData, reset } = useMRIStore();

  useEffect(() => {
    setIsReady(true);
    if (isReady && !predictionData) {
      router.replace("/upload");
    }
  }, [isReady, predictionData, router]);

  if (!isReady || !predictionData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Safety defaults
  const safePrediction = predictionData.prediction ?? 0;
  const safeConfidence = predictionData.confidence ?? 0;
  const safeProbabilities = predictionData.probabilities ?? [0, 0, 0, 0];
  const safeLabels = predictionData.labels ?? ["Healthy Control", "Schizophrenia", "Bipolar Disorder", "ADHD"];

  const resultLabel = CLASS_MAP[safePrediction] || safeLabels[safePrediction] || `Unknown Class (${safePrediction})`;
  const theme = THEME_MAP[safePrediction] || THEME_MAP[0];

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            className="text-slate-500 hover:text-slate-900 font-bold text-xs uppercase tracking-widest"
            onClick={() => { reset(); router.push("/upload"); }}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> New Analysis
          </Button>
          <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 uppercase tracking-[0.2em]">
            <ShieldCheck className="h-4 w-4" /> GAT-MGM Pipeline Active
          </div>
        </div>

        {/* Result Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden"
        >
          <div className="p-10 md:p-14 flex flex-col md:flex-row gap-12 items-center relative">
            <div className="absolute -right-16 -bottom-16 opacity-[0.03] pointer-events-none rotate-12">
              <Brain size={400} />
            </div>

            <div className="h-32 w-32 bg-slate-900 rounded-[2.5rem] flex items-center justify-center shrink-0 shadow-2xl ring-8 ring-slate-50">
              <Brain className={`h-16 w-16 ${theme.icon}`} />
            </div>

            <div className="flex-1 space-y-2 text-center md:text-left z-10">
              <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em]">
                Primary Diagnostic Prediction
              </p>
              <h1 className={`text-4xl md:text-6xl font-black tracking-tighter leading-none ${theme.text}`}>
                {resultLabel}
              </h1>
            </div>

            <div className="w-full md:w-auto bg-slate-900 text-white p-8 rounded-[2rem] text-center shadow-xl z-10 border border-slate-700">
              <p className="text-[10px] font-bold uppercase opacity-50 mb-1 tracking-widest">Model Confidence</p>
              <p className={`text-5xl font-black italic ${theme.icon}`}>
                {(safeConfidence * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Probability Matrix */}
          <div className="bg-slate-50 border-t border-slate-100 p-10 grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" /> Statistical Probability Matrix
              </h3>

              <div className="space-y-5">
                {safeProbabilities.map((prob, i) => {
                  const isWinner = i === safePrediction;
                  const labelName = CLASS_MAP[i] || safeLabels[i] || `Class ${i}`;
                  const rowTheme = THEME_MAP[i] || THEME_MAP[0];

                  return (
                    <div key={i} className="space-y-2 group">
                      <div className="flex justify-between items-end">
                        <span className={`text-xs font-bold tracking-tight transition-colors ${isWinner ? rowTheme.text : "text-slate-500"}`}>
                          {labelName}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          {(prob * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden shadow-inner">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${prob * 100}%` }}
                          transition={{ duration: 1.2, ease: "easeOut" }}
                          className={`h-full rounded-full ${isWinner ? rowTheme.bg : "bg-slate-300"}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Clinical Interpretation */}
            <div className="flex flex-col justify-between">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Info className="h-3 w-3" /> Clinical Interpretation
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{CLINICAL_INSIGHTS[safePrediction] || 'No clinical insight available.'}"
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  Classification generated via <span className="text-slate-900 font-bold">GAT-MGM Architecture</span>. 
                  Weights derived from structural-functional graph fusion.
                </p>
                <Button
                  onClick={() => router.push("/explain")}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white px-8 h-14 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all hover:scale-[1.02]"
                >
                  Neural Attention Mapping <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}