import {
  getStockData,
  extractClosePrices,
  getSignal,
} from "@/lib/yahooFinance";
import { NextResponse } from "next/server";

// =========================
// 🧠 REAL BREAKOUT DETECTION
// =========================
function detectBreakout(prices: number[]) {
  if (prices.length < 20) return "NONE";

  const recentMax = Math.max(...prices.slice(-20));
  const last = prices[prices.length - 1];

  if (last >= recentMax) return "BREAKOUT";

  return "NONE";
}

// =========================
// 🧠 REAL REASON ENGINE
// =========================
function generateReason(
  rsi: number,
  trend: string,
  change: number,
  breakout: string,
) {
  if (breakout === "BREAKOUT")
    return "Price breaking recent resistance — bullish continuation likely";

  if (trend === "UPTREND" && rsi < 50)
    return "Strong uptrend with healthy RSI — momentum intact";

  if (trend === "DOWNTREND" && rsi > 50)
    return "Downtrend with weak recovery — selling pressure remains";

  if (rsi > 70) return "Overbought — correction possible";

  if (rsi < 30) return "Oversold — potential bounce but risky";

  if (change < -2) return "Sharp price drop indicates bearish sentiment";

  return "Sideways movement — no strong signal";
}

// =========================
// 📊 REAL CONFIDENCE
// =========================
function getConfidence(rsi: number, trend: string, breakout: string) {
  let score = 50;

  if (trend === "UPTREND") score += 15;
  if (trend === "DOWNTREND") score += 10;

  if (rsi < 30 || rsi > 70) score += 10;
  if (breakout === "BREAKOUT") score += 15;

  return Math.min(score, 95);
}

// =========================
// 🚀 API
// =========================
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const symbol = searchParams.get("symbol");

    if (!symbol) {
      return NextResponse.json({ error: "Symbol required" }, { status: 400 });
    }

    const rawData = await getStockData(symbol, "5m", "1d");

    if (!rawData?.chart?.result?.[0]) {
      return NextResponse.json({ error: "Ticker not found" }, { status: 404 });
    }

    const meta = rawData.chart.result[0].meta;
    const currentPrice = meta.regularMarketPrice;
    const prevClose = meta.previousClose;

    const changePercent = ((currentPrice - prevClose) / prevClose) * 100;

    const closes = extractClosePrices(rawData);
    const { signal, rsi, trend } = getSignal(closes);

    const breakout = detectBreakout(closes);

    const reason = generateReason(rsi, trend, changePercent, breakout);

    const confidence = getConfidence(rsi, trend, breakout);

    // 🎯 TARGET / STOP (REALISTIC)
    const volatility = Math.abs(changePercent) / 100;

    const target = signal.includes("BUY")
      ? currentPrice * (1 + Math.max(0.02, volatility))
      : currentPrice * (1 - Math.max(0.02, volatility));

    const stop = signal.includes("BUY")
      ? currentPrice * (1 - 0.02)
      : currentPrice * (1 + 0.02);

    const currency =
      symbol.endsWith(".NS") || symbol.endsWith(".BO") ? "₹" : "$";

    return NextResponse.json({
      symbol: symbol.split(".")[0],
      price: currentPrice,
      change: changePercent,
      currency,
      signal,
      rsi,
      trend,
      breakout, // ✅ NEW
      reason, // ✅ NEW
      confidence, // ✅ REAL
      target,
      stop,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
