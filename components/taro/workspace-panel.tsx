'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { WorkspaceWarehouse, Comparison } from '@/lib/taro/types';
import {
  Plus,
  GitCompareArrows,
  Warehouse as WarehouseIcon,
  Trash2,
  Search,
  Crosshair,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkspacePanelProps {
  className?: string;

  // Warehouses
  warehouses: WorkspaceWarehouse[];
  activeWarehouseId: string | null;
  selectedWarehouseIds: Set<string>;
  onSelectWarehouse: (id: string, opts?: { additive?: boolean }) => void;
  onRenameWarehouse: (id: string, name: string) => void;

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

type Filter = 'all' | 'warehouses' | 'comparisons';

const FILTERS: { key: Filter; label: string; dot?: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'warehouses', label: 'Warehouses', dot: 'bg-primary' },
  { key: 'comparisons', label: 'Comparisons', dot: 'bg-chart-2' },
];

export function WorkspacePanel(props: WorkspacePanelProps) {
  const [editing, setEditing] = useState<EditingTarget | null>(null);
  const [draftName, setDraftName] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Focus the rename input when editing starts.
  useEffect(() => {
    if (!editing) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }, [editing]);

  useEffect(() => {
    if (showSearch) requestAnimationFrame(() => searchRef.current?.focus());
  }, [showSearch]);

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

  const cancelEdit = () => setEditing(null);

  const isEditing = (id: string, type: EditingTarget['type']) =>
    editing?.id === id && editing.type === type;

  const needle = query.trim().toLowerCase();
  const warehouses = useMemo(
    () =>
      props.warehouses.filter(
        (w) => !needle || w.name.toLowerCase().includes(needle),
      ),
    [props.warehouses, needle],
  );
  const comparisons = useMemo(
    () =>
      props.comparisons.filter(
        (c) => !needle || c.name.toLowerCase().includes(needle),
      ),
    [props.comparisons, needle],
  );

  const showWarehouses = filter === 'all' || filter === 'warehouses';
  const showComparisons = filter === 'all' || filter === 'comparisons';

  return (
    <aside
      className={cn(
        'surface-glass flex flex-col overflow-hidden',
        props.className,
      )}
    >
      {/* ── Panel header ────────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2 px-4 pt-4 pb-3">
        <h2 className="flex-1 truncate text-[0.9375rem] font-semibold tracking-[-0.01em]">
          Workspace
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
            if (props.activeWarehouseId) {
              props.onSelectWarehouse(props.activeWarehouseId);
            }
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

      {/* ── Filter pills ────────────────────────────────────────────────── */}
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

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="scroll-slim min-h-0 flex-1 space-y-4 overflow-y-auto px-3 pb-3">
        {showWarehouses && (
          <section>
            <SectionLabel
              icon={<WarehouseIcon className="size-3" />}
              label="Warehouses"
              count={warehouses.length}
            />
            {warehouses.length === 0 ? (
              <EmptyLine text={needle ? 'No matches' : 'No warehouses yet'} />
            ) : (
              <ul className="space-y-1.5">
                {warehouses.map((w) => {
                  const isActive = w.id === props.activeWarehouseId;
                  const isSelected = props.selectedWarehouseIds.has(w.id);
                  const editingThis = isEditing(w.id, 'warehouse');
                  return (
                    <li key={w.id}>
                      <div
                        className={cn(
                          'group bg-card shadow-soft rounded-2xl px-3 py-2.5 transition-all',
                          isActive && 'ring-primary/50 ring-2',
                          !isActive && isSelected && 'ring-primary/25 ring-1',
                          !isActive && 'hover:shadow-float',
                        )}
                      >
                        {editingThis ? (
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'dot',
                                isActive ? 'bg-primary' : 'bg-muted-foreground/30',
                              )}
                            />
                            <input
                              ref={inputRef}
                              value={draftName}
                              onChange={(e) => setDraftName(e.target.value)}
                              onBlur={commitEdit}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitEdit();
                                if (e.key === 'Escape') cancelEdit();
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="nodrag ring-primary/40 h-6 min-w-0 flex-1 rounded-lg bg-muted px-2 text-xs font-medium outline-none ring-1"
                            />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) =>
                              props.onSelectWarehouse(w.id, { additive: e.shiftKey })
                            }
                            onDoubleClick={() =>
                              beginEdit({ id: w.id, type: 'warehouse' }, w.name)
                            }
                            className="flex w-full items-center gap-2 text-left"
                            title={`${w.name} (double-click to rename)`}
                          >
                            <span
                              className={cn(
                                'dot',
                                isActive
                                  ? 'bg-primary'
                                  : isSelected
                                    ? 'bg-primary/50'
                                    : 'bg-muted-foreground/30',
                              )}
                            />
                            <span
                              className={cn(
                                'flex-1 truncate text-xs',
                                isActive ? 'font-semibold' : 'font-medium',
                              )}
                            >
                              {w.name}
                            </span>
                            <span className="text-muted-foreground shrink-0 text-[0.625rem]">
                              {isActive ? 'Active' : isSelected ? 'Selected' : ''}
                            </span>
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {showComparisons && (
          <section>
            <SectionLabel
              icon={<GitCompareArrows className="size-3" />}
              label="Comparisons"
              count={comparisons.length}
            />
            {comparisons.length === 0 ? (
              <EmptyLine text={needle ? 'No matches' : 'No comparisons yet'} />
            ) : (
              <ul className="space-y-1.5">
                {comparisons.map((c) => {
                  const editingThis = isEditing(c.id, 'comparison');
                  const isActive = c.id === props.activeComparisonId;
                  return (
                    <li key={c.id}>
                      <div
                        className={cn(
                          'group bg-card shadow-soft rounded-2xl px-3 py-2.5 transition-all',
                          isActive ? 'ring-primary/50 ring-2' : 'hover:shadow-float',
                        )}
                      >
                        {editingThis ? (
                          <div className="flex items-center gap-2">
                            <GitCompareArrows className="text-muted-foreground/60 size-3 shrink-0" />
                            <input
                              ref={inputRef}
                              value={draftName}
                              onChange={(e) => setDraftName(e.target.value)}
                              onBlur={commitEdit}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitEdit();
                                if (e.key === 'Escape') cancelEdit();
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="nodrag ring-primary/40 h-6 min-w-0 flex-1 rounded-lg bg-muted px-2 text-xs font-medium outline-none ring-1"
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
                            className="flex w-full cursor-pointer items-center gap-2 text-left outline-none"
                            title={`${c.name} (double-click to rename)`}
                          >
                            <span
                              className={cn(
                                'dot',
                                isActive ? 'bg-primary' : 'bg-muted-foreground/30',
                              )}
                            />
                            <GitCompareArrows className="text-muted-foreground/60 size-3 shrink-0" />
                            <span
                              className={cn(
                                'flex-1 truncate text-xs',
                                isActive ? 'font-semibold' : 'font-medium',
                              )}
                            >
                              {c.name}
                            </span>
                            <span className="text-muted-foreground tabular shrink-0 text-[0.625rem]">
                              {c.warehouseIds.length}w
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                props.onDeleteComparison(c.id);
                              }}
                              className="hover:bg-destructive/10 hover:text-destructive shrink-0 rounded-full p-1 opacity-0 transition-all group-hover:opacity-100"
                              title="Delete comparison"
                              aria-label={`Delete ${c.name}`}
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
      </div>

      {/* ── Footer actions ──────────────────────────────────────────────── */}
      <div className="shrink-0 space-y-1.5 px-3 pb-3">
        <FooterAction onClick={props.onAddWarehouse} label="Add warehouse" />
        <FooterAction onClick={props.onNewComparison} label="New comparison" />
      </div>
    </aside>
  );
}

function SectionLabel({
  icon,
  label,
  count,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
}) {
  return (
    <div className="text-muted-foreground mb-2 flex items-center gap-1.5 px-1 text-[0.625rem] font-bold tracking-[0.08em] uppercase">
      {icon}
      <span>{label}</span>
      <span className="tabular opacity-60">({count})</span>
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return (
    <p className="text-muted-foreground px-1 py-2 text-xs italic">{text}</p>
  );
}

function FooterAction({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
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
