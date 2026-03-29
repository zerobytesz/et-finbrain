// 📁 src/lib/yahooFinance.ts

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  Referer: "https://finance.yahoo.com",
  Accept: "application/json",
};

// 🔥 MAIN FETCH (dynamic symbol + interval support)
export async function getStockData(
  symbol: string,
  interval = "5m",
  range = "1d",
) {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=${interval}&range=${range}`,
      { cache: "no-store", headers: HEADERS },
    );

    if (!res.ok) throw new Error(`Yahoo API error: ${res.status}`);

    return await res.json();
  } catch (err) {
    console.error(`Fetch failed for ${symbol}:`, err);
    return null;
  }
}

// 🔥 NEW: CHART DATA FORMAT (IMPORTANT for charts)
export function extractChartData(data: any) {
  try {
    const result = data.chart.result[0];
    const timestamps = result.timestamp;
    const prices = result.indicators.quote[0].close;

    return timestamps
      .map((t: number, i: number) => ({
        time: t,
        value: prices[i],
      }))
      .filter((p: any) => p.value !== null);
  } catch {
    return [];
  }
}

// 🔥 MULTI STOCKS (unchanged but improved safety)
export async function getMultipleStocks(symbols: string[]) {
  const results = await Promise.all(
    symbols.map(async (s) => {
      const data = await getStockData(s);
      if (!data) return null;

      try {
        const result = data.chart.result[0];
        const meta = result.meta;

        const price = meta.regularMarketPrice || meta.chartPreviousClose || 0;
        const prev = meta.previousClose || meta.chartPreviousClose || price;

        return {
          symbol: s,
          price,
          percent: prev ? ((price - prev) / prev) * 100 : 0,
        };
      } catch {
        return null;
      }
    }),
  );

  return results.filter((s): s is any => s !== null);
}

// 🔥 GLOBAL NEWS (slightly generalized)
export async function getYahooNews(query = "stock market") {
  try {
    const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
      query,
    )}&newsCount=10`;

    const res = await fetch(url, {
      headers: HEADERS,
      cache: "no-store",
    });

    const data = await res.json();

    return (data.news || []).map((n: any) => ({
      title: n.title,
      source: n.publisher,
      link: n.link,
      time: Number(n.provider_publish_time) || Math.floor(Date.now() / 1000),
    }));
  } catch (err) {
    console.error("Yahoo News Error:", err);
    return [];
  }
}

// 🔥 EXISTING FUNCTIONS (unchanged)

export function extractClosePrices(data: any): number[] {
  try {
    const prices = data.chart.result[0].indicators.quote[0].close;
    return prices.filter((v: any) => v !== null && typeof v === "number");
  } catch {
    return [];
  }
}

export function calculateRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0,
    losses = 0;

  for (let i = prices.length - period; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }

  if (losses === 0) return 100;

  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
}

export function getSignal(prices: number[]) {
  if (prices.length < 5)
    return { signal: "Neutral", rsi: 50, trend: "SIDEWAYS" };

  const rsi = calculateRSI(prices);
  const lastPrice = prices[prices.length - 1];
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

  const trend = lastPrice > avgPrice ? "UP" : "DOWN";

  let signal = "Neutral";

  if (rsi < 35 && trend === "UP") signal = "Strong Buy";
  else if (rsi > 65 && trend === "DOWN") signal = "Strong Sell";
  else if (trend === "UP") signal = "Buy";
  else if (trend === "DOWN") signal = "Sell";

  return { signal, rsi, trend };
}
