"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { MRIUploadCard } from "../../components/upload/mri-upload-card";
import { ValidationStatus } from "../../components/upload/validation-card";
import { Button } from "../../components/ui/button";
import { useMRIStore } from "../../store/mriStore";

export default function UploadPage() {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);

  const {
    setSMRI,
    setFMRI,
    validationResult,
    setValidation,
    sMRI,
    fMRI,
  } = useMRIStore();

  const handleFileSelect = (file: File, modality: "sMRI" | "fMRI") => {
    if (modality === "sMRI") {
      setSMRI(file);
    } else {
      setFMRI(file);
    }
  };

  useEffect(() => {
    if (sMRI && fMRI) {
      setValidation({
        valid: true,
        message: "Multimodal features detected. Ready for GAT-MGM fusion."
      });
    }
  }, [sMRI, fMRI, setValidation]);

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Upload Preprocessed Data</h1>
          <p className="text-slate-600">The GAT model requires pre-extracted feature vectors and connectivity matrices.</p>
        </header>

        

        <section className="grid md:grid-cols-2 gap-6">
          <MRIUploadCard
            title="Structural Features"
            description="400-dimension .npy vector"
            accept=".npy"
            onFileAccepted={(file) => handleFileSelect(file, "sMRI")}
          />

          <MRIUploadCard
            title="Functional Connectivity"
            description="116x116 .npy matrix"
            accept=".npy"
            onFileAccepted={(file) => handleFileSelect(file, "fMRI")}
          />
        </section>

        {validationResult && (
          <ValidationStatus
            valid={validationResult.valid}
            message={validationResult.message}
          />
        )}

        <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
          <Button 
             className="bg-transparent border border-slate-300 text-slate-600 hover:bg-slate-100"
             onClick={() => router.push("/")}
          >
            Cancel
          </Button>
          <Button
            disabled={!sMRI || !fMRI || isUploading}
            onClick={() => {
              setIsUploading(true);
              router.push("/processing");
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white min-w-[140px]"
          >
            {isUploading ? "Starting..." : "Run Analysis"}
          </Button>
        </div>
      </div>
    </main>
  );
}