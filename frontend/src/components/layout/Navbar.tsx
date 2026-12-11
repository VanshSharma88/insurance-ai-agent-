import { Menu, ChevronDown, Upload, Plus, UserCog, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useClerk, useUser } from "@clerk/clerk-react";
import { useBackendHealth } from "../../context/backendHealthContext";

interface NavbarProps {
  onToggleMobileMenu?: () => void;
}

function Navbar({ onToggleMobileMenu }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const { openUserProfile, signOut } = useClerk();
  const { online: backendOnline, loading } = useBackendHealth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPageTitle = (path: string) => {
    switch (path) {
      case "/":
        return "Claims Overview";
      case "/upload":
        return "Upload Policy";
      case "/claim":
        return "Submit Claim";
      case "/analytics":
        return "Analytics";
      case "/history":
        return "Claim History";
      default:
        return "Claims Overview";
    }
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const pageTitle = getPageTitle(location.pathname);
  const fullName =
    user?.fullName ||
    (user?.firstName ? `${user.firstName} ${user.lastName ?? ""}`.trim() : "Adjudicator");
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const initials = user?.firstName
    ? `${user.firstName[0]}${user.lastName ? user.lastName[0] : ""}`
    : "AI";

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    navigate("/sign-in", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs px-5 sm:px-8 lg:px-10">
      <div className="w-full flex items-center justify-between gap-4 sm:gap-6">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle navigation"
            >
              <Menu size={20} />
            </button>
          )}

          <nav className="flex items-center gap-2 text-sm font-medium text-[#64748B] truncate">
            <span className="hidden sm:inline">Platform</span>
            <span className="hidden sm:inline text-slate-300">/</span>
            <span className="text-[#111827] font-bold truncate">{pageTitle}</span>
          </nav>
        </div>

        {/* Right: Date, Status, Quick Actions & Profile */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <span className="hidden xl:inline-block text-sm text-[#64748B] font-normal">
            {today}
          </span>

          {/* API Health Pill */}
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border ${
              backendOnline
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendOnline ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
              }`}
            />
            <span className="hidden sm:inline">
              {loading ? "Checking API" : backendOnline ? "API Live" : "API Offline"}
            </span>
            <span className="sm:hidden">
              {backendOnline ? "Live" : "Offline"}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              onClick={() => navigate("/upload")}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
            >
              <Upload size={15} className="text-[#64748B]" />
              <span>Upload Policy</span>
            </button>

            <button
              onClick={() => navigate("/claim")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer shadow-xs"
            >
              <Plus size={15} />
              <span>New Claim</span>
            </button>
          </div>

          <span className="h-6 w-px bg-[#E2E8F0] hidden md:inline-block" />

          {/* User Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={fullName}
                  className="h-9 w-9 rounded-full object-cover border border-[#E2E8F0] shadow-xs"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-[#111827] font-bold text-xs border border-[#E2E8F0]">
                  {initials}
                </div>
              )}

              <div className="hidden lg:block text-left">
                <p className="text-sm font-semibold text-[#111827] leading-none">
                  {fullName}
                </p>
                <p className="text-xs text-[#64748B] mt-1 leading-none">
                  Senior Adjudicator
                </p>
              </div>

              <ChevronDown
                size={14}
                className={`text-[#64748B] hidden lg:block transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white shadow-lg py-2 z-50"
              >
                <div className="px-4 py-2.5 border-b border-[#E2E8F0]">
                  <p className="text-sm font-semibold text-[#111827] truncate">{fullName}</p>
                  {email && (
                    <p className="text-xs text-[#64748B] truncate mt-0.5">{email}</p>
                  )}
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openUserProfile();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-xs sm:text-sm text-[#111827] hover:bg-slate-50 transition-colors"
                  >
                    <UserCog size={15} className="text-[#64748B]" />
                    <span>Manage Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-xs sm:text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
