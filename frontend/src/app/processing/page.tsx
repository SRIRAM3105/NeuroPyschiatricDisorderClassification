"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMRIStore } from "../../store/mriStore";
import { predictMRI } from "../../lib/api"; 
import { Loader2 } from "lucide-react";

export default function ProcessingPage() {
  const router = useRouter();
  const { sMRI, fMRI, setPredictionData } = useMRIStore();
  const hasCalledApi = useRef(false);

  useEffect(() => {
    // Redirect if files are missing
    if (!sMRI || !fMRI) {
      const timer = setTimeout(() => router.replace("/upload"), 500);
      return () => clearTimeout(timer);
    }

    if (hasCalledApi.current) return;
    hasCalledApi.current = true;

    async function handleInference() {
      try {
        const result = await predictMRI(sMRI!, fMRI!);

        if (result && result.success) {
          setPredictionData(result);
          // Small delay to allow Zustand to settle
          setTimeout(() => {
            router.push("/results");
          }, 100); 
        } else {
          console.error("Prediction failed:", result.message);
          router.replace(`/upload?error=${encodeURIComponent(result.message || "failed")}`);
        }
      } catch (err) {
        console.error("Processing Page Catch:", err);
        router.replace("/upload?error=network");
      }
    }

    handleInference();
  }, [sMRI, fMRI, router, setPredictionData]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
      <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
      <h1 className="text-lg font-bold tracking-tighter uppercase">Analyzing Multi-modal Graph</h1>
      <p className="text-slate-500 text-xs font-mono">GAT-MGM Fusion in progress...</p>
    </main>
  );
}