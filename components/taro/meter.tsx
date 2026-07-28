'use client';

import { cn } from '@/lib/utils';

interface MeterProps {
  label: string;
  /** 0–100. Clamped on render. */
  value: number;
  tone?: 'primary' | 'destructive';
  className?: string;
}

/**
 * Labelled hairline meter with a caret riding the fill.
 *
 * The caret is what makes a 3px rule readable at a glance — it gives the eye a
 * position to land on when several of these stack in a list.
 */
export function Meter({ label, value, tone = 'primary', className }: MeterProps) {
  const pct = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('min-w-0', className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-muted-foreground truncate text-[0.6875rem]">
          {label}
        </span>
        <span className="tabular text-[0.6875rem] font-semibold">
          {Math.round(pct)}%
        </span>
      </div>
      <div className="relative">
        <div className="bg-border h-[3px] w-full rounded-full">
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-500 ease-out',
              tone === 'destructive' ? 'bg-destructive' : 'bg-primary',
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span
          aria-hidden="true"
          className="border-t-foreground/70 absolute -bottom-[5px] size-0 -translate-x-1/2 border-x-[3.5px] border-t-[5px] border-x-transparent transition-[left] duration-500 ease-out"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}
