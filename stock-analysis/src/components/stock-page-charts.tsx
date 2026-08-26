"use client";

import {
  Line,
  AreaChart,
  ComposedChart,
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

/** Max candles rendered — beyond this, bodies become sub-pixel and unreadable. */
const MAX_CANDLES = 120;

interface CandleShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: ChartPoint;
}

/** Custom bar shape: the ranged bar spans low→high; body drawn from open/close. */
function CandleShape({ x = 0, y = 0, width = 0, height = 0, payload }: CandleShapeProps) {
  if (!payload || height <= 0 || width <= 0) return <g />;
  const { open, high, low, price: close } = payload;
  const range = high - low;
  if (range <= 0) {
    const cy = y + height / 2;
    return <line x1={x} x2={x + width} y1={cy} y2={cy} stroke={UP} strokeWidth={1.5} />;
  }

  const up = close >= open;
  const color = up ? UP : DOWN;
  const yFor = (v: number) => y + ((high - v) / range) * height;

  const bodyTop = yFor(Math.max(open, close));
  const bodyBottom = yFor(Math.min(open, close));
  const bodyHeight = Math.max(bodyBottom - bodyTop, 1.25);
  const cx = x + width / 2;
  const bodyWidth = Math.max(width * 0.72, 2);

  return (
    <g>
      <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1} strokeOpacity={0.85} />
      <rect
        x={cx - bodyWidth / 2}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        rx={1}
        fill={color}
        fillOpacity={up ? 0.85 : 0.9}
        stroke={color}
        strokeWidth={0.5}
      />
    </g>
  );
}

function CandleTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload?: ChartPoint }[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  const up = point.price >= point.open;
  const changePct = point.open > 0 ? ((point.price - point.open) / point.open) * 100 : 0;
  return (
    <div style={TOOLTIP_STYLE}>
      <div style={TOOLTIP_LABEL_STYLE}>{point.date}</div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px]">
        <span className="text-zinc-500">Open</span>
        <span className="text-white text-right tabular-nums">{formatCurrency(point.open)}</span>
        <span className="text-zinc-500">High</span>
        <span className="text-white text-right tabular-nums">{formatCurrency(point.high)}</span>
        <span className="text-zinc-500">Low</span>
        <span className="text-white text-right tabular-nums">{formatCurrency(point.low)}</span>
        <span className="text-zinc-500">Close</span>
        <span className={`text-right tabular-nums font-semibold ${up ? "text-emerald-400" : "text-red-400"}`}>
          {formatCurrency(point.price)}
        </span>
        <span className="text-zinc-500">Day</span>
        <span className={`text-right tabular-nums ${up ? "text-emerald-400" : "text-red-400"}`}>
          {changePct >= 0 ? "+" : ""}{changePct.toFixed(2)}%
        </span>
        <span className="text-zinc-500">Volume</span>
        <span className="text-zinc-300 text-right tabular-nums">{formatLargeNumber(point.volume)}</span>
      </div>
    </div>
  );
}

export function StockCandleChart({
  symbol,
  period,
  data,
}: {
  symbol: string;
  period: string;
  data: ChartPoint[];
}) {
  const candles = data.slice(-MAX_CANDLES);
  const truncated = data.length > MAX_CANDLES;
  const hasSma20 = candles.some((d) => d.sma20 > 0);
  const hasSma50 = candles.some((d) => d.sma50 > 0);

  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart key={`candle-${symbol}-${period}`} data={candles} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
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
            domain={[(min: number) => min * 0.995, (max: number) => max * 1.005]}
            tickFormatter={(v) => `$${Number(v).toFixed(0)}`}
            width={56}
          />
          <Tooltip
            content={<CandleTooltip />}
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
              isAnimationActive={false}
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
              isAnimationActive={false}
            />
          )}
          <Bar
            dataKey={(d: ChartPoint) => [d.low, d.high]}
            shape={<CandleShape />}
            isAnimationActive={false}
            name="OHLC"
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-5 mt-1 text-[10px] font-medium text-zinc-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-3 rounded-[2px]" style={{ background: UP }} />
          Up day
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-3 rounded-[2px]" style={{ background: DOWN }} />
          Down day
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
        {truncated && <span className="text-zinc-600">Last {MAX_CANDLES} sessions</span>}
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
