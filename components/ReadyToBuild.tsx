"use client";
import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Image from "next/image";

export default function BuildYourAI() {
  const features = [
    {
      title: "Free Consultation",
      description: "Discuss your use case with our experts",
      icon: "/assets/FreeConsultation.png",
    },
    {
      title: "Custom Demo",
      description: "See how VGen AI can transform your business",
      icon: "/assets/Customdemo.png",
    },
    {
      title: "Tailored Solution",
      description: "Get a proposal designed for your needs",
      icon: "/assets/TaileredSol.png",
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
      transition: { staggerChildren: 0.2, duration: 0.8, ease: "easeOut" },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  return (
    <div className="dark:bg-black bg-white flex justify-center items-center min-h-screen px-4 sm:px-6">
      <section className="relative w-full sm:w-[90%] lg:w-[90%] rounded-2xl overflow-hidden flex flex-col md:flex-row items-center border border-[#CAB9FC] min-h-[550px] md:h-[500px]">
{/* Dark Mode Image */}
<Image
  src="/assets/BuildAI.png"
  alt="Background Dark"
  fill
  className="object-cover absolute inset-0 dark:block hidden"
/>

{/* Light Mode Image */}
<Image
  src="/assets/WBuildAI.png"
  alt="Background Light"
  fill
  className="object-cover absolute inset-0 block dark:hidden"
/>

        {/* Overlay content */}
        <div className="relative z-10 flex flex-col items-start w-full md:w-[60%] p-6 sm:p-10 lg:p-14 ">
          <motion.div
            ref={ref}
            variants={containerVariants}
            initial="hidden"
            animate={controls}
            className="space-y-4 max-w-[700px]"
          >
            {/* Heading */}
            <motion.h2
              variants={itemVariants}
              className="text-3xl sm:text-4xl md:text-5xl font-bold dark:text-white text-black leading-tight text-left font-funnel"
            >
              Ready to Build <br className="hidden sm:block" />
              Your First AI Agent?
            </motion.h2>

            <motion.p
              variants={itemVariants}
              className="dark:text-[#9A96F0] text-[#6964F0] text-left text-sm sm:text-base"
            >
              Let's Build Your AI Agent Solution
            </motion.p>

            <motion.p
              variants={itemVariants}
              className="dark:text-slate-200 text-black text-left text-sm sm:text-base mb-4 sm:mb-6"
            >
              Tell us about your business needs, and our team will help you design
              a custom AI agent tailored to your workflows. Whether you're automating
              customer service, streamlining operations, or analyzing complex data —
              we're here to make it happen.
            </motion.p>

            {/* Features Boxes */}
            <motion.div
              variants={containerVariants}
              className="
                grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 
                gap-4 sm:gap-6 lg:gap-10 mt-4
              "
            >
              {features.map((feature, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05 }}
                  className="
                    relative p-4 sm:p-5 rounded-xl 
                    flex flex-col items-start gap-3 cursor-pointer
                    transform transition-transform duration-300 group 
                    border border-[#444444]
                    dark:bg-[#1b1b38]/80 backdrop-blur-sm bg-[#E9E7FB]
                  "
                >
                  {/* Icon */}
<div
  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-md transition-all duration-300 group-hover:shadow-[0_0_12px_#9A96F0]"
  style={{
    background: typeof window !== "undefined" && document.documentElement.classList.contains("dark")
      ? "linear-gradient(135deg, #400E96, #200056)"
      : "#B4B1F3", 
  }}
>
  <Image
    src={feature.icon}
    alt={feature.title}
    width={22}
    height={22}
  />
</div>

                  {/* Title & Description */}
                  <h3 className="font-semibold dark:text-white text-black text-sm sm:text-base transition-colors duration-300 group-hover:text-[#E0DDFC] text-left">
                    {feature.title}
                  </h3>
                  <p className="dark:text-slate-300 text-[#444444] text-xs sm:text-sm transition-colors duration-300 group-hover:text-[#C7C2F7] text-left">
                    {feature.description}
                  </p>

                  {/* Hover background gradient */}
                  <div
                    className="absolute inset-0 rounded-xl opacity-0 dark:group-hover:opacity-100 dark:transition-opacity dark:duration-300"
                    style={{
                      background: "linear-gradient(135deg, #2D1753, #4E209C)",
                      zIndex: -1,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
