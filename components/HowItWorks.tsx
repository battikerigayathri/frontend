"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

export default function Home() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  const handleStartChat = () => {
    console.log("Button clicked");
    router.push("/login");
  };

  useEffect(() => {
    // ✅ Scroll to top on page load or refresh
    window.scrollTo(0, 0);

    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white">
      {/* Background Video */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/assets/Banner Video.mp4"
        autoPlay
        loop
        muted
        playsInline
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center h-full px-4 sm:px-6 md:px-12 lg:px-20 pt-16 sm:pt-12">
        <h1
          className="
            text-[40px] sm:text-[55px] md:text-[70px] lg:text-[85px]
            leading-[1.1] font-extrabold
            drop-shadow-[2px_4px_6px_rgba(0,0,0,0.8)] 
            mb-4 sm:mb-6
          "
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-b from-white/50 via-white/70 to-[#9c5AF9]">
            Build Your Intelligent <br className="hidden sm:block" /> Enterprise
          </span>
        </h1>

        <p
          className="
            text-gray-300 
            text-[14px] sm:text-[16px] md:text-[18px] 
            leading-relaxed 
            max-w-md sm:max-w-2xl md:max-w-3xl 
            mt-2 sm:mt-4 mb-8 sm:mb-10
          "
        >
          The ultimate platform to create, deploy, and scale specialized AI agents.
          <br className="hidden sm:block" />
          Automate complex workflows, enhance productivity, and redefine what’s possible.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <a href="#LetsBuild">
            <button className="bg-gradient-to-b from-[#3B0E96] to-[#9C5AF9] text-white px-6 sm:px-7 py-3 rounded-lg font-medium hover:opacity-90 flex items-center gap-2 text-[14px] sm:text-[16px]">
              Request a Demo
              <img src="/assets/arrow.png" alt="arrow" className="w-5 h-auto" />
            </button>
          </a>

          <a href="#VgenCards">
            <button className="bg-gradient-to-b from-[#1F004A] to-[#0D0020] text-white px-6 sm:px-7 py-3 rounded-lg font-medium hover:opacity-90 flex items-center gap-2 text-[14px] sm:text-[16px]">
              <img src="/assets/arrow2.png" alt="arrow" className="w-5 h-auto" />
              Explore Features
            </button>
          </a>
        </div>
      </section>

      {/* Floating Chat Button */}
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
          fixed bottom-6 sm:bottom-10 right-6 sm:right-10
          flex items-center justify-center
          bg-gradient-to-b from-[#040208] to-[#5C2BA1]
          text-white text-sm sm:text-base font-medium
          border border-[#3E2265]
          z-50 shadow-lg overflow-hidden
        "
      >
        {!scrolled && <span className="text-[14px] sm:text-[16px] mr-2">Start Chat</span>}
        <motion.img
          src="/assets/startchatimg.png"
          alt="Start Chat"
          className="h-5 w-5 sm:h-6 sm:w-6 object-contain"
        />
      </motion.button>
    </div>
  );
}
