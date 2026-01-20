"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import { authCheck } from "@/utils/functions";
import { getCookie } from "cookies-next";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const router = useRouter();

  const [scrolled, setScrolled] = useState(false);
  const [authCheckData, setAuthCheckData] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  /* ---------------- AUTH CHECK ---------------- */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const rocSid = getCookie("res-ai-session");

        const res = await fetch(
          process.env.NEXT_PUBLIC_ROC_BACKEND_URL!,
          {
            method: "POST",
            headers: {
              session: typeof rocSid === "string" ? rocSid : "",
              "x-api-key": "121",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              query: `query Me { me { id email } }`,
            }),
          }
        );

        const json = await res.json();
        setIsLoggedIn(!!json?.data?.me?.id);
      } catch {
        setIsLoggedIn(false);
      }
    };

    const fetchAuthData = async () => {
      try {
        const res = await authCheck();
        setAuthCheckData(res?.data?.me);
      } catch (err) {
        console.error("Auth check failed", err);
      }
    };

    fetchUser();
    fetchAuthData();
  }, []);

  /* ---------------- ROLE CHECK ---------------- */
  const isAdminOrSuperAdmin = authCheckData?.roleAttribute?.some(
    (role: any) =>
      (role?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" ||
        role?.roleAttributeConfigId?.slug === "VGEN_AI_SUPER_ADMIN") &&
      role?.value?.type === "APPROVED"
  );

  /* ---------------- SCROLL ---------------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

 const handleStartChat = () => {
  window.open("/chat", "_blank");
};


  return (
    <div className="relative w-full min-h-screen overflow-hidden text-white home-page">
      <Navbar />

<section className="relative z-10 flex items-center justify-center min-h-screen px-4 sm:px-6 lg:px-20 lg:pt-20 pt-30">
        <div className="flex w-full max-w-[1300px] flex-col lg:flex-row items-center md:gap-10 gap-0">

          <div className="flex flex-col md:gap-8 gap-4 max-w-2xl">
            <h1 className="text-4xl sm:text-6xl font-bold text-black font-funnel dark:text-white">
              Accelerate <br />
              Enterprise <span className="text-[#7E43FF]">AI Adoption</span>
            </h1>

            <div className="">
              <p className="text-xl sm:text-2xl font-semibold text-black dark:text-white">
                Orchestrate a digital workforce that scales securely
              </p>

              <p className="text-sm sm:text-base text-[#161616] dark:text-white">
                Stop bolting AI on. Let us build it in. We combine the power of
                our proprietary{" "}
                <span className="text-[#7E43FF] font-semibold">
                  VGen Platform
                </span>{" "}
                with the precision of{" "}
                <span className="font-semibold">
                  Vithi Strategic Consulting
                </span>{" "}
                to architect and manage your AI workforce.
              </p>
            </div>

<div className="flex flex-wrap items-center gap-4">
  <button
    className="
      flex items-center gap-2
      bg-black text-white
      px-6 py-4 rounded-md
      hover:bg-[#7E43FF] transition

      dark:bg-white dark:text-black
      dark:hover:bg-[#7E43FF] dark:hover:text-white cursor-pointer
    "
  >
    Start Your Transformation
    <ArrowRight size={18} />
  </button>

  {/* Secondary CTA */}
  <button
    className="
      text-black border border-black
      px-6 py-4 rounded-md
      hover:text-[#7E43FF] hover:border-[#7E43FF] transition

      dark:text-white dark:border-white
      dark:hover:text-[#7E43FF] dark:hover:border-[#7E43FF] cursor-pointer
    "
  >
    See the VGen Platform
  </button>

  {/* Admin Button */}
  {isAdminOrSuperAdmin && (
    <button
      onClick={() => window.open("/agent", "_blank")}
      className="
        border border-[#5D30BE] text-[#673CC3]
        px-6 py-4 rounded-lg font-medium
        hover:opacity-90 transition

        dark:border-[#8B6CFF] dark:text-[#BFAEFF]
        dark:hover:bg-[#1A102E] cursor-pointer
      "
    >
      Dashboard
    </button>
  )}
</div>

          </div>

<div className="relative flex w-full lg:w-[75%] h-[60vh] lg:h-[80vh] items-center justify-center z-10">
  <img
    src="/assets/dots.png"
    alt="Dots"
    className="absolute inset-0 w-full h-full object-cover"
  />

  <img
    src="/assets/heroimage.gif"
    alt="Hero"
    className="max-w-full max-h-full object-contain opacity-40"
  />

  <img
    src="/assets/vgenlogo.png"
    alt="VGen"
    className="absolute w-[20%] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
  />
</div>


        </div>
      </section>

      <motion.button
        onClick={handleStartChat}
        animate={{
          width: scrolled ? 44 : 160,
          height: 44,
          padding: scrolled ? 0 : "0.75rem 1.25rem",
          borderRadius: scrolled ? "9999px" : "0.75rem",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="
          fixed bottom-4 sm:bottom-8 right-4 sm:right-8
          flex items-center justify-center
          bg-gradient-to-b from-[#543A8E] to-[#8E69DF] 
          dark:bg-gradient-to-b dark:from-[#040208] dark:to-[#5C2BA1]
          text-white text-sm sm:text-base font-medium
          border border-[#3E2265]
          z-50 shadow-lg overflow-hidden
          hover:scale-105 active:scale-95 transition-transform duration-200
        "
      >
        {!scrolled && (
          <span className="text-[13px] sm:text-[15px] mr-2 whitespace-nowrap cursor-pointer">
            Start Chat
          </span>
        )}
        <motion.img
          src="/assets/Wstartchatimg.png"
          alt="Start Chat"
          className="h-4 w-4 sm:h-5 sm:w-5 object-contain block dark:hidden"
        />
        <motion.img
          src="/assets/startchatimg.png"
          alt="Start Chat"
          className="h-4 w-4 sm:h-5 sm:w-5 object-contain hidden dark:block"
        />
      </motion.button>
    </div>
  );
}
