// Centralized constants for Taro warehouse simulation

// Simulation defaults (can be overridden by user-provided profiles)
export const DEFAULT_WAREHOUSE_PROFILE = {
  scale: 2, // meters per grid cell
  workerSpeed: 60, // meters per minute
  pickTimePerItem: 6, // seconds per pick
} as const;

export const DEFAULT_LABOR_PROFILE = {
  costPerHour: 30, // dollars per labor hour
} as const;

// Canvas rendering
export const CELL_SIZE = 20;
export const GRID_COLOR = '#E8EBE9';
export const SHELF_COLOR = '#2FA36A'; // storage racks read green across the canvas
export const WORKER_COLOR = '#16211B'; // dark marker so it stays legible on green
export const EMPTY_COLOR = '#FFFFFF';

// Z-level colors — a green ramp, light (low) to dark (high)
export const Z_LEVEL_COLORS: Record<number, string> = {
  1: '#A7E3C2',
  2: '#4FC98A',
  3: '#279A62',
  4: '#12653F',
};

// Strategy visualization — green leads, red and blue separate the alternatives
export const STRATEGY_COLORS = {
  single: '#EF4444', // red
  batch: '#22C55E',  // green
  zone: '#3B82F6',   // blue
} as const;

export const STRATEGY_NAMES = {
  single: 'Single Order (Baseline)',
  batch: 'Batch Picking',
  zone: 'Zone Picking',
} as const;

// Worker colors (up to 10 workers)
export const WORKER_COLORS = [
  '#22C55E', // green
  '#3B82F6', // blue
  '#EF4444', // red
  '#14B8A6', // teal
  '#8B5CF6', // violet
  '#F59E0B', // amber
  '#EC4899', // pink
  '#0EA5E9', // sky
  '#F97316', // orange
  '#6366F1', // indigo
];

// Animation
export const REPLAY_DURATION_MS = 3000; // 3 seconds baseline for animation
