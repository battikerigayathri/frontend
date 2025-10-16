"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

type CardType = { title: string; content: string; iconSrc: string };

export default function ThreeLeftImageTwoRight({
  leftCards = [
    {
      title: "VGen Synapse Engine",
      content:
        "Experience truly dynamic and context-aware conversations. Our Synapse Engine allows agents to remember past interactions within a session, leading to more natural, accurate, and useful outcomes. It's not just a chat; it's a dialogue.",
      iconSrc: "/assets/card1.png",
    },
    {
      title: "VGen Creator Studio",
      content:
        "Your no-code/low-code environment for bringing AI agents to life. The Creator Studio provides an intuitive interface to define skills, connect data sources, and configure the logic for your custom agents, all without deep programming expertise.",
      iconSrc: "/assets/card2.png",
    },
    {
      title: "Enterprise-Grade Guardrails",
      content:
        "Deploy AI with confidence. We provide robust administrative controls to ensure security, compliance, and responsible usage. Manage permissions, monitor interactions, and set operational boundaries to keep your data safe and your AI on task.",
      iconSrc: "/assets/card3.png",
    },
  ],
  rightCards = [
    {
      title: "The VGen Forge",
      content:
        "Accelerate your development with a rich marketplace of pre-built AI agents. From customer service bots to data analysis specialists, the Forge provides ready-to-deploy solutions that you can customize or use as-is.",
      iconSrc: "/assets/card4.png",
    },
    {
      title: "Seamless Integration Framework",
      content:
        "VGen AI is built to be the intelligent layer on top of your existing software stack. With powerful APIs and built-in connectors, effortlessly integrate your AI agents with CRMs, ERPs, internal databases, and third-party applications.",
      iconSrc: "/assets/card5.png",
    },
  ],
  darkImageSrc = "/assets/cardsimg.png",
  imageSrc = "/assets/Wcardsimg.png",
  alt = "center image",
}) {
  return (
    <section className="w-full pb-10 dark:bg-black bg-white dark:text-white text-black relative overflow-hidden" id="VgenCards">
      {/* Stars Background */}
      <Stars count={50} />

      {/* subtle vertical beam */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-px bg-gradient-to-b from-purple-500 via-white/30 to-purple-500 opacity-40 blur-xl" />

      <div className="relative max-w-7xl mx-auto grid md:grid-cols-3 gap-8 items-center bg-transparent">
        {/* LEFT — 3 cards */}
        <div className="flex flex-col gap-16">
          {leftCards.map((c, i) => (
            <Card key={i} {...c} borderColor="blue" index={i} direction="left"  />
          ))}
        </div>

        {/* CENTER — animated floating image */}
        <motion.div
          animate={{
            y: [0, -15, 0, 15, 0],       
            scale: [1, 1.08, 1, 0.95, 1], 
            rotate: [0, 2, 0, -2, 0],    
            opacity: [0, 1, 1, 1, 1],     
          }}
          transition={{
            duration: 4,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          whileHover={{ scale: 1.12, rotate: 3 }} 
          initial={{ opacity: 0 }}
          className="flex justify-center"
        >
          <img
    src={imageSrc}
    alt={alt}
    className="w-full max-w-xs rounded-2xl shadow-2xl object-cover block dark:hidden"
  />

  <img
    src={darkImageSrc}
    alt={alt}
    className="w-full max-w-xs rounded-2xl shadow-2xl object-cover hidden dark:block"
  />
        </motion.div>

        {/* RIGHT — 2 cards */}
        <div className="flex flex-col gap-16">
          {rightCards.map((c, i) => (
            <Card key={i} {...c} borderColor="violet" index={i} direction="right" />
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({
  title,
  content,
  iconSrc,
  borderColor = "blue",
  index = 0,
  direction = "left",
}: CardType & { borderColor?: "blue" | "violet"; index?: number; direction?: "left" | "right" }) {
  const bgColor = borderColor === "blue" ? "bg-[#2563EB33]" : "bg-[#7C3AED33]";
  const xOffset = direction === "left" ? -200 : 200; 

  return (
    <motion.div
      initial={{ opacity: 0, x: xOffset }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{
        duration: 1,
        delay: index * 0.2,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      whileHover={{
        scale: 1.04,
        y: -4,
        rotate: direction === "left" ? 1 : -1,
      }}
    >
      <div className="dark:bg-gray-900/50 bg-gradient-to-br from-[#FFFFFF] to-[#A6B9F8] rounded-2xl p-6 shadow-lg backdrop-blur-sm border border-none dark:border-[#1B1D22]">
        {/* Icon */}
        <motion.div
          className="flex items-center justify-start mb-4"
          whileHover={{ scale: 1.15, y: -2 }}
          transition={{ type: "spring", stiffness: 180 }}
        >
         <div
  className={`w-14 h-14 rounded-md flex items-center justify-center overflow-hidden ${bgColor}`}
>
  <img
    src={iconSrc}
    alt={title}
    className="w-6 h-6 object-contain block dark:hidden"
  />
</div>

        </motion.div>

        <h3 className="text-2xl font-semibold text-black dark:text-white  mb-6 font-funnel">{title}</h3>
        <p className="dark:text-gray-300 text-[#363636] text-sm leading-relaxed">{content}</p>
      </div>
    </motion.div>
  );
}

// Stars Component
function Stars({ count = 100 }) {
  const [stars, setStars] = useState<
    { x: number; y: number; size: number; delay: number }[]
  >([]);

  useEffect(() => {
    const generated = Array.from({ length: count }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 2 + Math.random() * 4,
      delay: Math.random() * 5,
    }));
    setStars(generated);
  }, [count]);

  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
      {stars.map((s, i) => (
        <motion.div
          key={i}
          className="absolute bg-white rounded-full"
          style={{
            width: s.size,
            height: s.size,
            top: `${s.y}%`,
            left: `${s.x}%`,
          }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{
            duration: 0.5 + Math.random() * 0.5, 
            repeat: Infinity,
            delay: s.delay,
          }}
        />
      ))}
    </div>
  );
}
