'use client';

import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  /** Pre-formatted headline figure. */
  value: string;
  /** Trailing unit, e.g. "/ orders". */
  unit?: string;
  tone?: 'primary' | 'destructive';
  /** Secondary ratio shown top-right of the chart with a hairline meter. */
  meter?: { label: string; pct: number };
  /** Bar chart series drawn under the figure. */
  series?: number[];
  /** Y-axis ticks rendered down the left of the chart, top value first. */
  axis?: string[];
  onExpand?: () => void;
  className?: string;
}

/**
 * Floating analytics card that sits over the canvas — the headline number
 * first, chart second, controls last.
 */
export function MetricCard({
  title,
  value,
  unit,
  tone = 'primary',
  meter,
  series,
  axis,
  onExpand,
  className,
}: MetricCardProps) {
  const max = series && series.length > 0 ? Math.max(...series) : 0;
  const isSparse = (series?.length ?? 0) <= 8;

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
          {unit && (
            <span className="text-muted-foreground truncate text-xs">{unit}</span>
          )}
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

      {series && series.length > 0 && max > 0 && (
        <div className="flex gap-2">
          {axis && axis.length > 0 && (
            <div className="text-muted-foreground/70 tabular flex h-16 shrink-0 flex-col justify-between text-[0.5625rem]">
              {axis.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
          )}
          {/* Short series (e.g. one bar per strategy) read as a column chart;
              long ones compress into a dense hairline histogram. */}
          <div
            className={cn(
              'flex h-16 flex-1 items-end gap-[3px]',
              isSparse ? 'justify-around' : 'justify-between',
            )}
          >
            {series.map((v, i) => (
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
        </div>
      )}
    </section>
  );
}
