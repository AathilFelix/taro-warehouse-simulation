'use client';

import { ArrowLeft, Settings2, Bookmark, Search, Bell, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { KpiStat } from './kpi-stat';

export interface TopBarTab {
  value: string;
  label: string;
}

export interface TopBarKpi {
  value: number | string;
  label: string;
  series?: number[];
  trend?: 'up' | 'down';
}

interface TopBarProps {
  /** Large heading — the project being worked on. */
  title: string;
  /** Rendered under the title as a monospaced reference number. */
  subtitle?: string;
  onBack?: () => void;

  tabs: TopBarTab[];
  activeTab: string;
  onTabChange: (value: string) => void;

  kpis: TopBarKpi[];

  onOpenSettings?: () => void;
  onNewWarehouse?: () => void;
  /** Free-text filter surfaced through the magnifier control. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Set when something needs attention — shows a dot on the bell. */
  hasAlert?: boolean;
  alertTitle?: string;
}

export function TopBar({
  title,
  subtitle,
  onBack,
  tabs,
  activeTab,
  onTabChange,
  kpis,
  onOpenSettings,
  onNewWarehouse,
  searchValue,
  onSearchChange,
  hasAlert,
  alertTitle,
}: TopBarProps) {
  return (
    <header className="relative z-30 shrink-0 px-5 pt-4 pb-3">
      {/* ── Row 1: identity · section nav · account actions ─────────────── */}
      <div className="flex items-center gap-4">
        <div className="flex min-w-0 shrink-0 items-center gap-2.5">
          <img
            src="/taro%20transpara%20svg.svg"
            alt=""
            width={30}
            height={30}
            className="shrink-0"
          />
          <div className="leading-tight">
            <div className="text-[0.9375rem] font-bold tracking-[-0.01em]">Taro</div>
            <div className="text-muted-foreground text-[0.6875rem]">Warehouses</div>
          </div>
        </div>

        <nav className="pill-track mx-auto max-w-full overflow-x-auto scroll-slim">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              className="pill"
              data-active={tab.value === activeTab}
              onClick={() => onTabChange(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {onSearchChange && (
            <div className="relative hidden md:block">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
              <input
                value={searchValue ?? ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search"
                aria-label="Search warehouses and comparisons"
                className="bg-card shadow-soft placeholder:text-muted-foreground/70 focus-visible:ring-primary/30 h-9 w-36 rounded-full border-0 pr-3 pl-8 text-xs outline-none transition-all focus-visible:w-52 focus-visible:ring-2"
              />
            </div>
          )}
          <button
            type="button"
            className="icon-pill relative"
            title={alertTitle ?? 'No alerts'}
            aria-label={alertTitle ?? 'No alerts'}
          >
            <Bell className="size-4" />
            {hasAlert && (
              <span className="bg-destructive absolute top-2 right-2.5 size-1.5 rounded-full ring-2 ring-[var(--card)]" />
            )}
          </button>
          {onNewWarehouse && (
            <button
              type="button"
              onClick={onNewWarehouse}
              className="icon-pill text-primary"
              title="New warehouse"
              aria-label="New warehouse"
            >
              <Plus className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── Row 2: title · KPIs · view controls ─────────────────────────── */}
      <div className="mt-3 flex items-end gap-6">
        <div className="flex min-w-0 shrink-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="icon-pill"
              title="Back to dashboard"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="size-4" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">
              {title}
            </h1>
            {subtitle && (
              <div className="text-muted-foreground tabular truncate text-xs">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <div className="hidden min-w-0 flex-1 items-center gap-8 overflow-x-auto scroll-slim lg:flex">
          {kpis.map((kpi) => (
            <KpiStat
              key={kpi.label}
              value={kpi.value}
              label={kpi.label}
              series={kpi.series}
              trend={kpi.trend}
            />
          ))}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="icon-pill"
              title="Warehouse configuration"
              aria-label="Warehouse configuration"
            >
              <Settings2 className="size-4" />
            </button>
          )}
          <span
            className={cn('icon-pill cursor-default')}
            title="Changes save automatically"
          >
            <Bookmark className="size-4" />
          </span>
        </div>
      </div>
    </header>
  );
}
