"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X, Loader2 } from "lucide-react";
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
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!query.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
        setOpen(data.length > 0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }, [query]);

  const handleSelect = (symbol: string) => {
    setQuery("");
    setOpen(false);
    setResults([]);
    onSelect(symbol);
  };

  return (
    <div ref={ref} className="relative w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <div className="absolute left-4 text-slate-400">
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Search size={18} />
          )}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search any stock worldwide... e.g. Apple, TSLA, Toyota"
          className={clsx(
            "w-full bg-slate-800/60 backdrop-blur border border-slate-700/60",
            "rounded-2xl py-4 pl-12 pr-12 text-white placeholder-slate-500",
            "focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30",
            "transition-all duration-200 text-sm"
          )}
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setResults([]); setOpen(false); }}
            className="absolute right-4 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-slate-800 border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in">
          {results.map((r, i) => (
            <button
              key={r.symbol}
              onClick={() => handleSelect(r.symbol)}
              className={clsx(
                "w-full flex items-center justify-between px-4 py-3 hover:bg-slate-700/60 transition-colors text-left",
                i !== 0 && "border-t border-slate-700/40"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-200">
                  {r.symbol.slice(0, 2)}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{r.symbol}</p>
                  <p className="text-slate-400 text-xs truncate max-w-[280px]">{r.shortName}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-0.5 rounded-full">
                  {r.exchange}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
