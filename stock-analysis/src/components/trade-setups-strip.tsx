"use client";

import Link from "next/link";
import { TERMS } from "@/lib/brand";

export function TradeSetupsStrip() {
  return (
    <section className="mb-8" aria-label="News">
      <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
              Headlines
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              See what&apos;s moving the market
            </h2>
            <p className="text-[12px] text-zinc-500 mt-1 max-w-xl leading-relaxed">
              Open {TERMS.news} for business headlines, search any ticker, and filter by bullish or bearish tone.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/news"
              className="btn-primary pressable px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white"
            >
              Open news
            </Link>
            <Link
              href="/news?symbol=NVDA"
              className="pressable px-5 py-2.5 rounded-xl text-[13px] font-semibold border border-zinc-600 text-zinc-200 hover:border-pink-500/40 hover:text-pink-200"
            >
              NVDA feed
            </Link>
            <Link
              href="/compare"
              className="pressable px-5 py-2.5 rounded-xl text-[13px] font-medium border border-zinc-700 text-zinc-400 hover:text-pink-200 hover:border-pink-500/30"
            >
              {TERMS.twinLens}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
