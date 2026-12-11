import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  UploadCloud,
  Shield,
  Zap,
  BookOpen,
  AlertCircle,
  FileText,
  Calendar,
} from "lucide-react";

import { fetchDashboard, uploadPolicyFile, API_BASE_URL } from "../services/api";
import { useBackendHealth } from "../context/backendHealthContext";
import type { PolicyRecord } from "../types/dashboard";
import UploadDropzone from "../components/upload/UploadDropzone";
import UploadProgress from "../components/upload/UploadProgress";
import SuccessCard from "../components/upload/SuccessCard";
import PolicyDetails from "../components/upload/PolicyDetails";

const features = [
  {
    icon: Shield,
    label: "End-to-End Grounding",
    desc: "Direct clause indexing with verifiable source anchors",
  },
  {
    icon: Zap,
    label: "ChromaDB Vectors",
    desc: "Instant semantic retrieval for clinical symptoms and diagnoses",
  },
  {
    icon: BookOpen,
    label: "Recursive Chunking",
    desc: "1,000-character segments with 200-char overlap to preserve context",
  },
];

function UploadPolicy() {
  const { user } = useUser();
  const { refreshHealth } = useBackendHealth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyRecord | null>(null);
  const [policyInfo, setPolicyInfo] = useState({
    filename: "",
    pages: 0,
    chunks: 0,
    uploadTime: "",
  });

  useEffect(() => {
    if (!user?.id) return;
    fetchDashboard(user.id)
      .then((d) => setActivePolicy(d.policy))
      .catch(() => {});
  }, [user?.id]);

  const handleUpload = async () => {
    if (!selectedFile || !user?.id) return;

    setUploading(true);
    setProgress(0);
    setErrorMessage(null);

    try {
      const data = await uploadPolicyFile(selectedFile, user.id, setProgress);

      if (!data.success) {
        setErrorMessage(data.message || "Policy upload rejected by backend.");
        return;
      }

      const nowFormatted = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const uploadedFilename = data.filename || selectedFile.name;
      const uploadedPages = data.pages ?? 0;
      const uploadedChunks = data.chunks_created ?? 0;

      setSuccess(true);
      setPolicyInfo({
        filename: uploadedFilename,
        pages: uploadedPages,
        chunks: uploadedChunks,
        uploadTime: nowFormatted,
      });

      setActivePolicy({
        filename: uploadedFilename,
        pages: uploadedPages,
        chunks: uploadedChunks,
        uploaded_at: new Date().toISOString(),
      });

      await refreshHealth();
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { data?: { detail?: string } };
        message?: string;
      };
      const detail =
        errorObj.response?.data?.detail ||
        errorObj.message ||
        `Upload failed. Please ensure the backend at ${API_BASE_URL} is reachable.`;
      setErrorMessage(detail);
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setSuccess(false);
    setProgress(0);
    setErrorMessage(null);
  };

  return (
    <div className="w-full space-y-8 pb-16 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Upload Insurance Policy
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Ingest master policy PDF, parse structured clauses, and vectorize into ChromaDB for automated adjudication.
          </p>
        </div>
      </div>

      {/* Feature Capabilities Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.label}
              className="flex items-start gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <Icon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-bold text-[#111827]">
                  {f.label}
                </p>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: Dropzone & Upload Action */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <UploadDropzone
            selectedFile={selectedFile}
            disabled={uploading}
            onValidationError={(msg) => setErrorMessage(msg)}
            onFileSelect={(file) => {
              setSelectedFile(file);
              setSuccess(false);
              setErrorMessage(null);
            }}
          />

          {errorMessage && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-4 sm:p-5 text-rose-800 text-sm">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <span className="font-bold">Upload Error: </span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Upload Button */}
          <AnimatePresence>
            {selectedFile && !uploading && !success && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
              >
                <button
                  type="button"
                  onClick={handleUpload}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-xs hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                >
                  <UploadCloud size={18} />
                  <span>Upload &amp; Index Policy Clauses</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Progress */}
          <AnimatePresence>
            {uploading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <UploadProgress progress={progress} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success Card */}
          <AnimatePresence>
            {success && (
              <SuccessCard
                filename={policyInfo.filename}
                onUploadAnother={resetUpload}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Right: Ingestion Pipeline Overview & Active Policy */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-28">
          <AnimatePresence mode="wait">
            {success ? (
              <PolicyDetails
                filename={policyInfo.filename}
                pages={policyInfo.pages}
                chunks={policyInfo.chunks}
                uploadTime={policyInfo.uploadTime}
              />
            ) : (
              <div className="space-y-6">
                {activePolicy && (
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Currently Indexed Policy
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-[#E2E8F0] p-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                        <FileText size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#111827] truncate" title={activePolicy.filename}>
                          {activePolicy.filename}
                        </p>
                        <p className="text-xs text-[#64748B] flex items-center gap-2 mt-0.5">
                          <Calendar size={12} />
                          <span>
                            {activePolicy.pages} pages · {activePolicy.chunks} chunks
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs space-y-5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#111827]">
                      How Ingestion Works
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                      Deterministic vectorization workflow
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        step: "01",
                        title: "Document Ingestion",
                        desc: "pypdf extracts full text across all pages of the uploaded insurance policy PDF.",
                      },
                      {
                        step: "02",
                        title: "Recursive Chunking",
                        desc: "Text is split into 1,000-character segments with 200-char overlap to preserve clause context.",
                      },
                      {
                        step: "03",
                        title: "Vector Embedding & Storage",
                        desc: "Embeddings are generated using all-MiniLM-L6-v2 and stored in ChromaDB for semantic retrieval.",
                      },
                    ].map((item) => (
                      <div key={item.step} className="flex gap-3.5 items-start">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] text-xs font-bold font-mono mt-0.5">
                          {item.step}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111827]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 text-xs sm:text-sm text-[#64748B]">
                    <span className="font-semibold text-[#111827]">Supported Documents: </span>
                    Standard searchable PDF files up to 50 MB. Uploading replaces the active vector collection.
                  </div>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default UploadPolicy;
