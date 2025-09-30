'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

type Agent = {
  id: number;
  name: string;
  designation: string;
  image: string;
};

export const AnimatedTooltip = ({ items, setIsOpen }: { items: Agent[]; setIsOpen?: any }) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLeftAligned, setIsLeftAligned] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const springConfig = { stiffness: 120, damping: 8 };

  const rotate = useSpring(useTransform(x, [-100, 100], [-15, 15]), springConfig);
  const translateX = useSpring(useTransform(x, [-100, 100], [-40, 40]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLImageElement, MouseEvent>) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - bounds.left;
    const centerX = bounds.width / 2;
    x.set(mouseX - centerX);
  };

  const visibleItems = items.slice(0, 2);
  const hiddenItems = items.slice(2);

  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const screenWidth = window.innerWidth;
      setIsLeftAligned(rect.right > screenWidth - 180); // if too close to right, align left
    }
  }, [hoveredId]);

  return (
    <div className="relative flex items-center" ref={containerRef}>
      {visibleItems.map((agent, idx) => (
        <div
          key={agent.id}
          className={`group relative cursor-pointer z-[${10 - idx}] -ml-${idx === 0 ? '0' : '4'}`}
          onMouseEnter={() => setHoveredId(agent.id)}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => setIsOpen(true)}
        >
          <AnimatePresence>
            {hoveredId === agent.id && (
              <motion.div
                className={`absolute top-10 z-50 rounded-md bg-gray-900 px-6 py-3 text-white shadow-xl w-40 ${
                  isLeftAligned ? 'right-0 translate-x-0' : 'left-1/2 -translate-x-1/2'
                }`}
                style={{ translateX, rotate }}
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              >
                <p className="text-sm font-semibold">{agent.name}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <img
            onMouseMove={handleMouseMove}
            src={agent.image}
            alt={agent.name}
            className="h-[35px] w-[35px] rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      ))}

      {/* +N Avatar */}
      {hiddenItems.length > 0 && (
        <div
          className="-ml-4 z-0 h-[35px] w-[35px] relative flex items-center justify-center rounded-full bg-gray-300 text-sm font-semibold text-gray-700 border-2 border-white cursor-pointer"
          onMouseEnter={() => setShowDropdown(true)}
          onMouseLeave={() => setShowDropdown(false)}
          onClick={() => setIsOpen(true)}
        >
          +{hiddenItems.length}

          {showDropdown && (
            <div className="absolute top-10 right-0 z-40 w-64 rounded-md border border-gray-200 bg-white shadow-lg dark:bg-gray-800">
              <ul className="max-h-64 overflow-y-auto p-2">
                {hiddenItems.map((agent) => (
                  <li
                    key={agent.id}
                    className="flex items-center gap-3 rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <img
                      src={agent.image}
                      alt={agent.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {agent.name}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
