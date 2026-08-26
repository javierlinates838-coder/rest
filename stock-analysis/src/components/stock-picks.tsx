"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { StockLogo } from "@/components/stock-logo";
import { formatCurrency, formatPercent, getSignalBg, getSignalColor } from "@/lib/utils";
import { ProSectionHeader } from "@/components/pro-section-header";
import { TERMS } from "@/lib/brand";

interface StockPick {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  signal: string;
  confidence: number;
  riskGrade: string;
  score: number;
  reason: string;
  category: string;
}

interface RecommendationsData {
  topBuys: StockPick[];
  qualityPicks: StockPick[];
  momentumPicks: StockPick[];
  updatedAt: string;
}

const RANK_STYLES = [
  {
    badge: "bg-gradient-to-br from-pink-400 to-pink-600 text-white shadow-[0_4px_16px_rgba(236,72,153,0.45)]",
    card: "buy-now-card buy-now-card--first",
    label: "Top pick",
  },
  {
    badge: "bg-gradient-to-br from-zinc-300 to-zinc-500 text-zinc-900",
    card: "buy-now-card",
    label: "Runner-up",
  },
  {
    badge: "bg-gradient-to-br from-amber-500 to-amber-700 text-white",
    card: "buy-now-card",
    label: "Third",
  },
];

