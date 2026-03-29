"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  ShieldCheck,
  Gauge,
  RefreshCcw,
  BellRing,
  Database,
  Save,
  Trash2,
  Zap,
} from "lucide-react";

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [config, setConfig] = useState({
    refreshInterval: "60",
    riskTolerance: "Medium",
    aiConfidenceThreshold: 75,
    notifications: true,
    compactMode: false,
    apiNode: "Primary-Mumbai",
  });

  // Load settings from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("finbrain_config");
    if (saved) setConfig(JSON.parse(saved));
    setMounted(true);
  }, []);

  const saveSettings = () => {
    localStorage.setItem("finbrain_config", JSON.stringify(config));
    alert("SYSTEM RECONFIGURED: Settings synchronized to local node.");
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#020202] text-slate-200 p-6 md:p-12 font-sans selection:bg-indigo-500/30">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <header className="mb-12 border-b border-white/5 pb-10 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Settings
                size={14}
                className="text-indigo-500 animate-[spin_4s_linear_infinite]"
              />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">
                System Core
              </p>
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-none">
              Configuration <span className="text-indigo-500">Console</span>
            </h1>
          </div>

          <button
            onClick={saveSettings}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-95"
          >
            <Save size={14} /> Commit Changes
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* DATA TUNING SECTION */}
          <section className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-500 flex items-center gap-2 px-2">
              <Database size={12} /> Data Acquisition
            </h3>

            <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-[2rem] space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 block uppercase">
                  Auto-Refresh Interval
                </label>
                <select
                  value={config.refreshInterval}
                  onChange={(e) =>
                    setConfig({ ...config, refreshInterval: e.target.value })
                  }
                  className="w-full bg-black border border-white/10 rounded-xl p-3 text-xs font-mono outline-none focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value="30">30 Seconds (High Load)</option>
                  <option value="60">60 Seconds (Standard)</option>
                  <option value="300">5 Minutes (Power Saver)</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 block uppercase">
                  Primary Data Node
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["Primary-Mumbai", "Backup-Singapore"].map((node) => (
                    <button
                      key={node}
                      onClick={() => setConfig({ ...config, apiNode: node })}
                      className={`p-3 text-[10px] font-black rounded-xl border transition-all ${config.apiNode === node ? "bg-indigo-600/10 border-indigo-500/50 text-white" : "bg-black border-white/5 text-neutral-600"}`}
                    >
                      {node}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* AI & RISK SECTION */}
          <section className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-500 flex items-center gap-2 px-2">
              <ShieldCheck size={12} /> Risk & Intelligence
            </h3>

            <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-[2rem] space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
                    Signal Threshold
                  </label>
                  <span className="text-xs font-mono text-indigo-400 font-bold">
                    {config.aiConfidenceThreshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="95"
                  value={config.aiConfidenceThreshold}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      aiConfidenceThreshold: parseInt(e.target.value),
                    })
                  }
                  className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <p className="text-[9px] text-neutral-600 leading-relaxed italic">
                  Signals below this confidence rating will be suppressed from
                  the Matrix view.
                </p>
              </div>

              <div className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5">
                <div>
                  <p className="text-xs font-bold text-slate-200 uppercase">
                    Live Notifications
                  </p>
                  <p className="text-[9px] text-neutral-500 mt-0.5">
                    Alert on price breakouts
                  </p>
                </div>
                <button
                  onClick={() =>
                    setConfig({
                      ...config,
                      notifications: !config.notifications,
                    })
                  }
                  className={`w-12 h-6 rounded-full transition-all relative ${config.notifications ? "bg-indigo-600" : "bg-neutral-800"}`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${config.notifications ? "right-1" : "left-1"}`}
                  />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* SYSTEM ACTIONS */}
        <footer className="mt-12 pt-8 border-t border-white/5 flex flex-wrap gap-4 justify-between items-center">
          <div className="flex items-center gap-4 text-[10px] font-mono text-neutral-600">
            <span className="flex items-center gap-1">
              <Zap size={10} /> Latency: 22ms
            </span>
            <span className="flex items-center gap-1">
              <RefreshCcw size={10} /> Build: 4.0.2-Stable
            </span>
          </div>

          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="flex items-center gap-2 px-4 py-2 text-red-500/50 hover:text-red-500 text-[9px] font-black uppercase tracking-widest transition-colors"
          >
            <Trash2 size={12} /> Factory Reset Terminal
          </button>
        </footer>
      </div>
    </div>
  );
}
