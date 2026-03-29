import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  getStockData,
  getYahooNews,
  extractClosePrices,
} from "@/lib/yahooFinance";
import { resolveSymbol } from "@/lib/symbolResolver";
import { calculateRSI, detectTrend, getSignal } from "@/lib/indicators";
import { NextResponse } from "next/server";

export const maxDuration = 60;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const cache = new Map<string, { data: string; time: number }>();

function extractEntities(text: string): string[] {
  return (
    text
      .toUpperCase()
      .match(/[A-Z]{2,10}/g)
      ?.slice(0, 3) || []
  );
}

// =========================
// 🧠 REAL REASON ENGINE
// =========================
function generateReason(rsi: number, trend: string, change: number) {
  if (trend === "DOWNTREND" && rsi < 30)
    return "Oversold but still in strong downtrend — selling pressure dominant";

  if (trend === "UPTREND" && rsi < 50)
    return "Uptrend with healthy RSI — momentum continuation likely";

  if (rsi > 70) return "Overbought conditions — possible short-term correction";

  if (change < -2) return "Sharp price decline indicates bearish sentiment";

  return "No strong directional signal — market is neutral";
}

// =========================
// 📊 CONFIDENCE CALC
// =========================
function getConfidence(rsi: number, trend: string) {
  if (trend === "UPTREND" && rsi < 50) return 75;
  if (trend === "DOWNTREND" && rsi > 50) return 70;
  if (rsi < 30 || rsi > 70) return 65;
  return 55;
}

// =========================
// 📈 SIMPLE BREAKOUT
// =========================
function detectBreakout(prices: number[]) {
  if (prices.length < 20) return "NONE";

  const last = prices[prices.length - 1];
  const max = Math.max(...prices.slice(-20));

  if (last >= max) return "BREAKOUT";

  return "NONE";
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const userMessage = messages[messages.length - 1].content;

    // ⚡ CACHE
    const cached = cache.get(userMessage);
    if (cached && Date.now() - cached.time < 30000) {
      return NextResponse.json({
        content: cached.data,
        citations: ["Cached"],
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
    });

    const rawEntities = extractEntities(userMessage);
    const symbols = await Promise.all(rawEntities.map(resolveSymbol));

    const results = await Promise.all(
      symbols.map(async (symbol) => {
        try {
          const [intraday, swing, news] = await Promise.all([
            getStockData(symbol, "5m", "1d"),
            getStockData(symbol, "1d", "1mo"),
            getYahooNews(symbol),
          ]);

          if (!intraday?.chart?.result?.[0]?.meta) return null;

          const intradayPrices = extractClosePrices(intraday);
          const swingPrices = extractClosePrices(swing);

          const rsi = calculateRSI(intradayPrices);
          const trend = detectTrend(swingPrices);
          const signal = getSignal(rsi, trend);
          const breakout = detectBreakout(swingPrices);

          const meta = intraday.chart.result[0].meta;

          const reason = generateReason(
            rsi,
            trend,
            ((meta.regularMarketPrice - meta.previousClose) /
              meta.previousClose) *
              100,
          );

          const confidence = getConfidence(rsi, trend);

          return {
            symbol,
            price: meta.regularMarketPrice,
            change:
              ((meta.regularMarketPrice - meta.previousClose) /
                meta.previousClose) *
              100,
            rsi,
            trend,
            signal,
            breakout,
            reason,
            confidence,
            news: news.slice(0, 1).map((n) => n.title),
          };
        } catch {
          return null;
        }
      }),
    );

    const data = results.filter(Boolean);

    if (data.length === 0) {
      return NextResponse.json({
        content: `⚠️ No valid stock detected.`,
        citations: [],
      });
    }

    // =========================
    // 🧠 HYBRID RESPONSE
    // =========================
    const baseAnalysis = data
      .map(
        (s) => `
Stock: ${s.symbol}
Price: ₹${s.price} (${s.change.toFixed(2)}%)
RSI: ${s.rsi.toFixed(1)} | ${s.trend}
Pattern: ${s.breakout}
Signal: ${s.signal} (${s.confidence}%)

Reason: ${s.reason}
`,
      )
      .join("\n");

    let aiText = "";

    try {
      const res = await model.generateContent(`
You are a professional Indian stock analyst.

User Query: ${userMessage}

Data:
${baseAnalysis}

Write a clean, concise analysis.

Format:
### 📊 Insight
### ⚡ Signal
### ⚠️ Risk
### 🧠 Verdict
`);

      aiText = res.response.text();
    } catch {
      // 🔥 CLEAN FALLBACK (NO "RATE LIMIT")
      aiText = `
### 📊 Market Insight
${baseAnalysis}

### 🧠 Verdict
Signals generated using real-time technical engine.
`;
    }

    cache.set(userMessage, {
      data: aiText,
      time: Date.now(),
    });

    return NextResponse.json({
      content: aiText,
      citations: ["Real-time Engine + AI"],
      stocks: data.map((s) => s.symbol),
    });
  } catch {
    return NextResponse.json({
      content: "⚠️ System error.",
      citations: [],
    });
  }
}
