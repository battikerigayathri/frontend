// app/components/Footer.jsx
"use client";
import React from "react";

export default function Footer() {
  return (
    <footer className="w-full bg-white dark:bg-[#0D0D14] text-white py-6 px-8 border-t border-gray-700">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
        {/* Left */}
        <div className="text-gray-400 text-sm mb-4 md:mb-0">
          © 2025 VGen. All rights reserved
        </div>

        {/* Center */}
        <div className="text-[#AB73FA] text-sm mb-4 md:mb-0 text-center">
          @Runs on Rust
        </div>

        {/* Right */}
        <div className="flex space-x-4 text-gray-400 text-sm">
          <a href="/privacy-policy">
            Privacy Policy
          </a>
          <a href="/terms">
            Terms & Conditions
          </a>
        </div>
      </div>
    </footer>
  );
}
