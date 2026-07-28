'use client';

import { useMemo, useRef, useEffect } from 'react';
import { ChevronDown, Warehouse as WarehouseIcon, MoreHorizontal } from 'lucide-react';
import type { WorkspaceWarehouse } from '@/lib/taro/types';
import { computeWarehouseStats, compactNumber } from '@/lib/taro/zone-stats';
import { cn } from '@/lib/utils';
import { Meter } from './meter';

interface WarehouseEntityCardProps {
  entry: WorkspaceWarehouse;
  isActive: boolean;
  isSelected: boolean;
  isExpanded: boolean;
  isEditing: boolean;
  draftName: string;
  onDraftNameChange: (v: string) => void;
  onCommitRename: () => void;
  onCancelRename: () => void;
  onBeginRename: () => void;
  onToggleExpand: () => void;
  onSelect: (opts?: { additive?: boolean }) => void;
  onOpenConfig?: () => void;
}

/**
 * One warehouse in the workspace list.
 *
 * Collapsed it is an identity row: icon, name, reference number, readiness.
 * Expanded it reports what the warehouse actually holds — overall fill, then a
 * per-zone breakdown. Everything is counted off the live grid.
 */
export function WarehouseEntityCard({
  entry,
  isActive,
  isSelected,
  isExpanded,
  isEditing,
  draftName,
  onDraftNameChange,
  onCommitRename,
  onCancelRename,
  onBeginRename,
  onToggleExpand,
  onSelect,
  onOpenConfig,
}: WarehouseEntityCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEditing) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }, [isEditing]);

  const stats = useMemo(
    () => computeWarehouseStats(entry.warehouse),
    [entry.warehouse],
  );

  const isStocked = stats.occupiedBins > 0;
  const ref = `№${entry.id.replace(/-/g, '').slice(0, 8)}`;

  return (
    <div
      className={cn(
        'bg-card rounded-2xl transition-shadow duration-200',
        isActive
          ? 'ring-primary/50 shadow-float ring-2'
          : isSelected
            ? 'ring-primary/25 shadow-soft ring-1'
            : 'shadow-soft hover:shadow-float',
      )}
    >
      {/* ── Identity row ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-xl',
            isActive ? 'bg-primary/12 text-primary' : 'bg-muted text-muted-foreground',
          )}
        >
          <WarehouseIcon className="size-3.5" />
        </span>

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <input
              ref={inputRef}
              value={draftName}
              onChange={(e) => onDraftNameChange(e.target.value)}
              onBlur={onCommitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onCommitRename();
                if (e.key === 'Escape') onCancelRename();
              }}
              onClick={(e) => e.stopPropagation()}
              className="nodrag ring-primary/40 bg-muted h-6 w-full rounded-lg px-2 text-xs font-semibold outline-none ring-1"
            />
          ) : (
            <button
              type="button"
              onClick={(e) => onSelect({ additive: e.shiftKey })}
              onDoubleClick={onBeginRename}
              className="block w-full truncate text-left"
              title={`${entry.name} (double-click to rename)`}
            >
              <span className="flex items-baseline gap-1">
                <span className="truncate text-[0.8125rem] font-semibold">
                  {entry.name}
                </span>
                <span className="text-muted-foreground tabular shrink-0 text-[0.625rem]">
                  {ref}
                </span>
              </span>
            </button>
          )}
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className={cn('dot', isStocked ? 'bg-primary' : 'bg-destructive')} />
            <span className="text-muted-foreground text-[0.6875rem]">
              {isStocked ? 'Stocked' : 'Empty'}
            </span>
            {isActive && (
              <span className="text-primary text-[0.6875rem] font-semibold">
                · Active
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? `Collapse ${entry.name}` : `Expand ${entry.name}`}
          className="icon-pill size-7 shrink-0"
        >
          <ChevronDown
            className={cn(
              'size-3.5 transition-transform duration-200',
              isExpanded && 'rotate-180',
            )}
          />
        </button>
      </div>

      {/* ── Detail ───────────────────────────────────────────────────────── */}
      {isExpanded && (
        <div className="px-3 pb-3">
          <Meter
            label="Fill rate"
            value={stats.fillPct}
            tone={stats.fillPct > 0 ? 'primary' : 'destructive'}
            className="pb-1"
          />

          {stats.zones.length > 0 ? (
            <div className="well mt-3 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-muted-foreground/80 text-[0.625rem]">
                    <th className="px-2.5 pt-2 pb-1 font-medium">Zone</th>
                    <th className="px-1 pt-2 pb-1 font-medium">Bins</th>
                    <th className="px-1 pt-2 pb-1 font-medium">Units</th>
                    <th className="px-2.5 pt-2 pb-1 text-right font-medium">Fill</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.zones.map((zone) => (
                    <tr key={zone.z} className="align-middle">
                      <td className="px-2.5 py-1">
                        <span className="flex items-center gap-1.5">
                          <span
                            className="dot"
                            style={{ backgroundColor: zoneColor(zone.z) }}
                          />
                          <span className="text-[0.6875rem] font-medium">
                            {zone.label}
                          </span>
                        </span>
                      </td>
                      <td className="tabular px-1 py-1 text-[0.6875rem]">
                        {compactNumber(zone.bins)}
                      </td>
                      <td className="tabular px-1 py-1 text-[0.6875rem]">
                        {compactNumber(zone.units)}
                      </td>
                      <td className="px-2.5 py-1 text-right">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-[0.625rem] font-semibold',
                            zone.fillPct === 0
                              ? 'bg-destructive text-white'
                              : zone.fillPct >= 99
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-primary/12 text-primary',
                          )}
                        >
                          {zone.fillPct === 0 ? 'Empty' : `${Math.round(zone.fillPct)}%`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted-foreground mt-3 text-[0.6875rem] italic">
              No storage bins yet — configure a layout to slot inventory.
            </p>
          )}

          <div className="text-muted-foreground mt-2.5 flex items-center gap-3 px-0.5 text-[0.625rem]">
            <span className="tabular">{compactNumber(stats.skus)} SKUs</span>
            <span className="tabular">{compactNumber(stats.shelves)} shelves</span>
            {onOpenConfig && (
              <button
                type="button"
                onClick={onOpenConfig}
                className="hover:text-foreground ml-auto transition-colors"
                aria-label={`Configure ${entry.name}`}
                title="Configure layout"
              >
                <MoreHorizontal className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Matches the canvas z-level ramp so the list and the floor plan agree. */
function zoneColor(z: number): string {
  const ramp = ['#A7E3C2', '#4FC98A', '#279A62', '#12653F'];
  return ramp[(z - 1) % ramp.length] ?? ramp[0];
}
