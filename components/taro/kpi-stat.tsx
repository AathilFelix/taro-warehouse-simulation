'use client';

import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sparkline } from './sparkline';

interface KpiStatProps {
  value: number | string;
  label: string;
  /** Optional history driving the sparkline. Omit when there is no series. */
  series?: number[];
  /** Direction badge beside the number. Omitted when trend is unknown. */
  trend?: 'up' | 'down';
  className?: string;
}

/**
 * A single headline metric: large tabular number, a small directional chip,
 * the label beneath, and an optional sparkline to its right.
 */
export function KpiStat({
  value,
  label,
  series,
  trend,
  className,
}: KpiStatProps) {
  const tone = trend === 'down' ? 'destructive' : 'primary';

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="tabular text-[1.75rem] leading-none font-semibold tracking-[-0.03em]">
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                'flex size-4 items-center justify-center rounded-[5px] text-white',
                trend === 'down' ? 'bg-destructive' : 'bg-primary',
              )}
            >
              {trend === 'down' ? (
                <ArrowDownRight className="size-3" />
              ) : (
                <ArrowUpRight className="size-3" />
              )}
            </span>
          )}
        </div>
        <div className="text-muted-foreground mt-1 truncate text-xs">{label}</div>
      </div>
      {series && series.length > 0 && (
        <Sparkline values={series} tone={tone} className="hidden xl:flex" />
      )}
    </div>
  );
}
