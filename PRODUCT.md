# Taro — Warehouse Picking Simulator

## What it is

A workspace for designing warehouse layouts and testing picking strategies
against them before committing to a physical change. Users generate or import a
warehouse, slot inventory into it, generate or upload orders, then simulate
single-order, batch, and zone picking to compare distance, time, cost, and
worker utilisation. Multiple warehouses can be run side by side in a comparison.

**Register: product.** Design serves the task. The user is mid-analysis; the
interface should recede and let the numbers and the floor plan lead.

## Who uses it

Operations and industrial-engineering people evaluating a fulfilment centre
layout. They are at a desk, on a wide monitor, in a bright office, working a
specific question ("does batch picking beat zone picking at this rack count?").
They read tables and floor plans fluently and want density over hand-holding.

## Surfaces

- **Project dashboard** — pick up or start a simulation project.
- **Workspace** — the main surface: a canvas of warehouse nodes with a workspace
  list on the left and a workbench (config / orders / simulation) on the right.
- **Layout configuration** — full-screen overlay for generating a warehouse.

## Design direction

Modelled on a soft, near-white operations console: the whole app sits as one
floating rounded card on a grey desk, with white surfaces stacked on it via wide
diffuse shadows rather than borders. Green is the single accent and carries
healthy state, storage racks, and primary actions; red is reserved strictly for
regression, error, and unreachable state. Numerals are tabular throughout —
values change constantly and must not jitter.

Colour strategy: **restrained**. Tinted neutrals plus one accent. The canvas is
the only place saturation is allowed to dominate, because there it is data.

## Non-negotiables

- Every figure on screen derives from live workspace state. A metric with no
  data is omitted, never faked or zero-filled.
- The canvas stays legible at any zoom; panels float over it and never push it.
- Simulation results are comparative — a single number is meaningless without
  the strategies it beat.
