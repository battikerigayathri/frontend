import React, { useState, useEffect } from "react";

interface TypingInsideSearchProps {
  text?: string;
  inView: boolean; 
}

const TypingInsideSearch: React.FC<TypingInsideSearchProps> = ({
  text = "Ask anything...",
  inView,
}) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!inView) return; 

    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, index + 1));
      index++;
      if (index === text.length) clearInterval(interval);
    }, 100);

    return () => clearInterval(interval);
  }, [inView, text]);

  return (
    <span className="absolute dark:left-12 left-20 dark:top-[48%] top-[34%]  transform -translate-y-1/2 text-gray-400 pointer-events-none text-lg md:text-sm font-medium">
      {displayedText}
      <span className="animate-blink">|</span>
    </span>
  );
};

export default TypingInsideSearch;
