/**
 * StockPulse brand system — single source for copy, nav labels, and product language.
 * URLs stay stable; everything users read is uniquely ours.
 */

export const BRAND = {
  name: "StockPulse",
  terminal: "Pulse Terminal",
  tagline: "Research on one screen",
  shortTag: "Live · News · Charts",
  metaTitle: "StockPulse — Pulse Terminal",
  metaDescription:
    "Live quotes, market news, conviction scores, and research briefs on every ticker. Built for people who read charts before they click buy.",
} as const;

/** User-facing nav labels (routes unchanged) */
export const NAV = [
  { href: "/", label: "Pulse Hub", match: (p: string) => p === "/" },
  { href: "/news", label: "News", match: (p: string) => p.startsWith("/news") },
  { href: "/compare", label: "Twin Lens", match: (p: string) => p.startsWith("/compare") },
  { href: "/watchlist", label: "Pulse Watch", match: (p: string) => p.startsWith("/watchlist") },
] as const;

export const MOBILE_NAV = [
  { href: "/", label: "Hub", match: (p: string) => p === "/" },
  { href: "/news", label: "News", match: (p: string) => p.startsWith("/news") },
  { href: "/watchlist", label: "Watch", match: (p: string) => p.startsWith("/watchlist") },
] as const;

/** Product terms — short labels, no hype */
export const TERMS = {
  pulseScan: "Pulse Scan",
  pulseScanVerb: "Open Pulse Scan",
  edgeIndex: "Pulse Edge",
  edgeShort: "Pulse Edge",
  smartScore: "Conviction Score",
  meridianBrief: "Research Brief",
  alphaForge: "Stock Screener",
  twinLens: "Twin Lens",
  pulseWatch: "Pulse Watch",
  theLedger: "The Ledger",
  signalWire: "News",
  news: "News",
  pulsePrime: "Pulse Prime",
  pulseLifetime: "Pulse Prime Lifetime",
  pulseHub: "Pulse Hub",
  dataGrade: "Integrity Grade",
  liveTape: "Live Tape",
} as const;

export const HERO = {
  eyebrow: "Markets · Live",
  titleLead: "Open a symbol.",
  titleAccent: "Read the setup.",
  titleTail: "",
  subtitleDesktop:
    "Check the headlines, compare two names side by side, and pull entry, stop, and target on any ticker.",
  subtitleMobile: "News · Compare · Research",
} as const;

export const FOOTER = {
  legal: `${BRAND.name} — Research tooling, not investment advice.`,
  feeds: ["Quotes", "News", "Research Brief"],
} as const;
