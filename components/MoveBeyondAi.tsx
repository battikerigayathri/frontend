"use client";
import React from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import TypingInsideSearch from "./typing";

export default function MoveBeyondAiSplit() {
  const [ref, inView] = useInView({ threshold: 0.2 });

  // ✨ Animation Variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  const fadeInRight = {
    hidden: { opacity: 0, x: 100, rotate: 5 },
    visible: { opacity: 1, x: 0, rotate: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  const fadeInLeft = {
    hidden: { opacity: 0, x: -100, rotate: -5 },
    visible: { opacity: 1, x: 0, rotate: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  const scaleUp = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: "easeOut" } },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  // 🌊 Gentle floating loop
  const floating = {
    animate: {
      y: [0, -10, 0],
      transition: { duration: 4, ease: "easeInOut", repeat: Infinity },
    },
  };

  const glowPulse = {
    animate: {
      scale: [1, 1.05, 1],
      filter: [
        "drop-shadow(0 0 10px rgba(124,58,237,0.6))",
        "drop-shadow(0 0 20px rgba(124,58,237,0.8))",
        "drop-shadow(0 0 10px rgba(124,58,237,0.6))",
      ],
      transition: { duration: 3, ease: "easeInOut", repeat: Infinity },
    },
  };

  // 🕒 Delayed fade helper
  const delayedFade = (delay = 0) => ({
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { delay, duration: 0.8, ease: "easeOut" },
    },
  });

  return (
    <div id="moveBeyondAi">
            <div className="block md:hidden w-full h-screen items-center justify-center dark:bg-black bg-white">
        <motion.img
          src="/assets/mobilechatimg.png"
          alt="Mobile Chat"
          className="w-full h-auto object-contain"
          variants={floating}
          animate="animate"
        />
      </div>
<div ref={ref} className="hidden md:block">
      {/* Top Header */}
      <motion.h1
        variants={fadeInUp}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="text-[55px] leading-[1.05] font-extrabold font-funnel dark:drop-shadow-[2px_4px_6px_rgba(0,0,0,0.8)] mb-10 flex items-center justify-center text-center"
      >
        <span className="dark:text-transparent text-[#5B4098] bg-clip-text bg-gradient-to-b from-white/50 via-white/70 to-[#9c5AF9] font-funnel">
          Move Beyond Generic AI<br /> Build Your Own Specialists.
        </span>
      </motion.h1>

      <div
        ref={ref}
  className="relative w-full min-h-screen flex flex-col items-center justify-start 
  dark:bg-black bg-white py-12 overflow-hidden"
        >
            {/* Overlay */}
  <div className="absolute inset-0 
    dark:bg-gradient-to-b dark:from-black/70 dark:to-black/40 
    bg-gradient-to-b from-white/90 to-white/100 
    pointer-events-none z-0">
  </div>

        {/* Main Container */}
        <motion.div
    className="relative z-10 w-[75%] h-[90vh] 
      dark:bg-gradient-to-br dark:from-[#1a0b2e] dark:via-black dark:to-black 
      bg-white border-2 border-violet-500/50 rounded-2xl overflow-hidden 
      flex flex-col items-center justify-center shadow-[0_0_30px_10px_rgba(124,58,237,0.6)]"
          variants={staggerContainer}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          {/* Violet Glow Border */}
          <div className="absolute inset-0 rounded-2xl ring-1 ring-violet-500/20 blur-3xl bg-violet-600/5"></div>

          {/* Left Sidebar */}
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            whileHover={{ scale: 1.03 }}
            className="absolute left-0 top-0 bottom-0 z-10"
          >
            {/* Animated Text List Above Image */}
            <motion.div
              className="absolute top-50 left-4 flex flex-col gap-2 z-20"
              variants={staggerContainer}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
            >
              {/* Header */}
              <motion.h3
                variants={delayedFade(0.2)}
                className="text-[#7C3AED] font-bold text-sm md:text-sm"
                style={{ marginTop: "clamp(1rem, 3vw, 5rem)" }}
              >
                RECENT CHATS
              </motion.h3>

              {/* Task List */}
              {[
                "Market Research Report",
                "Client Communication Draft",
                "Competitor Analysis Summary",
                "Financial Data Insights",
                "Team Productivity Suggestions",
                "Sales Pitch Generator",
                "Brand Voice Refinement",
                "Email Campaign Strategy",
                "Customer Support Automation",
              ].map((text, index) => (
                <motion.span
                  key={index}
                  variants={delayedFade(0.2 + index * 0.1)}
                  className={`px-2 py-1 rounded-md font-medium shadow-md text-[10px] md:text-[10px] lg:text-[8px] text-black dark:text-white ${
                    index === 0
                      ? "bg-violet-500 animate-pulse"
                      : "bg-transparent"
                  }`}
                  whileHover={{ scale: 1.08, x: 6 }}
                >
                  {text}
                </motion.span>
              ))}
            </motion.div>

  {/* Light mode image */}
  <motion.img
    src="/assets/WHeaderSideBar.png"
    alt="Left Sidebar Light"
    className="hidden md:block h-full w-auto object-contain dark:hidden"
    variants={floating}
    animate="animate"
  />

  {/* Dark mode image */}
  <motion.img
    src="/assets/HeaderSideBar.png"
    alt="Left Sidebar Dark"
    className="hidden md:block w-auto object-contain dark:block"
    variants={floating}
    animate="animate"
  />

{/* Left Image for Mobile */}
<motion.img
  src="/assets/mobilechatimg.png" 
  alt="Left Sidebar Mobile"
  className="block md:hidden w-full h-auto object-contain"
  variants={floating}
  animate="animate"
/>

          </motion.div>

          {/* Center Content */}
          <div className="flex flex-col items-center justify-center h-full relative z-20 ml-40 mt-[-40px]">
            {/* Logo */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              className="flex justify-center mb-4"
            >
              <motion.img
                src="/assets/Vlogo.png"
                alt="Vlogo"
                className="w-[60px] h-auto object-contain"
                // variants={glowPulse}
                animate="animate"
              />
            </motion.div>

            {/* Center Text */}
            <motion.div
              variants={scaleUp}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              className="mb-4 text-center"
            >
              <motion.div variants={floating} animate="animate">
                <span className="text-[#7C3AED] text-[38px] md:text-[45px] font-extrabold leading-tight drop-shadow-[0_2px_10px_rgba(124,58,237,0.5)]">
                  How can I assist your
                </span>
                <br />
                <span className="dark:text-white text-black text-[38px] md:text-[45px] font-extrabold leading-tight drop-shadow-[0_2px_10px_rgba(255,255,255,0.3)]">
                  business today?
                </span>
              </motion.div>
            </motion.div>

            {/* Middle Image */}
            <motion.div
              variants={scaleUp}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              whileHover={{ scale: 1.03 }}
              className="mb-10"
            >
  {/* Light mode image */}
  <motion.img
    src="/assets/Wmiddlepart.png"
    alt="Middle Content Light"
    className="w-auto h-auto max-w-2xl object-contain dark:hidden"
    variants={floating}
    animate="animate"
  />

  {/* Dark mode image */}
  <motion.img
    src="/assets/middlepart.png"
    alt="Middle Content Dark"
    className="w-auto h-auto max-w-2xl object-contain hidden dark:block"
    variants={floating}
    animate="animate"
  />
            </motion.div>

            {/* Search Bar */}
            <motion.div
              variants={delayedFade(0.5)}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              whileHover={{ scale: 1.03, y: -5 }}
              className="relative w-auto max-w-3xl mx-auto mt-18"
            >
{/* Search Bar */}
<img
  src="/assets/Wsearchpartnew.png"  
  alt="Search Bar Light"
  className="w-full h-auto object-contain dark:hidden"
/>
<img
  src="/assets/searchpartnew.png"    
  alt="Search Bar Dark"
  className="w-full h-auto object-contain hidden dark:block"
/>

              <TypingInsideSearch
                text="Ask anything about your business..."
                inView={inView}
              />
            </motion.div>
          </div>

          {/* Footer Text */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            className="absolute bottom-4 left-[55%] transform -translate-x-1/2 z-10 text-center"
          >
            <p className="dark:text-[#4A3768] text-black text-sm md:text-[10px] font-medium">
              By messaging VGen AI, you agree to our{" "}
              <span className="text-[#7C3AED]">Terms & Conditions</span> and{" "}
              <span className="text-[#7C3AED]">Privacy Policy</span>
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Description */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="max-w-4xl mx-auto dark:text-white text-black flex items-center justify-center text-center px-4 mt-6"
      >
        In today's competitive landscape, one-size-fits-all solutions fall short. VGen AI provides a robust framework to
        build purpose-driven AI agents that understand your unique business context, data, and processes.
        Stop adapting your workflow to your tools—start building tools that adapt to your workflow.
      </motion.div>
    </div>
    </div>
  );
}
