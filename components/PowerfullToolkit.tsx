"use client";
import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";

export default function PowerfullToolkit() {
  const controls = useAnimation();
  const [ref, inView] = useInView({ triggerOnce: false, threshold: 0.2 });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    } else {
      controls.start("hidden");
    }
  }, [inView, controls]);

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Background Image */}
      <img
        src="/assets/transportedimg1.png"
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Black Overlay */}
<div
  className="
    absolute inset-0 
    before:absolute before:inset-0 before:z-10 
    after:absolute after:inset-0 after:z-20 
    hidden sm:block
    dark:before:bg-black/60 dark:after:bg-gradient-to-t dark:after:from-black/40 dark:after:to-transparent
    before:bg-white/60 after:bg-gradient-to-t after:from-white/40 after:to-transparent
  "
></div>

      {/* Overlay Content */}
      <div className="relative flex flex-col items-center justify-center text-center h-full z-30 px-4">
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={controls}
          className="flex flex-col items-center justify-center"
        >
          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-[40px] sm:text-[50px] md:text-[60px] lg:text-[70px] leading-tight font-extrabold dark:text-white text-black mb-6 font-funnel dark:drop-shadow-[2px_4px_6px_rgba(0,0,0,0.8)]"
          >
            A{" "}
            <span className="dark:text-transparent text-[#9c5AF9] bg-clip-text bg-gradient-to-b from-white/50 via-white/70 to-[#9c5AF9]">
              Powerful
            </span>{" "}
            Toolkit for
            <br />
            Intelligent Automation
          </motion.h1>

          {/* Subtext */}
          <motion.span
            variants={itemVariants}
            className="dark:text-white text-gray-500 text-base sm:text-lg md:text-xl max-w-3xl"
          >
            The ultimate platform to create, deploy, and scale specialized AI
            agents. Automate complex workflows, enhance productivity, and
            redefine what's possible.
          </motion.span>
        </motion.div>
      </div>
    </div>
  );
}
