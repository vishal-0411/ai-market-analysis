"use client";

interface TickerStock {
  symbol: string;
  price?: number;
  changePercent?: number;
}

interface TickerTapeProps {
  stocks: TickerStock[];
}

export default function TickerTape({ stocks }: TickerTapeProps) {
  if (!stocks.length) return <div className="h-8 bg-[#0C0C0A] border-b border-[#1C1C18]" />;

  // Repeat enough times so the track is always wider than 2× screen
  const items = Array.from({ length: 12 }, () => stocks).flat();

  return (
    <div className="h-8 bg-[#0C0C0A] border-b border-[#1C1C18] overflow-hidden flex items-center">
      {/* "LIVE" badge */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 h-full border-r border-[#252520] bg-[#B8924A]/5">
        <span className="live-dot" />
        <span
          className="text-[10px] font-bold tracking-[0.22em] text-[#B8924A] uppercase"
          style={{ fontFamily: "var(--font-syne)" }}
        >
          Live
        </span>
      </div>

      {/* Scrolling strip */}
      <div className="overflow-hidden flex-1 relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#0C0C0A] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0C0C0A] to-transparent z-10 pointer-events-none" />

        <div className="ticker-track">
          {items.map((item, i) => {
            const up = (item.changePercent ?? 0) >= 0;
            return (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-5"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                <span className="text-[11px] font-semibold text-[#B8924A] tracking-wider">
                  {item.symbol}
                </span>
                <span className="text-[11px] text-[#E8DCC8] tabular-nums">
                  ${item.price?.toFixed(2) ?? "—"}
                </span>
                <span
                  className={`text-[10px] font-medium tabular-nums ${
                    up ? "text-[#4ADE80]" : "text-[#F87171]"
                  }`}
                >
                  {up ? "▲" : "▼"}
                  {Math.abs(item.changePercent ?? 0).toFixed(2)}%
                </span>
                <span className="text-[#2A2A24] text-xs select-none">╱</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
