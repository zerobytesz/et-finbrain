"use client";

import { useState, useEffect, useRef } from "react";
import {
  Pin,
  Trash2,
  Search,
  Loader2,
  X,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

export default function PatternDashboard() {
  const [stocks, setStocks] = useState([
    "RELIANCE.NS",
    "TCS.NS",
    "INFY.NS",
    "HDFCBANK.NS",
  ]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [stockData, setStockData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [analysisSymbol, setAnalysisSymbol] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 🔍 SEARCH
  useEffect(() => {
    if (input.length < 2) return setSuggestions([]);

    const t = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${input}`);
      if (res.ok) setSuggestions(await res.json());
    }, 300);

    return () => clearTimeout(t);
  }, [input]);

  // 📊 FETCH DATA
  const fetchAll = async () => {
    if (Object.keys(stockData).length === 0) setLoading(true);

    const resObj: any = {};
    await Promise.all(
      stocks.map(async (s) => {
        const res = await fetch(`/api/signal?symbol=${s}`);
        if (res.ok) resObj[s] = await res.json();
      }),
    );

    setStockData(resObj);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, [stocks]);

  // ➕ ADD STOCK
  const addTicker = (symbol: string) => {
    if (!stocks.includes(symbol)) setStocks((p) => [symbol, ...p]);
    setInput("");
    setSuggestions([]);
  };

  // 📈 PATTERN MEANING
  const getPatternMeaning = (data: any) => {
    if (data.breakout === "BREAKOUT")
      return "Resistance broken → bullish continuation likely";

    if (data.trend === "DOWNTREND")
      return "Downtrend intact → avoid fresh buying";

    return "Sideways — wait for confirmation";
  };

  return (
    <div className="min-h-screen bg-[#020202] text-white p-6 md:p-10">
      {/* HEADER */}
      <header className="mb-10">
        <h1 className="text-4xl font-black italic">
          Pattern <span className="text-indigo-500">Intelligence</span>
        </h1>
      </header>

      {/* SEARCH */}
      <div className="mb-10 relative" ref={dropdownRef}>
        <div className="flex items-center gap-3 bg-neutral-900 p-3 rounded-xl border border-white/10">
          <Search size={16} />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add stock..."
            className="bg-transparent outline-none w-full"
          />
        </div>

        {suggestions.length > 0 && (
          <div className="absolute w-full bg-black border mt-2 rounded-xl z-50">
            {suggestions.map((s, i) => (
              <div
                key={i}
                onClick={() => addTicker(s.symbol)}
                className="p-3 hover:bg-indigo-500/20 cursor-pointer"
              >
                {s.symbol}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* GRID */}
      {loading ? (
        <div className="text-center py-20">
          <Loader2 className="animate-spin inline" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {stocks.map((symbol) => {
            const d = stockData[symbol];
            if (!d) return null;

            return (
              <div
                key={symbol}
                className="bg-neutral-900/40 border border-white/10 p-6 rounded-2xl"
              >
                {/* HEADER */}
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-xl">{d.symbol}</h2>

                  <div className="flex gap-2">
                    <Pin
                      size={14}
                      className="cursor-pointer"
                      onClick={() =>
                        setPinned((p) =>
                          p.includes(symbol)
                            ? p.filter((x) => x !== symbol)
                            : [...p, symbol],
                        )
                      }
                    />
                    <Trash2
                      size={14}
                      onClick={() =>
                        setStocks((p) => p.filter((x) => x !== symbol))
                      }
                    />
                  </div>
                </div>

                {/* PRICE */}
                <p className="text-2xl font-bold mb-4">₹{d.price.toFixed(0)}</p>

                {/* SIGNAL */}
                <div className="mb-4">
                  <span
                    className={`px-3 py-1 text-xs rounded ${
                      d.signal.includes("BUY")
                        ? "bg-green-500/10 text-green-400"
                        : d.signal.includes("SELL")
                          ? "bg-red-500/10 text-red-400"
                          : "bg-yellow-500/10 text-yellow-400"
                    }`}
                  >
                    {d.signal}
                  </span>
                </div>

                {/* PATTERN */}
                <div className="mb-3">
                  <p className="text-xs text-slate-400">Pattern</p>
                  <p className="font-bold text-indigo-400">
                    {d.breakout === "BREAKOUT" ? "Breakout" : "No Pattern"}
                  </p>
                </div>

                {/* MEANING */}
                <div className="mb-3">
                  <p className="text-xs text-slate-400">Meaning</p>
                  <p className="text-sm">{getPatternMeaning(d)}</p>
                </div>

                {/* CONFIDENCE */}
                <div className="mb-3">
                  <p className="text-xs text-slate-400">Confidence</p>
                  <p className="text-indigo-400 font-bold">{d.confidence}%</p>
                </div>

                {/* BUTTON */}
                <button
                  onClick={() => setAnalysisSymbol(symbol)}
                  className="w-full mt-4 bg-indigo-600 p-3 rounded-xl"
                >
                  Deep Analysis
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 🔥 DEEP ANALYSIS MODAL */}
      {analysisSymbol && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur"
            onClick={() => setAnalysisSymbol(null)}
          />

          <div className="relative bg-neutral-900 border border-white/10 w-full max-w-lg rounded-2xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{analysisSymbol} Analysis</h2>
              <button onClick={() => setAnalysisSymbol(null)}>
                <X />
              </button>
            </div>

            {(() => {
              const d = stockData[analysisSymbol];
              if (!d) return null;

              const risk =
                d.rsi > 70
                  ? "Overbought — correction possible"
                  : d.rsi < 30
                    ? "Oversold — volatility expected"
                    : "Moderate risk";

              const action = d.signal.includes("BUY")
                ? "Consider entry or hold"
                : d.signal.includes("SELL")
                  ? "Avoid or exit positions"
                  : "Wait for confirmation";

              return (
                <div className="space-y-5 text-sm">
                  <div>
                    <p className="text-slate-400 text-xs">Trend</p>
                    <p className="font-bold">{d.trend}</p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">RSI</p>
                    <p className="font-bold">{d.rsi.toFixed(1)}</p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">Pattern</p>
                    <p className="font-bold text-indigo-400">
                      {d.breakout === "BREAKOUT"
                        ? "Breakout Detected"
                        : "No Pattern"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">Reason</p>
                    <p>{d.reason}</p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">Risk</p>
                    <p>{risk}</p>
                  </div>

                  <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">Action</p>
                    <p className="font-bold text-indigo-400">{action}</p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
