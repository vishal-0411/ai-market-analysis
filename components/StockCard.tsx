"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import Sparkline from "./Sparkline";
import clsx from "clsx";

interface StockCardProps {
  symbol: string;
  shortName: string;
  price?: number;
  change?: number;
  changePercent?: number;
  volume?: number;
  marketCap?: number;
  sparkline?: { close: number }[];
  rank: number;
  onClick: () => void;
  isActive: boolean;
}

function fmtLarge(n?: number): string {
  if (n == null) return "—";
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  return n.toLocaleString();
}

const RANK_LABELS = ["LEADER", "RUNNER", "CONTENDER"];
const RANK_NUMS   = ["01", "02", "03"];

export default function StockCard({
  symbol,
  shortName,
  price,
  change,
  changePercent,
  volume,
  marketCap,
  sparkline = [],
  rank,
  onClick,
  isActive,
}: StockCardProps) {
  const positive = (changePercent ?? 0) >= 0;

  return (
    <button
      onClick={onClick}
      className={clsx(
        "group relative w-full text-left overflow-hidden",
        "bg-[#111110] border border-[#252520]",
        "transition-all duration-300 ease-out",
        "hover:border-[#B8924A]/50 hover:bg-[#141412]",
        "animate-fade-up",
        isActive && "border-[#B8924A]/70 bg-[#141412] shadow-[0_0_40px_-8px_rgba(184,146,74,0.15)]"
      )}
      style={{ animationDelay: `${rank * 120}ms` }}
    >
      {/* Gold left accent */}
      <div
        className={clsx(
          "absolute left-0 top-0 bottom-0 w-[2px]",
          "transition-opacity duration-300",
          isActive ? "opacity-100" : "opacity-40 group-hover:opacity-80"
        )}
        style={{ background: "linear-gradient(to bottom, transparent, #B8924A, transparent)" }}
      />

      {/* Ghost rank number */}
      <div
        className="absolute -top-2 right-3 select-none pointer-events-none font-display font-light"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "100px",
          lineHeight: 1,
          color: "#B8924A",
          opacity: 0.05,
        }}
      >
        {RANK_NUMS[rank]}
      </div>

      <div className="relative p-5 pl-6">
        {/* Rank label */}
        <div className="flex items-center gap-2 mb-4">
          <span
            className="text-[9px] font-bold tracking-[0.25em] text-[#7A6035]"
            style={{ fontFamily: "var(--font-terminal)" }}
          >
            {RANK_NUMS[rank]} — {RANK_LABELS[rank]}
          </span>
        </div>

        {/* Symbol */}
        <h3
          className="font-display text-[2.4rem] leading-none text-[#E8DCC8] mb-0.5"
          style={{ fontFamily: "var(--font-display)", fontWeight: 400 }}
        >
          {symbol}
        </h3>
        <p className="text-[11px] text-[#706858] mb-4 truncate max-w-[200px]"
           style={{ fontFamily: "var(--font-syne)" }}>
          {shortName}
        </p>

        {/* Price */}
        <div
          className="text-[2rem] font-semibold text-[#D4A853] tabular-nums leading-none mb-3"
          style={{ fontFamily: "var(--font-terminal)" }}
        >
          ${price != null ? price.toFixed(2) : "—"}
        </div>

        {/* Change pill */}
        <div
          className={clsx(
            "inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold tabular-nums mb-5",
            positive
              ? "bg-[rgba(74,222,128,0.08)] text-[#4ADE80] border border-[rgba(74,222,128,0.15)]"
              : "bg-[rgba(248,113,113,0.08)] text-[#F87171] border border-[rgba(248,113,113,0.15)]"
          )}
          style={{ fontFamily: "var(--font-terminal)" }}
        >
          {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          {positive ? "+" : ""}
          {change?.toFixed(2)} &nbsp;
          {positive ? "+" : ""}
          {changePercent?.toFixed(2)}%
        </div>

        {/* Sparkline */}
        {sparkline.length > 0 && (
          <div className="-mx-1 mb-4">
            <Sparkline data={sparkline} positive={positive} />
          </div>
        )}

        {/* Divider */}
        <div className="rule-dim mb-3" />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Volume", value: fmtLarge(volume) },
            { label: "Mkt Cap", value: `$${fmtLarge(marketCap)}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <p
                className="text-[9px] uppercase tracking-[0.2em] text-[#504840] mb-1"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {label}
              </p>
              <p
                className="text-[12px] text-[#9A8E7A] tabular-nums"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </button>
  );
}
