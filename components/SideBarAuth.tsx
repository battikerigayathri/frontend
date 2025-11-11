"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Sidebar = () => {
  const pathname = usePathname();
  const [searchTerm, setSearchTerm] = useState("");

  // All navigation links
  const links = [
    { href: "/agent", label: "Agents" },
    { href: "/skill", label: "Tools" },
    { href: "/chatbots", label: "Chat Assistant" },
  ];

  // Filtered links based on search term
  const filteredLinks = links.filter((link) =>
    link.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper for active styling
  const linkClasses = (path: string) =>
    `rounded-md px-2 py-2 transition ${
      pathname === path
        ? "text-violet-600 bg-violet-50 font-medium"
        : "text-gray-600 hover:bg-gray-50"
    }`;

  return (
    <div
      className="
        fixed top-0 left-0 
        h-screen w-[20%]
        bg-white 
        flex flex-col justify-between
        border-r border-gray-200
        overflow-hidden
        select-none
        z-50
      "
    >
      {/* Top Section */}
      <div>
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-4">
          <div>
            <img src="/assets/Vlogo.png" alt="VGen AI Logo" className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-700">VGen AI</span>
        </div>

        {/* Search Box */}
        <div className="px-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-2 py-2 rounded-md bg-violet-50 text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-violet-300"
            />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-6 flex flex-col space-y-1 px-4 text-sm font-medium">
          {filteredLinks.length > 0 ? (
            filteredLinks.map((link) => (
              <Link key={link.href} href={link.href} className={linkClasses(link.href)}>
                {link.label}
              </Link>
            ))
          ) : (
            <span className="text-gray-400 text-sm px-2 py-2">No results found</span>
          )}
        </nav>
      </div>

      {/* Bottom Button */}
      <div className="p-4">
        <button className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-violet-50 text-violet-600 text-sm font-medium hover:bg-violet-100 transition">
          ⚡ Get Business Pro
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
