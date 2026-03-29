// 📁 src/app/page.tsx
export const dynamic = "force-dynamic"; // Ensures fresh data
export const revalidate = 0;

import PortfolioChart from "@/components/PortfolioChart";
import RefreshButton from "@/components/RefreshButton";
import {
  getStockData,
  getMultipleStocks,
  getYahooNews,
  getSignal,
  extractClosePrices,
} from "@/lib/yahooFinance";
import {
  Activity,
  Newspaper,
  TrendingUp,
  Clock,
  ExternalLink,
  Zap,
  ChevronRight,
  Globe,
} from "lucide-react";

export default async function Page() {
  const [niftyRaw, stocks, news] = await Promise.all([
    getStockData("^NSEI"),
    getMultipleStocks(["RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS"]),
    getYahooNews(),
  ]);

  const niftyResult = niftyRaw?.chart?.result?.[0];
  if (!niftyResult)
    return (
      <div className="h-screen bg-[#020202] text-white flex flex-col items-center justify-center font-mono uppercase tracking-widest text-center p-10">
        <Zap className="text-red-500 mb-4 animate-pulse" />
        Connection Refused by Yahoo <br />
        <span className="text-neutral-600 mt-2 text-xs uppercase italic">
          IP Blacklisted or Market Offline
        </span>
      </div>
    );

  const currentPrice = niftyResult.meta.regularMarketPrice;
  const closes = extractClosePrices(niftyRaw);
  const { signal, rsi } = getSignal(closes);

  const chartPoints = niftyResult.timestamp
    .map((t: number, i: number) => ({
      time: new Date(t * 1000).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      value: niftyResult.indicators.quote[0].close[i],
    }))
    .filter((p: any) => p.value !== null);

  return (
    <main className="min-h-screen bg-[#020202] text-slate-100 p-4 md:p-10 space-y-8 font-sans selection:bg-indigo-500/30">
      {/* PROFESSIONAL TERMINAL HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-8 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">
              Quantum Node Alpha
            </p>
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter italic leading-none">
            FinBrain <span className="text-indigo-500">Terminal</span>
          </h1>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <RefreshButton />
          <div className="bg-neutral-900/50 border border-white/5 px-4 py-2 rounded-2xl flex flex-col items-end">
            <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
              <Clock size={12} className="text-indigo-500" /> System Time
            </div>
            <p className="text-xs font-bold font-mono text-white">
              {new Date().toLocaleTimeString("en-IN")}
            </p>
          </div>
        </div>
      </header>

      {/* TOP ROW: EXECUTIVE METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Nifty 50 Index"
          value={`₹${currentPrice.toLocaleString("en-IN")}`}
          subValue="Live Index Price"
        />
        <StatCard
          title="RSI Sentiment"
          value={rsi.toFixed(1)}
          highlight={
            rsi > 65
              ? "text-red-400"
              : rsi < 35
                ? "text-emerald-400"
                : "text-indigo-400"
          }
          subValue={
            rsi > 65 ? "Overbought" : rsi < 35 ? "Oversold" : "Stable Range"
          }
        />
        <StatCard
          title="AI Signal Matrix"
          value={signal.toUpperCase()}
          highlight={
            signal.includes("Buy") ? "text-emerald-400" : "text-red-400"
          }
          subValue="Trend Correlated"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-8">
          {/* MAIN CHART CARD */}
          <div className="bg-neutral-900/20 border border-white/5 p-8 rounded-[2.5rem] shadow-2xl backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xs font-black uppercase text-neutral-500 tracking-widest flex items-center gap-2">
                <TrendingUp size={16} className="text-indigo-500" /> Intraday
                Trajectory
              </h3>
              <div className="text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/20 uppercase">
                Asset: ^NSEI
              </div>
            </div>
            <div className="h-[350px] w-full">
              <PortfolioChart data={chartPoints} />
            </div>
          </div>

          {/* NEWS FEED */}
          <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-xs font-black uppercase text-neutral-500 tracking-widest flex items-center gap-2">
                <Globe size={16} className="text-indigo-500" /> Global Intel
                Feed
              </h3>
              <span className="text-[10px] font-bold text-neutral-700 uppercase tracking-widest">
                Sorted: Latest
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {news.slice(0, 4).map((n: any, i: number) => (
                <div
                  key={i}
                  className="bg-neutral-900/20 border border-white/5 p-6 rounded-[2rem] hover:bg-neutral-900/40 hover:border-indigo-500/30 transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">
                        {n.source}
                      </span>
                      <span className="text-[9px] font-mono text-neutral-600">
                        {new Date(n.time * 1000).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <h4 className="font-bold text-base leading-tight text-slate-200 group-hover:text-white transition-colors">
                      {n.title}
                    </h4>
                  </div>
                  <a
                    href={n.link}
                    target="_blank"
                    className="inline-flex mt-6 text-[10px] font-black uppercase tracking-widest text-neutral-500 hover:text-indigo-400 transition-all items-center gap-2"
                  >
                    View Report <ExternalLink size={12} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SIDE RADAR COLUMN */}
        <div className="bg-neutral-900/20 border border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl backdrop-blur-sm">
          <div className="p-6 bg-white/[0.02] border-b border-white/5">
            <h3 className="text-xs font-black uppercase tracking-widest text-neutral-500">
              Sector Radar
            </h3>
          </div>
          <div className="divide-y divide-white/5 flex-grow">
            {stocks.map((s: any) => (
              <div
                key={s.symbol}
                className="p-6 flex justify-between items-center hover:bg-white/[0.03] transition-all group cursor-pointer"
              >
                <div>
                  <p className="font-black text-sm tracking-tighter group-hover:text-indigo-400 transition-colors">
                    {s.symbol}
                  </p>
                  <p className="text-[9px] text-neutral-600 font-bold uppercase tracking-[0.2em] mt-1">
                    NSE Equity
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-bold">
                    ₹{s.price.toLocaleString("en-IN")}
                  </p>
                  <p
                    className={`text-[10px] font-bold mt-1 ${s.percent > 0 ? "text-emerald-500" : "text-red-400"}`}
                  >
                    {s.percent > 0 ? "+" : ""}
                    {s.percent.toFixed(2)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button className="p-6 text-[10px] font-black uppercase tracking-widest text-neutral-500 hover:text-white transition-all bg-white/[0.01] border-t border-white/5 flex items-center justify-center gap-2">
            Expand Portfolio <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </main>
  );
}

// THEME-SYNCED STATCARD
function StatCard({ title, value, highlight = "text-white", subValue }: any) {
  return (
    <div className="bg-neutral-900/20 border border-white/5 p-7 rounded-[2rem] backdrop-blur-md shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.02] -mr-8 -mt-8 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all" />
      <p className="text-neutral-500 text-[9px] font-black uppercase tracking-[0.3em] mb-2">
        {title}
      </p>
      <h2
        className={`text-3xl font-black tracking-tighter italic ${highlight}`}
      >
        {value}
      </h2>
      <p className="text-[10px] font-bold text-neutral-600 uppercase mt-2 flex items-center gap-1">
        <Activity size={10} className="text-indigo-500/50" /> {subValue}
      </p>
    </div>
  );
}
