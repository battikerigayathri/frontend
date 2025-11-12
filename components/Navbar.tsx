"use client";

import React, { useState, useEffect } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { getCookie, deleteCookie } from "cookies-next";
import toast, { Toaster } from "react-hot-toast";
import { authCheck } from "@/utils/functions";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [theme, setTheme] = useState("light");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowNavbar(false);
      } else {
        setShowNavbar(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const rocSid = getCookie("res-ai-session");
        if (!rocSid) return setIsLoggedIn(false);

        const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
          method: "POST",
          headers: {
            session: typeof rocSid === "string" ? rocSid : "",
            "x-api-key": "121",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: `query Me { me { id email } }`,
            variables: {},
          }),
        });

        const data: any = await response.json();
        setIsLoggedIn(!!data?.data?.me?.id);
      } catch (error) {
        setIsLoggedIn(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.classList.toggle("dark", storedTheme === "dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}en-in?redirect_to=${process.env.NEXT_PUBLIC_RES_AI_URL}/session`;
  };

  const handleLogout = () => {
    deleteCookie("res-ai-session", {
      domain: process.env.NEXT_PUBLIC_RES_AI_URL?.split("/")[2].split(":")[0] || "",
    });
    toast.success("Logged out!");
    window.location.reload();
  };

  return (
    <>
      <Toaster />
<header
  className={`fixed top-6 left-1/2 -translate-x-1/2 
  w-[92%] sm:w-[80%] md:w-[65%] lg:w-[50%] xl:w-[40%]
  bg-[#DEDAF7] dark:bg-gray-900/70 rounded-2xl px-5 py-3 shadow-lg z-50 flex items-center justify-between
  backdrop-blur-md transition-transform duration-500 ${
    showNavbar ? "translate-y-0 opacity-100" : "-translate-y-20 opacity-0"
  }`}
>

        {/* Logo */}
        <a href="/">
          <div className="flex items-center">
            <img src="/assets/Vlogo.png" alt="V" className="h-6 w-6 object-contain" />
            <span className="ml-2 font-semibold text-[14px] bg-clip-text dark:bg-gradient-to-b from-white/50 via-white/70 to-[#9c5AF9] text-[#7036DD]">
              VGen AI
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-4 text-[11px] dark:text-white text-[#7036DD]">
          <a href="#moveBeyondAi" className="hover:text-purple-400 transition-colors">
            Overview
          </a>
          <a href="#VgenCards" className="hover:text-purple-400 transition-colors">
            Features
          </a>
          <a href="#HowItWorks" className="hover:text-purple-400 transition-colors">
            How it Works
          </a>
          <a href="#LetsBuild" className="hover:text-purple-400 transition-colors">
            Pricing
          </a>

          {/* ✅ Conditional Login / Logout */}
          {!isLoggedIn ? (
            <button
              onClick={handleLogin}
              className="hover:text-purple-400 transition-colors cursor-pointer text-[11px]"
            >
              Login
            </button>
          ) : (
            <button
              onClick={handleLogout}
              className="hover:text-red-400 transition-colors cursor-pointer text-[11px]"
            >
              Logout
            </button>
          )}

          {/* 🌗 Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="ml-2 p-[3px] rounded-md border dark:border-white/20 border-black/20 hover:border-purple-400 transition-colors"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
          </button>
        </nav>

        {/* Hamburger Icon (Mobile) */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-[#7036DD] dark:text-white focus:outline-none"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* ✅ Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="absolute top-[60px] right-0 w-full bg-[#302361]/95 dark:bg-gray-900/95 rounded-b-xl flex flex-col items-center text-white py-3 space-y-2 md:hidden shadow-lg backdrop-blur-md animate-fadeIn">
            <a href="#moveBeyondAi" onClick={() => setMenuOpen(false)} className="text-[12px] hover:text-purple-400 transition-colors">
              Overview
            </a>
            <a href="#VgenCards" onClick={() => setMenuOpen(false)} className="text-[12px] hover:text-purple-400 transition-colors">
              Features
            </a>
            <a href="#HowItWorks" onClick={() => setMenuOpen(false)} className="text-[12px] hover:text-purple-400 transition-colors">
              How it Works
            </a>
            <a href="#LetsBuild" onClick={() => setMenuOpen(false)} className="text-[12px] hover:text-purple-400 transition-colors">
              Pricing
            </a>

            {/* ✅ Mobile Login/Logout */}
            {!isLoggedIn ? (
              <button
                onClick={() => {
                  handleLogin();
                  setMenuOpen(false);
                }}
                className="text-[12px] hover:text-purple-400 transition-colors"
              >
                Login
              </button>
            ) : (
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="text-[12px] hover:text-red-400 transition-colors"
              >
                Logout
              </button>
            )}

            {/* 🌗 Theme Toggle */}
            <button
              onClick={() => {
                toggleTheme();
                setMenuOpen(false);
              }}
              className="mt-2 flex items-center gap-2 border border-white/20 px-2 py-[3px] rounded-md hover:border-purple-400 transition-colors text-[11px]"
            >
              {theme === "dark" ? <Sun size={12} /> : <Moon size={12} />}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>
          </div>
        )}
      </header>
    </>
  );
}
