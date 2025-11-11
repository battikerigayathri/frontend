"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import { authCheck } from "@/utils/functions";
import { getCookie } from "cookies-next";

export default function Home() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [authCheckData, setAuthCheckData] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ✅ Fetch session & auth details
  useEffect(() => {
    const fetchData = async () => {
      try {
        const rocSid = getCookie("res-ai-session");
        const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
          method: "POST",
          body: JSON.stringify({
            query: `query Me {
              me {
                id
                email
              }
            }`,
            variables: {},
          }),
          headers: {
            session: typeof rocSid === "string" ? rocSid : "",
            "x-api-key": "121",
            "Content-Type": "application/json",
          },
        });
        const data: any = await response.json();
        setIsLoggedIn(!!data?.data?.me?.id);
      } catch {
        setIsLoggedIn(false);
      }
    };

    const fetchAuthData = async () => {
      try {
        const response = await authCheck();
        setAuthCheckData(response?.data?.me);
      } catch (error) {
        console.error("Auth check failed:", error);
      }
    };

    fetchData();
    fetchAuthData();
  }, []);

  const isAdminOrSuperAdmin = authCheckData?.roleAttribute?.some(
    (role: any) =>
      (role?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" ||
        role?.roleAttributeConfigId?.slug === "VGEN_AI_SUPER_ADMIN") &&
      role?.value?.type === "APPROVED"
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleStartChat = () => {
    router.push("/chat");
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white home-page">
      {/* Background Videos */}
      <video
        className="absolute inset-0 w-full h-full object-cover hidden dark:block"
        src="/assets/Banner Video.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <video
        className="absolute inset-0 w-full h-full object-cover dark:hidden"
        src="/assets/WBanner Video.mp4"
        autoPlay
        loop
        muted
        playsInline
      />

      {/* Overlay */}
      <div className="absolute inset-0 dark:bg-gradient-to-t dark:from-black/80 dark:via-transparent dark:to-transparent bg-gradient-to-t from-white/100 via-transparent to-transparent" />

      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center h-full px-4 sm:px-6 md:px-12 lg:px-20 pt-16 sm:pt-12">
        <h1
          className="
            text-[40px] sm:text-[55px] md:text-[70px] lg:text-[85px]
            leading-[1.1] font-extrabold
            dark:drop-shadow-[2px_4px_6px_rgba(0,0,0,0.8)] 
            mb-4 sm:mb-6
          "
        >
          <span className="dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-b dark:from-[#916CE4] dark:via-[#C29BF9] dark:to-[#9c5AF9] text-[#5B4098] font-funnel">
            Build Your Intelligent <br className="hidden sm:block" /> Enterprise
          </span>
        </h1>

        <p
          className="
            dark:text-gray-300 text-black
            text-[14px] sm:text-[16px] md:text-[18px]
            leading-relaxed
            max-w-md sm:max-w-2xl md:max-w-3xl
            mt-2 sm:mt-4 mb-8 sm:mb-10
          "
        >
          The ultimate platform to create, deploy, and scale specialized AI
          agents.
          <br className="hidden sm:block" />
          Automate complex workflows, enhance productivity, and redefine what’s
          possible.
        </p>

        {/* Buttons Section */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          {/* Request Demo */}
          <a href="#LetsBuild">
            <button
              className="border border-[#5D30BE] 
              bg-gradient-to-b from-[#543A8E] to-[#8E69DF] 
              dark:bg-gradient-to-b dark:from-[#3B0E96] dark:to-[#9C5AF9] 
              text-white px-6 sm:px-7 py-3 rounded-md font-medium 
              hover:opacity-90 flex items-center gap-2 text-[14px] sm:text-[16px] cursor-pointer"
            >
              Request a Demo
              <img
                src="/assets/Warrow1.png"
                alt="arrow"
                className="w-5 h-auto dark:hidden"
              />
              <img
                src="/assets/arrow1.png"
                alt="arrow"
                className="w-5 h-auto hidden dark:block"
              />
            </button>
          </a>

          {/* Explore Features */}
          <a href="#VgenCards">
            <button
              id="#VgenCards"
              className="border border-[#5D30BE] 
              bg-transparent text-[#673CC3] 
              dark:bg-gradient-to-b dark:from-[#1F004A] dark:to-[#0D0020] dark:text-white 
              px-6 sm:px-7 py-3 rounded-md font-medium 
              hover:opacity-90 flex items-center gap-2 text-[14px] sm:text-[16px] cursor-pointer"
            >
              <img
                src="/assets/Warrow2.png"
                alt="arrow"
                className="w-5 h-auto dark:hidden"
              />
              <img
                src="/assets/arrow2.png"
                alt="arrow"
                className="w-5 h-auto hidden dark:block"
              />
              Explore Features
            </button>
          </a>

          {/* 🧠 Chatbots button (Admin/SuperAdmin only) */}
          {/* {isAdminOrSuperAdmin && (
            <button
              onClick={() => router.push("/chatbots")}
              className="border border-[#5D30BE] 
              bg-transparent text-[#673CC3] 
              dark:bg-gradient-to-b dark:from-[#1F004A] dark:to-[#0D0020] dark:text-white 
              px-6 sm:px-7 py-3 rounded-md font-medium 
              hover:opacity-90 flex items-center gap-2 text-[14px] sm:text-[16px] cursor-pointer"
            >
              Chatbots
            </button>
          )} */}

          {/* Optional Dashboard (Admin/SuperAdmin) */}
{isAdminOrSuperAdmin && (
  <a href="/agent">
    <button
      id="#VgenCards"
      className="border border-[#5D30BE] 
      bg-transparent text-[#673CC3] 
      dark:bg-gradient-to-b dark:from-[#1F004A] dark:to-[#0D0020] dark:text-white 
      px-6 sm:px-7 py-3 rounded-md font-medium 
      hover:opacity-90 flex items-center gap-2 text-[14px] sm:text-[16px] cursor-pointer
      transition-all duration-300"
    >
      {/* 🏠 Home Icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4 text-[#673CC3] dark:text-white transition-all duration-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 9.75L12 3l9 6.75V21a1 1 0 01-1 1h-5.25a.75.75 0 01-.75-.75V15a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75v6.25a.75.75 0 01-.75.75H4a1 1 0 01-1-1V9.75z"
        />
      </svg>

      Dashboard
    </button>
  </a>
)}

        </div>
      </section>

      {/* Floating Start Chat Button */}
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
