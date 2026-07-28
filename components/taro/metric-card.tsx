'use client';

import { useId } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { compactNumber } from '@/lib/taro/zone-stats';

interface MetricCardProps {
  title: string;
  /** Pre-formatted headline figure. */
  value: string;
  /** Trailing unit, e.g. "/ orders". */
  unit?: string;
  tone?: 'primary' | 'destructive';
  /** Secondary ratio shown beside the figure with a hairline meter. */
  meter?: { label: string; pct: number };
  /** Series drawn under the figure. Axis ticks are derived from it. */
  series?: number[];
  /** Columns for a handful of discrete values; a line for a long run. */
  variant?: 'bars' | 'line';
  /** Label under the chart naming what one data point is. */
  seriesLabel?: string;
  onExpand?: () => void;
  className?: string;
}

/**
 * Floating analytics card that sits over the canvas — headline number first,
 * chart second, controls last.
 */
export function MetricCard({
  title,
  value,
  unit,
  tone = 'primary',
  meter,
  series,
  variant = 'bars',
  seriesLabel,
  onExpand,
  className,
}: MetricCardProps) {
  const gradientId = useId();
  const points = series ?? [];
  const max = points.length > 0 ? Math.max(...points) : 0;
  const hasChart = points.length > 0 && max > 0;

  // Three ticks read as a scale without crowding a 64px-tall plot.
  const ticks = hasChart
    ? [max, max / 2, 0].map((t) => compactNumber(Math.round(t)))
    : [];

  const stroke = tone === 'destructive' ? 'var(--destructive)' : 'var(--primary)';

  return (
    <section
      className={cn('surface-float flex flex-col gap-3 p-4', className)}
      aria-label={title}
    >
      <div className="flex items-center gap-2">
        <h3 className="flex-1 truncate text-sm font-semibold tracking-[-0.01em]">
          {title}
        </h3>
        <span className="icon-pill size-8 cursor-default" title="Metric detail">
          <SlidersHorizontal className="size-3.5" />
        </span>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            className="icon-pill size-8"
            title={`Open ${title}`}
            aria-label={`Open ${title}`}
          >
            <ArrowUpRight className="size-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'flex size-4 items-center justify-center rounded-[5px] text-white',
              tone === 'destructive' ? 'bg-destructive' : 'bg-primary',
            )}
          >
            <ArrowUpRight className="size-3" />
          </span>
          <span className="tabular text-[1.625rem] leading-none font-semibold tracking-[-0.03em]">
            {value}
          </span>
          {unit && <span className="text-muted-foreground truncate text-xs">{unit}</span>}
        </div>

        {meter && (
          <div className="w-24 shrink-0">
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground truncate text-[0.625rem]">
                {meter.label}
              </span>
              <span className="tabular text-[0.625rem] font-semibold">
                {Math.round(meter.pct)}%
              </span>
            </div>
            <div className="bg-border relative h-[3px] w-full rounded-full">
              <div
                className={cn(
                  'absolute inset-y-0 left-0 rounded-full',
                  tone === 'destructive' ? 'bg-destructive' : 'bg-primary',
                )}
                style={{ width: `${Math.min(100, Math.max(0, meter.pct))}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {hasChart && (
        <div className="flex gap-2">
          <div className="text-muted-foreground/70 tabular flex h-16 shrink-0 flex-col justify-between text-[0.5625rem]">
            {ticks.map((tick, i) => (
              <span key={`${tick}-${i}`}>{tick}</span>
            ))}
          </div>

          {variant === 'line' ? (
            <LineChart points={points} max={max} stroke={stroke} gradientId={gradientId} />
          ) : (
            <BarChart points={points} max={max} tone={tone} />
          )}
        </div>
      )}

      {hasChart && seriesLabel && (
        <p className="text-muted-foreground/80 -mt-1 text-[0.625rem]">{seriesLabel}</p>
      )}
    </section>
  );
}

function BarChart({
  points,
  max,
  tone,
}: {
  points: number[];
  max: number;
  tone: 'primary' | 'destructive';
}) {
  // A handful of discrete values reads as columns; a long run compresses into
  // a dense histogram.
  const isSparse = points.length <= 8;
  return (
    <div
      className={cn(
        'flex h-16 flex-1 items-end gap-[3px]',
        isSparse ? 'justify-around' : 'justify-between',
      )}
    >
      {points.map((v, i) => (
        <span
          key={i}
          className={cn(
            'shrink-0 rounded-full',
            isSparse ? 'w-2.5' : 'w-[3px]',
            tone === 'destructive' ? 'bg-destructive' : 'bg-primary',
          )}
          style={{ height: `${Math.max(4, (v / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}

function LineChart({
  points,
  max,
  stroke,
  gradientId,
}: {
  points: number[];
  max: number;
  stroke: string;
  gradientId: string;
}) {
  const w = 100;
  const h = 40;
  const step = points.length > 1 ? w / (points.length - 1) : w;
  const coords = points.map((v, i) => {
    const x = i * step;
    const y = h - (v / max) * h;
    return { x, y };
  });

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;
  const last = coords[coords.length - 1];

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="h-16 flex-1 overflow-visible"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.18" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {last && <circle cx={last.x} cy={last.y} r="2" fill={stroke} />}
    </svg>
  );
}
