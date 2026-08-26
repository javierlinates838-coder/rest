"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { NewsFeedPanel } from "@/components/news-feed-panel";
import { ProSectionHeader } from "@/components/pro-section-header";
import { TERMS } from "@/lib/brand";
import { HUB_QUICK_PICKS } from "@/lib/hub-symbols";
import { dedupeBySymbol } from "@/lib/dedupe-by-symbol";
import type { StockNewsItem } from "@/services/stock-news";

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
}

export function NewsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const symbolParam = (searchParams.get("symbol") || "MARKET").toUpperCase();
  const isMarket = symbolParam === "MARKET";

  const [symbol, setSymbol] = useState(symbolParam);
  const [companyName, setCompanyName] = useState<string | undefined>();
  const [newsItems, setNewsItems] = useState<StockNewsItem[]>([]);
  const [newsSource, setNewsSource] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [newsFilter, setNewsFilter] = useState("all");
  const [headlineQuery, setHeadlineQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tickerQuery, setTickerQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);
  const searchRequestId = useRef(0);

  useEffect(() => {
    setSymbol(symbolParam);
    setNewsFilter("all");
    setHeadlineQuery("");
  }, [symbolParam]);

  const loadNews = useCallback(async (sym: string, name?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (sym === "MARKET") {
        params.set("mode", "market");
      } else {
        params.set("symbol", sym);
        if (name) params.set("name", name);
      }
      const res = await fetch(`/api/news?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load news");
      setNewsItems(data.news || []);
      setNewsSource(data.source || "");
      setSourceLabel(data.sourceLabel || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load news");
      setNewsItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews(symbol, companyName);
  }, [symbol, companyName, loadNews]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, []);

  const navigateSymbol = (sym: string, name?: string) => {
    setShowResults(false);
    setTickerQuery("");
    if (sym === "MARKET") {
      router.push("/news");
      return;
    }
    setCompanyName(name);
    router.push(`/news?symbol=${sym}`);
  };

  const handleTickerSearchChange = (value: string) => {
    setTickerQuery(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (value.trim().length >= 1) {
      const reqId = ++searchRequestId.current;
      searchTimeout.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(value.trim())}`);
          const data = await res.json();
          if (reqId !== searchRequestId.current) return;
          setSearchResults(dedupeBySymbol(data.results || []));
          setShowResults(true);
        } catch {
          if (reqId !== searchRequestId.current) return;
          setSearchResults([]);
        }
      }, 300);
    } else {
      searchRequestId.current += 1;
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleTickerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = tickerQuery.trim().toUpperCase();
    if (!sym) return;
    const match = searchResults.find((r) => r.symbol === sym);
    navigateSymbol(sym, match?.name);
  };

  const displayLabel = isMarket ? "MARKET" : symbol;

  return (
    <div className="page-shell page-shell-wide">
      <ProSectionHeader
        title={TERMS.news}
        subtitle="Business headlines and ticker feeds. Search a symbol, filter by tone, see what's up."
        badge="LIVE"
        action={
          !isMarket ? (
            <button
              type="button"
              onClick={() => navigateSymbol("MARKET")}
              className="command-status-cta pressable"
            >
              Market news
            </button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-6 mb-8 items-start">
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div ref={searchRef} className="relative">
            <label
              htmlFor="ticker-search"
              className="block text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mb-2"
            >
              Find a ticker
            </label>
            <form onSubmit={handleTickerSubmit}>
              <div className="flex items-center gap-2 rounded-xl border border-pink-500/20 bg-zinc-950/80 px-3 focus-within:border-pink-500/45 focus-within:ring-2 focus-within:ring-pink-500/15 transition-all">
                <svg className="w-4 h-4 shrink-0 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  id="ticker-search"
                  type="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={tickerQuery}
                  onChange={(e) => handleTickerSearchChange(e.target.value)}
                  onFocus={() => tickerQuery.length > 0 && searchResults.length > 0 && setShowResults(true)}
                  placeholder="Ticker or company…"
                  className="flex-1 min-w-0 bg-transparent py-3 text-[14px] font-medium text-white placeholder:text-zinc-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-primary pressable shrink-0 my-1.5 px-3.5 py-1.5 rounded-lg text-[11px] font-bold tracking-wide"
                >
                  Load
                </button>
              </div>
            </form>
            {showResults && searchResults.length > 0 && (
              <div className="absolute top-full mt-2 w-full ultra-card rounded-xl overflow-hidden z-[40] animate-fadeIn shadow-2xl">
                {searchResults.slice(0, 8).map((r) => (
                  <button
                    key={r.symbol}
                    type="button"
                    onClick={() => navigateSymbol(r.symbol, r.name)}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-zinc-800/50 transition-colors text-left"
                  >
                    <div className="min-w-0">
                      <span className="text-[13px] font-semibold text-white">{r.symbol}</span>
                      <span className="text-[11px] text-zinc-500 ml-2.5">{r.name}</span>
                    </div>
                    <span className="text-[10px] text-zinc-600 shrink-0">{r.exchange}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="headline-search"
              className="block text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mb-2"
            >
              Filter headlines
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M6 9h12M9 14h6M11 19h2" />
                </svg>
              </div>
              <input
                id="headline-search"
                type="search"
                value={headlineQuery}
                onChange={(e) => setHeadlineQuery(e.target.value)}
                placeholder="Keywords in title or summary…"
                className="w-full rounded-xl border border-white/[0.08] bg-zinc-950/70 py-3 pl-10 pr-4 text-[14px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-pink-500/40 focus:ring-2 focus:ring-pink-500/15 transition-all"
              />
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <p className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mb-3">Quick feeds</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateSymbol("MARKET")}
                className={`quick-pick-chip ${isMarket ? "ring-1 ring-pink-500/50 text-pink-200" : ""}`}
              >
                Market
              </button>
              {HUB_QUICK_PICKS.slice(0, 11).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => navigateSymbol(sym)}
                  className={`quick-pick-chip ${symbol === sym ? "ring-1 ring-pink-500/50 text-pink-200" : ""}`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {sourceLabel && !loading && (
            <p className="text-[11px] text-zinc-500 font-mono px-1">Source · {sourceLabel}</p>
          )}
        </aside>

        <div className="min-w-0">
          {loading ? (
            <NewsFeedSkeleton label={isMarket ? "market news" : `${symbol} headlines`} />
          ) : error ? (
            <div className="glass-card rounded-2xl p-10 text-center border border-red-500/20">
              <p className="text-red-400 text-sm mb-4">{error}</p>
              <button
                type="button"
                onClick={() => void loadNews(symbol, companyName)}
                className="command-status-cta pressable"
              >
                Retry
              </button>
            </div>
          ) : (
            <NewsFeedPanel
              newsItems={newsItems}
              newsSource={newsSource}
              newsFilter={newsFilter}
              onFilterChange={setNewsFilter}
              symbolLabel={displayLabel}
              textQuery={headlineQuery}
              showSymbolLink
            />
          )}
        </div>
      </div>
    </div>
  );
}

function NewsFeedSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-5" aria-label={`Loading ${label}`} role="status">
      <div className="glass-card rounded-2xl p-6">
        <div className="h-3 w-24 rounded bg-zinc-800/80 animate-pulse mb-3" />
        <div className="h-7 w-40 rounded bg-zinc-800/80 animate-pulse mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-2.5 w-20 rounded bg-zinc-800/70 animate-pulse" />
              <div className="h-5 w-28 rounded bg-zinc-800/70 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="glass-card rounded-2xl p-5 flex gap-4">
          <div className="w-24 h-24 rounded-xl bg-zinc-800/70 animate-pulse shrink-0" />
          <div className="flex-1 space-y-2.5 py-1">
            <div className="h-3 w-32 rounded bg-zinc-800/70 animate-pulse" />
            <div className="h-4 w-full max-w-md rounded bg-zinc-800/70 animate-pulse" />
            <div className="h-3 w-full max-w-sm rounded bg-zinc-800/60 animate-pulse" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading {label}…</span>
    </div>
  );
}
