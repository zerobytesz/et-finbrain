import { NextResponse } from "next/server";
import { getStockData, extractChartData } from "@/lib/yahooFinance";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const symbol = searchParams.get("symbol") || "RELIANCE.NS";

    // Fetching high-density 5m intervals for a sharp chart in the reel
    const rawData = await getStockData(symbol, "5m", "1d");

    if (!rawData) {
      return NextResponse.json({ error: "No data" }, { status: 404 });
    }

    const chartPoints = extractChartData(rawData);
    const result = rawData.chart.result[0];
    const meta = result.meta;

    return NextResponse.json({
      meta: {
        symbol: symbol.replace(".NS", ""),
        price: meta.regularMarketPrice,
        prevClose: meta.previousClose,
      },
      chart: chartPoints, // Array of {time, value}
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