function BuyNowCard({
  pick,
  rank,
  onSelect,
}: {
  pick: StockPick;
  rank: number;
  onSelect: (s: string) => void;
}) {
  const style = RANK_STYLES[rank] ?? RANK_STYLES[2];
  return (
    <button
      type="button"
      onClick={() => onSelect(pick.symbol)}
      className={`${style.card} pressable text-left w-full rounded-2xl p-5 flex flex-col gap-4`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-[14px] font-extrabold ${style.badge}`}
          >
            {rank + 1}
          </span>
          <StockLogo symbol={pick.symbol} size={40} />
          <div className="min-w-0">
            <div className="text-[16px] font-bold text-white tracking-tight leading-tight">
              {pick.symbol}
            </div>
            <div className="text-[11px] text-zinc-500 truncate max-w-[140px]">{pick.name}</div>
          </div>
        </div>
        <span
          className={`shrink-0 text-[10px] font-bold px-2 py-1 rounded-md border ${getSignalBg(pick.signal)} ${getSignalColor(pick.signal)}`}
        >
          {pick.signal}
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[22px] font-semibold text-white tabular-nums tracking-tight">
          {formatCurrency(pick.price)}
        </span>
        <span
          className={`text-[13px] font-semibold tabular-nums ${
            pick.changePercent >= 0 ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {formatPercent(pick.changePercent)}
        </span>
      </div>

      <div>
        <div className="flex justify-between text-[10px] font-semibold text-zinc-500 mb-1.5">
          <span className="uppercase tracking-wider">Conviction</span>
          <span className="text-pink-300 tabular-nums">{pick.confidence}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-zinc-800/80 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-600 to-pink-300 transition-all duration-700"
            style={{ width: `${Math.min(pick.confidence, 100)}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mt-auto">
        <span className="text-[10px] text-zinc-500 truncate">{pick.reason}</span>
        <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-800/70 text-zinc-300 border border-white/[0.05]">
          Grade {pick.riskGrade}
        </span>
      </div>
    </button>
  );
}

function PickRow({ pick, onSelect }: { pick: StockPick; onSelect: (s: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(pick.symbol)}
      className="interactive-list-row w-full flex items-center gap-3 p-3 text-left pressable"
    >
      <StockLogo symbol={pick.symbol} size={36} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[14px] font-semibold text-white">{pick.symbol}</span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getSignalBg(pick.signal)} ${getSignalColor(pick.signal)}`}>
            {pick.signal}
          </span>
          <span className="text-[10px] text-zinc-500">Grade {pick.riskGrade}</span>
        </div>
        <div className="text-[11px] text-zinc-500 truncate">{pick.name}</div>
        <div className="text-[10px] text-zinc-600 mt-0.5">{pick.reason}</div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-[13px] font-medium text-white">{formatCurrency(pick.price)}</div>
        <div className={`text-[12px] font-medium ${pick.changePercent >= 0 ? "text-emerald-400" : "text-red-400"}`}>
          {formatPercent(pick.changePercent)}
        </div>
      </div>
    </button>
  );
}

function PickSection({
  title,
  subtitle,
  picks,
  onSelect,
}: {
  title: string;
  subtitle: string;
  picks: StockPick[];
  onSelect: (s: string) => void;
}) {
  if (picks.length === 0) return null;
  return (
    <div className="ultra-card rounded-2xl p-4 sm:p-5">
      <h3 className="text-[15px] font-semibold text-white tracking-tight">{title}</h3>
      <p className="text-[11px] text-zinc-500 mb-3">{subtitle}</p>
      <div className="divide-y divide-white/[0.04]">
        {picks.map((pick, i) => (
          <PickRow key={`${title}-${pick.symbol}-${i}`} pick={pick} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}

export function StockPicks({
  onSymbolsChange,
}: {
  onSymbolsChange?: (symbols: string[]) => void;
}) {
  const router = useRouter();
  const [data, setData] = useState<RecommendationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/recommendations");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load picks");
        if (!cancelled) setData(json);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!data || !onSymbolsChange) return;
    const symbols = [
      ...data.topBuys,
      ...data.qualityPicks,
      ...data.momentumPicks,
    ].map((p) => p.symbol.toUpperCase());
    onSymbolsChange([...new Set(symbols)]);
  }, [data, onSymbolsChange]);

  if (loading) {
    return (
      <div className="mb-10">
        <h2 className="text-[20px] font-semibold text-white mb-4 tracking-tight">Best 3 to buy now</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-6 h-52 skeleton-shine" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-6 h-40 skeleton-shine" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <section className="mb-10">
        <h2 className="text-[20px] font-semibold text-white mb-2 tracking-tight">Best 3 to buy now</h2>
        <div className="glass-card rounded-2xl p-6 text-center">
          <p className="text-sm text-zinc-400 mb-4">{error || "Recommendations are temporarily unavailable."}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              fetch("/api/recommendations")
                .then((r) => r.json())
                .then((json) => {
                  if (json.error) throw new Error(json.error);
                  setData(json);
                })
                .catch((e) => setError(e instanceof Error ? e.message : "Failed"))
                .finally(() => setLoading(false));
            }}
            className="btn-primary pressable px-5 py-2.5 rounded-lg text-white text-sm"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  // Showcase only genuine Buy signals; fallback fills can contain Holds.
  const buySignals = data.topBuys.filter((p) => p.signal.includes("Buy"));
  const bestThree = buySignals.slice(0, 3);
  const showcased = new Set(bestThree.map((p) => p.symbol));
  const moreBuys = data.topBuys.filter((p) => !showcased.has(p.symbol));

  return (
    <section className="mb-10">
      {bestThree.length > 0 && (
        <>
          <ProSectionHeader
            title="Best 3 to buy now"
            subtitle="Model-ranked from live signals, conviction, and risk grade — refreshed through the session. Research, not advice."
            badge="RANKED"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {bestThree.map((pick, i) => (
              <BuyNowCard key={pick.symbol} pick={pick} rank={i} onSelect={(s) => router.push(`/stock/${s}`)} />
            ))}
          </div>
        </>
      )}

      <ProSectionHeader
        title="Featured"
        subtitle={`${TERMS.smartScore} and ${TERMS.edgeShort} on liquid names`}
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PickSection
          title={bestThree.length > 0 ? "More Buys" : "Top Rated"}
          subtitle={bestThree.length > 0 ? "Bullish signals beyond the top three" : "Highest-scoring names right now"}
          picks={moreBuys}
          onSelect={(s) => router.push(`/stock/${s}`)}
        />
        <PickSection
          title="Quality & Lower Risk"
          subtitle="Risk grades A–B with neutral-to-bullish bias"
          picks={data.qualityPicks}
          onSelect={(s) => router.push(`/stock/${s}`)}
        />
        <PickSection
          title="Momentum"
          subtitle="Names leading today’s session"
          picks={data.momentumPicks}
          onSelect={(s) => router.push(`/stock/${s}`)}
        />
      </div>
    </section>
  );
}
