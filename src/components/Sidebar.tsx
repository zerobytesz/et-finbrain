"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  PieChart,
  Activity,
  MessageSquare,
  Settings,
  Zap,
  ShieldCheck,
  Terminal,
  BarChart2,
  Video, // ✅ FIX: ADD THIS
} from "lucide-react";
import clsx from "clsx";

export default function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Terminal Home", href: "/", icon: PieChart },
    { name: "Intelligence Radar", href: "/radar", icon: Compass },
    { name: "Pattern Matrix", href: "/patterns", icon: Activity },
    { name: "Global Charts", href: "/chart", icon: BarChart2 },
    { name: "Quantum AI Chat", href: "/chat", icon: MessageSquare },
    { name: "AI Market Reel", href: "/reel", icon: Video }, // ✅ NOW WORKS
    { name: "System Settings", href: "/settings", icon: Settings },
  ];

  return (
    <aside
      className={clsx(
        className,
        "flex flex-col bg-[#020202] border-r border-white/5 shadow-2xl relative h-full",
      )}
    >
      {/* HEADER */}
      <div className="h-24 flex flex-col justify-center px-8 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2 mb-1">
          <Zap size={14} className="text-indigo-500 fill-indigo-500/20" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500/80">
            Node Alpha
          </span>
        </div>
        <h1 className="text-xl font-black italic uppercase tracking-tighter text-white">
          FIN<span className="text-indigo-500">BRAIN</span>
        </h1>
      </div>

      {/* NAV */}
      <nav className="p-6 flex-1 flex flex-col gap-3 overflow-y-auto">
        <div className="text-[10px] font-black text-neutral-600 mb-4 uppercase tracking-[0.3em] px-3 flex items-center gap-2">
          <Terminal size={12} /> Command Menu
        </div>

        {navItems.map((item) => {
          if (!item.href) return null; // ✅ safety

          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name} // ✅ FIX: safer key
              href={item.href}
              className={clsx(
                "group flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[11px] font-bold uppercase tracking-widest transition-all duration-300 border",
                isActive
                  ? "bg-indigo-600/10 text-white border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.1)]"
                  : "text-neutral-500 hover:text-white hover:bg-white/[0.03] border-transparent",
              )}
            >
              <div
                className={clsx(
                  "p-1.5 rounded-lg transition-all",
                  isActive
                    ? "bg-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                    : "bg-neutral-900 text-neutral-600 group-hover:text-indigo-400",
                )}
              >
                <Icon size={16} />
              </div>

              {item.name}

              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div className="p-6 mt-auto border-t border-white/5 bg-black/40">
        <div className="p-4 rounded-[1.5rem] bg-neutral-900/40 border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500/10 blur-xl -mr-6 -mt-6" />

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-xs border border-indigo-400/30">
              J
            </div>
            <div>
              <span className="text-xs font-black text-white uppercase">
                Jethalal
              </span>
              <div className="flex items-center gap-1 mt-1">
                <ShieldCheck size={10} className="text-emerald-500" />
                <span className="text-[9px] text-neutral-600 uppercase">
                  Pro Operator
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 px-4 flex justify-between text-[8px] uppercase">
          <span className="text-neutral-700">Uptime: 99.9%</span>
          <span className="text-emerald-500 flex items-center gap-1">
            ● SECURE
          </span>
        </div>
      </div>
    </aside>
  );
}
