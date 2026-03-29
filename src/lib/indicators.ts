export function calculateRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = prices.length - period; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }

  if (losses === 0) return 100;

  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
}

export function detectTrend(prices: number[]) {
  if (prices.length < 10) return "SIDEWAYS";

  const short = prices.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const long = prices.slice(-10).reduce((a, b) => a + b, 0) / 10;

  if (short > long * 1.01) return "UPTREND";
  if (short < long * 0.99) return "DOWNTREND";
  return "SIDEWAYS";
}

export function getSignal(rsi: number, trend: string) {
  if (rsi < 30 && trend === "UPTREND") return "STRONG BUY";
  if (rsi > 70 && trend === "DOWNTREND") return "STRONG SELL";
  if (trend === "UPTREND") return "BUY";
  if (trend === "DOWNTREND") return "SELL";
  return "HOLD";
}
