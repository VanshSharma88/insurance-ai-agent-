import { Routes, Route, Navigate } from "react-router-dom";
import { ClerkLoaded, ClerkLoading, SignedIn, SignedOut } from "@clerk/clerk-react";
import { Shield } from "lucide-react";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import UploadPolicy from "./pages/UploadPolicy";
import ClaimPage from "./pages/ClaimPage";
import Analytics from "./pages/Analytics";
import History from "./pages/History";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";

function App() {
  return (
    <>
      <ClerkLoading>
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9FC] text-[#111827] gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D1830] text-white shadow-md">
            <Shield className="h-6 w-6 animate-pulse text-[#2563EB]" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-[#111827]">Insurance AI Agent</p>
            <p className="text-xs text-[#64748B] mt-1">Initializing secure session...</p>
          </div>
        </div>
      </ClerkLoading>

      <ClerkLoaded>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />

          {/* Protected Main Application Routes */}
          <Route
            element={
              <>
                <SignedIn>
                  <MainLayout />
                </SignedIn>
                <SignedOut>
                  <Navigate to="/sign-in" replace />
                </SignedOut>
              </>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<UploadPolicy />} />
            <Route path="/claim" element={<ClaimPage />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/history" element={<History />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/sign-in" replace />} />
        </Routes>
      </ClerkLoaded>
    </>
  );
}

export default App;
