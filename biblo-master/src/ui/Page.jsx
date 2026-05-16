import React from 'react'
import { cn } from '../lib/utils'

const Page = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('w-full', className)}
    {...props}
  />
))
Page.displayName = 'Page'

const PageHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('border-b border-border px-6 py-4', className)}
    {...props}
  />
))
PageHeader.displayName = 'PageHeader'

const PageTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h1
    ref={ref}
    className={cn('text-3xl font-bold tracking-tight', className)}
    {...props}
  />
))
PageTitle.displayName = 'PageTitle'

const PageDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-muted-foreground', className)}
    {...props}
  />
))
PageDescription.displayName = 'PageDescription'

const PageBody = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('px-6 py-6 space-y-6', className)}
    {...props}
  />
))
PageBody.displayName = 'PageBody'

export { Page, PageHeader, PageTitle, PageDescription, PageBody }
