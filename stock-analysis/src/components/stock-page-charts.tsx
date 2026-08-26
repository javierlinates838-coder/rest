"use client";

import {
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { formatCurrency, formatLargeNumber } from "@/lib/utils";
import type { ChartPoint } from "@/lib/chart-series";

const PINK = "#ec4899";
const PINK_SOFT = "#f9a8d4";
const GOLD = "#fbbf24";
const UP = "#34d399";
const DOWN = "#f87171";
const GRID = "rgba(255, 255, 255, 0.05)";
const AXIS_TICK = { fontSize: 11, fill: "#71717a" };

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "rgba(15, 10, 13, 0.96)",
  border: "1px solid rgba(244, 114, 182, 0.25)",
  borderRadius: "12px",
  boxShadow: "0 12px 32px rgba(0, 0, 0, 0.5), 0 0 24px -8px rgba(236, 72, 153, 0.25)",
  padding: "10px 14px",
  fontSize: "12px",
};

const TOOLTIP_LABEL_STYLE: React.CSSProperties = {
  color: "#a1a1aa",
  fontSize: "11px",
  marginBottom: "4px",
};

export function StockPriceChart({
  symbol,
  period,
  data,
}: {
  symbol: string;
  period: string;
  data: ChartPoint[];
}) {
  const hasSma20 = data.some((d) => d.sma20 > 0);
  const hasSma50 = data.some((d) => d.sma50 > 0);

  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart key={`${symbol}-${period}`} data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`priceGradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={PINK} stopOpacity={0.35} />
              <stop offset="55%" stopColor={PINK} stopOpacity={0.08} />
              <stop offset="100%" stopColor={PINK} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`priceStroke-${symbol}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={PINK} />
              <stop offset="100%" stopColor={PINK_SOFT} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke={GRID} vertical={false} />
          <XAxis
            dataKey="date"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => String(v).slice(5)}
            minTickGap={40}
          />
          <YAxis
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            domain={["auto", "auto"]}
            tickFormatter={(v) => `$${v}`}
            width={56}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(value, name) => [formatCurrency(Number(value)), String(name)]}
            cursor={{ stroke: "rgba(244, 114, 182, 0.35)", strokeWidth: 1, strokeDasharray: "3 3" }}
          />
          {hasSma20 && (
            <Line
              type="monotone"
              dataKey="sma20"
              stroke={PINK_SOFT}
              strokeOpacity={0.75}
              dot={false}
              strokeWidth={1.25}
              strokeDasharray="5 5"
              name="SMA 20"
            />
          )}
          {hasSma50 && (
            <Line
              type="monotone"
              dataKey="sma50"
              stroke={GOLD}
              strokeOpacity={0.7}
              dot={false}
              strokeWidth={1.25}
              strokeDasharray="5 5"
              name="SMA 50"
            />
          )}
          <Area
            type="monotone"
            dataKey="price"
            stroke={`url(#priceStroke-${symbol})`}
            fill={`url(#priceGradient-${symbol})`}
            strokeWidth={2.5}
            name="Price"
            activeDot={{ r: 4.5, fill: PINK, stroke: "#fff", strokeWidth: 1.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-5 mt-1 text-[10px] font-medium text-zinc-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-[2.5px] rounded-full" style={{ background: `linear-gradient(90deg, ${PINK}, ${PINK_SOFT})` }} />
          Price
        </span>
        {hasSma20 && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-[2px] rounded-full opacity-80" style={{ background: PINK_SOFT }} />
            SMA 20
          </span>
        )}
        {hasSma50 && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-[2px] rounded-full opacity-80" style={{ background: GOLD }} />
            SMA 50
          </span>
        )}
      </div>
    </div>
  );
}

export function StockVolumeChart({
  symbol,
  period,
  data,
}: {
  symbol: string;
  period: string;
  data: ChartPoint[];
}) {
  const bars = data.slice(-60).map((d, i, arr) => ({
    ...d,
    up: i === 0 ? true : d.price >= arr[i - 1].price,
  }));

  return (
    <ResponsiveContainer width="100%" height={150}>
      <BarChart key={`vol-${symbol}-${period}`} data={bars} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`volUp-${symbol}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={UP} stopOpacity={0.9} />
            <stop offset="100%" stopColor={UP} stopOpacity={0.25} />
          </linearGradient>
          <linearGradient id={`volDown-${symbol}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOWN} stopOpacity={0.85} />
            <stop offset="100%" stopColor={DOWN} stopOpacity={0.22} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke={GRID} vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ ...AXIS_TICK, fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => String(v).slice(5)}
          minTickGap={40}
        />
        <YAxis
          tick={{ ...AXIS_TICK, fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatLargeNumber(Number(v))}
          width={48}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [formatLargeNumber(Number(value)), "Volume"]}
          cursor={{ fill: "rgba(244, 114, 182, 0.06)" }}
        />
        <Bar dataKey="volume" name="Volume" radius={[3, 3, 0, 0]} maxBarSize={14}>
          {bars.map((bar, i) => (
            <Cell key={i} fill={bar.up ? `url(#volUp-${symbol})` : `url(#volDown-${symbol})`} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StockRadarChart({ data }: { data: { subject: string; value: number; fullMark: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data}>
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PINK_SOFT} stopOpacity={0.5} />
            <stop offset="100%" stopColor={PINK} stopOpacity={0.2} />
          </linearGradient>
        </defs>
        <PolarGrid stroke="rgba(255, 255, 255, 0.08)" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: "#a1a1aa", fontSize: 12 }} />
        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#52525b", fontSize: 10 }} axisLine={false} />
        <Radar
          name="Score"
          dataKey="value"
          stroke={PINK}
          strokeWidth={2}
          fill="url(#radarFill)"
          fillOpacity={1}
          dot={{ r: 3, fill: PINK, stroke: "#fff", strokeWidth: 1 }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function CompetitorMetricChart({
  title,
  rows,
  formatValue,
  avgLine,
  barFill = PINK,
}: {
  title: string;
  rows: { symbol: string; value: number }[];
  formatValue: (v: number) => string;
  avgLine?: number;
  barFill?: string;
}) {
  const gradId = `compBar-${title.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <div className="glass-card rounded-xl p-6">
      <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={rows} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={barFill} stopOpacity={0.95} />
              <stop offset="100%" stopColor={barFill} stopOpacity={0.35} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke={GRID} vertical={false} />
          <XAxis dataKey="symbol" tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={56} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(value) => [formatValue(Number(value)), title]}
            cursor={{ fill: "rgba(244, 114, 182, 0.06)" }}
          />
          {avgLine != null && avgLine > 0 && (
            <ReferenceLine
              y={avgLine}
              stroke={GOLD}
              strokeDasharray="4 4"
              label={{ value: "Avg", fill: GOLD, fontSize: 11 }}
            />
          )}
          <Bar dataKey="value" fill={`url(#${gradId})`} radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
