"use client";
import React from "react";

interface LoaderProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "spinner" | "dots" | "pulse" | "wave";
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({
  size = "md",
  variant = "spinner",
  text,
  fullScreen = false,
  className = "",
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
    xl: "text-xl",
  };

  const SpinnerLoader = () => (
    <div className="relative">
      <div
        className={`${sizeClasses[size]} animate-spin rounded-full border-4 border-[#bab9ff]/30 border-t-primary-medium`}
      />
      <div
        className={`${sizeClasses[size]} absolute inset-0 animate-spin rounded-full border-4 border-transparent border-r-primary-dark opacity-75`}
        style={{ animationDelay: "0.15s", animationDuration: "1.2s" }}
      />
    </div>
  );

  const DotsLoader = () => (
    <div className="flex space-x-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`${
            size === "sm" ? "w-2 h-2" : size === "md" ? "w-3 h-3" : size === "lg" ? "w-4 h-4" : "w-5 h-5"
          } animate-bounce rounded-full bg-primary-medium`}
          style={{
            animationDelay: `${i * 0.2}s`,
            animationDuration: "1.4s",
          }}
        />
      ))}
    </div>
  );

  const PulseLoader = () => (
    <div className="relative">
      <div
        className={`${sizeClasses[size]} animate-pulse rounded-full bg-primary-medium opacity-75`}
      />
      <div
        className={`${sizeClasses[size]} absolute inset-0 animate-ping rounded-full bg-[#bab9ff] opacity-40`}
      />
    </div>
  );

  const WaveLoader = () => (
    <div className="flex items-end space-x-1">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={`${
            size === "sm" ? "w-1" : size === "md" ? "w-1.5" : size === "lg" ? "w-2" : "w-3"
          } animate-wave rounded-full bg-primary-medium`}
          style={{
            height: size === "sm" ? "16px" : size === "md" ? "24px" : size === "lg" ? "32px" : "40px",
            animationDelay: `${i * 0.1}s`,
            animationDuration: "1.2s",
          }}
        />
      ))}
    </div>
  );

  const renderLoader = () => {
    switch (variant) {
      case "dots":
        return <DotsLoader />;
      case "pulse":
        return <PulseLoader />;
      case "wave":
        return <WaveLoader />;
      default:
        return <SpinnerLoader />;
    }
  };

  const loaderContent = (
    <div className={`flex flex-col items-center justify-center space-y-4 ${className}`}>
      {renderLoader()}
      {text && (
        <div className={`${textSizeClasses[size]} font-medium text-primary-dark dark:text-[#bab9ff]`} style={{fontFamily:"VastagoGroteskSemiBold"}}>
          {text}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="rounded-2xl border border-[#bab9ff]/30 bg-white p-8 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
          {loaderContent}
        </div>
      </div>
    );
  }

  return loaderContent;
};

// Loading skeleton components
export const SkeletonCard = () => (
  <div className="animate-pulse rounded-xl border border-[#bab9ff]/30 bg-white p-6 shadow-sm dark:border-primary-dark/50 dark:bg-gray-800">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="mb-2 h-6 w-3/4 rounded bg-[#bab9ff]/30 dark:bg-gray-700"></div>
        <div className="h-4 w-full rounded bg-[#bab9ff]/20 dark:bg-gray-700"></div>
        <div className="mt-2 h-4 w-2/3 rounded bg-[#bab9ff]/20 dark:bg-gray-700"></div>
      </div>
      <div className="ml-4 h-12 w-12 rounded-lg bg-[#bab9ff]/30 dark:bg-gray-700"></div>
    </div>
    <div className="mt-6 h-10 w-full rounded-lg bg-[#bab9ff]/30 dark:bg-gray-700"></div>
  </div>
);

export const SkeletonForm = () => (
  <div className="animate-pulse space-y-6">
    <div>
      <div className="mb-2 h-4 w-20 rounded bg-[#bab9ff]/30 dark:bg-gray-700"></div>
      <div className="h-12 w-full rounded-lg bg-[#bab9ff]/20 dark:bg-gray-700"></div>
    </div>
    <div>
      <div className="mb-2 h-4 w-24 rounded bg-[#bab9ff]/30 dark:bg-gray-700"></div>
      <div className="h-12 w-full rounded-lg bg-[#bab9ff]/20 dark:bg-gray-700"></div>
    </div>
    <div>
      <div className="mb-2 h-4 w-32 rounded bg-[#bab9ff]/30 dark:bg-gray-700"></div>
      <div className="h-24 w-full rounded-lg bg-[#bab9ff]/20 dark:bg-gray-700"></div>
    </div>
    <div className="flex justify-end space-x-4">
      <div className="h-10 w-24 rounded-lg bg-[#bab9ff]/30 dark:bg-gray-700"></div>
      <div className="h-10 w-32 rounded-lg bg-primary-medium/50 dark:bg-primary-dark/50"></div>
    </div>
  </div>
);

export const SkeletonList = ({ count = 3 }: { count?: number }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="animate-pulse rounded-lg border border-[#bab9ff]/30 bg-white p-4 dark:border-primary-dark/50 dark:bg-gray-800"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-full bg-[#bab9ff]/30 dark:bg-gray-700"></div>
            <div>
              <div className="h-4 w-32 rounded bg-[#bab9ff]/30 dark:bg-gray-700"></div>
              <div className="mt-1 h-3 w-24 rounded bg-[#bab9ff]/20 dark:bg-gray-700"></div>
            </div>
          </div>
          <div className="h-3 w-3 rounded bg-[#bab9ff]/30 dark:bg-gray-700"></div>
        </div>
      </div>
    ))}
  </div>
);

// Custom CSS animations (add this to your global CSS)
export const LoaderStyles = `
  @keyframes wave {
    0%, 40%, 100% {
      transform: scaleY(0.4);
    }
    20% {
      transform: scaleY(1);
    }
  }

  .animate-wave {
    animation: wave 1.2s ease-in-out infinite;
  }
`;

export default Loader;
