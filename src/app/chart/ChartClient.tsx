"use client";

import { useEffect, useRef, useState } from "react";
import { createChart, AreaSeries, ColorType } from "lightweight-charts";
import {
  Search,
  Globe,
  TrendingUp,
  TrendingDown,
  Gauge,
  Activity,
  Zap,
  ShieldCheck,
  Target,
  Loader2,
} from "lucide-react";

export default function ChartClient() {
  const [symbol, setSymbol] = useState("AAPL");
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchSignalData = async (ticker: string) => {
    try {
      const res = await fetch(`/api/signal?symbol=${ticker}`);
      if (res.ok) setStats(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      )
        setSuggestions([]);
    };
    document.addEventListener("mousedown", handleClickOutside);
    if (input.length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${input}`);
      if (res.ok) setSuggestions(await res.json());
    }, 300);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearTimeout(delayDebounceFn);
    };
  }, [input]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#6B7280",
        fontSize: 10,
        fontFamily: "Inter, sans-serif",
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: "rgba(255, 255, 255, 0.03)" },
      },
      rightPriceScale: { borderVisible: false, autoScale: true },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: stats?.change >= 0 ? "#10b981" : "#ef4444", // Dynamic Color based on trend
      topColor:
        stats?.change >= 0
          ? "rgba(16, 185, 129, 0.2)"
          : "rgba(239, 68, 68, 0.2)",
      bottomColor: "transparent",
      lineWidth: 2,
    });

    const loadData = async () => {
      setLoading(true);
      fetchSignalData(symbol);

      // ✅ Fix symbol automatically
      const normalizedSymbol =
        symbol.includes(".") || symbol === symbol.toUpperCase()
          ? symbol
          : symbol + ".NS";

      const res = await fetch(`/api/stocks?symbol=${normalizedSymbol}`);

      if (res.ok) {
        const data = await res.json();

        if (data.chart && data.chart.length > 0) {
          series.setData(data.chart);
          chart.timeScale().fitContent();
        } else {
          console.warn("No chart data received");
        }
      }

      setLoading(false);
    };

    loadData();
    const handleResize = () =>
      chart.applyOptions({ width: chartContainerRef.current!.clientWidth });
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [symbol, stats?.change]); // Redraw color when change updates

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* NAVIGATION BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-indigo-400">
            <Zap size={14} className="animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">
              Neural Terminal v4.2
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic text-white">
            {stats?.symbol || symbol.split(".")[0]}
          </h1>
        </div>

        <div className="relative w-full md:w-80" ref={dropdownRef}>
          <div className="flex items-center gap-3 bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 focus-within:border-indigo-500/50 transition-all">
            <Search size={14} className="text-gray-500" />
            <input
              className="bg-transparent outline-none text-xs w-full font-mono text-white"
              placeholder="SEARCH GLOBAL TICKER..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          {suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#0f0f0f] border border-white/10 rounded-xl z-50 shadow-2xl overflow-hidden backdrop-blur-xl">
              {suggestions.map((s, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setSymbol(s.symbol);
                    setInput("");
                    setSuggestions([]);
                  }}
                  className="p-3 hover:bg-indigo-600/20 cursor-pointer border-b border-white/5 flex justify-between items-center group"
                >
                  <span className="font-mono text-xs text-indigo-400 font-bold group-hover:text-white">
                    {s.symbol}
                  </span>
                  <span className="text-gray-500 text-[9px] uppercase truncate ml-4">
                    {s.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* CHART SECTION */}
        <div className="lg:col-span-3 bg-[#0a0a0a] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
          <div className="px-8 py-8 border-b border-white/5 flex justify-between items-start bg-gradient-to-br from-white/[0.02] to-transparent">
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-5xl font-mono font-bold italic text-white">
                  {stats?.currency}
                  {stats?.price?.toFixed(2) || "---"}
                </span>
                <span
                  className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-lg ${stats?.change >= 0 ? "text-emerald-400 bg-emerald-500/10" : "text-red-400 bg-red-500/10"}`}
                >
                  {stats?.change >= 0 ? (
                    <TrendingUp size={12} />
                  ) : (
                    <TrendingDown size={12} />
                  )}
                  {stats?.change?.toFixed(2)}%
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Market Execution Data // {new Date().toLocaleTimeString()}
              </p>
            </div>
            <div className="text-[9px] font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
              <Globe size={12} /> Live Network
            </div>
          </div>
          <div className="p-4" ref={chartContainerRef} />
        </div>

        {/* STATS SIDEBAR */}
        <div className="space-y-4">
          <div
            className={`p-8 rounded-[2.5rem] border transition-all ${stats?.signal?.includes("Buy") ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"}`}
          >
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              AI DECISION
            </p>
            <h3
              className={`text-4xl font-black uppercase italic tracking-tighter ${stats?.signal?.includes("Buy") ? "text-emerald-400" : "text-red-400"}`}
            >
              {stats?.signal || "---"}
            </h3>
            <div className="mt-4 flex justify-between items-center text-xs font-mono font-bold">
              <span className="text-slate-500">CONFIDENCE</span>
              <span className="text-indigo-400">{stats?.confidence || 0}%</span>
            </div>
          </div>

          <div className="bg-[#0a0a0a] border border-white/5 rounded-[2.5rem] p-8 space-y-6 shadow-xl">
            <StatItem
              icon={<Gauge size={14} />}
              label="RSI STRENGTH"
              value={stats?.rsi?.toFixed(1) || "---"}
              color={stats?.rsi > 70 ? "text-red-400" : "text-emerald-400"}
            />
            <StatItem
              icon={<Activity size={14} />}
              label="TREND PHASE"
              value={stats?.trend || "..."}
            />
            <StatItem
              icon={<ShieldCheck size={14} />}
              label="STOP LOSS"
              value={`${stats?.currency}${stats?.stop?.toFixed(1) || "---"}`}
            />
            <StatItem
              icon={<Target size={14} />}
              label="TARGET 1"
              value={`${stats?.currency}${stats?.target?.toFixed(1) || "---"}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatItem({
  icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.03] pb-4 last:border-0 last:pb-0">
      <div className="flex items-center gap-3 text-slate-500">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest">
          {label}
        </span>
      </div>
      <span className={`text-xs font-mono font-bold ${color || "text-white"}`}>
        {value}
      </span>
    </div>
  );
}
