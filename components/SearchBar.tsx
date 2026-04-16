"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, X } from "lucide-react";
import clsx from "clsx";

interface SearchResult {
  symbol: string;
  shortName: string;
  exchange: string;
  type: string;
}

interface SearchBarProps {
  onSelect: (symbol: string) => void;
}

export default function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery]     = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen]       = useState(false);
  const ref     = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!query.trim()) { setResults([]); setOpen(false); return; }
    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const res  = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
        setOpen(data.length > 0);
      } catch { setResults([]); }
      finally  { setLoading(false); }
    }, 300);
  }, [query]);

  const handleSelect = (symbol: string) => {
    setQuery(""); setOpen(false); setResults([]);
    onSelect(symbol);
  };

  return (
    <div ref={ref} className="relative w-full max-w-2xl mx-auto">
      {/* Input wrapper */}
      <div
        className={clsx(
          "flex items-stretch border bg-[#0D0D0B]",
          "transition-all duration-200",
          open
            ? "border-[#B8924A]/60 border-b-transparent"
            : "border-[#252520] focus-within:border-[#B8924A]/50"
        )}
      >
        {/* Left glyph */}
        <div className="flex items-center justify-center w-12 border-r border-[#1C1C18] shrink-0">
          {loading ? (
            <Loader2 size={13} className="text-[#B8924A] animate-spin" />
          ) : (
            <svg
              width="14" height="14" viewBox="0 0 14 14" fill="none"
              aria-hidden="true"
            >
              <circle cx="5.5" cy="5.5" r="4" stroke="#7A6035" strokeWidth="1.4" />
              <path d="M9 9L12.5 12.5" stroke="#7A6035" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          )}
        </div>

        {/* Text input */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search any stock — AAPL, Toyota, SAP, Alibaba, Tata..."
          className={clsx(
            "flex-1 bg-transparent py-4 px-4",
            "text-[#E8DCC8] placeholder-[#504840]",
            "text-sm focus:outline-none"
          )}
          style={{ fontFamily: "var(--font-terminal)" }}
        />

        {/* Clear */}
        {query && (
          <button
            onClick={() => { setQuery(""); setResults([]); setOpen(false); }}
            className="flex items-center justify-center w-10 text-[#504840] hover:text-[#9A8E7A] transition-colors shrink-0"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {open && results.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 bg-[#0D0D0B] border border-[#B8924A]/60 border-t-0 z-50 animate-fade-in"
        >
          {/* Thin gold top rule */}
          <div className="h-px bg-[#B8924A]/20 mx-4" />

          {results.map((r, i) => (
            <button
              key={r.symbol}
              onClick={() => handleSelect(r.symbol)}
              className={clsx(
                "w-full flex items-center justify-between px-4 py-3",
                "hover:bg-[#1A1A18] transition-colors text-left",
                i > 0 && "border-t border-[#1A1A18]"
              )}
            >
              <div className="flex items-center gap-3">
                {/* Symbol monogram */}
                <div className="w-7 h-7 border border-[#2A2A24] flex items-center justify-center shrink-0">
                  <span
                    className="text-[9px] font-bold text-[#B8924A]"
                    style={{ fontFamily: "var(--font-terminal)" }}
                  >
                    {r.symbol.slice(0, 3)}
                  </span>
                </div>
                <div>
                  <p
                    className="text-[13px] font-semibold text-[#E8DCC8]"
                    style={{ fontFamily: "var(--font-terminal)" }}
                  >
                    {r.symbol}
                  </p>
                  <p
                    className="text-[11px] text-[#706858] truncate max-w-[260px]"
                    style={{ fontFamily: "var(--font-syne)" }}
                  >
                    {r.shortName}
                  </p>
                </div>
              </div>

              {/* Exchange badge */}
              <span
                className="text-[9px] text-[#7A6035] border border-[#252520] px-2 py-0.5 shrink-0 ml-2"
                style={{ fontFamily: "var(--font-terminal)" }}
              >
                {r.exchange}
              </span>
            </button>
          ))}

          {/* Bottom glyph */}
          <div className="flex items-center justify-center py-1.5 border-t border-[#1A1A18]">
            <span
              className="text-[9px] text-[#3A3A34] tracking-widest uppercase"
              style={{ fontFamily: "var(--font-terminal)" }}
            >
              powered by yahoo finance
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
