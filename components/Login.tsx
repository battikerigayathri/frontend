import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { setCookie, getCookie } from "cookies-next";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const mode = searchParams?.get("mode");

  const domain =
    typeof window !== "undefined" && window.location.hostname === "localhost"
      ? "localhost"
      : "vithiit.com";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const mutation = `
       mutation Login($email: String!, $password: String!) {
  login(email: $email, password: $password) {
            sessionId
            id
            role
            region
            firstName
            lastName
            email
          }
        }
      `;

      const res = await fetch("https://api-connect.vithiit.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "121",
        },
        body: JSON.stringify({
          query: mutation,
          variables: { email, password },
        }),
      });

      const data = await res.json();

      if (data.errors) {
        throw new Error(data.errors[0]?.message || "Login failed");
      }

      if (!data.data?.login) {
        throw new Error("Login failed");
      }

      const loginData = data.data.login;
      const sessionId = loginData.sessionId;

      /** 🔹 SET COOKIES */
      setCookie("rocSid", sessionId, { domain, secure: true });
      setCookie("userId", loginData?.id, { domain, secure: true });
      setCookie("userRole", loginData?.role, { domain, secure: true });
      setCookie("userLogin", "true", { domain, secure: true });
      setCookie("RegionCode", loginData?.region || "en-in", {
        domain,
        secure: true,
      });
      setCookie("username", `${loginData?.firstName} ${loginData?.lastName}`, {
        domain,
      });
      setCookie("b2bFirstName", loginData?.firstName, {
        domain,
        secure: true,
      });
      setCookie("rocEmail", loginData?.email, {
        domain,
        secure: true,
      });

      // optional if you already have this variable
      if (loginData?.rocServUrl) {
        setCookie("rocServ", JSON.stringify(loginData.rocServUrl), {
          domain,
          secure: true,
        });
      }

      /** 🔹 REDIRECT */
      if (mode === "chat") {
        // Stay in this window and go to /session (or /chat)
        router.push(`/session?sessionId=${sessionId}&redirectTo=/chat`);
      } else if (mode === "navbar") {
        // Default: navbar-style flow
        if (window.opener) {
          window.opener.location.href = `/session?sessionId=${sessionId}`;
          window.close();
        } else {
          router.push(`/session?sessionId=${sessionId}`);
        }
      }
      else {
        router.push(`/session?sessionId=${sessionId}&redirectTo=/chat`);
      }
    } catch (err: any) {
      alert(err.message);
      setLoading(false);
    }
  };

  const handleLoginWithMicrosoft = () => {
    const backendUrl = process.env.NEXT_PUBLIC_ROC_FRONTEND_URL?.replace(/\/$/, "")

    const currentUrl =
      typeof window !== "undefined" && window.location.hostname === "localhost"
        ? "http://localhost:3000"
        : "https://ai.vithiit.com";


    const targetUrl = `${backendUrl}/sso-login-redirect?redirect_url=pmpo&redirect_to=${currentUrl}/session&sso=true`;

    window.location.href = targetUrl;
  };

  useEffect(() => {
    const checkSSOLogin = async () => {

      const rawSessionId = getCookie("res-ai-session") || getCookie("rocSid");
      const isLoginComplete = getCookie("userLogin");

      if (rawSessionId && !isLoginComplete) {
        setLoading(true);
        try {
          const query = `
            query Me {
              me {
                id
                role
                region
                firstName
                lastName
                email
              }
            }
          `;

          const res = await fetch("https://api-connect.vithiit.com/graphql", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": "121",
              "session": String(rawSessionId)
            },
            body: JSON.stringify({ query }),
          });

          const data = await res.json();

          if (data.data?.me) {
            const userData = data.data.me;
            const sessionId = rawSessionId;

            setCookie("rocSid", sessionId, { domain, secure: true });
            setCookie("userId", userData?.id, { domain, secure: true });
            setCookie("userRole", userData?.role, { domain, secure: true });
            setCookie("userLogin", "true", { domain, secure: true });
            setCookie("RegionCode", userData?.region || "en-in", { domain, secure: true });
            setCookie("username", `${userData?.firstName} ${userData?.lastName}`, { domain });
            setCookie("b2bFirstName", userData?.firstName, { domain, secure: true });
            setCookie("rocEmail", userData?.email, { domain, secure: true });

            router.push(`/session?sessionId=${sessionId}&redirectTo=/chat`);
          }
        } catch (err) {
          console.error("SSO Profile Fetch Error", err);
        } finally {
          setLoading(false);
        }
      } else if (rawSessionId && isLoginComplete) {
      }
    };

    checkSSOLogin();
  }, [router, domain]);

  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-white dark:bg-[#0F0F0F] lg:grid-cols-2">
      {/* LEFT SIDE: Centered Card */}
      <div className="flex items-center justify-center px-6 py-12 bg-[#F3E8FF]/30 dark:bg-[#0F0F0F]">
        <div className="w-full max-w-[480px] rounded-[32px] bg-white p-8 shadow-2xl relative dark:bg-[#1E1E1E] dark:shadow-black/40 dark:border-white/10">

          {/* Logo */}
          <div className="absolute -top-10 left-1/2 -translate-x-1/2">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg dark:bg-[#1E1E1E] dark:border-white/10">
              <div className="relative h-12 w-12">
                <Image
                  src="/assets/Vlogo.png"
                  alt="VGen Logo"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <h1 className="text-3xl font-bold text-[#2D2D2D] dark:text-[#EDEDED]">
              <span className="text-[#7C3AED] font-funnel">VGen AI</span> Login
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Hey, Enter your details to get sign in to your account
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl bg-[#F8F9FE] px-4 py-3.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#7C3AED]/20 transition-all dark:bg-[#2A2A2A] dark:text-gray-200 dark:placeholder-gray-500"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl bg-[#F8F9FE] px-4 py-3.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#7C3AED]/20 transition-all dark:bg-[#2A2A2A] dark:text-gray-200 dark:placeholder-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed dark:from-[#2A2A2A] dark:to-[#2A2A2A] dark:text-gray-300 dark:border-white/10 dark:hover:from-[#333333] dark:hover:to-[#333333] cursor-pointer"
            >
              {loading ? "Signing in..." : "SIGN IN"}
            </button>
          </form>

          <div className="my-8 flex items-center justify-center gap-4">
            <div className="h-[1px] w-20 bg-gray-200"></div>
            <span className="text-sm text-gray-400">or sign in with</span>
            <div className="h-[1px] w-20 bg-gray-200"></div>
          </div>

          <div className="space-y-3">
            {/* <button type="button" className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#F8F9FE] py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="h-5 w-5" />
              Continue with Google
            </button> */}
            <button
              type="button"
              onClick={() => handleLoginWithMicrosoft()}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#F8F9FE] py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:bg-[#2A2A2A] dark:text-gray-300 dark:border-white/10 dark:hover:bg-[#333333]">
              <img src="/assets/microsoft.svg" alt="Microsoft" className="h-5 w-5" />
              Continue with Microsoft
            </button>
            {/* <button type="button" className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#F8F9FE] py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100">
              <img src="https://www.svgrepo.com/show/445136/apple.svg" alt="Apple" className="h-5 w-5" />
              Continue with Apple
            </button> */}
          </div>

          <p className="mt-8 text-center text-xs text-[#E9D5FF]">
            Copyright © VGen AI 2025
          </p>

        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="relative hidden lg:block h-full w-full">
        <Image
          src="/assets/newloginimage.png"
          alt="Login Illustration"
          fill
          className="object-cover"
          priority
        />

        <div className="absolute inset-0 flex items-center justify-center px-12">
          <h1 className="text-4xl leading-tight font-funnel font-bold text-white xl:text-5xl">
            Move Beyond <br />
            Generic AI <br />
            <span className="text-purple-200">
              Build Your Own <br /> Specialists.
            </span>
          </h1>
        </div>
      </div>
    </div>
  );
}