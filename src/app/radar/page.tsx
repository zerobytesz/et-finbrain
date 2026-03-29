// 📁 src/app/radar/page.tsx

import { getYahooNews } from "@/lib/yahooFinance";
import {
  ExternalLink,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// =========================
// ⏱️ TIME HELPERS
// =========================
function formatRelativeTime(unixSeconds: number) {
  if (!unixSeconds || isNaN(unixSeconds)) return "Recently";
  const diff = Date.now() - unixSeconds * 1000;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);

  if (minutes < 1) return "Just Now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return new Date(unixSeconds * 1000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function formatClockTime(unixSeconds: number) {
  if (!unixSeconds || isNaN(unixSeconds)) return "--:--";
  return new Date(unixSeconds * 1000).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// =========================
// 🧠 REAL SIGNAL ENGINE
// =========================
function analyzeNews(title: string) {
  const t = title.toLowerCase();

  if (
    ["profit", "growth", "beats", "surge", "record", "expansion"].some((w) =>
      t.includes(w),
    )
  ) {
    return {
      signal: "BULLISH",
      reason: "Strong earnings or growth signal",
      impact: "Positive momentum likely",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      icon: <TrendingUp size={12} />,
    };
  }

  if (
    ["loss", "decline", "miss", "fall", "drop", "weak"].some((w) =>
      t.includes(w),
    )
  ) {
    return {
      signal: "BEARISH",
      reason: "Weak financial performance",
      impact: "Selling pressure may continue",
      color: "text-red-400",
      bg: "bg-red-500/10",
      icon: <TrendingDown size={12} />,
    };
  }

  if (
    ["stake", "acquisition", "deal", "investment"].some((w) => t.includes(w))
  ) {
    return {
      signal: "BULLISH",
      reason: "Strategic move or capital inflow",
      impact: "Long-term positive outlook",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      icon: <TrendingUp size={12} />,
    };
  }

  return {
    signal: "NEUTRAL",
    reason: "No strong trigger",
    impact: "Limited short-term impact",
    color: "text-slate-400",
    bg: "bg-slate-500/10",
    icon: <Minus size={12} />,
  };
}

// =========================
// 🚀 PAGE
// =========================
export default async function RadarPage() {
  const news = await getYahooNews();

  return (
    <div className="min-h-screen bg-[#020202] text-slate-200 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        <header className="mb-12 border-b border-white/5 pb-10">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={14} className="text-indigo-500" />
            <p className="text-[10px] uppercase tracking-[0.4em] text-indigo-500">
              Opportunity Radar
            </p>
          </div>
          <h1 className="text-5xl font-black text-white uppercase italic">
            Market Intelligence
          </h1>
        </header>

        <div className="space-y-10">
          {news.map((n: any, i: number) => {
            const analysis = analyzeNews(n.title);

            return (
              <div
                key={i}
                className="bg-neutral-900/40 border border-white/5 p-8 rounded-2xl"
              >
                {/* SIGNAL */}
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase ${analysis.bg} ${analysis.color}`}
                >
                  {analysis.icon} {analysis.signal}
                </div>

                {/* TITLE */}
                <h2 className="text-xl font-bold mt-4">{n.title}</h2>

                {/* 🧠 REAL INTELLIGENCE */}
                <div className="mt-4 text-sm space-y-2">
                  <p>
                    <span className="text-indigo-400 font-bold">Reason:</span>{" "}
                    {analysis.reason}
                  </p>
                  <p>
                    <span className="text-indigo-400 font-bold">Impact:</span>{" "}
                    {analysis.impact}
                  </p>
                </div>

                {/* FOOTER */}
                <div className="flex justify-between items-center mt-6 text-xs text-slate-500">
                  <span className="flex items-center gap-2">
                    <Clock size={12} /> {formatRelativeTime(n.time)}
                  </span>

                  <a
                    href={n.link}
                    target="_blank"
                    className="text-indigo-400 flex items-center gap-1"
                  >
                    Source <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
