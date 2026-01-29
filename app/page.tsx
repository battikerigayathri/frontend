"use client";

import { BackgroundBeams } from "@/components/acertinityComponents/background-beam";
import LandingPage from "@/components/LandingPage";
import { useState, useEffect, Suspense } from "react";
import Login from "@/components/Login";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";

export default function Home() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);

    const rocSid = getCookie('rocSid');
    const userId = getCookie('userId');
    const hasValidSession = rocSid && userId && rocSid !== 'undefined' && userId !== 'undefined';

    if (hasValidSession) {
      // router.replace('/chat');
      return;
    }

    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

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
