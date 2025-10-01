"use client";
import { BackgroundBeams } from "@/components/acertinityComponents/background-beam";
import LandingPage from "@/components/LandingPage";
import Loader from "@/components/Loader";
import { useState, useEffect } from "react";

export default function Home() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    // Simulate initial app loading
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isInitialLoading) {
    return (
      <Loader
        fullScreen
        variant="spinner"
        size="xl"
        text="VGen AI — intelligent care, redefined."
      />
    );
  }

  return (
    <div>
      <LandingPage />
      <BackgroundBeams className="-z-10"/>
    </div>
  );
}
