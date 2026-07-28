import * as React from 'react'

import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'file:text-foreground placeholder:text-muted-foreground/70 selection:bg-primary selection:text-primary-foreground h-9 w-full min-w-0 rounded-xl border-0 bg-muted px-3.5 py-1 text-base transition-[color,box-shadow,background-color] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'hover:bg-secondary focus-visible:bg-card focus-visible:shadow-soft focus-visible:ring-primary/30 focus-visible:ring-2',
        'aria-invalid:ring-destructive/30 aria-invalid:ring-2',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
