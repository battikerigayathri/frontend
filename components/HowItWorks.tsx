"use client";
import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";

export default function HowItWorks({
  gifSrc = "/assets/lightspeed.gif",
  bgImage = "/assets/howitworksbgimg.png",
  centerImage = "assets/gifimg.png",
}) {
  const steps = [
    {
      title: "Design Your Agent",
      desc: "Use Creator Studio to define your AI agent's skills, connect code interfaces, data sources, and configure its behavior with our intuitive no-code interface.",
      imgDark: "/assets/howitworksimg1.png",
      imgLight: "/assets/Whowitworksimg1.png", 
      bgLight: "#A6B9F84D",                  
    },
    {
      title: "Integrate & Connect",
      desc: "Seamlessly link to your databases and third-party tools.",
      imgDark: "/assets/howitworksimg2.png",
      imgLight: "/assets/Whowitworksimg2.png",
      bgLight: "#A6B9F84D",  
    },
    {
      title: "Deploy & Scale",
      desc: "Launch your AI agents with enterprise-grade guardrails and future-proof your workflows.",
      imgDark: "/assets/howitworksimg3.png",
      imgLight: "/assets/Whowitworksimg3.png",
      bgLight: "#A6B9F84D",
    },
  ];

  const controls = useAnimation();
  const [ref, inView] = useInView({ triggerOnce: false, threshold: 0.2 });

  useEffect(() => {
    if (inView) controls.start("visible");
    else controls.start("hidden");
  }, [inView, controls]);

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut", staggerChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  return (
    <section
      className="w-full py-15 px-6 relative text-white"
      style={{ backgroundImage: `url(${bgImage})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="absolute inset-0 dark:bg-black/50 bg-white"></div>

      <div className="relative max-w-6xl mx-auto" ref={ref}>
        {/* Heading Area */}
        <motion.div variants={containerVariants} initial="hidden" animate={controls} className="text-center mb-16">
          <motion.h2 variants={itemVariants} className="text-4xl md:text-6xl font-extrabold font-instrument text-black dark:text-white">
            How It{" "}
            <span className="dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-b dark:from-white/50 dark:via-white/70 dark:to-[#9c5AF9] text-[#7036DD]">
              Works
            </span>
          </motion.h2>
          <motion.p variants={itemVariants} className="dark:text-slate-300 text-black text-md mt-2 font-instrument font-normal">
            Three simple steps to transform your business with AI.
          </motion.p>
        </motion.div>

        {/* GIF + Steps */}
        <motion.div variants={containerVariants} initial="hidden" animate={controls} className="grid md:grid-cols-2 gap-10 items-start">
          {/* Left — GIF */}
          <motion.div variants={itemVariants} className="relative flex justify-center md:justify-start">
            <img src={gifSrc} alt="How it works GIF" className="max-w-full rounded-xl shadow-xl" />
            <img src={centerImage} alt="Center overlay" className="absolute top-1/2 right-44 -translate-x-1/2 -translate-y-1/2 w-32 h-32 pointer-events-none" />
          </motion.div>

          {/* Right — Step Cards */}
          <div className="space-y-8">
            {steps.map((s, i) => (
              <motion.div key={i} variants={itemVariants} className="relative flex items-center gap-4">
                {/* Numbered circle */}
                <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full dark:bg-[#281C39] bg-[#CECCF1] border border-[#8978BF] flex items-center justify-center text-white font-bold text-lg">
                  {i + 1}
                  <div className="absolute top-1/2 left-full w-4 h-[2px] dark:bg-gradient-to-r dark:from-[#9c5AF9] dark:to-transparent bg-gradient-to-r from-[#7B68B7] to-[#7B68B7]" style={{ transform: "translateY(-50%)" }}></div>
                </div>

                {/* Card */}
                <div className="flex-1 relative">
                  {/* Top right image */}
<div className="absolute -top-10 right-6 w-20 h-20 z-10">
  <img
    src={s.imgLight}
    alt={s.title}
    className="w-full h-full object-contain dark:hidden"
  />
  <img
    src={s.imgDark}
    alt={s.title}
    className="w-full h-full object-contain hidden dark:block"
  />
</div>

                  {/* Card with dynamic bg */}
                  <div
                    className="pt-6 px-6 pb-6 rounded-xl border border-gray-700 backdrop-blur-sm"
                    style={{ backgroundColor: s.bgLight }}
                  >
                    <h3 className="font-semibold text-xl mb-2 text-black dark:text-white">{s.title}</h3>
                    <p className="dark:text-slate-300 text-sm leading-relaxed text-[#565656]">{s.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
