"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import StockCard from "@/components/StockCard";
import SearchBar from "@/components/SearchBar";
import StockDetail from "@/components/StockDetail";
import TickerTape from "@/components/TickerTape";
import clsx from "clsx";

interface TrendingStock {
  symbol: string;
  shortName: string;
  regularMarketPrice?: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  regularMarketVolume?: number;
  marketCap?: number;
  sparkline?: { close: number }[];
}

function isMarketOpen(): boolean {
  const now = new Date();
  const et  = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const day = et.getDay(), h = et.getHours(), m = et.getMinutes();
  const t   = h * 60 + m;
  if (day === 0 || day === 6) return false;
  return t >= 9 * 60 + 30 && t < 16 * 60;
}

export default function Home() {
  const [trending, setTrending]       = useState<TrendingStock[]>([]);
  const [loading, setLoading]         = useState(true);
  const [activeSymbol, setActive]     = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing]   = useState(false);

  const fetchTrending = async (showSpin = false) => {
    if (showSpin) setRefreshing(true);
    else setLoading(true);
    try {
      const res  = await fetch("/api/trending", { cache: "no-store" });
      const data = await res.json();
      setTrending(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchTrending(); }, []);

  const handleSelect = (symbol: string) => {
    setActive(symbol);
    setTimeout(() => {
      document.getElementById("detail-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleCardClick = (symbol: string) => {
    if (activeSymbol === symbol) setActive(null);
    else handleSelect(symbol);
  };

  const open = isMarketOpen();

  return (
    <div className="min-h-screen bg-[#080807]">

      {/* ─── Ticker tape ─── */}
      <TickerTape
        stocks={trending.map((s) => ({
          symbol: s.symbol,
          price: s.regularMarketPrice,
          changePercent: s.regularMarketChangePercent,
        }))}
      />

      {/* ─── Top nav ─── */}
      <header className="border-b border-[#1C1C18]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between h-14">
          {/* Wordmark */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-0.5">
              {["M", "P"].map((c, i) => (
                <span
                  key={i}
                  className="text-[22px] leading-none"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 400,
                    color: i === 0 ? "#E8DCC8" : "#B8924A",
                    fontStyle: i === 1 ? "italic" : "normal",
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
            <div className="h-4 w-px bg-[#252520]" />
            <span
              className="text-[10px] tracking-[0.25em] text-[#504840] uppercase"
              style={{ fontFamily: "var(--font-terminal)" }}
            >
              Market Pulse
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Market status */}
            <div className="hidden sm:flex items-center gap-2">
              <span
                className={clsx(
                  "w-1.5 h-1.5 rounded-full",
                  open ? "bg-[#4ADE80] animate-[live-dot_1.8s_ease-in-out_infinite]" : "bg-[#504840]"
                )}
              />
              <span
                className={clsx(
                  "text-[10px] tracking-widest uppercase",
                  open ? "text-[#4ADE80]" : "text-[#504840]"
                )}
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {open ? "Market Open" : "Market Closed"}
              </span>
            </div>

            {lastUpdated && (
              <span
                className="hidden md:block text-[10px] text-[#504840] tabular-nums"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {lastUpdated.toLocaleTimeString()}
              </span>
            )}

            <button
              onClick={() => fetchTrending(true)}
              disabled={refreshing}
              className={clsx(
                "flex items-center gap-1.5 text-[10px] tracking-widest uppercase",
                "border border-[#252520] px-3 py-1.5",
                "text-[#7A6035] hover:text-[#B8924A] hover:border-[#3A3020]",
                "transition-all duration-200",
                refreshing && "opacity-40 cursor-not-allowed"
              )}
              style={{ fontFamily: "var(--font-terminal)" }}
            >
              <RefreshCw size={10} className={clsx(refreshing && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">

        {/* ─── Hero ─── */}
        <section className="pt-14 pb-12 text-center">
          {/* Eyebrow */}
          <p
            className="text-[10px] tracking-[0.4em] text-[#7A6035] uppercase mb-6 animate-fade-up delay-0"
            style={{ fontFamily: "var(--font-terminal)" }}
          >
            Real-Time Market Intelligence
          </p>

          {/* Title — display serif meets bold syne */}
          <h1 className="mb-2 animate-fade-up delay-1">
            <span
              className="block text-[clamp(2.8rem,8vw,5.5rem)] leading-[0.95] text-[#E8DCC8]"
              style={{ fontFamily: "var(--font-display)", fontWeight: 300 }}
            >
              Track Any Stock,
            </span>
            <span
              className="block text-[clamp(2.8rem,8vw,5.5rem)] leading-[0.95]"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontStyle: "italic",
                color: "#B8924A",
              }}
            >
              Anywhere in the World
            </span>
          </h1>

          {/* Gold rule */}
          <div className="flex items-center justify-center gap-4 my-6 animate-fade-up delay-2">
            <div className="h-px w-16 bg-[#2A2218]" />
            <span
              className="text-[9px] tracking-[0.3em] text-[#504840] uppercase"
              style={{ fontFamily: "var(--font-terminal)" }}
            >
              Powered by Yahoo Finance
            </span>
            <div className="h-px w-16 bg-[#2A2218]" />
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto animate-fade-up delay-3">
            <SearchBar onSelect={handleSelect} />
          </div>
        </section>

        {/* ─── Section: Market Leaders ─── */}
        <section className="mb-10">
          {/* Section header */}
          <div className="flex items-center gap-4 mb-6 animate-fade-up delay-4">
            <h2
              className="text-[10px] tracking-[0.35em] uppercase text-[#7A6035] shrink-0"
              style={{ fontFamily: "var(--font-terminal)" }}
            >
              Market Leaders
            </h2>
            <div className="flex-1 h-px bg-[#1C1C18]" />
            <span
              className="text-[9px] text-[#3A3A34] shrink-0"
              style={{ fontFamily: "var(--font-terminal)" }}
            >
              NVDA · TSLA · AAPL
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 bg-[#111110] border border-[#1C1C18] animate-pulse"
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {trending.map((s, i) => (
                <StockCard
                  key={s.symbol}
                  symbol={s.symbol}
                  shortName={s.shortName}
                  price={s.regularMarketPrice}
                  change={s.regularMarketChange}
                  changePercent={s.regularMarketChangePercent}
                  volume={s.regularMarketVolume}
                  marketCap={s.marketCap}
                  sparkline={s.sparkline}
                  rank={i}
                  onClick={() => handleCardClick(s.symbol)}
                  isActive={activeSymbol === s.symbol}
                />
              ))}
            </div>
          )}
        </section>

        {/* ─── Stats bar ─── */}
        {!loading && trending.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#1C1C18] mb-10 animate-fade-up delay-6">
            {[
              {
                label: "Session",
                value: open ? "Open" : "Closed",
                color: open ? "text-[#4ADE80]" : "text-[#F87171]",
              },
              {
                label: "Gainers",
                value: `${trending.filter((s) => (s.regularMarketChangePercent ?? 0) > 0).length} / ${trending.length}`,
                color: "text-[#D4A853]",
              },
              {
                label: "Top Performer",
                value: trending.reduce((a, b) =>
                  (a.regularMarketChangePercent ?? -Infinity) > (b.regularMarketChangePercent ?? -Infinity) ? a : b
                ).symbol,
                color: "text-[#4ADE80]",
              },
              {
                label: "Avg. Change",
                value: `${(trending.reduce((s, x) => s + (x.regularMarketChangePercent ?? 0), 0) / trending.length).toFixed(2)}%`,
                color:
                  trending.reduce((s, x) => s + (x.regularMarketChangePercent ?? 0), 0) >= 0
                    ? "text-[#4ADE80]"
                    : "text-[#F87171]",
              },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className={clsx(
                  "px-5 py-4 text-center",
                  i > 0 && "border-l border-[#1C1C18]"
                )}
              >
                <p
                  className="text-[9px] uppercase tracking-[0.2em] text-[#504840] mb-2"
                  style={{ fontFamily: "var(--font-terminal)" }}
                >
                  {stat.label}
                </p>
                <p
                  className={clsx("text-sm font-semibold tabular-nums", stat.color)}
                  style={{ fontFamily: "var(--font-terminal)" }}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ─── Detail panel ─── */}
        {activeSymbol && (
          <section id="detail-panel" className="animate-fade-up delay-0">
            <div className="flex items-center gap-4 mb-5">
              <h2
                className="text-[10px] tracking-[0.35em] uppercase text-[#7A6035] shrink-0"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                Stock Report
              </h2>
              <div className="flex-1 h-px bg-[#1C1C18]" />
              <span
                className="text-[9px] text-[#B8924A] border border-[#B8924A]/30 px-2 py-0.5 shrink-0"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {activeSymbol}
              </span>
            </div>
            <StockDetail symbol={activeSymbol} onClose={() => setActive(null)} />
          </section>
        )}

      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t border-[#1C1C18] py-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between flex-wrap gap-3">
          <p
            className="text-[9px] text-[#3A3A34] tracking-widest uppercase"
            style={{ fontFamily: "var(--font-terminal)" }}
          >
            Data from Yahoo Finance · Informational purposes only · Not financial advice
          </p>
          <p
            className="text-[9px] text-[#3A3A34] tracking-widest italic"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Market Pulse
          </p>
        </div>
      </footer>

    </div>
  );
}
