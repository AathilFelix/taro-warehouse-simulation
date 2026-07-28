'use client';

import { useReactFlow } from '@xyflow/react';
import { Plus, Minus, Maximize2 } from 'lucide-react';

/**
 * Vertical zoom stack pinned to the right edge of the canvas.
 *
 * Separate rounded buttons rather than one segmented control — they sit over a
 * moving floor plan, and individual pills stay readable against whatever
 * happens to be beneath them.
 */
export function CanvasZoomControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  return (
    <div
      className="absolute top-1/2 z-30 flex -translate-y-1/2 flex-col gap-2"
      // Inset past the right-hand workbench panel so the stack stays reachable.
      style={{ right: 'calc(var(--panel-right-w) + var(--panel-gutter))' }}
    >
      <button
        type="button"
        onClick={() => zoomIn({ duration: 200 })}
        className="icon-pill"
        title="Zoom in"
        aria-label="Zoom in"
      >
        <Plus className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => zoomOut({ duration: 200 })}
        className="icon-pill"
        title="Zoom out"
        aria-label="Zoom out"
      >
        <Minus className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => fitView({ duration: 300, padding: 0.2 })}
        className="icon-pill"
        title="Fit to view"
        aria-label="Fit to view"
      >
        <Maximize2 className="size-4" />
      </button>
    </div>
  );
}
