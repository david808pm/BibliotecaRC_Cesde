import React from 'react'
import { cn } from '../lib/utils'

const StatGroup = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4', className)}
    {...props}
  />
))

StatGroup.displayName = 'StatGroup'

const Stat = React.forwardRef(({ label, value, icon, className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('rounded-lg border border-border bg-card p-4', className)}
    {...props}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          {label}
        </p>
        <p className="text-2xl font-bold mt-2">{value}</p>
      </div>

      {icon && <div className="text-3xl text-primary opacity-20">{icon}</div>}
    </div>
  </div>
))

Stat.displayName = 'Stat'

export { StatGroup, Stat }