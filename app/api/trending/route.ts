import { NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";

const yf = new YahooFinance();
const HOT_SYMBOLS = ["NVDA", "TSLA", "AAPL"];

export async function GET() {
  try {
    const quotes = await Promise.all(
      HOT_SYMBOLS.map(async (symbol) => {
        const [quote, summary] = await Promise.all([
          yf.quote(symbol),
          yf.quoteSummary(symbol, {
            modules: ["summaryProfile"],
          }).catch(() => null),
        ]);

        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30);

        const history = await yf
          .historical(symbol, {
            period1: start.toISOString().split("T")[0],
            period2: end.toISOString().split("T")[0],
            interval: "1d",
          })
          .catch(() => []);

        return {
          symbol,
          shortName: (quote as any).shortName || (quote as any).longName || symbol,
          regularMarketPrice: (quote as any).regularMarketPrice,
          regularMarketChange: (quote as any).regularMarketChange,
          regularMarketChangePercent: (quote as any).regularMarketChangePercent,
          regularMarketVolume: (quote as any).regularMarketVolume,
          marketCap: (quote as any).marketCap,
          regularMarketDayHigh: (quote as any).regularMarketDayHigh,
          regularMarketDayLow: (quote as any).regularMarketDayLow,
          fiftyTwoWeekHigh: (quote as any).fiftyTwoWeekHigh,
          fiftyTwoWeekLow: (quote as any).fiftyTwoWeekLow,
          trailingPE: (quote as any).trailingPE,
          sector: (summary as any)?.summaryProfile?.sector || null,
          sparkline: history.slice(-14).map((h: any) => ({
            date: h.date,
            close: h.close,
          })),
        };
      })
    );

    return NextResponse.json(quotes);
  } catch (error) {
    console.error("Trending error:", error);
    return NextResponse.json(
      { error: "Failed to fetch trending stocks" },
      { status: 500 }
    );
  }
}
