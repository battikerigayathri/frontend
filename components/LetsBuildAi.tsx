"use client";
import React, { useState, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";

export default function AIForm() {
  const [projectScale, setProjectScale] = useState("small");
  const controls = useAnimation();
  const [ref, inView] = useInView({ triggerOnce: false, threshold: 0.2 });

  useEffect(() => {
    if (inView) controls.start("visible");
    else controls.start("hidden");
  }, [inView, controls]);

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { staggerChildren: 0.15, duration: 0.6, ease: "easeOut" },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  const slideFromLeft = {
    hidden: { opacity: 0, x: -100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  const slideFromRight = {
    hidden: { opacity: 0, x: 100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <div
      id="LetsBuild"
      className="min-h-screen flex justify-center dark:bg-[#0D0D14] bg-white  px-4 sm:px-6 md:px-12 py-12 sm:py-16"
    > 
      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={controls}
        className="w-full max-w-7xl text-white"
      >
        {/* Heading */}
        <motion.div variants={itemVariants} className="text-center mb-10 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl text-black dark:text-white md:text-6xl font-bold font-funnel leading-tight">
            Let&apos;s Build Your
            <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-t from-[#AF7FF3] to-[#9C65EA] dark:bg-gradient-to-b dark:from-white/50 dark:via-white/70 dark:to-[#9c5AF9] ">
              AI Agent Solution
            </span>
          </h1>
          <p className="mt-4 text-[#424242] dark:text-gray-400 text-sm sm:text-base md:text-lg font-funnel">
            Tell us about your business needs and we&apos;ll create a tailored
            <br className="hidden sm:block" />
            AI agent solution that scales with you
          </p>
        </motion.div>

        {/* Form */}
        <motion.form
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 w-full"
        >
          {/* Left Column */}
          <motion.div variants={slideFromLeft} className="space-y-4 sm:space-y-6 w-full">
            <h2 className="text-lg sm:text-xl font-semibold mb-2 text-black dark:text-white">Business Information</h2>

            {/* Row 1 */}
            <motion.div
              variants={containerVariants}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full"
            >
              {["Company Name", "Contact Name"].map((label) => (
                <motion.div key={label} variants={itemVariants} className="flex flex-col w-full">
                  <label className="mb-1 text-black dark:text-gray-300 text-sm sm:text-base">{label}</label>
                  <input
                    type="text"
                    placeholder={label}
                    className="w-full max-w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-[#D6D2F9] dark:bg-[#1B1B26] placeholder:text-[#6B7280] border border-[#A855F733] dark:border-gray-700 text-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Row 2 */}
            <motion.div
              variants={containerVariants}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full"
            >
              {["Business Email", "Phone Number"].map((label, i) => (
                <motion.div key={label} variants={itemVariants} className="flex flex-col w-full">
                  <label className="mb-1 text-black dark:text-gray-300 text-sm sm:text-base">{label}</label>
                  <input
                    type={i === 0 ? "email" : "tel"}
                    placeholder={label}
                    className="w-full max-w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-[#D6D2F9] dark:bg-[#1B1B26] placeholder:text-[#6B7280] border border-[#A855F733] dark:border-gray-700 text-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Industry */}
            <motion.div variants={itemVariants} className="flex flex-col w-full">
              <label className="mb-1 text-black dark:text-gray-300 text-sm sm:text-base">Industry</label>
              <select className="w-full max-w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-[#D6D2F9] dark:bg-[#1B1B26] border border-[#A855F733] dark:border-gray-700 placeholder:text-[#6B7280] text-[#6B7280] text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-purple-500 transition">
                <option value="" className="">Select your industry</option>
                <option value="tech">Technology</option>
                <option value="finance">Finance</option>
                <option value="healthcare">Healthcare</option>
              </select>
            </motion.div>
          </motion.div>

          {/* Right Column */}
          <motion.div variants={slideFromRight} className="space-y-4 sm:space-y-6 w-full">
            <h2 className="text-lg sm:text-xl font-semibold text-black dark:text-white" >AI Agent Requirements</h2>

            <motion.div variants={itemVariants} className="text-sm sm:text-base text-black dark:text-white">
              Project Scale
            </motion.div>

            {/* Project Scale Cards */}
            <motion.div
              variants={containerVariants}
              className="flex flex-col sm:flex-row gap-4 sm:gap-3 w-full"
            >
              {["small", "medium", "enterprise"].map((scale) => (
                <motion.div
                  key={scale}
                  onClick={() => setProjectScale(scale)}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05 }}
                  className={`flex-1 cursor-pointer p-4 text-center rounded-lg border ${
                    projectScale === scale
                      ? "dark:border-purple-400 bg-[#D9D5FA] dark:bg-[#1B1B26] border-[#A855F7]/60"
                      : "border-[#A855F7]/60 dark:border-gray-700 "
                  } transition flex flex-col items-center w-full max-w-full`}
                >
                  <img
                    src={`/assets/smallscale.png`}
                    alt={`${scale} scale`}
                    className="w-12 h-12 sm:w-14 sm:h-14 mb-2 mx-auto "
                  />
                  <p className="text-black dark:text-gray-300 capitalize text-sm sm:text-base">{scale} scale</p>
                  <p className="text-gray-500 text-xs sm:text-sm">
                    {scale === "small"
                      ? "1-5 agents"
                      : scale === "medium"
                      ? "6-20 agents"
                      : "20+ agents"}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            <motion.select
              variants={itemVariants}
              className="w-full max-w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-[#D6D2F9] dark:bg-[#1B1B26] border border-[#A855F733] dark:border-gray-700 text-black dark:text-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            >
              <option value="">Select agent type</option>
              <option value="chatbot">Chatbot</option>
              <option value="voice">Voice Agent</option>
              <option value="analytics">Analytics Agent</option>
            </motion.select>
          </motion.div>

          {/* Full-width Section */}
          <motion.div
            variants={containerVariants}
            className="md:col-span-2 flex flex-col space-y-2 mt-4 w-full"
          >
            <motion.label
              variants={itemVariants}
              className="mb-1 dark:text-gray-300 text-black text-sm sm:text-base"
            >
              Additional Information
            </motion.label>
            <motion.textarea
              variants={itemVariants}
              placeholder="Any extra details about your project..."
              className="w-full max-w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-[#D6D2F9] dark:bg-[#1B1B26] border border-gray-700 text-[#6B7280] dark:text-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-purple-500 transition h-24 sm:h-28 resize-none"
            />

            {/* Submit Button */}
            <motion.div variants={itemVariants} className="flex justify-center mt-4 w-full">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-3/4 md:w-1/2 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg text-white font-semibold flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                Get Your Custom Quote
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </motion.button>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="text-gray-500 text-xs sm:text-sm mt-2 text-center"
            >
              We&apos;ll review your requirements and get back to you within 24 hours
            </motion.p>
          </motion.div>
        </motion.form>
      </motion.div>
    </div>
  );
}
  
