import type { TechnicalIndicators, PriceData } from "./technical-analysis";
import { deriveTimeHorizon } from "./investment-profile";
import { buildVolatilityForge, type VolatilityForge } from "./volatility-forge";

export interface TradingPlan {
  bias: "long" | "short" | "neutral";
  entry: { primary: number; secondary: number; aggressive: number };
  targets: { conservative: number; base: number; ambitious: number };
  stopLoss: { tight: number; standard: number; wide: number };
  riskReward: { conservative: number; base: number; ambitious: number };
  positionSize: { percentOfPortfolio: number; sharesPer1k: number };
  timeframe: string;
  notes: string[];
  invalidationLevel: number;
  confidence: number;
  forge: VolatilityForge;
}

export interface PriceAction {
  intradayMomentum: number;
  volumeProfile: "increasing" | "decreasing" | "stable";
  buyPressure: number;
  sellPressure: number;
  averageTrueRangePercent: number;
  trendStrength: "strong" | "moderate" | "weak";
  marketStructure: "uptrend" | "downtrend" | "ranging";
}

export function generateTradingPlan(
  price: number,
  indicators: TechnicalIndicators,
  signal: { signal: string; confidence: number },
  history: PriceData[],
  beta: number = 1,
  profile?: {
    symbol: string;
    marketCap: number;
    peRatio: number;
    dividendYield: number;
    sector: string;
    industry: string;
    changePercent: number;
  }
): TradingPlan {
  const forge = buildVolatilityForge(price, indicators, signal);
  const active =
    forge.recommended === "long"
      ? forge.long
      : forge.recommended === "short"
        ? forge.short
        : null;

  const bias: "long" | "short" | "neutral" =
    forge.recommended === "wait" ? "neutral" : forge.recommended;

  const atr = forge.atr;
  const support = forge.support;
  const nextSupport = indicators.supportLevels[1] || support * 0.97;
  const resistance = forge.resistance;
  const nextResistance = indicators.resistanceLevels[1] || resistance * 1.03;

  let entry, targets, stopLoss;

  if (active) {
    entry = {
      primary: active.entry,
      secondary: round2(active.entry - (bias === "long" ? atr * 0.5 : -atr * 0.5)),
      aggressive: round2(bias === "long" ? price * 1.003 : price * 0.997),
    };
    targets = {
      conservative: active.targets[0],
      base: active.targets[1],
      ambitious: active.targets[2],
    };
    stopLoss = {
      tight: round2(active.stop + (bias === "long" ? atr * 0.35 : -atr * 0.35)),
      standard: active.stop,
      wide: round2(active.stop + (bias === "long" ? -atr * 0.6 : atr * 0.6)),
    };
  } else {
    entry = {
      primary: forge.long.entry,
      secondary: forge.short.entry,
      aggressive: Number(price.toFixed(2)),
    };
    targets = {
      conservative: forge.long.targets[0],
      base: forge.long.targets[1],
      ambitious: forge.short.targets[1],
    };
    stopLoss = {
      tight: forge.long.stop,
      standard: forge.short.stop,
      wide: round2((forge.long.stop + forge.short.stop) / 2),
    };
  }

  const riskBase = Math.abs(entry.primary - stopLoss.standard);
  const riskReward = {
    conservative: Number((Math.abs(targets.conservative - entry.primary) / riskBase).toFixed(2)),
    base: Number((Math.abs(targets.base - entry.primary) / riskBase).toFixed(2)),
    ambitious: Number((Math.abs(targets.ambitious - entry.primary) / riskBase).toFixed(2)),
  };

  let portfolioPercent = 5;
  if (signal.confidence > 70) portfolioPercent = 8;
  if (signal.confidence > 85) portfolioPercent = 12;
  if (beta > 1.5) portfolioPercent *= 0.7;
  if (beta > 2) portfolioPercent *= 0.6;
  portfolioPercent = Math.round(portfolioPercent);

  const sharesPer1k = Math.floor(1000 / entry.primary);

  const timeframe = profile
    ? deriveTimeHorizon({
        symbol: profile.symbol,
        price,
        beta,
        marketCap: profile.marketCap,
        peRatio: profile.peRatio,
        dividendYield: profile.dividendYield,
        sector: profile.sector,
        industry: profile.industry,
        changePercent: profile.changePercent,
        rsi: indicators.rsi,
        adx: indicators.adx,
        atr,
        signal: signal.signal,
        confidence: signal.confidence,
      }).tradingTimeframe
    : signal.confidence > 75
      ? "2–6 weeks · momentum trade"
      : signal.confidence > 50
        ? "4–12 weeks · swing trade"
        : "6–14 months · position";

  const notes: string[] = [];
  if (forge.recommended === "wait") {
    notes.push(
      `info|No high-conviction side — Long setup if price holds above ${support.toFixed(2)} · Short if rejected below ${resistance.toFixed(2)}`
    );
  }
  if (indicators.rsi > 70) notes.push("warning|RSI in overbought territory — wait for pullback to primary entry");
  if (indicators.rsi < 30) notes.push("positive|RSI in oversold zone — favorable risk/reward on long entries");
  if (indicators.adx > 25) notes.push(`positive|ADX ${indicators.adx.toFixed(0)} confirms strong trend — momentum strategies favored`);
  if (indicators.adx < 20) notes.push("warning|ADX indicates ranging market — use tighter stops, smaller positions");
  if (Math.abs(indicators.macd.histogram) > 1) notes.push("positive|MACD divergence is significant — momentum is accelerating");

  const bbWidth = (indicators.bollingerBands.upper - indicators.bollingerBands.lower) / indicators.bollingerBands.middle;
  if (bbWidth < 0.04) notes.push("lightning|Bollinger Squeeze active — expect explosive breakout soon, watch for direction");

  if (history.length > 5) {
    const recent5 = history.slice(-5);
    const avgVol = recent5.reduce((s, d) => s + d.volume, 0) / 5;
    const lastVol = history[history.length - 1].volume;
    if (lastVol > avgVol * 1.5) notes.push("positive|Volume surge confirms recent price action");
  }

  notes.push(`info|Risk per share at primary entry: $${Math.abs(entry.primary - stopLoss.standard).toFixed(2)}`);
  notes.push(`info|Maximum suggested position: ${portfolioPercent}% of total portfolio`);

  const invalidationLevel = bias === "long" ? stopLoss.wide : bias === "short" ? stopLoss.wide : stopLoss.standard;

  return {
    bias,
    entry,
    targets,
    stopLoss,
    riskReward,
    positionSize: { percentOfPortfolio: portfolioPercent, sharesPer1k },
    timeframe,
    notes,
    invalidationLevel,
    confidence: signal.confidence,
    forge,
  };
}

