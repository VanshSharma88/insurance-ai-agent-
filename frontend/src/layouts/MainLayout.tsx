import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { BackendProvider } from "../context/BackendContext";

function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <BackendProvider>
      <div className="flex min-h-screen bg-[#F7F9FC] text-[#111827] font-sans antialiased selection:bg-[#2563EB] selection:text-white">
        {/* Spacious Dark Navy Sidebar */}
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Top Header */}
          <Navbar onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)} />

          {/* Dynamic Page Content */}
          <main className="flex-1 w-full px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-9 max-w-[1600px] mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </BackendProvider>
  );
}

export default MainLayout;
