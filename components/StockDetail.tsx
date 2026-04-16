"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, X, Globe, Users, Building2, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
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

function fmt(n?: number | null, pre = "", suf = "", dec = 2): string {
  if (n == null || isNaN(n)) return "—";
  return `${pre}${n.toFixed(dec)}${suf}`;
}
function fmtLarge(n?: number | null): string {
  if (n == null) return "—";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}
function fmtPct(n?: number | null): string {
  if (n == null || isNaN(n)) return "—";
  return `${(n * 100).toFixed(2)}%`;
}

function MetricCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 border-b border-r border-[#1C1C18]">
      <p
        className="text-[8px] uppercase tracking-[0.2em] text-[#504840] mb-1.5"
        style={{ fontFamily: "var(--font-terminal)" }}
      >
        {label}
      </p>
      <p
        className="text-[13px] text-[#D4A853] tabular-nums font-medium"
        style={{ fontFamily: "var(--font-terminal)" }}
      >
        {value}
      </p>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span
        className="text-[9px] uppercase tracking-[0.25em] text-[#7A6035] font-bold"
        style={{ fontFamily: "var(--font-terminal)" }}
      >
        {children}
      </span>
      <div className="flex-1 h-px bg-[#1C1C18]" />
    </div>
  );
}

interface StockDetailProps {
  symbol: string;
  onClose: () => void;
}