function round2(n: number): number {
  return Number(n.toFixed(2));
}

export function generatePriceAction(
  history: PriceData[],
  indicators: TechnicalIndicators
): PriceAction {
  if (history.length < 5) {
    return {
      intradayMomentum: 0,
      volumeProfile: "stable",
      buyPressure: 50,
      sellPressure: 50,
      averageTrueRangePercent: 0,
      trendStrength: "weak",
      marketStructure: "ranging",
    };
  }

  const recent5 = history.slice(-5);
  const recent20 = history.slice(-20);

  const intradayMomentum = ((recent5[recent5.length - 1].close - recent5[0].close) / recent5[0].close) * 100;

  const avgVol20 = recent20.reduce((s, d) => s + d.volume, 0) / recent20.length;
  const avgVol5 = recent5.reduce((s, d) => s + d.volume, 0) / recent5.length;
  const volumeProfile: "increasing" | "decreasing" | "stable" =
    avgVol5 > avgVol20 * 1.15 ? "increasing" :
    avgVol5 < avgVol20 * 0.85 ? "decreasing" : "stable";

  let buyVol = 0, sellVol = 0;
  for (const d of recent20) {
    if (d.close > d.open) buyVol += d.volume;
    else sellVol += d.volume;
  }
  const totalVol = buyVol + sellVol;
  const buyPressure = totalVol > 0 ? (buyVol / totalVol) * 100 : 50;
  const sellPressure = 100 - buyPressure;

  const currentPrice = history[history.length - 1].close;
  const averageTrueRangePercent = (indicators.atr / currentPrice) * 100;

  const trendStrength: "strong" | "moderate" | "weak" =
    indicators.adx > 40 ? "strong" :
    indicators.adx > 20 ? "moderate" : "weak";

  const sma20 = indicators.sma20;
  const sma50 = indicators.sma50;
  const marketStructure: "uptrend" | "downtrend" | "ranging" =
    currentPrice > sma20 && sma20 > sma50 ? "uptrend" :
    currentPrice < sma20 && sma20 < sma50 ? "downtrend" : "ranging";

  return {
    intradayMomentum: Number(intradayMomentum.toFixed(2)),
    volumeProfile,
    buyPressure: Number(buyPressure.toFixed(1)),
    sellPressure: Number(sellPressure.toFixed(1)),
    averageTrueRangePercent: Number(averageTrueRangePercent.toFixed(2)),
    trendStrength,
    marketStructure,
  };
}
