"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import { BsStars } from "react-icons/bs";
import { FaShippingFast } from "react-icons/fa";
import { FaRust } from "react-icons/fa6";
import { SiApachekafka, SiOpenai } from "react-icons/si";
import { deleteCookie, getCookie } from "cookies-next";
import toast, { Toaster } from "react-hot-toast";
import { WobbleCard } from "./acertinityComponents/wobble-card";
import SideBarImage from "../public/assets/sideBarImage.png";
import AgentsImage from "../public/assets/agents.png";
import GardRailsImage from "../public/assets/guardRails.jpg";
import { authCheck } from "@/utils/functions";
import Logo from "../public/assets/Vithi-Logo.png"
const LandingPage = () => {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authCheckData, setAuthCheckData] = useState<any>(null);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const rocSid = getCookie("res-ai-session");
        const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
          method: "POST",
          body: JSON.stringify({
            query: `query Me {
                me {
                  id
                  email
                }
              }`,
            variables: {},
          }),
          headers: {
            session: typeof rocSid === "string" ? rocSid : "",
            "x-api-key": "121",
            "Content-Type": "application/json",
          },
        });
        const data: any = await response.json();
        if (data?.data?.me?.id) {
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
          // toast.error("Login to Access all the features!!!");
        }
      } catch (error) {
        setIsLoggedIn(false);
      }
    };
    const authFunction = async () => {
      const authResponse = await authCheck();
      // console.log(authResponse, "auth check");
      setAuthCheckData(authResponse?.data?.me);
    };
    fetchData();
    authFunction();
  }, []);
  // console.log("authCheckData",authCheckData);
  useEffect(() => {
    console.log(isLoggedIn);
  }, [isLoggedIn]);

  const features = [
    {
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      ),
      title: "Smart Conversations",
      description:
        "Engage with intelligent AI assistants designed to understand and respond naturally to your needs.",
    },
    {
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
      title: "Customizable Tools",
      description:
        "Create and configure specialized tools and agents tailored to your specific requirements.",
    },
    {
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      ),
      title: "Lightning Fast",
      description:
        "Experience rapid response times and seamless interactions with our optimized AI infrastructure.",
    },
  ];
  const stats = [
    {
      icon: <FaShippingFast />,
      label: "Less Time to Market",
    },
    {
      icon: <SiOpenai />,
      label: "Powered by OpenAI",
    },
    {
      icon: <SiApachekafka />,
      label: "Event Driven System",
    },
    {
      icon: <FaRust />,
      label: "Runs on Rust",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#bab9ff]/5 to-primary-dark/10">
      <Toaster />
      {/* Navigation */}
      <nav className="relative z-10 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex h-full w-full items-baseline justify-center gap-1">
              {/* <div className="w-24 h-10 object-contain"> */}

              <Image src={Logo}
                // src={
                //   "https://account.resmed.com/_next/static/media/ResMed-secondary.df4234b9.svg"
                // }
                width={10000}
                height={1000}
                alt="logo"
                className="w-[65px] h-[27px] object-contain"
              />
              {/* </div> */}
              <h4
                className="relative text-3xl font-bold text-primary-dark"
                style={{ fontFamily: "VastagoGroteskBold" }}
              >
                AI <BsStars className="absolute top-0 left-11/12 text-xl" />
              </h4>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              className="box-a relative flex cursor-pointer items-center justify-center text-sm text-primary-dark"
              onClick={() => router.push("/intake-form")}
              style={{ fontFamily: "VastagoGroteskMedium", paddingRight: 20 }}
            >
              Got AI Spark?{" "}
              <BsStars
                className="absolute top-1.5 right-2 text-sm"
                size={10}
                color="gold"
              />
            </button>
            {/* {!isLoggedIn ? (
              <button
                onClick={() => {
                  window.location.href = `${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}sso-login-redirect?redirect_url=pmpo&redirect_to=${process.env.NEXT_PUBLIC_RES_AI_URL}/session&sso=true`;
                }}
                className="cursor-pointer rounded-lg bg-primary-medium px-4 py-2 text-white transition-all duration-200 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25"
                style={{ fontFamily: "VastagoGroteskMedium" }}
              >
                Login
              </button>
            ) : (
              <button
                onClick={() => {
                  // deleteCookie("rocSid", {
                  //   domain: ".resmed.com",
                  // });
                  deleteCookie("res-ai-session");
                  toast.success("Logged Out!!");
                  window.location.reload();
                }}
                className="cursor-pointer rounded-lg bg-primary-medium px-4 py-2 text-white transition-all duration-200 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25"
                style={{ fontFamily: "VastagoGroteskMedium" }}
              >
                Logout
              </button>
            )} */}

            {/* {authCheckData?.roleAttribute.some(
              (role: any) =>
                (role?.roleAttributeConfigId?.slug === "RES_AI_ADMIN" ||
                  role?.roleAttributeConfigId?.slug === "RES_AI_SUPER_ADMIN") &&
                role?.value?.type === "APPROVED",
            ) && ( */}
              <button
                onClick={() => router.push("/chatbots")}
                className="rounded-lg border border-primary-medium/30 px-4 py-2 text-primary-dark transition-all duration-200 hover:border-primary-medium hover:bg-primary-medium/5 cursor-pointer"
                style={{ fontFamily: "VastagoGroteskMedium" }}
              >
                Chatbots
              </button>
            {/* )} */}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mb-8">
            <h1
              className="mb-6 text-5xl leading-tight font-bold text-primary-dark md:text-6xl"
              style={{ fontFamily: "VastagoGroteskBold" }}
            >
              The Future of
              <span
                className="bg-gradient-to-r from-primary-medium to-primary-dark bg-clip-text text-transparent"
                style={{ fontFamily: "VastagoGroteskBold" }}
              >
                {" "}
                AI Assistance
              </span>
            </h1>
            <p
              className="mx-auto max-w-2xl text-xl text-primary-dark/70"
              style={{ fontFamily: "PlusJakartaSans" }}
            >
              Empower your workflow with intelligent AI agents and tools
              designed to enhance productivity and streamline complex tasks.
            </p>
          </div>

          <div className="mb-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={() => router.push("/chat")}
              className="inline-flex cursor-pointer transform items-center rounded-lg bg-primary-medium px-8 py-4 text-lg text-white transition-all duration-200 hover:scale-105 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff]/50 focus:outline-none"
              style={{ fontFamily: "VastagoGroteskMedium" }}
            >
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Start Chatting
            </button>
            {/* {authCheckData?.roleAttribute.some(
              (role: any) =>
                (role?.roleAttributeConfigId?.slug === "RES_AI_ADMIN" ||
                  role?.roleAttributeConfigId?.slug === "RES_AI_SUPER_ADMIN") &&
                role?.value?.type === "APPROVED",
            ) && (
              <button
                onClick={() => router.push("/agent/create")}
                className="inline-flex items-center rounded-lg border-2 border-primary-medium px-8 py-4 text-lg text-primary-medium transition-all duration-200 hover:bg-primary-medium hover:text-white hover:shadow-lg"
                style={{ fontFamily: "VastagoGroteskMedium" }}
              >
                <svg
                  className="mr-2 h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Create Agent
              </button>
            )} */}

              <button
                onClick={() => router.push("/market-place")}
                className="inline-flex cursor-pointer items-center rounded-lg border-2 border-primary-medium px-8 py-4 text-lg text-primary-medium transition-all duration-200 hover:bg-primary-medium hover:text-white hover:shadow-lg"
                style={{ fontFamily: "VastagoGroteskMedium" }}
              >
                Market Place

              </button>
          </div>

          {/* Hero Image/Graphic */}
          <div className="relative mx-auto max-w-4xl">
            <div className="rounded-2xl border border-[#bab9ff]/30 bg-white p-8 shadow-2xl shadow-primary-medium/10">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <WobbleCard
                  containerClassName="col-span-1 lg:col-span-1 bg-[#006DFF] "
                  className=""
                >
                  <div className="max-w-xs">
                    <h5
                      className="line-clamp-2 text-right text-xl font-semibold tracking-normal text-gray-900 dark:text-white"
                      style={{ fontFamily: "VastagoGrotesk" }}
                    >
                      Agent Store
                      <br />
                      Integration
                    </h5>
                  </div>
                  <Image
                    src={AgentsImage}
                    width={200}
                    height={200}
                    alt="https://code.visualstudio.com/assets/home/swimlane-chat-dark.webp"
                    className="absolute -bottom-11 -left-4 rounded-2xl object-contain grayscale filter lg:-left-[40%]"
                  />
                </WobbleCard>
                <WobbleCard containerClassName="col-span-1 bg-[#7957FF]">
                  <div className="max-w-sm">
                    <h5
                      className="line-clamp-2 text-left text-xl font-semibold tracking-normal text-gray-900 dark:text-white"
                      style={{ fontFamily: "VastagoGrotesk" }}
                    >
                      Session-Aware
                      <br />
                      Conversations
                    </h5>
                  </div>
                  <Image
                    src={SideBarImage}
                    width={200}
                    height={200}
                    alt="https://code.visualstudio.com/assets/home/swimlane-chat-dark.webp"
                    className="absolute -right-4 bottom-0 rounded-t-2xl object-contain grayscale filter lg:-right-[40%]"
                  />
                </WobbleCard>
                <WobbleCard containerClassName="col-span-1 lg:col-span-1 bg-[#BC299B] ">
                  <div className="max-w-sm">
                    <h5
                      className="line-clamp-2 text-right text-xl font-semibold tracking-normal text-gray-900 dark:text-white"
                      style={{ fontFamily: "VastagoGrotesk" }}
                    >
                      Guardrails
                      <br />
                      Enforcement
                    </h5>
                  </div>
                  <Image
                    src={GardRailsImage}
                    width={200}
                    height={200}
                    alt="https://code.visualstudio.com/assets/home/swimlane-chat-dark.webp"
                    className="absolute -bottom-13 -left-4 rounded-2xl object-contain grayscale filter lg:-left-[38%]"
                  />
                </WobbleCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="flex flex-col items-center justify-center text-center"
              >
                <div className="mb-2 text-3xl font-bold text-primary-dark">
                  {stat.icon}
                </div>
                <div
                  className="text-md text-primary-dark/70"
                  style={{ fontFamily: "PlusJakartaSans" }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2
              className="mb-4 text-4xl text-primary-dark"
              style={{ fontFamily: "VastagoGroteskBold" }}
            >
              Powerful Features
            </h2>
            <p
              className="mx-auto max-w-2xl text-lg text-primary-dark/70"
              style={{ fontFamily: "PlusJakartaSans" }}
            >
              Discover the capabilities that make our AI platform the perfect
              choice for your business needs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group rounded-2xl border border-[#bab9ff]/30 bg-white p-8 transition-all duration-300 hover:border-primary-medium hover:shadow-xl hover:shadow-primary-medium/10"
              >
                <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-r from-[#bab9ff]/20 to-primary-medium/20 text-primary-medium transition-all duration-300 group-hover:from-primary-medium group-hover:to-primary-dark group-hover:text-white">
                  {feature.icon}
                </div>
                <h3
                  className="mb-4 text-xl text-primary-dark"
                  style={{ fontFamily: "VastagoGroteskSemiBold" }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-primary-dark/70"
                  style={{ fontFamily: "PlusJakartaSans" }}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {/* <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="rounded-3xl bg-gradient-to-r from-primary-medium to-primary p-12 text-white">
            <h2 className="mb-6 text-4xl font-bold">Ready to Get Started?</h2>
            <p className="mb-8 text-xl opacity-90">
              Join thousands of users who are already transforming their
              workflow with AI.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                onClick={() => router.push("/chat")}
                className="inline-flex transform items-center rounded-lg bg-white px-8 py-4 text-lg font-medium text-primary transition-all duration-200 hover:scale-105 hover:shadow-lg"
              >
                Start Free Trial
              </button>
              <button
                onClick={() => router.push("/skill/create")}
                className="inline-flex items-center rounded-lg border-2 border-white px-8 py-4 text-lg font-medium text-white transition-all duration-200 hover:bg-white hover:text-primary"
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section> */}

      {/* Footer */}
      <footer className="border-t border-[#bab9ff]/20 px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center space-x-2">
              <div className="flex h-full w-full items-baseline justify-center gap-2">
                <Image
                  // src={
                  //   "https://account.resmed.com/_next/static/media/ResMed-secondary.df4234b9.svg"
                  // }
                  src={Logo}
                  width={1000}
                  height={1000}
                  alt="logo"
                className="w-[65px] h-[27px] object-contain"

                />
              </div>
            </div>
            <div
              className="text-primary-dark/70"
              style={{ fontFamily: "PlusJakartaSans" }}
            >
              © {new Date().getFullYear()} Resmed. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
