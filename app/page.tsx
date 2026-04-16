"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Flame,
  RefreshCw,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import StockCard from "@/components/StockCard";
import SearchBar from "@/components/SearchBar";
import StockDetail from "@/components/StockDetail";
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

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
    </span>
  );
}

export default function Home() {
  const [trending, setTrending] = useState<TrendingStock[]>([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [activeSymbol, setActiveSymbol] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTrending = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoadingTrending(true);
    try {
      const res = await fetch("/api/trending", { cache: "no-store" });
      const data = await res.json();
      setTrending(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTrending(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrending();
  }, []);

  const handleSelect = (symbol: string) => {
    setActiveSymbol(symbol);
    setTimeout(() => {
      document.getElementById("detail-panel")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleCardClick = (symbol: string) => {
    if (activeSymbol === symbol) {
      setActiveSymbol(null);
    } else {
      handleSelect(symbol);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      {/* Background glow effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-purple-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-emerald-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Header */}
        <header className="pt-8 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <BarChart3 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">
                Market Pulse
              </h1>
              <p className="text-slate-500 text-xs">Live Stock Analysis</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {lastUpdated && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
                <LiveDot />
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={() => fetchTrending(true)}
              disabled={refreshing}
              className={clsx(
                "flex items-center gap-1.5 text-xs text-slate-400 hover:text-white",
                "bg-slate-800/60 border border-slate-700/50 px-3 py-1.5 rounded-lg",
                "transition-all hover:bg-slate-700/60",
                refreshing && "opacity-50 cursor-not-allowed"
              )}
            >
              <RefreshCw
                size={12}
                className={clsx(refreshing && "animate-spin")}
              />
              Refresh
            </button>
          </div>
        </header>

        {/* Hero */}
        <div className="text-center mb-10 pt-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Activity size={16} className="text-blue-400" />
            <span className="text-blue-400 text-sm font-medium uppercase tracking-widest">
              Real-time Market Data
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-3 leading-tight">
            Track Any Stock,
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
              Anywhere in the World
            </span>
          </h2>
          <p className="text-slate-400 text-base max-w-xl mx-auto">
            Real-time quotes, charts, and detailed financial reports for stocks
            worldwide. Powered by Yahoo Finance.
          </p>
        </div>

        {/* Search */}
        <div className="mb-12">
          <SearchBar onSelect={handleSelect} />
        </div>

        {/* Hot Stocks */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-5">
            <Flame size={18} className="text-orange-400" />
            <h3 className="text-white font-bold text-lg">Hottest Stocks</h3>
            <span className="text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full ml-1">
              NVDA · TSLA · AAPL
            </span>
          </div>

          {loadingTrending ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-700/40 bg-slate-800/30 h-56 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trending.map((stock, i) => (
                <StockCard
                  key={stock.symbol}
                  symbol={stock.symbol}
                  shortName={stock.shortName}
                  price={stock.regularMarketPrice}
                  change={stock.regularMarketChange}
                  changePercent={stock.regularMarketChangePercent}
                  volume={stock.regularMarketVolume}
                  marketCap={stock.marketCap}
                  sparkline={stock.sparkline}
                  rank={i}
                  onClick={() => handleCardClick(stock.symbol)}
                  isActive={activeSymbol === stock.symbol}
                />
              ))}
            </div>
          )}
        </div>

        {/* Market Stats Bar */}
        {!loadingTrending && trending.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
            {[
              {
                label: "Markets Open",
                value: isMarketOpen() ? "Yes" : "Closed",
                color: isMarketOpen() ? "text-emerald-400" : "text-red-400",
              },
              {
                label: "Gainers Today",
                value: `${trending.filter((s) => (s.regularMarketChangePercent ?? 0) > 0).length} / ${trending.length}`,
                color: "text-emerald-400",
              },
              {
                label: "Best Performer",
                value: trending.length
                  ? trending.reduce((a, b) =>
                      (a.regularMarketChangePercent ?? -Infinity) >
                      (b.regularMarketChangePercent ?? -Infinity)
                        ? a
                        : b
                    ).symbol
                  : "—",
                color: "text-blue-400",
              },
              {
                label: "Avg. Change",
                value:
                  trending.length
                    ? `${(
                        trending.reduce(
                          (sum, s) => sum + (s.regularMarketChangePercent ?? 0),
                          0
                        ) / trending.length
                      ).toFixed(2)}%`
                    : "—",
                color:
                  trending.reduce(
                    (sum, s) => sum + (s.regularMarketChangePercent ?? 0),
                    0
                  ) >= 0
                    ? "text-emerald-400"
                    : "text-red-400",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-3 text-center"
              >
                <p className="text-slate-500 text-xs mb-1">{stat.label}</p>
                <p className={clsx("font-bold text-sm", stat.color)}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Detail Panel */}
        {activeSymbol && (
          <div id="detail-panel" className="mt-2">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-blue-400" />
              <h3 className="text-white font-bold text-lg">Stock Report</h3>
              <span className="text-xs font-mono text-blue-300 bg-blue-500/15 px-2 py-0.5 rounded-full">
                {activeSymbol}
              </span>
            </div>
            <StockDetail
              symbol={activeSymbol}
              onClose={() => setActiveSymbol(null)}
            />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-6 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-3">
          <p className="text-slate-600 text-xs">
            Data provided by Yahoo Finance. For informational purposes only.
          </p>
          <p className="text-slate-600 text-xs flex items-center gap-1.5">
            <BarChart3 size={10} />
            Market Pulse
          </p>
        </footer>
      </div>
    </div>
  );
}

function isMarketOpen(): boolean {
  const now = new Date();
  const et = new Date(
    now.toLocaleString("en-US", { timeZone: "America/New_York" })
  );
  const day = et.getDay();
  const hour = et.getHours();
  const min = et.getMinutes();
  const time = hour * 60 + min;
  if (day === 0 || day === 6) return false;
  return time >= 9 * 60 + 30 && time < 16 * 60;
}
