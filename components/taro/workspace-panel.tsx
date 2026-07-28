'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { WorkspaceWarehouse, Comparison } from '@/lib/taro/types';
import { computeWarehouseStats } from '@/lib/taro/zone-stats';
import {
  Plus,
  GitCompareArrows,
  Trash2,
  Search,
  Crosshair,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WarehouseEntityCard } from './warehouse-entity-card';

interface WorkspacePanelProps {
  className?: string;

  // Warehouses
  warehouses: WorkspaceWarehouse[];
  activeWarehouseId: string | null;
  selectedWarehouseIds: Set<string>;
  onSelectWarehouse: (id: string, opts?: { additive?: boolean }) => void;
  onRenameWarehouse: (id: string, name: string) => void;
  onOpenConfig?: () => void;

  // Comparisons
  comparisons: Comparison[];
  activeComparisonId: string | null;
  onSelectComparison: (id: string) => void;
  onRenameComparison: (id: string, name: string) => void;
  onDeleteComparison: (id: string) => void;

  // Actions
  onAddWarehouse: () => void;
  onNewComparison: () => void;
}

type EditingTarget =
  | { id: string; type: 'warehouse' }
  | { id: string; type: 'comparison' };

type Filter = 'all' | 'stocked' | 'empty';

const FILTERS: { key: Filter; label: string; dot?: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'stocked', label: 'Stocked', dot: 'bg-primary' },
  { key: 'empty', label: 'Empty', dot: 'bg-destructive' },
];

