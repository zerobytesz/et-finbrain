"use client";

import { Search, Bell, Activity, Cpu, ShieldCheck } from "lucide-react";
import RefreshButton from "@/components/RefreshButton";

export default function Header() {
  return (
    <header className="h-20 border-b border-white/5 flex-shrink-0 bg-[#020202]/60 backdrop-blur-xl sticky top-0 z-50 hidden md:flex items-center justify-between px-8 lg:px-12">
      {/* COMMAND SEARCH PROMPT */}
      <div className="w-[450px] relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
          <Search
            className="text-indigo-500/50 group-focus-within:text-indigo-400 transition-colors"
            size={16}
          />
          <span className="text-[10px] font-black text-neutral-700 font-mono group-focus-within:opacity-0 transition-opacity uppercase tracking-widest">
            CMD{">"}
          </span>
        </div>
        <input
          type="text"
          placeholder="Execute sector query or ticker search..."
          className="w-full bg-neutral-900/40 border border-white/5 rounded-2xl py-3 pl-20 pr-4 text-xs font-medium text-slate-200 outline-none focus:border-indigo-500/40 focus:bg-neutral-900/80 transition-all placeholder:text-neutral-700 placeholder:italic shadow-inner"
        />
      </div>

      {/* SYSTEM STATUS & TOOLS */}
      <div className="flex items-center gap-6">
        {/* NETWORK STATUS */}
        <div className="flex items-center gap-6 px-6 py-2 bg-neutral-900/30 border border-white/5 rounded-2xl backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <span className="absolute w-3 h-3 rounded-full bg-emerald-500/20 animate-ping" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-neutral-500 uppercase tracking-widest leading-none">
                Exchange Link
              </span>
              <span className="text-[10px] font-bold text-slate-300 mt-1 uppercase tracking-tighter">
                NSE:ACTIVE
              </span>
            </div>
          </div>

          <div className="h-8 w-[1px] bg-white/5" />

          <div className="flex items-center gap-3">
            <Cpu size={14} className="text-indigo-500/70" />
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-neutral-500 uppercase tracking-widest leading-none">
                Processing
              </span>
              <span className="text-[10px] font-bold text-slate-300 mt-1 uppercase tracking-tighter italic">
                L3-Quantum
              </span>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex items-center gap-3">
          <RefreshButton />

          <button className="relative p-3 bg-neutral-900/50 border border-white/5 text-neutral-500 hover:text-indigo-400 hover:border-indigo-500/30 rounded-xl transition-all group">
            <Bell size={18} />
            <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-indigo-500 border-2 border-[#020202] group-hover:animate-pulse" />
          </button>

          <button className="p-3 bg-neutral-900/50 border border-white/5 text-neutral-500 hover:text-white rounded-xl transition-all">
            <ShieldCheck size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
