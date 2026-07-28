import type { Warehouse } from './types';

export interface ZoneStat {
  /** Z-level, 1-based. */
  z: number;
  label: string;
  /** Storage bins on this level. */
  bins: number;
  /** Bins holding at least one unit. */
  occupiedBins: number;
  /** Total units held on this level. */
  units: number;
  /** Distinct SKUs held on this level. */
  skus: number;
  /** occupiedBins / bins, 0–100. */
  fillPct: number;
}

export interface WarehouseStats {
  bins: number;
  occupiedBins: number;
  units: number;
  skus: number;
  /** occupiedBins / bins, 0–100. Zero when the warehouse has no bins. */
  fillPct: number;
  shelves: number;
  zones: ZoneStat[];
}

/**
 * Rolls the warehouse grid up into per-zone occupancy.
 *
 * Every figure here is counted off the actual grid rather than the generation
 * config, so a hand-edited or imported warehouse reports what it really holds.
 */
export function computeWarehouseStats(warehouse: Warehouse): WarehouseStats {
  const byZone = new Map<
    number,
    { bins: number; occupiedBins: number; units: number; skus: Set<string> }
  >();

  let bins = 0;
  let occupiedBins = 0;
  let units = 0;
  const allSkus = new Set<string>();

  for (const row of warehouse.grid) {
    for (const cell of row) {
      for (const loc of cell.locations) {
        const z = loc.z ?? 1;
        let zone = byZone.get(z);
        if (!zone) {
          zone = { bins: 0, occupiedBins: 0, units: 0, skus: new Set() };
          byZone.set(z, zone);
        }

        const qty = loc.quantity ?? 0;
        bins += 1;
        units += qty;
        zone.bins += 1;
        zone.units += qty;

        if (qty > 0) {
          occupiedBins += 1;
          zone.occupiedBins += 1;
        }
        if (loc.sku) {
          allSkus.add(loc.sku);
          zone.skus.add(loc.sku);
        }
      }
    }
  }

  const zones: ZoneStat[] = [...byZone.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([z, v]) => ({
      z,
      label: `Z${z}`,
      bins: v.bins,
      occupiedBins: v.occupiedBins,
      units: v.units,
      skus: v.skus.size,
      fillPct: v.bins > 0 ? (v.occupiedBins / v.bins) * 100 : 0,
    }));

  return {
    bins,
    occupiedBins,
    units,
    skus: allSkus.size,
    fillPct: bins > 0 ? (occupiedBins / bins) * 100 : 0,
    shelves: warehouse.shelves.length,
    zones,
  };
}

/** Compact thousands formatting for dense table cells: 1204 → "1.2k". */
export function compactNumber(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) {
    const k = n / 1000;
    return `${k >= 10 ? Math.round(k) : k.toFixed(1)}k`;
  }
  return `${(n / 1_000_000).toFixed(1)}M`;
}
