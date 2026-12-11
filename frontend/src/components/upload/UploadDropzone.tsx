import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, UploadCloud, X, CheckCircle2 } from "lucide-react";

interface UploadDropzoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onValidationError?: (message: string) => void;
  disabled?: boolean;
}

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

function UploadDropzone({
  selectedFile,
  onFileSelect,
  onValidationError,
  disabled = false,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    setIsDragging(false);
    if (!files || files.length === 0 || disabled) return;
    const file = files[0];
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      onValidationError?.("Only PDF policy documents (.pdf) are supported.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onValidationError?.("File exceeds the 50 MB size limit.");
      return;
    }

    onFileSelect(file);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div
        onClick={() => !selectedFile && !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden min-h-[280px] flex items-center justify-center ${
          selectedFile
            ? "border-emerald-300 bg-emerald-50/20 p-6 sm:p-8"
            : isDragging
            ? "border-[#2563EB] bg-blue-50/50 cursor-copy p-10 sm:p-12"
            : "border-slate-300 bg-white hover:bg-slate-50/70 hover:border-[#2563EB]/60 cursor-pointer p-10 sm:p-12"
        } ${disabled ? "opacity-70 pointer-events-none" : ""}`}
      >
        <AnimatePresence mode="wait">
          {!selectedFile ? (
            <motion.div
              key="dropzone-idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-center gap-4"
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-colors ${
                  isDragging
                    ? "bg-[#2563EB] text-white shadow-md"
                    : "bg-slate-50 border border-[#E2E8F0] text-[#2563EB] shadow-xs"
                }`}
              >
                <UploadCloud size={28} />
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-bold text-[#111827]">
                  {isDragging ? "Drop PDF file to upload" : "Upload policy document"}
                </h3>
                <p className="text-sm sm:text-base text-[#64748B] mt-1">
                  Drag and drop your policy PDF here, or{" "}
                  <span className="font-semibold text-[#2563EB] underline underline-offset-4">
                    browse files
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-slate-50 border border-[#E2E8F0] px-4 py-1.5 text-xs font-semibold text-[#64748B]">
                <span>PDF format only</span>
                <span className="text-slate-300">·</span>
                <span>Max size 50 MB</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dropzone-selected"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                  <FileText size={26} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-base sm:text-lg font-bold text-[#111827] truncate max-w-[320px]">
                      {selectedFile.name}
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 size={13} />
                      Ready to Index
                    </span>
                  </div>
                  <p className="text-sm text-[#64748B] mt-1 font-medium">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Application / PDF
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    inputRef.current?.click();
                  }}
                  className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors shadow-2xs"
                >
                  Change File
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFileSelect(null);
                  }}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:text-[#111827] hover:bg-slate-50 transition-colors shadow-2xs"
                  title="Remove file"
                  aria-label="Remove selected file"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

export default UploadDropzone;
