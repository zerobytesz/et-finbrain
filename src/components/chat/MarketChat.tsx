"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  Bot,
  User,
  Zap,
  ShieldCheck,
  Loader2,
  Sparkles,
} from "lucide-react";

export default function MarketChat() {
  const [messages, setMessages] = useState<any[]>([
    {
      role: "assistant",
      content:
        "### ET-FinBrain Activated\nAsk any Indian stock for signals, insights, and risk analysis.",
      citations: ["Real-time Intelligence Engine"],
      stocks: [],
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 🧠 SIMPLE DEMO PORTFOLIO
  const portfolio = ["RELIANCE.NS", "TCS.NS"];

  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async (textOverride?: string) => {
    const text = textOverride || input;
    if (!text.trim() || loading) return;

    const userMsg = { role: "user", content: text, citations: [], stocks: [] };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      const data = await res.json();

      // 🧠 PORTFOLIO CONTEXT
      const portfolioNotes =
        data.stocks?.map((s: string) => {
          if (portfolio.includes(s))
            return `🟢 ${s}: Already in portfolio → consider holding or partial exit`;
          return `🔵 ${s}: Not in portfolio → potential entry opportunity`;
        }) || [];

      const enrichedContent =
        data.content +
        (portfolioNotes.length
          ? `\n\n---\n### 📌 Portfolio Insight\n${portfolioNotes.join("\n")}`
          : "");

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: enrichedContent,
          citations: data.citations || ["Real-time Engine"],
          stocks: data.stocks || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "### ⚠️ Temporary Issue\nData engine is syncing. Please try again.",
          citations: ["System"],
          stocks: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] w-full max-w-5xl mx-auto border border-white/5 rounded-[2.5rem] bg-[#020202] overflow-hidden shadow-2xl relative">
      {/* HEADER */}
      <div className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-black/40 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center border border-indigo-500/20">
            <Zap className="text-indigo-400" size={20} />
          </div>
          <h2 className="font-black text-white text-[10px] uppercase tracking-[0.3em] italic">
            Market Intelligence AI
          </h2>
        </div>
        <div className="text-[8px] text-emerald-500 font-bold flex items-center gap-1 uppercase tracking-widest">
          <Sparkles size={10} /> Live
        </div>
      </div>

      {/* CHAT */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 flex flex-col gap-8"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-4 ${
              msg.role === "user"
                ? "flex-row-reverse ml-auto max-w-[80%]"
                : "max-w-[90%]"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                msg.role === "user"
                  ? "bg-indigo-600 border-indigo-400"
                  : "bg-neutral-900 border-white/10"
              }`}
            >
              {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>

            <div className="flex flex-col gap-2">
              <div className="p-5 rounded-2xl bg-neutral-900 border border-white/5 text-sm text-slate-200">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.content}
                </ReactMarkdown>
              </div>

              {/* 📈 CHART */}
              {msg.stocks?.map((ticker: string, i: number) => {
                const tvSymbol = ticker.includes(".BO")
                  ? `BSE:${ticker.replace(".BO", "")}`
                  : ticker.includes(".NS")
                    ? `NSE:${ticker.replace(".NS", "")}`
                    : ticker;

                return (
                  <iframe
                    key={i}
                    src={`https://s.tradingview.com/widgetembed/?symbol=${tvSymbol}&interval=D&theme=dark`}
                    className="w-full h-64 rounded-xl border border-white/10"
                  />
                );
              })}

              {/* CITATIONS */}
              <div className="flex gap-2 flex-wrap">
                {msg.citations?.map((c: string, i: number) => (
                  <span
                    key={i}
                    className="text-[8px] px-2 py-1 bg-white/5 border border-white/5 rounded"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-indigo-500 text-xs flex items-center gap-2">
            <Loader2 className="animate-spin" size={14} /> Processing market
            data...
          </div>
        )}
      </div>

      {/* INPUT */}
      <div className="p-4 border-t border-white/5">
        <div className="flex gap-2 mb-3">
          {["HDFC vs ICICI", "Reliance buy or sell", "NIFTY trend"].map((t) => (
            <button
              key={t}
              onClick={() => handleSend(t)}
              className="text-xs px-3 py-2 bg-neutral-900 rounded-full"
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-neutral-900 rounded-xl p-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about any stock..."
            className="flex-1 bg-transparent outline-none px-3 text-sm"
          />
          <button
            onClick={() => handleSend()}
            className="p-2 bg-indigo-600 rounded-lg"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
