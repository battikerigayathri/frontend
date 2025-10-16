"use client";
import React, { useState, useEffect } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [theme, setTheme] = useState("light");

  // Scroll hide/show logic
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

  // Theme setup on mount
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.classList.toggle("dark", storedTheme === "dark");
    }
  }, []);

  // Theme toggle
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  return (
    <header
      className={`fixed top-6 left-1/2 -translate-x-1/2 w-[90%] sm:w-[70%] md:w-[40%]
        bg-[#DEDAF7] dark:bg-gray-900/70 rounded-xl px-6 py-3 shadow-lg z-50 flex items-center justify-between
        backdrop-blur-md transition-transform duration-500 ${
          showNavbar ? "translate-y-0 opacity-100" : "-translate-y-20 opacity-0"
        }`}
    >
      {/* Logo */}
      <a href="/">
        <div className="flex items-center">
          <img src="/assets/Vlogo.png" alt="V" className="h-8 w-8 object-contain" />
          <span className="ml-2 font-bold text-lg bg-clip-text dark:bg-gradient-to-b from-white/50 via-white/70 to-[#9c5AF9] text-[#7036DD]">
            VGen AI
          </span>
        </div>
      </a>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center gap-5 text-[12px] dark:text-white text-[#7036DD]">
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

        {/* 🌗 Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="ml-2 p-1 rounded-md border dark:border-white/20 border:black hover:border-purple-400 transition-colors"
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </nav>

      {/* Hamburger Icon (Mobile) */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="md:hidden text-white focus:outline-none"
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="absolute top-[70px] right-0 w-full bg-[#302361]/95 dark:bg-gray-900/95 rounded-b-xl flex flex-col items-center text-white py-4 space-y-3 md:hidden shadow-lg backdrop-blur-md animate-fadeIn">
          <a
            href="#moveBeyondAi"
            className="hover:text-purple-400 transition-colors"
            onClick={() => setMenuOpen(false)}
          >
            Overview
          </a>
          <a
            href="#VgenCards"
            className="hover:text-purple-400 transition-colors"
            onClick={() => setMenuOpen(false)}
          >
            Features
          </a>
          <a
            href="#HowItWorks"
            className="hover:text-purple-400 transition-colors"
            onClick={() => setMenuOpen(false)}
          >
            How it Works
          </a>
          <a
            href="#LetsBuild"
            className="hover:text-purple-400 transition-colors"
            onClick={() => setMenuOpen(false)}
          >
            Pricing
          </a>

          {/* 🌗 Theme Toggle in Mobile Menu */}
          <button
            onClick={() => {
              toggleTheme();
              setMenuOpen(false);
            }}
            className="mt-2 flex items-center gap-2 border border-white/20 px-3 py-1 rounded-md hover:border-purple-400 transition-colors"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
      )}
    </header>
  );
}
