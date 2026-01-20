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

        const res = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
          method: "POST",
          headers: {
            session: typeof rocSid === "string" ? rocSid : "",
            "x-api-key": "121",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: `query Me { me { id email } }`,
          }),
        });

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
      role?.value?.type === "APPROVED",
  );

  /* ---------------- SCROLL ---------------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleStartChat = () => {
    if (isLoggedIn) {
      window.open("/chat", "chatWindow");
    } else {
      window.open("/login?mode=chat", "loginWindow");
    }
  };

  return (
    <div className="home-page relative min-h-screen w-full overflow-hidden text-white">
      <Navbar />

      <section className="relative z-10 flex min-h-screen items-center justify-center px-4 pt-30 sm:px-6 lg:px-20 lg:pt-20">
        <div className="flex w-full max-w-[1300px] flex-col items-center gap-0 md:gap-10 lg:flex-row">
          <div className="flex max-w-2xl flex-col gap-4 md:gap-8">
            <h1 className="font-funnel text-4xl font-bold text-black sm:text-6xl dark:text-white">
              Accelerate <br />
              Enterprise <span className="text-[#7E43FF]">AI Adoption</span>
            </h1>

            <div className="">
              <p className="text-xl font-semibold text-black sm:text-2xl dark:text-white">
                Orchestrate a digital workforce that scales securely
              </p>

              <p className="text-sm text-[#161616] sm:text-base dark:text-white">
                Stop bolting AI on. Let us build it in. We combine the power of
                our proprietary{" "}
                <span className="font-semibold text-[#7E43FF]">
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
              <button className="flex cursor-pointer items-center gap-2 rounded-md bg-black px-6 py-4 text-white transition hover:bg-[#7E43FF] dark:bg-white dark:text-black dark:hover:bg-[#7E43FF] dark:hover:text-white">
                Start Your Transformation
                <ArrowRight size={18} />
              </button>

              {/* Secondary CTA */}
              <button className="cursor-pointer rounded-md border border-black px-6 py-4 text-black transition hover:border-[#7E43FF] hover:text-[#7E43FF] dark:border-white dark:text-white dark:hover:border-[#7E43FF] dark:hover:text-[#7E43FF]">
                See the VGen Platform
              </button>

              {/* Admin Button */}
              {isAdminOrSuperAdmin && (
                <button
                  onClick={() => window.open("/agent", "_blank")}
                  className="cursor-pointer rounded-lg border border-[#5D30BE] px-6 py-4 font-medium text-[#673CC3] transition hover:opacity-90 dark:border-[#8B6CFF] dark:text-[#BFAEFF] dark:hover:bg-[#1A102E]"
                >
                  Dashboard
                </button>
              )}
            </div>
          </div>

          <div className="relative z-10 flex h-[60vh] w-full items-center justify-center lg:h-[80vh] lg:w-[75%]">
            <img
              src="/assets/dots.png"
              alt="Dots"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <img
              src="/assets/heroimage.gif"
              alt="Hero"
              className="max-h-full max-w-full object-contain opacity-40"
            />

            <img
              src="/assets/vgenlogo.png"
              alt="VGen"
              className="absolute top-1/2 left-1/2 w-[20%] -translate-x-1/2 -translate-y-1/2"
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
        className="fixed right-4 bottom-4 z-50 flex items-center justify-center overflow-hidden border border-[#3E2265] bg-gradient-to-b from-[#543A8E] to-[#8E69DF] text-sm font-medium text-white shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 sm:right-8 sm:bottom-8 sm:text-base dark:bg-gradient-to-b dark:from-[#040208] dark:to-[#5C2BA1]"
      >
        {!scrolled && (
          <span className="mr-2 cursor-pointer text-[13px] whitespace-nowrap sm:text-[15px]">
            Start Chat
          </span>
        )}
        <motion.img
          src="/assets/Wstartchatimg.png"
          alt="Start Chat"
          className="block h-4 w-4 object-contain sm:h-5 sm:w-5 dark:hidden"
        />
        <motion.img
          src="/assets/startchatimg.png"
          alt="Start Chat"
          className="hidden h-4 w-4 object-contain sm:h-5 sm:w-5 dark:block"
        />
      </motion.button>
    </div>
  );
}
