"use client";

import { ChevronDown } from "lucide-react";
import React, { useState } from "react";

interface AccordionItem {
  id: number;
  heading: {
    heading1: { part1: string; part2: string };
    heading2: string;
  };
  challenge: string;
  solution: {
    title: string;
    table: { title: string; info: string }[];
  };
  result?: string;
}

interface AccordionProps {
  items: AccordionItem[];
}

function Accordian({ items }: AccordionProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  const toggle = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="mt-10 flex flex-col gap-6 max-w-[1000px] mx-auto px-4">
      {items.map((item) => {
        const isOpen = openId === item.id;

        return (
          <div
            key={item.id}
            className={`
              p-6
              rounded-3xl
              border border-[#DCDCDC]
              shadow
              transition-all duration-300
              cursor-pointer
              ${
                isOpen
                  ? "bg-gradient-to-b from-[#FFFFFF] to-[#F8F5FF] border-[#7E43FF]/30 shadow-lg"
                  : "bg-white"
              }
            `}
          >
            {/* Header */}
            <div
              className="flex mt-1 flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0"
              onClick={() => toggle(item.id)}
            >
              <div className="flex flex-col gap-1 sm:gap-2">
                <h1 className="text-sm sm:text-lg text-[#7E43FF] font-light">
                  {item.heading.heading1.part1}{" "}
                  <span className="font-semibold font-funnel">
                    {item.heading.heading1.part2}
                  </span>
                </h1>

                <span className="text-base sm:text-lg md:text-2xl font-semibold font-funnel">
                  {item.heading.heading2}
                </span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(item.id);
                }}
                className={`transition-transform duration-300 self-start sm:self-auto ${
                  isOpen ? "rotate-180" : ""
                }`}
              >
                <ChevronDown className="size-6 sm:size-8 md:size-10" />
              </button>
            </div>

            {/* Animated Content */}
            <div
              className={`
                overflow-hidden
                transition-all duration-700 ease-in-out
                text-[#201140]
                ${
                  isOpen
                    ? "max-h-[2000px] opacity-100 mt-4 sm:mt-8"
                    : "max-h-0 opacity-0"
                }
              `}
            >
              <div>
                <hr className="border-[#DCDCDC] mb-2 sm:mb-6" />

                {/* Challenge */}
                <div className="mb-2 sm:mb-10">
                  <h2 className="text-xs md:text-sm font-normal mb-2">
                    THE CHALLENGE:
                  </h2>
                  <p className="text-xs sm:text-sm md:text-xl max-w-4xl leading-relaxed">
                    {item.challenge}
                  </p>
                </div>

                <hr className="border-[#DCDCDC] mb-2 sm:mb-6" />

                {/* Solution */}
                <div className="mt-2 sm:mt-10 mb-2 sm:mb-4">
                  <h2 className="text-sm font-normal mb-2">
                    THE SOLUTION:
                  </h2>
                  <p className="text-sm sm:text-xl mb-4">
                    {item.solution.title}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                    {item.solution.table.map((row, index) => (
                      <div key={index} className="flex flex-col mt-5">
                        <h3 className="font-semibold text-[11px] sm:text-xs md:text-sm mb-1">
                          {row.title}
                        </h3>
                        <p className="text-[11px] sm:text-xs md:text-sm max-w-xs leading-snug">
                          {row.info}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {item.result && (
                  <>
                    <hr className="border-[#DCDCDC] mt-2 sm:mt-10 mb-2 sm:mb-6" />
                    <div>
                      <h2 className="font-semibold text-sm md:text-md mb-2">
                        THE RESULT:
                      </h2>
                     <p className="text-xs sm:text-sm md:text-lg text-gray-700 leading-relaxed">
                        {item.result}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Accordian;
