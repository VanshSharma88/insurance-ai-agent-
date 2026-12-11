import { ArrowRight, FileText, UploadCloud, BarChart3, History } from "lucide-react";
import { useNavigate } from "react-router-dom";

function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      title: "File New Claim",
      desc: "Run LangGraph adjudication engine",
      path: "/claim",
      icon: FileText,
      primary: true,
    },
    {
      title: "Upload Policy Document",
      desc: "Index new PDF clauses into ChromaDB",
      path: "/upload",
      icon: UploadCloud,
      primary: false,
    },
    {
      title: "System Performance",
      desc: "Review accuracy metrics & SLA stats",
      path: "/analytics",
      icon: BarChart3,
      primary: false,
    },
    {
      title: "Historical Activity",
      desc: "Audit claims history and reasoning logs",
      path: "/history",
      icon: History,
      primary: false,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white h-full flex flex-col justify-between shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-100 px-6 py-5">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">Operational Actions</h2>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">Direct shortcuts to system workflows</p>
      </div>

      {/* Actions list */}
      <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-center">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.title}
              onClick={() => navigate(act.path)}
              className={`group flex w-full items-center gap-4 rounded-xl border p-3.5 text-left transition-all duration-150 ${
                act.primary
                  ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800 shadow-xs"
                  : "border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-colors ${
                  act.primary ? "bg-white/15 text-white" : "bg-slate-100 text-slate-700 group-hover:bg-slate-200/80"
                }`}
              >
                <Icon size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm sm:text-base font-bold leading-tight ${act.primary ? "text-white" : "text-slate-900"}`}>
                  {act.title}
                </p>
                <p className={`text-xs sm:text-sm mt-0.5 truncate font-normal ${act.primary ? "text-slate-300" : "text-slate-500"}`}>
                  {act.desc}
                </p>
              </div>
              <ArrowRight
                size={16}
                className={`transition-transform duration-150 group-hover:translate-x-1 ${
                  act.primary ? "text-white/70" : "text-slate-400 group-hover:text-slate-700"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-100 px-6 py-4 text-xs sm:text-sm text-slate-500 font-medium bg-slate-50/40 rounded-b-2xl">
        AI Adjudicator v1.0 • Groq + LangGraph + ChromaDB
      </div>
    </div>
  );
}

export default QuickActions;