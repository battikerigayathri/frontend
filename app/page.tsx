"use client";

import { BackgroundBeams } from "@/components/acertinityComponents/background-beam";
import LandingPage from "@/components/LandingPage";
import { useState, useEffect, Suspense } from "react";
import Login from "@/components/Login";
export default function Home() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // if (isInitialLoading) {
  //   return (
  //     <div className="flex flex-col items-center justify-center min-h-screen bg-white">
  //       <img
  //         src="/assets/VGen Logo.gif"
  //         alt="VGen AI Logo Animation"
  //         className="w-32 h-32 object-contain mb-6"
  //       />

  //       <p className="text-lg text-gray-700 font-medium text-center px-4">
  //         VGen AI — intelligent care, redefined.
  //       </p>
  //     </div>
  //   );
  // }

  return (

    <Suspense fallback={<div>Loading...</div>}><Login /></Suspense>

  );
}
