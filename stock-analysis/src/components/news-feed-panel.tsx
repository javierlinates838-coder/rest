"use client";

import Link from "next/link";
import { NewsFilters, SentimentTimeline } from "@/components/stock-detail";
import { IconBullish, IconBearish, IconNews } from "@/components/icons";
import type { StockNewsItem } from "@/services/stock-news";

interface NewsFeedPanelProps {
  newsItems: StockNewsItem[];
  newsSource: string;
  newsFilter: string;
  onFilterChange: (filter: string) => void;
  symbolLabel: string;
  textQuery?: string;
  showSymbolLink?: boolean;
}

function groupNewsByTime(items: StockNewsItem[]) {
  const now = Date.now();
  const groups: { label: string; items: StockNewsItem[] }[] = [
    { label: "Last Hour", items: [] },
    { label: "Today", items: [] },
    { label: "This Week", items: [] },
    { label: "Earlier", items: [] },
  ];
  for (const item of items) {
    const ageMs = now - new Date(item.publishedAt).getTime();
    if (ageMs < 3600000) groups[0].items.push(item);
    else if (ageMs < 86400000) groups[1].items.push(item);
    else if (ageMs < 604800000) groups[2].items.push(item);
    else groups[3].items.push(item);
  }
  return groups;
}

export function NewsFeedPanel({
  newsItems,
  newsSource,
  newsFilter,
  onFilterChange,
  symbolLabel,
  textQuery = "",
  showSymbolLink = false,
}: NewsFeedPanelProps) {
  const query = textQuery.trim().toLowerCase();
  const sentimentFiltered =
    newsFilter === "all" ? newsItems : newsItems.filter((n) => n.sentiment === newsFilter);
  const filteredNews = query
    ? sentimentFiltered.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.summary.toLowerCase().includes(query) ||
          n.source.toLowerCase().includes(query)
      )
    : sentimentFiltered;

  const counts = {
    all: newsItems.length,
    positive: newsItems.filter((n) => n.sentiment === "positive").length,
    negative: newsItems.filter((n) => n.sentiment === "negative").length,
    neutral: newsItems.filter((n) => n.sentiment === "neutral").length,
  };

  const groups = groupNewsByTime(filteredNews);
  const sources = Array.from(new Set(newsItems.map((n) => n.source))).slice(0, 8);
  const positivePct = counts.all > 0 ? Math.round((counts.positive / counts.all) * 100) : 0;
  const negativePct = counts.all > 0 ? Math.round((counts.negative / counts.all) * 100) : 0;
  const neutralPct = 100 - positivePct - negativePct;

  return (
    <div className="space-y-5 animate-fadeIn">
      {newsSource === "generated" && (
        <div className="glass-card rounded-xl px-4 py-3 border border-amber-500/20 bg-amber-500/5 text-[12px] text-amber-200/90">
          Headlines are illustrative samples — connect live news providers for real articles.
        </div>
      )}

      <div className="glass-card rounded-2xl p-6 glow-border">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <div className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase mb-1">
              {symbolLabel === "MARKET" ? "Top business stories" : "Ticker feed"}
            </div>
            <h2 className="text-[22px] font-semibold text-white tracking-tight">
              {symbolLabel === "MARKET" ? "Market News" : symbolLabel}
            </h2>
          </div>
          {showSymbolLink && symbolLabel !== "MARKET" && (
            <Link
              href={`/stock/${symbolLabel}`}
              className="text-[12px] font-medium text-pink-400 hover:text-pink-300 pressable"
            >
              Open stock page →
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase mb-2">
              News Sentiment
            </div>
            <div className="text-[36px] font-semibold text-white tracking-tight">{newsItems.length}</div>
            <div className="text-[11px] text-zinc-500 font-light">stories analyzed</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase mb-2">
              Bull / Bear Ratio
            </div>
            <div className="flex h-3 rounded-full overflow-hidden mb-2">
              <div className="bg-emerald-500/80 transition-all duration-1000" style={{ width: `${positivePct}%` }} />
              <div className="bg-zinc-500/80 transition-all duration-1000" style={{ width: `${neutralPct}%` }} />
              <div className="bg-red-500/80 transition-all duration-1000" style={{ width: `${negativePct}%` }} />
            </div>
            <div className="flex justify-between text-[10px] font-medium">
              <span className="text-emerald-400">{positivePct}% bullish</span>
              <span className="text-zinc-500">{neutralPct}% neutral</span>
              <span className="text-red-400">{negativePct}% bearish</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase mb-2">
              Source Diversity
            </div>
            <div className="flex flex-wrap gap-1">
              {sources.map((src) => (
                <span
                  key={src}
                  className="text-[9px] font-medium px-2 py-0.5 bg-zinc-800/60 text-zinc-400 rounded-md tracking-wide"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <SentimentTimeline items={newsItems} />

      <div className="flex justify-between items-center flex-wrap gap-3">
        <NewsFilters activeFilter={newsFilter} onFilter={onFilterChange} counts={counts} />
        <div className="text-[10px] text-zinc-500 tracking-wide">
          Showing {filteredNews.length} of {newsItems.length} articles
          {query ? ` · “${textQuery.trim()}”` : ""}
        </div>
      </div>

      {filteredNews.length === 0 ? (
        <div className="glass-card rounded-2xl p-14 text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-pink-500/15 blur-2xl rounded-full" />
              <div className="relative w-16 h-16 rounded-2xl bg-pink-500/8 border border-pink-500/15 flex items-center justify-center text-pink-400">
                <IconNews size={28} />
              </div>
            </div>
          </div>
          <h3 className="text-[16px] font-semibold text-white tracking-tight mb-2">No news found</h3>
          <p className="text-[12px] text-zinc-500 font-light max-w-md mx-auto leading-relaxed">
            {newsItems.length === 0
              ? `We couldn't find recent headlines for ${symbolLabel === "MARKET" ? "the market" : symbolLabel}. Try another ticker or check back later.`
              : query
                ? `Nothing matches “${textQuery.trim()}”. Try a shorter phrase or clear the search.`
                : `No ${newsFilter} articles match. Try another filter.`}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) =>
            group.items.length === 0 ? null : (
              <div key={group.label}>
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-[12px] font-semibold text-zinc-400 tracking-wider uppercase">
                    {group.label}
                  </h3>
                  <div className="flex-1 h-px bg-white/[0.04]" />
                  <span className="text-[10px] text-zinc-600">
                    {group.items.length} {group.items.length === 1 ? "article" : "articles"}
                  </span>
                </div>
                <div className="space-y-3">
                  {group.items.map((item, i) => {
                    const ageMs = Date.now() - new Date(item.publishedAt).getTime();
                    const ageStr =
                      ageMs < 3600000
                        ? `${Math.floor(ageMs / 60000)}m ago`
                        : ageMs < 86400000
                          ? `${Math.floor(ageMs / 3600000)}h ago`
                          : ageMs < 604800000
                            ? `${Math.floor(ageMs / 86400000)}d ago`
                            : new Date(item.publishedAt).toLocaleDateString();
                    const hasLink = Boolean(item.url && item.url !== "#");
                    const cardClass = `glass-card rounded-2xl p-5 transition-all block animate-fadeInUp stagger-${Math.min(i + 1, 8)} ${
                      hasLink ? "hover:glow-border cursor-pointer" : ""
                    } ${
                      item.sentiment === "positive"
                        ? "hover:border-emerald-500/20"
                        : item.sentiment === "negative"
                          ? "hover:border-red-500/20"
                          : ""
                    }`;
                    const inner = (
                      <div className="flex gap-4">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            width={96}
                            height={96}
                            className="w-24 h-24 rounded-xl object-cover flex-shrink-0 bg-zinc-800"
                          />
                        ) : (
                          <div
                            className={`w-24 h-24 rounded-xl flex-shrink-0 flex items-center justify-center relative overflow-hidden ${
                              item.sentiment === "positive"
                                ? "bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 text-emerald-400"
                                : item.sentiment === "negative"
                                  ? "bg-gradient-to-br from-red-500/10 to-red-500/5 text-red-400"
                                  : "bg-gradient-to-br from-zinc-800/60 to-zinc-800/30 text-zinc-500"
                            }`}
                          >
                            {item.sentiment === "positive" ? (
                              <IconBullish size={28} />
                            ) : item.sentiment === "negative" ? (
                              <IconBearish size={28} />
                            ) : (
                              <IconNews size={28} />
                            )}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2 gap-3 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded ${
                                  item.sentiment === "positive"
                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                                    : item.sentiment === "negative"
                                      ? "bg-red-500/15 text-red-400 border border-red-500/20"
                                      : "bg-zinc-500/15 text-zinc-400 border border-zinc-500/20"
                                }`}
                              >
                                {item.sentiment === "positive"
                                  ? "↑ Bullish"
                                  : item.sentiment === "negative"
                                    ? "↓ Bearish"
                                    : "Neutral"}
                              </span>
                              <span className="text-[10px] text-zinc-600">{item.source}</span>
                              {(item.source === "Illustrative" || newsSource === "generated") && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300/90 border border-amber-500/20">
                                  Sample
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-zinc-600 font-medium tabular-nums">{ageStr}</span>
                          </div>
                          <h4 className="text-[14px] text-white font-semibold mb-2 tracking-tight leading-snug">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-zinc-500 leading-relaxed font-light line-clamp-2">
                            {item.summary}
                          </p>
                          {item.url && item.url !== "#" && (
                            <div className="mt-2 flex items-center gap-1 text-[10px] text-pink-400 hover:text-pink-300">
                              <span>Read full article</span>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                    return hasLink ? (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cardClass}
                      >
                        {inner}
                      </a>
                    ) : (
                      <div key={item.id} className={cardClass}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
