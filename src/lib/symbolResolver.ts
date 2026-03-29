export async function resolveSymbol(query: string): Promise<string> {
  try {
    const res = await fetch(
      `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}`,
      { cache: "no-store" },
    );

    const data = await res.json();

    if (data.quotes && data.quotes.length > 0) {
      // 🔥 pick BEST match (equity only)
      const best = data.quotes.find(
        (q: any) =>
          q.quoteType === "EQUITY" && q.symbol && !q.symbol.includes("="),
      );

      if (best) return best.symbol;
    }

    return query.toUpperCase();
  } catch {
    return query.toUpperCase();
  }
}
