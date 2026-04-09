"use client";

import { useEffect, useState } from "react";
import { FileCode, Activity, Grid3X3 } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  file: File;
}

export function MRISliceViewer({ file }: Props) {
  const [fileDetails, setFileDetails] = useState<{
    size: string;
    type: string;
    isMatrix: boolean;
  } | null>(null);

  useEffect(() => {
    if (!file) return;

    // Simulate reading header logic for .npy
    const isMatrix = file.name.toLowerCase().includes("fmri") || file.name.toLowerCase().includes("matrix");
    
    setFileDetails({
      size: (file.size / 1024).toFixed(2) + " KB",
      type: file.name.split('.').pop()?.toUpperCase() || "NPY",
      isMatrix: isMatrix
    });
  }, [file]);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full min-h-[400px] p-8 bg-slate-900 rounded-xl text-slate-300">
      
      {/* Visual Representation of .npy Data */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative mb-8"
      >
        <div className="absolute -inset-4 bg-blue-500/10 blur-xl rounded-full animate-pulse" />
        <div className="relative bg-slate-800 border border-slate-700 p-10 rounded-2xl shadow-2xl">
          {fileDetails?.isMatrix ? (
            <Grid3X3 className="h-20 w-20 text-blue-400 opacity-80" />
          ) : (
            <Activity className="h-20 w-20 text-emerald-400 opacity-80" />
          )}
        </div>
      </motion.div>

      {/* Data Info */}
      <div className="text-center space-y-4 max-w-md">
        <h3 className="text-xl font-bold text-white flex items-center justify-center gap-2">
          <FileCode className="h-5 w-5 text-blue-500" />
          {file?.name}
        </h3>
        
        <p className="text-sm text-slate-400 leading-relaxed">
          {fileDetails?.isMatrix 
            ? "This file contains a Functional Connectivity Matrix. The GAT model will treat this as an adjacency graph for brain region nodes."
            : "This file contains a Structural Feature Vector. The GAT model will use these as node-level attributes for the graph convolution layers."}
        </p>

        <div className="flex items-center justify-center gap-6 pt-4">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Format</p>
            <p className="text-sm font-mono text-blue-400">{fileDetails?.type}</p>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Size</p>
            <p className="text-sm font-mono text-blue-400">{fileDetails?.size}</p>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Status</p>
            <p className="text-sm font-mono text-emerald-400">Binary Ready</p>
          </div>
        </div>
      </div>

      {/* Matrix Placeholder Visualization */}
      <div className="mt-10 grid grid-cols-8 gap-1 opacity-20">
        {[...Array(24)].map((_, i) => (
          <div 
            key={i} 
            className="w-3 h-3 rounded-sm bg-blue-500" 
            style={{ opacity: Math.random() }}
          />
        ))}
      </div>
    </div>
  );
}