import { NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";

const yf = new YahooFinance();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query || query.length < 1) {
    return NextResponse.json([]);
  }

  try {
    const results = await yf.search(query, {
      quotesCount: 8,
      newsCount: 0,
    });

    const quotes = ((results as any).quotes || [])
      .filter((q: any) => q.quoteType === "EQUITY" || q.quoteType === "ETF")
      .slice(0, 6)
      .map((q: any) => ({
        symbol: q.symbol,
        shortName: q.shortname || q.longname || q.symbol,
        exchange: q.exchDisp || q.exchange,
        type: q.quoteType,
      }));

    return NextResponse.json(quotes);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json([]);
  }
}
