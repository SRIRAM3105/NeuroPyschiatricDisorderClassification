"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMRIStore } from "../../store/mriStore";
import { MRISliceViewer } from "../../components/preview/mri-slice-viewer";
import { MRIMetadataPanel } from "../../components/preview/mri-metadata-panel";
import { Button } from "../../components/ui/button";

export default function PreviewPage() {
  const router = useRouter();
  
  // Updated to match the exact naming in your mriStore.ts
  const { validationResult, sMRI, fMRI } = useMRIStore();

  useEffect(() => {
    // Redirect if validation isn't present or failed
    if (!validationResult?.valid) {
      router.replace("/upload");
    }
  }, [validationResult, router]);

  // Prevent rendering if data is missing
  if (!validationResult?.valid) return null;

  // Logic to determine which .npy file to show in the preview
  // In a GAT-MGM pipeline, we usually show the structural (sMRI) features first
  const fileToPreview = sMRI || fMRI;

  if (!fileToPreview) {
    router.replace("/upload");
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Section: 3D/Slice Viewer */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Scan Preview</h2>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full uppercase">
                {validationResult.modality || "NPY Data"}
              </span>
            </div>
            
            <div className="aspect-video bg-slate-900 rounded-xl flex items-center justify-center border border-slate-800 relative group">
              {/* Ensure MRISliceViewer is updated to handle File objects properly */}
              <MRISliceViewer file={fileToPreview} />
              
              <div className="absolute bottom-4 left-4 text-[10px] text-slate-500 font-mono">
                Source: {fileToPreview.name}
              </div>
            </div>
            
            <p className="mt-4 text-sm text-slate-500 leading-relaxed italic">
              *Confirm that the feature extraction dimensions match the expected GAT input before proceeding.
            </p>
          </div>
        </div>

        {/* Right Section: Metadata and Pipeline Control */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
              File Metadata
            </h3>
            <MRIMetadataPanel />
          </div>

          <div className="flex flex-col gap-3">
            {/* Primary Action Button */}
            <Button
              className="w-full h-14 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-all"
              onClick={() => router.push("/processing")}
            >
              Confirm & Start Analysis
            </Button>
            
            {/* Secondary Action - Styled manually to avoid 'variant' prop errors */}
            <Button
              className="w-full h-12 bg-transparent border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              onClick={() => router.push("/upload")}
            >
              Cancel & Re-upload
            </Button>
          </div>

          {/* Pipeline Status Info */}
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
            <h4 className="text-xs font-bold text-amber-800 uppercase mb-1">GAT-MGM Pipeline Info</h4>
            <p className="text-[11px] text-amber-700 leading-tight">
              The model will perform a cross-modal attention fusion between your structural vector and functional connectivity matrix.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}