import type { Metadata } from "next";
import { Suspense } from "react";
import { NewsClient } from "./news-client";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `News — ${BRAND.name}`,
  description:
    "Market headlines and ticker-specific news feeds with sentiment filters. Search any symbol and see what's moving.",
};

export default function NewsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-shell page-shell-wide p-8 text-sm text-zinc-500">
          Loading News…
        </div>
      }
    >
      <NewsClient />
    </Suspense>
  );
}