export default function StockDetail({ symbol, onClose }: StockDetailProps) {
  const [data, setData]               = useState<StockData | null>(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => {
    setLoading(true); setError(null); setData(null); setShowFullDesc(false);
    fetch(`/api/quote/${encodeURIComponent(symbol)}`)
      .then((r) => r.json())
      .then((d) => { if (d.error) throw new Error(d.error); setData(d); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [symbol]);

  const positive = (data?.regularMarketChangePercent ?? 0) >= 0;

  const range52 =
    data?.fiftyTwoWeekHigh && data?.fiftyTwoWeekLow
      ? ((data.regularMarketPrice - data.fiftyTwoWeekLow) /
         (data.fiftyTwoWeekHigh - data.fiftyTwoWeekLow)) * 100
      : null;

  return (
    <div className="border border-[#252520] bg-[#0E0E0C] animate-fade-up">
      {/* ── Header bar ── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1C1C18]">
        {loading ? (
          <div className="h-5 w-40 bg-[#1A1A18] animate-pulse" />
        ) : data ? (
          <div className="flex items-center gap-3 flex-wrap">
            <h2
              className="text-[1.8rem] leading-none text-[#E8DCC8]"
              style={{ fontFamily: "var(--font-display)", fontWeight: 400 }}
            >
              {data.symbol}
            </h2>
            {data.exchangeName && (
              <span
                className="text-[9px] text-[#7A6035] border border-[#252520] px-2 py-0.5 tracking-widest uppercase"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {data.exchangeName}
              </span>
            )}
            {data.sector && (
              <span
                className="text-[9px] text-[#B8924A] border border-[#B8924A]/25 bg-[#B8924A]/5 px-2 py-0.5 tracking-widest uppercase"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {data.sector}
              </span>
            )}
            <span
              className="text-[11px] text-[#504840] ml-1"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              {data.longName}
            </span>
          </div>
        ) : null}

        <button
          onClick={onClose}
          className="text-[#504840] hover:text-[#E8DCC8] transition-colors p-1 ml-4"
        >
          <X size={16} />
        </button>
      </div>

      {/* ── Error ── */}
      {error && (
        <div
          className="px-6 py-4 text-[#F87171] text-xs"
          style={{ fontFamily: "var(--font-terminal)" }}
        >
          ERROR: {error}
        </div>
      )}

      {/* ── Loading ── */}
      {loading && (
        <div className="flex items-center justify-center py-16 gap-4">
          <div className="w-5 h-5 border border-[#B8924A] border-t-transparent rounded-full animate-spin" />
          <span
            className="text-[11px] text-[#7A6035] tracking-widest uppercase"
            style={{ fontFamily: "var(--font-terminal)" }}
          >
            Loading {symbol}...
          </span>
        </div>
      )}

      {data && !loading && (
        <div className="p-6 space-y-8">
          {/* ── Price block ── */}
          <div className="flex flex-wrap items-end gap-5">
            <div>
              <p
                className="text-[9px] uppercase tracking-[0.2em] text-[#504840] mb-2"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                Last Price · {data.currency}
              </p>
              <span
                className="text-[3.5rem] leading-none font-semibold tabular-nums text-[#D4A853]"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {data.regularMarketPrice?.toFixed(2)}
              </span>
            </div>

            <div className="pb-1.5">
              <div
                className={clsx(
                  "inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold tabular-nums",
                  positive
                    ? "bg-[rgba(74,222,128,0.08)] text-[#4ADE80] border border-[rgba(74,222,128,0.15)]"
                    : "bg-[rgba(248,113,113,0.08)] text-[#F87171] border border-[rgba(248,113,113,0.15)]"
                )}
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {positive ? "+" : ""}
                {data.regularMarketChange?.toFixed(2)}
                &nbsp;&nbsp;
                {positive ? "+" : ""}
                {data.regularMarketChangePercent?.toFixed(2)}%
              </div>
              <p
                className="text-[10px] text-[#504840] mt-1.5 tabular-nums"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                PREV CLOSE  {data.regularMarketPreviousClose?.toFixed(2)}
              </p>
            </div>
          </div>

          {/* ── Chart ── */}
          {data.history?.length > 0 && (
            <div>
              <SectionLabel>90-Day Price Chart</SectionLabel>
              <PriceChart data={data.history} positive={positive} />
            </div>
          )}

          {/* ── 52-week range ── */}
          {range52 != null && (
            <div>
              <SectionLabel>52-Week Range</SectionLabel>
              <div className="flex justify-between mb-2">
                <span
                  className="text-[10px] text-[#504840] tabular-nums"
                  style={{ fontFamily: "var(--font-terminal)" }}
                >
                  LOW  ${data.fiftyTwoWeekLow?.toFixed(2)}
                </span>
                <span
                  className="text-[10px] text-[#504840] tabular-nums"
                  style={{ fontFamily: "var(--font-terminal)" }}
                >
                  HIGH  ${data.fiftyTwoWeekHigh?.toFixed(2)}
                </span>
              </div>
              <div className="h-1 bg-[#1A1A18] relative">
                <div
                  className={clsx(
                    "absolute left-0 top-0 h-full transition-all",
                    positive ? "bg-[#4ADE80]" : "bg-[#F87171]"
                  )}
                  style={{ width: `${Math.min(Math.max(range52, 1), 100)}%` }}
                />
                {/* Current price marker */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-[#D4A853] rotate-45"
                  style={{ left: `calc(${Math.min(Math.max(range52, 1), 100)}% - 4px)` }}
                />
              </div>
              <p
                className="text-center text-[10px] text-[#504840] mt-2 tabular-nums"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {range52.toFixed(1)}% above 52-week low
              </p>
            </div>
          )}

          {/* ── Key metrics ── */}
          <div>
            <SectionLabel>Key Metrics</SectionLabel>
            {/* Table-style grid with thin borders */}
            <div className="border-t border-l border-[#1C1C18] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              <MetricCell label="Open"         value={fmt(data.regularMarketOpen, "$")} />
              <MetricCell label="Day High"      value={fmt(data.regularMarketDayHigh, "$")} />
              <MetricCell label="Day Low"       value={fmt(data.regularMarketDayLow, "$")} />
              <MetricCell label="Volume"        value={fmtLarge(data.regularMarketVolume)?.replace("$", "")} />
              <MetricCell label="Market Cap"    value={fmtLarge(data.marketCap)} />
              <MetricCell label="P/E (TTM)"     value={fmt(data.trailingPE)} />
              <MetricCell label="Forward P/E"   value={fmt(data.forwardPE)} />
              <MetricCell label="EPS"           value={fmt(data.eps, "$")} />
              <MetricCell label="Beta"          value={fmt(data.beta)} />
              <MetricCell label="Div. Yield"    value={fmtPct(data.dividendYield)} />
              <MetricCell label="Gross Margin"  value={fmtPct(data.grossMargins)} />
              <MetricCell label="ROE"           value={fmtPct(data.returnOnEquity)} />
              <MetricCell label="Free CF"       value={fmtLarge(data.freeCashflow)} />
              <MetricCell label="Rev. Growth"   value={fmtPct(data.revenueGrowth)} />
            </div>
          </div>

          {/* ── Company info ── */}
          {(data.industry || data.country || data.employees || data.website) && (
            <div>
              <SectionLabel>Company Profile</SectionLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  data.industry && { icon: <Building2 size={10} />, text: data.industry },
                  data.country  && { icon: <Globe size={10} />, text: data.country },
                  data.employees && {
                    icon: <Users size={10} />,
                    text: `${data.employees.toLocaleString()} employees`,
                  },
                ]
                  .filter(Boolean)
                  .map((item: any, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 border border-[#252520] px-3 py-1.5 text-[11px] text-[#9A8E7A]"
                      style={{ fontFamily: "var(--font-syne)" }}
                    >
                      <span className="text-[#504840]">{item.icon}</span>
                      {item.text}
                    </div>
                  ))}

                {data.website && (
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 border border-[#B8924A]/30 bg-[#B8924A]/5 px-3 py-1.5 text-[11px] text-[#B8924A] hover:bg-[#B8924A]/10 transition-colors"
                    style={{ fontFamily: "var(--font-syne)" }}
                  >
                    <ExternalLink size={10} />
                    {data.website.replace(/https?:\/\/(www\.)?/, "")}
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ── About ── */}
          {data.description && (
            <div>
              <SectionLabel>About</SectionLabel>
              <div
                className={clsx(
                  "relative overflow-hidden text-[#9A8E7A] text-sm leading-relaxed",
                  !showFullDesc && "max-h-[4.5rem]"
                )}
                style={{ fontFamily: "var(--font-syne)" }}
              >
                {data.description}
                {!showFullDesc && (
                  <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-[#0E0E0C] to-transparent" />
                )}
              </div>
              <button
                onClick={() => setShowFullDesc((v) => !v)}
                className="flex items-center gap-1 mt-2 text-[10px] text-[#7A6035] hover:text-[#B8924A] transition-colors uppercase tracking-widest"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {showFullDesc ? (
                  <><ChevronUp size={10} /> Collapse</>
                ) : (
                  <><ChevronDown size={10} /> Read more</>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
