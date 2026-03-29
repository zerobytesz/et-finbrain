import { NextResponse } from "next/server";
import { getStockData } from "@/lib/yahooFinance";

export async function GET() {
  try {
    const stocks = ["RELIANCE.NS", "TCS.NS", "INFY.NS"];

    const data = await Promise.all(
      stocks.map(async (s) => {
        const res = await getStockData(s, "1d", "5d");
        const price = res.chart.result[0].meta.regularMarketPrice;
        const prev = res.chart.result[0].meta.previousClose;

        const change = ((price - prev) / prev) * 100;

        return {
          symbol: s,
          price,
          change,
        };
      }),
    );

    // 🎬 SCRIPT GENERATION
    const script = `
Welcome to ET FinBrain Market Reel.

Today the market shows mixed signals.

${data
  .map(
    (s) =>
      `${s.symbol} is at ₹${s.price.toFixed(0)}, ${
        s.change > 0 ? "up" : "down"
      } ${Math.abs(s.change).toFixed(1)} percent.`,
  )
  .join(" ")}

Overall trend suggests cautious trading.

Thank you for watching.
`;

    return NextResponse.json({ script });
  } catch {
    return NextResponse.json({
      script: "Market data unavailable.",
    });
  }
}
