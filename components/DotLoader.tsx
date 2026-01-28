import React from 'react'

const DotLoader = ({ text = "Loading" }: { text?: string }) => {
  return (
    <div className="flex items-center gap-1 text-[12px] text-[#7D3AED] ">
      {/* <span>{text}</span> */}
      <span className="flex gap-[2px]">
        <span className="animate-bounce">.</span>
        <span
          className="animate-bounce"
          style={{ animationDelay: "150ms" }}
        >
          .
        </span>
        <span
          className="animate-bounce"
          style={{ animationDelay: "300ms" }}
        >
          .
        </span>
      </span>
    </div>
  );
};


export default DotLoader