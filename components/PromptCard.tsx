import Image from "next/image";

interface PromptCardProps {
  title: string;
  description?: string;
  icon?: string;
  onClick: () => void;
}

const PromptCard = ({
  title,
  description,
  onClick,
}: PromptCardProps) => {
  return (
    <div
      onClick={onClick}
      className="
        group flex w-full items-center gap-2
        rounded-xl border border-[#EDE7FF]
        bg-white p-4
        transition-all duration-300
        hover:scale-[1.02]
        cursor-pointer
      "
    >
      {/* Icon */}
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#F2ECFF]">
        <span className="text-xs font-semibold text-[#7D3AED]">
          {title.charAt(0)}
        </span>
      </div>

      {/* Text */}
      <div className="flex min-w-0 flex-col gap-0.5">
        <h3 className="text-[13px] font-semibold text-[#4C2899] leading-snug line-clamp-2 text-start">
          {title}
        </h3>

        {description && (
          <p className="text-[11px] text-[#A894D1] leading-snug line-clamp-2">
            {description}
          </p>
        )}
      </div>
    </div>
  );
};



export default PromptCard;
