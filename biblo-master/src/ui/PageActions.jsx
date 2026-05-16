import React from 'react'
import { cn } from '../lib/utils'

const PageActions = React.forwardRef(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center justify-end gap-2', className)}
      {...props}
    />
  )
)

PageActions.displayName = 'PageActions'

export { PageActions }