export function WorkspacePanel(props: WorkspacePanelProps) {
  const [editing, setEditing] = useState<EditingTarget | null>(null);
  const [draftName, setDraftName] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const comparisonInputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing?.type !== 'comparison') return;
    requestAnimationFrame(() => {
      comparisonInputRef.current?.focus();
      comparisonInputRef.current?.select();
    });
  }, [editing]);

  useEffect(() => {
    if (showSearch) requestAnimationFrame(() => searchRef.current?.focus());
  }, [showSearch]);

  // The first warehouse opens by default — an all-collapsed list gives the user
  // nothing to read on arrival.
  const didSeedExpansion = useRef(false);
  useEffect(() => {
    if (didSeedExpansion.current) return;
    const first = props.warehouses[0];
    if (!first) return;
    didSeedExpansion.current = true;
    setExpandedIds(new Set([first.id]));
  }, [props.warehouses]);

  const beginEdit = (target: EditingTarget, currentName: string) => {
    setEditing(target);
    setDraftName(currentName);
  };

  const commitEdit = () => {
    if (!editing) return;
    const trimmed = draftName.trim();
    if (!trimmed) {
      setEditing(null);
      return;
    }
    if (editing.type === 'warehouse') {
      const original = props.warehouses.find((w) => w.id === editing.id)?.name;
      if (original && trimmed !== original) {
        props.onRenameWarehouse(editing.id, trimmed);
      }
    } else {
      const original = props.comparisons.find((c) => c.id === editing.id)?.name;
      if (original && trimmed !== original) {
        props.onRenameComparison(editing.id, trimmed);
      }
    }
    setEditing(null);
  };

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const needle = query.trim().toLowerCase();

  const warehouses = useMemo(() => {
    return props.warehouses.filter((w) => {
      if (needle && !w.name.toLowerCase().includes(needle)) return false;
      if (filter === 'all') return true;
      const stocked = computeWarehouseStats(w.warehouse).occupiedBins > 0;
      return filter === 'stocked' ? stocked : !stocked;
    });
  }, [props.warehouses, needle, filter]);

  const comparisons = useMemo(
    () =>
      props.comparisons.filter(
        (c) => !needle || c.name.toLowerCase().includes(needle),
      ),
    [props.comparisons, needle],
  );

  return (
    <aside
      className={cn('surface-glass flex flex-col overflow-hidden', props.className)}
    >
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2 px-4 pt-4 pb-3">
        <h2 className="flex-1 truncate text-[0.9375rem] font-semibold tracking-[-0.01em]">
          Warehouse operations
        </h2>
        <button
          type="button"
          onClick={() => {
            setShowSearch((s) => !s);
            if (showSearch) setQuery('');
          }}
          className={cn('icon-pill size-8', showSearch && 'text-foreground')}
          title="Search workspace"
          aria-label="Search workspace"
        >
          <Search className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            if (props.activeWarehouseId) props.onSelectWarehouse(props.activeWarehouseId);
          }}
          className="icon-pill size-8"
          title="Focus active warehouse"
          aria-label="Focus active warehouse"
        >
          <Crosshair className="size-3.5" />
        </button>
      </div>

      {showSearch && (
        <div className="px-4 pb-3">
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setQuery('');
                setShowSearch(false);
              }
            }}
            placeholder="Filter by name…"
            className="bg-card focus-visible:ring-primary/30 h-8 w-full rounded-full border-0 px-3.5 text-xs outline-none focus-visible:ring-2"
          />
        </div>
      )}

      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <div className="scroll-slim flex shrink-0 gap-1.5 overflow-x-auto px-4 pb-3">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            data-active={filter === f.key}
            className="pill h-7 shrink-0 gap-1.5 bg-card/60 px-2.5 text-[0.6875rem]"
          >
            {f.dot && <span className={cn('dot', f.dot)} />}
            {f.label}
          </button>
        ))}
      </div>

      {/* ── List ────────────────────────────────────────────────────────── */}
      <div className="scroll-slim min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-3">
        {warehouses.length === 0 && (
          <p className="text-muted-foreground px-1 py-2 text-xs italic">
            {needle || filter !== 'all' ? 'No matches' : 'No warehouses yet'}
          </p>
        )}

        {warehouses.map((w) => (
          <WarehouseEntityCard
            key={w.id}
            entry={w}
            isActive={w.id === props.activeWarehouseId}
            isSelected={props.selectedWarehouseIds.has(w.id)}
            isExpanded={expandedIds.has(w.id)}
            isEditing={editing?.id === w.id && editing.type === 'warehouse'}
            draftName={draftName}
            onDraftNameChange={setDraftName}
            onCommitRename={commitEdit}
            onCancelRename={() => setEditing(null)}
            onBeginRename={() => beginEdit({ id: w.id, type: 'warehouse' }, w.name)}
            onToggleExpand={() => toggleExpand(w.id)}
            onSelect={(opts) => props.onSelectWarehouse(w.id, opts)}
            onOpenConfig={props.onOpenConfig}
          />
        ))}

        {comparisons.length > 0 && (
          <>
            <div className="text-muted-foreground px-1 pt-2 pb-1 text-[0.625rem] font-bold tracking-[0.08em] uppercase">
              Comparisons
            </div>
            {comparisons.map((c) => {
              const isEditingThis =
                editing?.id === c.id && editing.type === 'comparison';
              const isActive = c.id === props.activeComparisonId;
              return (
                <div
                  key={c.id}
                  className={cn(
                    'group bg-card rounded-2xl px-3 py-2.5 transition-shadow',
                    isActive ? 'ring-primary/50 shadow-float ring-2' : 'shadow-soft hover:shadow-float',
                  )}
                >
                  {isEditingThis ? (
                    <div className="flex items-center gap-2">
                      <GitCompareArrows className="text-muted-foreground/60 size-3.5 shrink-0" />
                      <input
                        ref={comparisonInputRef}
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        onBlur={commitEdit}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitEdit();
                          if (e.key === 'Escape') setEditing(null);
                        }}
                        className="nodrag ring-primary/40 bg-muted h-6 min-w-0 flex-1 rounded-lg px-2 text-xs font-semibold outline-none ring-1"
                      />
                    </div>
                  ) : (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => props.onSelectComparison(c.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          props.onSelectComparison(c.id);
                        }
                      }}
                      onDoubleClick={() =>
                        beginEdit({ id: c.id, type: 'comparison' }, c.name)
                      }
                      className="flex w-full cursor-pointer items-center gap-2.5 text-left outline-none"
                      title={`${c.name} (double-click to rename)`}
                    >
                      <span
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-xl',
                          isActive
                            ? 'bg-primary/12 text-primary'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        <GitCompareArrows className="size-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[0.8125rem] font-semibold">
                          {c.name}
                        </div>
                        <div className="text-muted-foreground tabular text-[0.6875rem]">
                          {c.warehouseIds.length} warehouse
                          {c.warehouseIds.length === 1 ? '' : 's'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          props.onDeleteComparison(c.id);
                        }}
                        className="hover:bg-destructive/10 hover:text-destructive shrink-0 rounded-full p-1.5 opacity-0 transition-all group-hover:opacity-100 focus-visible:opacity-100"
                        title="Delete comparison"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <div className="shrink-0 space-y-1 px-3 pb-3">
        <FooterAction onClick={props.onAddWarehouse} label="Add warehouse" />
        <FooterAction onClick={props.onNewComparison} label="New comparison" />
      </div>
    </aside>
  );
}

function FooterAction({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-muted-foreground hover:text-foreground hover:bg-card flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium transition-colors"
    >
      <span className="bg-card shadow-soft flex size-6 items-center justify-center rounded-full">
        <Plus className="size-3.5" />
      </span>
      {label}
    </button>
  );
}
