"use client";

import { TrendingUp, TrendingDown, BarChart2 } from "lucide-react";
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

function formatLargeNumber(n?: number): string {
  if (n == null) return "—";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

function formatVolume(n?: number): string {
  if (n == null) return "—";
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return n.toString();
}

const RANK_LABELS = ["#1 Hot", "#2 Hot", "#3 Hot"];
const RANK_COLORS = [
  "from-orange-500/20 to-orange-500/5 border-orange-500/30",
  "from-purple-500/20 to-purple-500/5 border-purple-500/30",
  "from-blue-500/20 to-blue-500/5 border-blue-500/30",
];
const RANK_BADGE = ["bg-orange-500/20 text-orange-300", "bg-purple-500/20 text-purple-300", "bg-blue-500/20 text-blue-300"];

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
        "relative w-full text-left rounded-2xl border bg-gradient-to-b p-5 transition-all duration-200",
        "hover:scale-[1.02] hover:shadow-2xl cursor-pointer",
        RANK_COLORS[rank],
        isActive && "ring-2 ring-white/20 scale-[1.02]"
      )}
    >
      {/* Rank badge */}
      <span
        className={clsx(
          "absolute top-4 right-4 text-xs font-bold px-2 py-0.5 rounded-full",
          RANK_BADGE[rank]
        )}
      >
        {RANK_LABELS[rank]}
      </span>

      {/* Symbol + name */}
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-slate-700/60 flex items-center justify-center text-xs font-bold text-slate-200">
            {symbol.slice(0, 2)}
          </div>
          <div>
            <p className="font-bold text-white text-base leading-tight">{symbol}</p>
            <p className="text-slate-400 text-xs truncate max-w-[140px]">{shortName}</p>
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="mb-2">
        <span className="text-2xl font-bold text-white">
          ${price != null ? price.toFixed(2) : "—"}
        </span>
      </div>

      {/* Change */}
      <div className="flex items-center gap-1.5 mb-3">
        {positive ? (
          <TrendingUp size={14} className="text-emerald-400" />
        ) : (
          <TrendingDown size={14} className="text-red-400" />
        )}
        <span
          className={clsx(
            "text-sm font-semibold",
            positive ? "text-emerald-400" : "text-red-400"
          )}
        >
          {positive ? "+" : ""}
          {change?.toFixed(2)} ({positive ? "+" : ""}
          {changePercent?.toFixed(2)}%)
        </span>
      </div>

      {/* Sparkline */}
      {sparkline.length > 0 && (
        <div className="mb-3 -mx-1">
          <Sparkline data={sparkline} positive={positive} />
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
        <div>
          <p className="text-slate-500 text-xs flex items-center gap-1">
            <BarChart2 size={10} /> Volume
          </p>
          <p className="text-slate-200 text-xs font-semibold">{formatVolume(volume)}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Mkt Cap</p>
          <p className="text-slate-200 text-xs font-semibold">{formatLargeNumber(marketCap)}</p>
        </div>
      </div>
    </button>
  );
}
