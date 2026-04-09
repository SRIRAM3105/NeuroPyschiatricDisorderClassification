"use client";

import { motion } from "framer-motion";
import { Activity, Brain, FileUp, BarChart3, Info } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Upload", href: "/upload", icon: FileUp },
    { name: "Preview", href: "/preview", icon: Activity },
    { name: "Results", href: "/results", icon: BarChart3 },
    { name: "Explain", href: "/explain", icon: Info },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* 1. Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-200 bg-white hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-50">
          <div className="bg-blue-600 p-2 rounded-lg shadow-blue-200 shadow-lg">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">NeuroGAT</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-blue-50 text-blue-600 shadow-sm shadow-blue-100"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-900 rounded-xl p-4 text-white">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Model Version</p>
            <p className="text-xs font-mono">GAT-MGM-v3.2.0</p>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <main className="flex-1 flex flex-col">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-8">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">System Online: Ready for .npy Fusion</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="h-8 w-[1px] bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium">Session ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
        </header>

        {/* Page Content with Animation */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="p-8 flex-1"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}