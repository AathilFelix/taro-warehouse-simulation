'use client';

import { cn } from '@/lib/utils';

interface SparklineProps {
  /** Raw series. Rendered left-to-right; empty or all-zero series renders nothing. */
  values: number[];
  tone?: 'primary' | 'destructive' | 'muted';
  className?: string;
  /** Number of bars to render. The series is bucketed down to this width. */
  bars?: number;
}

const toneClass: Record<NonNullable<SparklineProps['tone']>, string> = {
  primary: 'bg-primary',
  destructive: 'bg-destructive',
  muted: 'bg-border',
};

/**
 * Compact bar sparkline used beside the KPI readouts in the top bar.
 *
 * Deliberately renders nothing when there is no signal — an empty strip is
 * honest about missing data in a way a flat baseline is not.
 */
export function Sparkline({
  values,
  tone = 'primary',
  className,
  bars = 22,
}: SparklineProps) {
  if (values.length === 0) return null;

  // Bucket the series into `bars` columns so wide inputs stay legible.
  const bucketSize = Math.max(1, Math.ceil(values.length / bars));
  const buckets: number[] = [];
  for (let i = 0; i < values.length; i += bucketSize) {
    const slice = values.slice(i, i + bucketSize);
    buckets.push(slice.reduce((a, b) => a + b, 0) / slice.length);
  }

  const max = Math.max(...buckets);
  if (max <= 0) return null;

  return (
    <div
      className={cn('flex h-7 items-end gap-[2px]', className)}
      aria-hidden="true"
    >
      {buckets.map((v, i) => {
        const pct = Math.max(8, (v / max) * 100);
        // The trailing third of the series reads as "now" and stays saturated;
        // earlier history recedes.
        const isRecent = i >= buckets.length - Math.ceil(buckets.length / 3);
        return (
          <span
            key={i}
            className={cn(
              'w-[2px] rounded-full',
              isRecent ? toneClass[tone] : 'bg-border',
            )}
            style={{ height: `${pct}%` }}
          />
        );
      })}
    </div>
  );
}
