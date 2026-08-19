"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PremiumSearch } from "@/components/premium-search";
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
    if (value.length >= 1) {
      const reqId = ++searchRequestId.current;
      searchTimeout.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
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
    navigateSymbol(sym);
  };

  const handleSymbolPick = (sym: string) => {
    const match = searchResults.find((r) => r.symbol === sym);
    navigateSymbol(sym, match?.name);
  };

  const displayLabel = isMarket ? "MARKET" : symbol;

  return (
    <div className="page-shell page-shell-wide">
      <ProSectionHeader
        title={TERMS.signalWire}
        subtitle="Business headlines and ticker-specific feeds. Search a symbol, filter by tone, scan the wire."
        badge="NEWS"
        action={
          !isMarket ? (
            <button
              type="button"
              onClick={() => navigateSymbol("MARKET")}
              className="command-status-cta pressable text-zinc-400"
            >
              Market wire
            </button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 mb-8">
        <div className="space-y-4">
          <div ref={searchRef}>
            <label className="block text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mb-2">
              Find ticker
            </label>
            <PremiumSearch
              searchQuery={tickerQuery}
              searchResults={searchResults}
              showResults={showResults}
              onQueryChange={handleTickerSearchChange}
              onSubmit={handleTickerSubmit}
              onCloseResults={() => setShowResults(false)}
              onOpenResults={() => tickerQuery.length > 0 && searchResults.length > 0 && setShowResults(true)}
              onSymbolPick={handleSymbolPick}
              quickPicks={[...HUB_QUICK_PICKS.slice(0, 8)]}
              placeholder="Search ticker or company…"
              submitLabel="Load feed"
            />
          </div>

          <div>
            <label htmlFor="headline-search" className="block text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mb-2">
              Filter headlines
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-400/80">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                id="headline-search"
                type="search"
                value={headlineQuery}
                onChange={(e) => setHeadlineQuery(e.target.value)}
                placeholder="Keywords in title or summary…"
                className="w-full rounded-xl border border-white/[0.08] bg-zinc-950/70 py-3 pl-10 pr-4 text-[14px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-pink-500/40 focus:ring-2 focus:ring-pink-500/15"
              />
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <p className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mb-3">Quick feeds</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateSymbol("MARKET")}
                className={`quick-pick-chip ${isMarket ? "ring-1 ring-pink-500/40" : ""}`}
              >
                Market
              </button>
              {HUB_QUICK_PICKS.slice(0, 10).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => navigateSymbol(sym)}
                  className={`quick-pick-chip ${symbol === sym ? "ring-1 ring-pink-500/40" : ""}`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {sourceLabel && (
            <p className="text-[11px] text-zinc-500 font-mono">
              Source · {sourceLabel}
            </p>
          )}
        </div>

        <div className="min-w-0">
          {loading ? (
            <div className="glass-card rounded-2xl p-12 text-center text-zinc-500 text-sm animate-pulse">
              Loading {isMarket ? "market wire" : `${symbol} headlines`}…
            </div>
          ) : error ? (
            <div className="glass-card rounded-2xl p-8 text-center border border-red-500/20">
              <p className="text-red-400 text-sm mb-3">{error}</p>
              <button type="button" onClick={() => void loadNews(symbol, companyName)} className="btn-secondary pressable text-sm">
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
