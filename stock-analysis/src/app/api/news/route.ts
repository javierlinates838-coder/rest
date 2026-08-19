import { NextRequest, NextResponse } from "next/server";
import { fetchStockNews, fetchMarketNews, newsProviderLabel } from "@/services/stock-news";

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode");
  const symbolParam = request.nextUrl.searchParams.get("symbol");
  const companyName = request.nextUrl.searchParams.get("name") || undefined;

  if (mode === "market" || !symbolParam || symbolParam.toUpperCase() === "MARKET") {
    try {
      const { news, source, sources, sentimentBreakdown } = await fetchMarketNews();
      return NextResponse.json({
        news,
        symbol: "MARKET",
        sentimentBreakdown,
        source,
        sources,
        sourceLabel: newsProviderLabel(source, sources),
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "News fetch failed";
      return NextResponse.json({ error: message, news: [] }, { status: 500 });
    }
  }

  const symbol = symbolParam.toUpperCase();

  try {
    const { news, source, sources, sentimentBreakdown } = await fetchStockNews(
      symbol,
      companyName
    );

    return NextResponse.json({
      news,
      symbol,
      sentimentBreakdown,
      source,
      sources,
      sourceLabel: newsProviderLabel(source, sources),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "News fetch failed";
    return NextResponse.json({ error: message, news: [] }, { status: 500 });
  }
}
