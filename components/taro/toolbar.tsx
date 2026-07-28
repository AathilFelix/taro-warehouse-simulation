'use client';

import { cn } from '@/lib/utils';
import type { ToolType } from '@/lib/taro/types';
import { Grid3X3, User, Eraser, Move } from 'lucide-react';

interface ToolbarProps {
  selectedTool: ToolType;
  onToolChange: (tool: ToolType) => void;
}

const tools: { type: ToolType; label: string; icon: typeof Grid3X3 }[] = [
  { type: 'hand', label: 'Pan', icon: Move },
  { type: 'shelf', label: 'Shelf', icon: Grid3X3 },
  { type: 'worker', label: 'Worker', icon: User },
  { type: 'erase', label: 'Erase', icon: Eraser },
];

export function Toolbar({ selectedTool, onToolChange }: ToolbarProps) {
  return (
    <div className="pill-track">
      {tools.map(({ type, label, icon: Icon }) => {
        const isActive = selectedTool === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => onToolChange(type)}
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            className={cn(
              'flex size-9 items-center justify-center rounded-full transition-all duration-150 active:scale-95',
              isActive
                ? // Erase is destructive, so it reads red when armed.
                  type === 'erase'
                  ? 'bg-destructive text-white shadow-soft'
                  : 'bg-primary text-primary-foreground shadow-soft'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
