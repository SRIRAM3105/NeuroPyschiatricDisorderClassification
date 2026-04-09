"use client";

import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { FileCode, UploadCloud, CheckCircle2 } from "lucide-react";

interface Props {
  title: string;
  description: string;
  accept: string;
  onFileAccepted: (file: File) => void;
}

export function MRIUploadCard({
  title,
  description,
  accept,
  onFileAccepted,
}: Props) {
  const { getRootProps, getInputProps, acceptedFiles, isDragActive } =
    useDropzone({
      multiple: false,
      accept: {
        "application/octet-stream": [".npy"],
        "application/x-python-code": [".npy"],
      },
      onDropAccepted: (files) => onFileAccepted(files[0]),
    });

  // Separate root props to avoid passing non-DOM props to motion.div
  const { role, tabIndex, onKeyDown, onFocus, onBlur, onClick, onDragEnter, onDragLeave, onDragOver, onDrop } = getRootProps();

  return (
    <motion.div
      role={role}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={onClick}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      whileHover={{ y: -4, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative cursor-pointer rounded-2xl border-2 p-8 transition-colors flex flex-col items-center text-center
        ${
          isDragActive
            ? "border-blue-500 bg-blue-50/50"
            : acceptedFiles[0] 
              ? "border-green-200 bg-green-50/30" 
              : "border-slate-200 bg-white hover:border-blue-300"
        }
      `}
    >
      <input {...getInputProps()} />

      <div className={`mb-4 rounded-full p-4 transition-colors ${
        acceptedFiles[0] ? 'bg-green-100' : isDragActive ? 'bg-blue-100' : 'bg-slate-50'
      }`}>
        {acceptedFiles[0] ? (
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        ) : (
          <UploadCloud className="h-8 w-8 text-slate-400" />
        )}
      </div>

      <h3 className="text-lg font-bold text-slate-900 leading-tight">
        {title}
      </h3>

      <p className="mt-2 text-sm text-slate-500 leading-relaxed">
        {description}
      </p>

      <AnimatePresence mode="wait">
        {!acceptedFiles[0] ? (
          <motion.div 
            key="prompt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 text-xs text-slate-400 font-medium"
          >
            Drop <span className="text-blue-600 font-bold">{accept}</span> or click to upload
          </motion.div>
        ) : (
          <motion.div
            key="file-info"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 w-full rounded-xl bg-white border border-green-100 px-4 py-3 shadow-sm flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <FileCode className="h-4 w-4 text-green-600 shrink-0" />
              <span className="text-sm font-semibold text-slate-700 truncate">
                {acceptedFiles[0].name}
              </span>
            </div>
            <span className="text-[10px] font-black text-green-600 uppercase tracking-tighter">
              Ready
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}