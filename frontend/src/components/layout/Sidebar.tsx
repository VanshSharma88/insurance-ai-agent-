import {
  LayoutDashboard,
  Upload,
  FileText,
  BarChart3,
  History,
  Shield,
  LogOut,
  X,
  Database,
  Cpu,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useClerk } from "@clerk/clerk-react";
import { useBackendHealth } from "../../context/backendHealthContext";

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const menuItems = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  { title: "Upload Policy", path: "/upload", icon: Upload },
  { title: "Submit Claim", path: "/claim", icon: FileText },
  { title: "Analytics", path: "/analytics", icon: BarChart3 },
  { title: "Claim History", path: "/history", icon: History },
];

function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const { online, loading, health } = useBackendHealth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/sign-in", { replace: true });
  };

  const vectorCount = health?.vector_chunks ?? 0;

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#0D1830] text-white">
      <div>
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-[#1B2745]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-md">
              <Shield className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-white truncate">
                  Insurance AI
                </span>
                <span className="rounded bg-[#1E293B] px-2 py-0.5 text-[11px] font-semibold text-[#94A3B8] border border-slate-700/60 shrink-0">
                  v1.0
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] truncate leading-tight mt-0.5">
                Enterprise Claims AI
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#162340] transition-colors cursor-pointer"
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="px-4 py-6">
          <p className="px-3 text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
            Workspace
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#2563EB] text-white font-semibold shadow-sm"
                        : "text-[#94A3B8] hover:text-white hover:bg-[#162340]"
                    }`
                  }
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{item.title}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Area with Live System Status */}
      <div className="p-4 space-y-3 border-t border-[#1B2745]">
        <div className="rounded-xl bg-[#142140] border border-[#1E2E55] p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#94A3B8] font-semibold uppercase tracking-wider text-[11px]">
              System Status
            </span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                loading
                  ? "text-slate-400"
                  : online
                  ? "text-emerald-400"
                  : "text-rose-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  loading
                    ? "bg-slate-400 animate-pulse"
                    : online
                    ? "bg-emerald-400 animate-pulse"
                    : "bg-rose-400"
                }`}
              />
              {loading ? "Checking" : online ? "Operational" : "Offline"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-slate-300 pt-2 border-t border-[#1E2E55]/60">
            <span className="flex items-center gap-2 text-[#94A3B8] min-w-0">
              <Database size={13} className="shrink-0" />
              <span className="truncate">ChromaDB</span>
            </span>
            <span
              className={`font-mono text-xs font-semibold shrink-0 ${
                online
                  ? vectorCount > 0
                    ? "text-emerald-400"
                    : "text-amber-400"
                  : "text-slate-500"
              }`}
            >
              {online ? `${vectorCount} chunks` : "Unavailable"}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-2 text-[#94A3B8]">
              <Cpu size={13} className="shrink-0" />
              <span className="truncate">LangGraph Engine</span>
            </span>
            <span className="font-mono text-xs text-slate-300 font-semibold">
              {online ? "Active" : "Standby"}
            </span>
          </div>
        </div>

        {/* Sign Out Button */}
        <button
          id="sidebar-sign-out-btn"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium text-[#94A3B8] hover:text-rose-400 hover:bg-rose-950/20 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        id="app-sidebar-desktop"
        className="hidden lg:block w-[260px] min-w-[260px] h-screen sticky top-0 shrink-0 z-30 shadow-md"
      >
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onClose}
        />
      )}

      <div
        id="app-sidebar-mobile"
        className={`fixed inset-y-0 left-0 z-50 w-[270px] transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {navContent}
      </div>
    </>
  );
}

export default Sidebar;
