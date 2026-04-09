"use client";

// We go up: 1. preview -> 2. components -> 3. src -> then into store
import { useMRIStore } from "../../store/mriStore";
import { Info, Database, Layers } from "lucide-react";

/**
 * Technical metadata display for GAT-MGM pipeline.
 * Handles modality, dimensions, and validation status.
 */
export function MRIMetadataPanel() {
  const { validationResult, sMRI, fMRI } = useMRIStore();

  if (!validationResult) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-5 shadow-sm">
      
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-bold tracking-tight text-slate-900 uppercase">
            Data Metadata
          </h3>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
          validationResult.valid ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
        }`}>
          {validationResult.valid ? "Verified" : "Pending"}
        </span>
      </header>

      {/* Metadata grid */}
      <div className="space-y-4 text-sm">
        
        {/* Modality Section */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Layers className="h-3.5 w-3.5" />
            <span>Modality</span>
          </div>
          <div className="font-semibold text-slate-900 text-right">
            {validationResult.modality || "Multimodal NPY"}
          </div>
        </div>

        {/* Files Section */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Detected Features</p>
          
          {sMRI && (
            <div className="flex justify-between items-center bg-slate-50 p-2 rounded-md">
              <span className="text-xs text-slate-600 truncate max-w-[120px] font-medium">{sMRI.name}</span>
              <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono text-slate-500 shadow-sm">sMRI</span>
            </div>
          )}
          
          {fMRI && (
            <div className="flex justify-between items-center bg-slate-50 p-2 rounded-md">
              <span className="text-xs text-slate-600 truncate max-w-[120px] font-medium">{fMRI.name}</span>
              <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono text-slate-500 shadow-sm">fMRI</span>
            </div>
          )}
        </div>

        {/* Dimension Logic for NumPy Files */}
        {validationResult.dimensions && validationResult.dimensions.length > 0 && (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <div className="text-slate-500">Shape / Dims</div>
            <div className="font-mono text-xs text-blue-600 font-bold text-right">
              {validationResult.dimensions.join(" × ")}
            </div>
          </div>
        )}
      </div>

      {/* Validation message */}
      <div className={`flex gap-2 rounded-lg p-3 border ${
        validationResult.valid ? "bg-green-50 border-green-100" : "bg-blue-50/50 border-blue-100"
      }`}>
        <Info className={`h-4 w-4 shrink-0 mt-0.5 ${
          validationResult.valid ? "text-green-600" : "text-blue-600"
        }`} />
        <p className={`text-[11px] leading-relaxed font-medium ${
          validationResult.valid ? "text-green-800" : "text-blue-800"
        }`}>
          {validationResult.message}
        </p>
      </div>
    </section>
  );
}