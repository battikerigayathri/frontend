"use client";
import React, { useState } from "react";
import Loader, { SkeletonCard, SkeletonForm, SkeletonList } from "@/components/Loader";
import { useLoading } from "@/hooks/useLoading";

export default function LoaderDemo() {
  const [showFullScreen, setShowFullScreen] = useState(false);
  const { isLoading, withLoading } = useLoading();

  const simulateLoading = withLoading("demo", async () => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#bab9ff]/10 to-primary-medium/20 py-8 dark:from-primary-dark/20 dark:to-gray-900">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold text-primary-dark dark:text-white">
            Loading Components Demo
          </h1>
          <p className="text-primary-dark/70 dark:text-gray-300">
            Showcase of beautiful purple-themed loaders and skeleton components
          </p>
        </div>

        {/* Loader Variants */}
        <div className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-primary-dark dark:text-white">
            Loader Variants
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Spinner Loader */}
            <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-6 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Spinner
              </h3>
              <div className="flex flex-col items-center space-y-4">
                <Loader variant="spinner" size="sm" />
                <Loader variant="spinner" size="md" />
                <Loader variant="spinner" size="lg" />
                <Loader variant="spinner" size="xl" />
              </div>
            </div>

            {/* Dots Loader */}
            <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-6 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Dots
              </h3>
              <div className="flex flex-col items-center space-y-4">
                <Loader variant="dots" size="sm" />
                <Loader variant="dots" size="md" />
                <Loader variant="dots" size="lg" />
                <Loader variant="dots" size="xl" />
              </div>
            </div>

            {/* Pulse Loader */}
            <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-6 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Pulse
              </h3>
              <div className="flex flex-col items-center space-y-4">
                <Loader variant="pulse" size="sm" />
                <Loader variant="pulse" size="md" />
                <Loader variant="pulse" size="lg" />
                <Loader variant="pulse" size="xl" />
              </div>
            </div>

            {/* Wave Loader */}
            <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-6 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Wave
              </h3>
              <div className="flex flex-col items-center space-y-4">
                <Loader variant="wave" size="sm" />
                <Loader variant="wave" size="md" />
                <Loader variant="wave" size="lg" />
                <Loader variant="wave" size="xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Loaders with Text */}
        <div className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-primary-dark dark:text-white">
            Loaders with Text
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-8 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
              <Loader variant="spinner" size="lg" text="Loading..." />
            </div>
            <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-8 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
              <Loader variant="dots" size="lg" text="Processing..." />
            </div>
          </div>
        </div>

        {/* Interactive Demo */}
        <div className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-primary-dark dark:text-white">
            Interactive Demo
          </h2>
          <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-8 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setShowFullScreen(true)}
                className="inline-flex items-center rounded-lg bg-primary-medium px-6 py-3 text-white transition-all duration-200 hover:scale-105 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25"
              >
                Show Full Screen Loader
              </button>
              <button
                onClick={simulateLoading}
                disabled={isLoading("demo")}
                className="inline-flex items-center rounded-lg bg-primary-dark px-6 py-3 text-white transition-all duration-200 hover:scale-105 hover:bg-primary-medium hover:shadow-lg hover:shadow-primary-dark/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading("demo") ? (
                  <>
                    <svg
                      className="mr-2 h-4 w-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Loading...
                  </>
                ) : (
                  "Simulate 3s Loading"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Skeleton Components */}
        <div className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-primary-dark dark:text-white">
            Skeleton Components
          </h2>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Skeleton Cards */}
            <div>
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Skeleton Cards
              </h3>
              <div className="space-y-4">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            </div>

            {/* Skeleton Form */}
            <div>
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Skeleton Form
              </h3>
              <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-6 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
                <SkeletonForm />
              </div>
            </div>

            {/* Skeleton List */}
            <div>
              <h3 className="mb-4 text-lg font-medium text-primary-dark dark:text-white">
                Skeleton List
              </h3>
              <SkeletonList count={5} />
            </div>
          </div>
        </div>

        {/* Usage Examples */}
        <div className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-primary-dark dark:text-white">
            Usage Examples
          </h2>
          <div className="rounded-xl border border-[#bab9ff]/30 bg-white p-8 shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
            <div className="space-y-4">
              <div>
                <h4 className="mb-2 font-medium text-primary-dark dark:text-white">
                  Basic Loader
                </h4>
                <code className="rounded bg-[#bab9ff]/20 px-2 py-1 text-sm dark:bg-gray-700">
                  &lt;Loader variant="spinner" size="md" /&gt;
                </code>
              </div>
              <div>
                <h4 className="mb-2 font-medium text-primary-dark dark:text-white">
                  Loader with Text
                </h4>
                <code className="rounded bg-[#bab9ff]/20 px-2 py-1 text-sm dark:bg-gray-700">
                  &lt;Loader variant="dots" size="lg" text="Loading..." /&gt;
                </code>
              </div>
              <div>
                <h4 className="mb-2 font-medium text-primary-dark dark:text-white">
                  Full Screen Loader
                </h4>
                <code className="rounded bg-[#bab9ff]/20 px-2 py-1 text-sm dark:bg-gray-700">
                  &lt;Loader fullScreen variant="spinner" size="xl" text="Please wait..." /&gt;
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="text-center">
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center rounded-lg border border-primary-medium px-6 py-3 text-primary-medium transition-all duration-200 hover:bg-primary-medium hover:text-white"
          >
            <svg
              className="mr-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Home
          </button>
        </div>
      </div>

      {/* Full Screen Loader Demo */}
      {showFullScreen && (
        <Loader
          fullScreen
          variant="spinner"
          size="xl"
          text="This is a full screen loader demo!"
        />
      )}

      {/* Auto hide full screen loader */}
      {showFullScreen && (
        <div className="fixed bottom-8 right-8 z-50">
          <button
            onClick={() => setShowFullScreen(false)}
            className="rounded-full bg-white p-3 shadow-lg transition-all duration-200 hover:scale-110"
          >
            <svg
              className="h-6 w-6 text-primary-dark"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
