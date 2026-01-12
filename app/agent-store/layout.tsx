"use client";
import Sidebar from "@/components/SideBarAuth";
import { getCookie } from "cookies-next";
import { Suspense, useState } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };
  return (
    <Suspense>
      <div className="flex w-full">

        <Sidebar isTeamsInterface={getCookie("userId") && getCookie("userId") != "undefined" ? false : true} darkMode={darkMode} isCollapsed={isCollapsed} setDarkMode={setDarkMode} toggleSidebar={toggleSidebar} />
        <div className={`flex-1 transition-all duration-300 ease-in-out ${isCollapsed ? "lg:ml-[60px]" : "lg:ml-[260px]"}`}>
          {children}
        </div>
      </div>
    </Suspense>
  );
}