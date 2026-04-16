"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  X,
  Globe,
  Users,
  Building2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import PriceChart from "./PriceChart";
import clsx from "clsx";

interface StockData {
  symbol: string;
  shortName: string;
  longName: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  regularMarketVolume: number;
  regularMarketDayHigh: number;
  regularMarketDayLow: number;
  regularMarketOpen: number;
  regularMarketPreviousClose: number;
  marketCap: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  trailingPE: number;
  forwardPE: number;
  dividendYield: number;
  beta: number;
  eps: number;
  revenueGrowth: number;
  grossMargins: number;
  returnOnEquity: number;
  freeCashflow: number;
  sector: string;
  industry: string;
  country: string;
  employees: number;
  website: string;
  description: string;
  currency: string;
  exchangeName: string;
  history: { date: string; close: number }[];
}

function fmt(n?: number | null, prefix = "", suffix = "", decimals = 2): string {
  if (n == null || isNaN(n)) return "—";
  return `${prefix}${n.toFixed(decimals)}${suffix}`;
}

function fmtLarge(n?: number | null): string {
  if (n == null) return "—";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

function fmtPct(n?: number | null): string {
  if (n == null || isNaN(n)) return "—";
  return `${(n * 100).toFixed(2)}%`;
}

interface MetricProps {
  label: string;
  value: string;
  sub?: string;
}

function Metric({ label, value, sub }: MetricProps) {
  return (
    <div className="bg-slate-800/50 rounded-xl p-3">
      <p className="text-slate-500 text-xs mb-1">{label}</p>
      <p className="text-white font-semibold text-sm">{value}</p>
      {sub && <p className="text-slate-500 text-xs mt-0.5">{sub}</p>}
    </div>
  );
}

interface StockDetailProps {
  symbol: string;
  onClose: () => void;
}

export default function StockDetail({ symbol, onClose }: StockDetailProps) {
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setData(null);
    setShowFullDesc(false);

    fetch(`/api/quote/${encodeURIComponent(symbol)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) throw new Error(d.error);
        setData(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [symbol]);

  const positive = (data?.regularMarketChangePercent ?? 0) >= 0;

  // 52-week progress bar
  const range52 =
    data && data.fiftyTwoWeekHigh && data.fiftyTwoWeekLow
      ? ((data.regularMarketPrice - data.fiftyTwoWeekLow) /
          (data.fiftyTwoWeekHigh - data.fiftyTwoWeekLow)) *
        100
      : null;

  return (
    <div className="animate-slide-up rounded-2xl border border-slate-700/50 bg-slate-900/80 backdrop-blur overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-6 border-b border-slate-700/40">
        <div className="flex-1">
          {loading ? (
            <div className="space-y-2">
              <div className="h-6 w-32 bg-slate-700 rounded animate-pulse" />
              <div className="h-4 w-48 bg-slate-700/60 rounded animate-pulse" />
            </div>
          ) : data ? (
            <>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-2xl font-bold text-white">{data.symbol}</h2>
                {data.exchangeName && (
                  <span className="text-xs text-slate-400 bg-slate-700/50 px-2 py-0.5 rounded-full">
                    {data.exchangeName}
                  </span>
                )}
                {data.sector && (
                  <span className="text-xs text-blue-300 bg-blue-500/15 px-2 py-0.5 rounded-full">
                    {data.sector}
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-sm mt-0.5">{data.longName}</p>
            </>
          ) : null}
        </div>
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-white transition-colors p-1 ml-4"
        >
          <X size={20} />
        </button>
      </div>

      {error && (
        <div className="p-6 text-red-400 text-sm">
          Failed to load data: {error}
        </div>
      )}

      {loading && (
        <div className="p-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Loading {symbol}...</p>
          </div>
        </div>
      )}

      {data && !loading && (
        <div className="p-6 space-y-6">
          {/* Price block */}
          <div className="flex items-end gap-4 flex-wrap">
            <div>
              <span className="text-5xl font-bold text-white">
                ${data.regularMarketPrice?.toFixed(2)}
              </span>
              <span className="text-slate-400 text-sm ml-2">{data.currency}</span>
            </div>
            <div
              className={clsx(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold",
                positive
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-red-500/15 text-red-400"
              )}
            >
              {positive ? (
                <TrendingUp size={16} />
              ) : (
                <TrendingDown size={16} />
              )}
              {positive ? "+" : ""}
              {data.regularMarketChange?.toFixed(2)} (
              {positive ? "+" : ""}
              {data.regularMarketChangePercent?.toFixed(2)}%)
            </div>
            <p className="text-slate-500 text-xs self-end pb-0.5">
              Prev close ${data.regularMarketPreviousClose?.toFixed(2)}
            </p>
          </div>

          {/* Chart */}
          {data.history && data.history.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  90-Day Price Chart
                </p>
              </div>
              <PriceChart data={data.history} color={positive ? "#22c55e" : "#ef4444"} />
            </div>
          )}

          {/* 52-week range */}
          {range52 != null && (
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>52W Low ${data.fiftyTwoWeekLow?.toFixed(2)}</span>
                <span>52W High ${data.fiftyTwoWeekHigh?.toFixed(2)}</span>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-1.5">
                <div
                  className={clsx(
                    "h-1.5 rounded-full transition-all",
                    positive ? "bg-emerald-400" : "bg-red-400"
                  )}
                  style={{ width: `${Math.min(Math.max(range52, 2), 100)}%` }}
                />
              </div>
              <p className="text-center text-xs text-slate-500 mt-1">
                {range52.toFixed(1)}% above 52W low
              </p>
            </div>
          )}

          {/* Key metrics grid */}
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
              Key Metrics
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              <Metric label="Open" value={fmt(data.regularMarketOpen, "$")} />
              <Metric label="Day High" value={fmt(data.regularMarketDayHigh, "$")} />
              <Metric label="Day Low" value={fmt(data.regularMarketDayLow, "$")} />
              <Metric label="Volume" value={fmtLarge(data.regularMarketVolume)?.replace("$", "")} />
              <Metric label="Market Cap" value={fmtLarge(data.marketCap)} />
              <Metric label="P/E (TTM)" value={fmt(data.trailingPE)} />
              <Metric label="Forward P/E" value={fmt(data.forwardPE)} />
              <Metric label="EPS" value={fmt(data.eps, "$")} />
              <Metric label="Beta" value={fmt(data.beta)} />
              <Metric label="Dividend Yield" value={fmtPct(data.dividendYield)} />
              <Metric label="Gross Margin" value={fmtPct(data.grossMargins)} />
              <Metric label="ROE" value={fmtPct(data.returnOnEquity)} />
              <Metric label="Free Cash Flow" value={fmtLarge(data.freeCashflow)} />
              <Metric label="Rev. Growth" value={fmtPct(data.revenueGrowth)} />
            </div>
          </div>

          {/* Company info */}
          {(data.industry || data.country || data.employees || data.website) && (
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Company Info
              </p>
              <div className="flex flex-wrap gap-3">
                {data.industry && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800/60 px-3 py-1.5 rounded-lg">
                    <Building2 size={12} className="text-slate-500" />
                    {data.industry}
                  </div>
                )}
                {data.country && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800/60 px-3 py-1.5 rounded-lg">
                    <Globe size={12} className="text-slate-500" />
                    {data.country}
                  </div>
                )}
                {data.employees && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800/60 px-3 py-1.5 rounded-lg">
                    <Users size={12} className="text-slate-500" />
                    {data.employees.toLocaleString()} employees
                  </div>
                )}
                {data.website && (
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg hover:bg-blue-500/20 transition-colors"
                  >
                    <ExternalLink size={12} />
                    {data.website.replace(/https?:\/\/(www\.)?/, "")}
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          {data.description && (
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
                About
              </p>
              <div
                className={clsx(
                  "text-slate-400 text-sm leading-relaxed relative overflow-hidden",
                  !showFullDesc && "max-h-20"
                )}
              >
                <p>{data.description}</p>
                {!showFullDesc && (
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-900/80 to-transparent" />
                )}
              </div>
              <button
                onClick={() => setShowFullDesc((v) => !v)}
                className="mt-1 flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                {showFullDesc ? (
                  <>
                    <ChevronUp size={12} /> Show less
                  </>
                ) : (
                  <>
                    <ChevronDown size={12} /> Read more
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
