import { NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";

const yf = new YahooFinance();

export async function GET(
  _request: Request,
  { params }: { params: { symbol: string } }
) {
  const { symbol } = params;

  try {
    const [quote, summary] = await Promise.all([
      yf.quote(symbol),
      yf
        .quoteSummary(symbol, {
          modules: [
            "summaryProfile",
            "summaryDetail",
            "financialData",
            "defaultKeyStatistics",
          ],
        })
        .catch(() => null),
    ]);

    // 90-day historical for chart
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 90);

    const history = await yf
      .historical(symbol, {
        period1: start.toISOString().split("T")[0],
        period2: end.toISOString().split("T")[0],
        interval: "1d",
      })
      .catch(() => []);

    const q = quote as any;
    const profile = (summary as any)?.summaryProfile || {};
    const detail = (summary as any)?.summaryDetail || {};
    const financial = (summary as any)?.financialData || {};
    const keyStats = (summary as any)?.defaultKeyStatistics || {};

    return NextResponse.json({
      symbol,
      shortName: q.shortName || q.longName || symbol,
      longName: q.longName || q.shortName || symbol,
      regularMarketPrice: q.regularMarketPrice,
      regularMarketChange: q.regularMarketChange,
      regularMarketChangePercent: q.regularMarketChangePercent,
      regularMarketVolume: q.regularMarketVolume,
      regularMarketDayHigh: q.regularMarketDayHigh,
      regularMarketDayLow: q.regularMarketDayLow,
      regularMarketOpen: q.regularMarketOpen,
      regularMarketPreviousClose: q.regularMarketPreviousClose,
      marketCap: q.marketCap,
      fiftyTwoWeekHigh: q.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: q.fiftyTwoWeekLow,
      trailingPE: q.trailingPE,
      forwardPE: q.forwardPE,
      dividendYield: detail.dividendYield || null,
      beta: detail.beta || keyStats.beta || null,
      eps: keyStats.trailingEps || null,
      revenueGrowth: financial.revenueGrowth || null,
      grossMargins: financial.grossMargins || null,
      returnOnEquity: financial.returnOnEquity || null,
      totalDebt: financial.totalDebt || null,
      freeCashflow: financial.freeCashflow || null,
      sector: profile.sector || null,
      industry: profile.industry || null,
      country: profile.country || null,
      employees: profile.fullTimeEmployees || null,
      website: profile.website || null,
      description: profile.longBusinessSummary || null,
      currency: q.currency || "USD",
      exchangeName: q.fullExchangeName || q.exchange || null,
      history: history.map((h: any) => ({
        date: h.date,
        open: h.open,
        high: h.high,
        low: h.low,
        close: h.close,
        volume: h.volume,
      })),
    });
  } catch (error) {
    console.error("Quote error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock data" },
      { status: 500 }
    );
  }
}
