import { ThemeModeScript } from "flowbite-react";
import NextTopLoader from "nextjs-toploader";
import type { Metadata } from "next";
import { Funnel_Display, Geist_Mono, Instrument_Sans } from "next/font/google";


import "./globals.css";
import ThemeInitializer from "@/components/themeinitializer";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "VGen AI",
  description: "Vithi AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning
      className={`${funnelDisplay.variable} ${instrumentSans.variable} antialiased`}
    >
      <body>
        <NextTopLoader />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('darkMode') === 'true' || (!('darkMode' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
         <ThemeInitializer />
        {children}
      </body>
    </html>
  );
}
