"use client";
import React from "react";
import { motion } from "framer-motion";

export default function PerformanceSection() {
  const cards = [
    {
      id: 1,
      title: "Vgen Velocity Architecture",
      description:
        "Built on a high-performance event-driven core, our platform delivers lightning-fast responses. Ensure a smooth and instantaneous user experience, even when handling complex queries at large-scale deployments.",
    },
    {
      id: 2,
      title: "Powered by Leading LLMs",
      description:
        "We harness the power of the world's most advanced Large Language Models. This gives your agents state-of-the-art reasoning, language understanding, and generation capabilities right out of the box.",
    },
    {
      id: 3,
      title: "Built for Scale",
      description:
        "Our cloud-native infrastructure is designed for elastic scalability. Whether you're a startup testing a single agent or a large enterprise deploying thousands, the VGen AI platform grows with your needs.",
    },
  ];

  return (
    <section className="w-full py-20 px-6 dark:bg-gradient-to-b dark:from-[#0a0a0f] dark:to-[#1a0a2e] dark:text-white text-black bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-5xl lg:text-6xl font-bold text-center mb-16 font-funnel"
        >
          Engineered for Performance
          <br />
          and Reliability
        </motion.h2>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map((card, index) => (
<motion.div
  key={card.id}
  initial={{ opacity: 0, y: 50 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.2}}
  whileHover={{
    backgroundImage: "url('/assets/engHoveringCard.png')",
    // backgroundSize: "cover",
    backgroundPosition: "center",
  }}
  className="
    h-[500px] 
    rounded-3xl 
    border border-purple-500/20 
    overflow-hidden 
    cursor-pointer 
    p-8 
    flex flex-col justify-between 
    transition-all duration-300 
    group 
    bg-white 
    dark:relative 
    dark:[background:linear-gradient(100deg,rgba(40,28,57,0.4)_0%,rgba(20,10,30,0.6)_100%)]
  "
>
  <motion.h3
    className="text-2xl md:text-3xl font-bold leading-tight font-funnel"
    transition={{ duration: 0.3 }}
  >
    {card.title}
  </motion.h3>

  <motion.p
    className="dark:text-slate-300 text-gray-800 text-sm md:text-base leading-relaxed"
    transition={{ duration: 0.3 }}
  >
    {card.description}
  </motion.p>

  {/* Optional: Gradient overlay on top of the image for readability */}
  <div className="absolute hidden dark:block inset-0 bg-gradient-to-b from-transparent to-black opacity-30 pointer-events-none" />
</motion.div>

          ))}
        </div>
      </div>
    </section>
  );
}