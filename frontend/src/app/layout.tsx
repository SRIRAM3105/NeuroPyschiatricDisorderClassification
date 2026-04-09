import "./globals.css";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "./providers"; // Changed from "@/app/providers" to "./providers"

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "NeuroGAT · Multimodal Brain Analysis",
    template: "%s | NeuroGAT AI",
  },
  description: "Advanced GAT-MGM pipeline for sMRI + fMRI fusion and neuropsychiatric classification.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased overflow-x-hidden font-sans">
        {/* Scientific Background Decor */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-[-10%] left-1/2 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-[120px]" />
          <div className="absolute bottom-[5%] right-[-5%] h-[500px] w-[500px] rounded-full bg-indigo-500/5 blur-[100px]" />
        </div>

        {/* The Providers wrapper handles client-side state and animations */}
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}