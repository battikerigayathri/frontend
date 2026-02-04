"use client";

import React, { useState, useEffect } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { getCookie, deleteCookie } from "cookies-next";
import toast, { Toaster } from "react-hot-toast";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  /* ---------------- SCROLL LOGIC ---------------- */
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Hide on scroll down, show on scroll up
      setShowNavbar(!(currentScrollY > lastScrollY && currentScrollY > 100));

      // Glass effect only after leaving top
      setScrolled(currentScrollY > 10);

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  /* ---------------- AUTH CHECK ---------------- */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const session = getCookie("res-ai-session");
        if (!session) return setIsLoggedIn(false);

        const res = await fetch(
          process.env.NEXT_PUBLIC_ROC_BACKEND_URL!,
          {
            method: "POST",
            headers: {
              session: String(session),
              "x-api-key": "121",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              query: `query Me { me { id email } }`,
            }),
          }
        );

        const data = await res.json();
        setIsLoggedIn(Boolean(data?.data?.me?.id));
      } catch {
        setIsLoggedIn(false);
      }
    };

    checkAuth();
  }, []);

  /* ---------------- THEME INIT ---------------- */
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") as
      | "light"
      | "dark"
      | null;

    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.classList.toggle(
        "dark",
        storedTheme === "dark"
      );
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleLogin = () => {
    window.open(
      "/",
      "loginWindow",
    );
  };




  const handleLogout = () => {
    deleteCookie("res-ai-session", {
      path: "/",
      domain: process.env.NEXT_PUBLIC_RES_AI_URL
        ? `.${process.env.NEXT_PUBLIC_RES_AI_URL.split("/")[2].split(":")[0]}`
        : "",
    });


    deleteCookie("rocSid", {
      path: "/",
      domain: ".vithiit.com",
    });
    toast.success("Logged out successfully");
    window.location.reload();
  };

  return (
    <>
      <Toaster
        toastOptions={{
          style: {
            background: theme === "dark" || (typeof window !== "undefined" && document.documentElement.classList.contains("dark")) ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
            color: "white",
          },
        }}
      />

      <nav
        className={`
          fixed top-0 w-full z-50
          transition-all duration-300
          ${showNavbar ? "translate-y-0" : "-translate-y-full"
          }
          ${scrolled
            ? "bg-white/70 backdrop-blur-xl shadow-sm border-b border-white/30"
            : "bg-transparent"
          }
          dark:bg-black
        `}
      >
        <div className="py-6 px-4 sm:px-10 xl:px-20">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <img
                src="/assets/VGen Logo.gif"
                alt="VGen Logo"
                className="w-9 h-9 object-contain"
              />
              <h1 className="text-2xl lg:text-3xl bg-gradient-to-b from-[#BFA2FF] to-[#6536CC] bg-clip-text text-transparent font-semibold">
                VGen AI
              </h1>
            </div>

            {/* Desktop Menu */}
            <ul className="hidden md:flex gap-8 items-center text-sm text-black dark:text-white font-medium">
              {["Overview", "Features", "How it Works", "Pricing"].map(
                (item) => (
                  <li
                    key={item}
                    className="cursor-pointer hover:text-[#7E43FF]"
                  >
                    {item}
                  </li>
                )
              )}

              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="border px-4 py-1.5 rounded-lg hover:bg-red-500 hover:text-white cursor-pointer"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  className="border px-4 py-1.5 rounded-lg hover:bg-gradient-to-b hover:from-[#7E43FF] hover:to-[#4C2899] hover:text-white cursor-pointer"
                >
                  Login
                </button>
              )}
              {/* 
              <button
                onClick={toggleTheme}
                className="rounded-full p-2 shadow"
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button> */}
            </ul>

            {/* Mobile Toggle */}
            <button
              className="md:hidden text-black"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden h-screen text-black"
            onClick={() => setMenuOpen(false)}
          >
            <div
              className="absolute right-0 top-0 h-full w-3/4 bg-white dark:bg-black p-6 flex flex-col gap-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="self-end"
                onClick={() => setMenuOpen(false)}
              >
                <X />
              </button>

              {["Overview", "Features", "How it Works", "Pricing"].map(
                (item) => (
                  <span
                    key={item}
                    className="hover:text-[#7E43FF]"
                  >
                    {item}
                  </span>
                )
              )}

              {isLoggedIn ? (
                <button onClick={handleLogout}>Logout</button>
              ) : (
                <button onClick={handleLogin}>Login</button>
              )}

              {/* <button onClick={toggleTheme} className="w-fit">
                {theme === "dark" ? <Sun /> : <Moon />}
              </button> */}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
