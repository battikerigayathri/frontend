"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setCookie } from "cookies-next";
import { useSearchParams } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const mode = searchParams?.get("mode"); // "navbar" or "chat"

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
      } else if(mode === "navbar") {
        // Default: navbar-style flow
        if (window.opener) {
          window.opener.location.href = `/session?sessionId=${sessionId}`;
          window.close();
        } else {
          router.push(`/session?sessionId=${sessionId}`);
        }
      }
      else{
        router.push(`/session?sessionId=${sessionId}&redirectTo=/chat`);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F7F5FF] lg:grid-cols-2">
      {/* LEFT SIDE */}
      <div className="flex items-center justify-center px-6">
        <div className="relative w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
          <div className="absolute -top-6 left-1/2 -translate-x-1/2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-600 shadow-lg">
              <span className="text-xl font-bold text-white">V</span>
            </div>
          </div>

          <h2 className="mt-6 text-center text-xl font-semibold">
            VGen AI Login
          </h2>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg bg-gray-100 px-4 py-3 focus:ring-2 focus:ring-purple-500"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg bg-gray-100 px-4 py-3 focus:ring-2 focus:ring-purple-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-purple-600 py-3 font-medium text-white hover:bg-purple-700 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "SIGN IN"}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="relative hidden lg:block">
        <Image
          src="/assets/newloginimage.png"
          alt="Login Illustration"
          fill
          className="object-cover"
          priority
        />

        <div className="absolute inset-0 flex items-center justify-center px-12">
          <h1 className="text-4xl leading-tight font-bold text-white xl:text-5xl">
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
