"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white overflow-hidden">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-extrabold tracking-wide text-violet-400"
        >
          vgenAI
        </motion.h1>
        <div className="space-x-6 text-gray-300 hidden md:flex">
          <a href="#features" className="hover:text-violet-400">Features</a>
          <a href="#about" className="hover:text-violet-400">About</a>
          <a href="#contact" className="hover:text-violet-400">Contact</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-32 px-4">
        <motion.h2
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-5xl md:text-6xl font-bold leading-tight"
        >
          The Future of <span className="text-violet-400">AI Creation</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 max-w-2xl text-lg text-gray-400"
        >
          vgenAI empowers you to generate, innovate, and accelerate with cutting-edge AI tools built for creators, developers, and businesses.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 flex gap-4"
        >
          <button className="bg-violet-500 hover:bg-violet-600 text-lg px-6 py-3 rounded-xl flex items-center gap-2">
            Get Started <ArrowRight className="w-5 h-5" />
          </button>
          <button variant="outline" className="border-gray-600 text-gray-300 hover:text-white hover:border-violet-400 px-6 py-3 rounded-xl">
            Learn More
          </button>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-8">
        <h3 className="text-3xl font-bold text-center mb-12">Why Choose vgenAI?</h3>
        <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
          {[
            { title: "Smart Generation", desc: "AI models trained for text, image, and beyond." },
            { title: "Seamless Integration", desc: "Easy to use with APIs, SDKs, and plugins." },
            { title: "Future Ready", desc: "Always improving with next-gen AI capabilities." },
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              className="p-6 bg-gray-800/50 border border-gray-700 rounded-2xl shadow-lg hover:shadow-violet-500/30 transition"
            >
              <h4 className="text-xl font-semibold text-violet-400">{f.title}</h4>
              <p className="mt-3 text-gray-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 text-center bg-gradient-to-r from-violet-600 to-indigo-700">
        <motion.h3
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-4xl font-bold text-white"
        >
          Start Creating with vgenAI Today
        </motion.h3>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <button className="bg-black text-white hover:bg-gray-900 px-8 py-4 text-lg rounded-xl">
            Join Now
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-500 border-t border-gray-800">
        © {new Date().getFullYear()} vgenAI. All rights reserved.
      </footer>
    </main>
  );
}
