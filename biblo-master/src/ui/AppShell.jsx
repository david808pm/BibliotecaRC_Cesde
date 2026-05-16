import React from 'react'
import { cn } from '../lib/utils'

const AppShell = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex h-screen bg-background', className)}
    {...props}
  />
))
AppShell.displayName = 'AppShell'

const AppShellSidebar = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'w-64 border-r border-border bg-card overflow-y-auto hidden md:flex md:flex-col',
      className
    )}
    {...props}
  />
))
AppShellSidebar.displayName = 'AppShellSidebar'

const AppShellMain = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex-1 overflow-y-auto', className)}
    {...props}
  />
))
AppShellMain.displayName = 'AppShellMain'

const MobileSidebarTrigger = React.forwardRef(({ className, ...props }, ref) => (
  <button
    ref={ref}
    className={cn('md:hidden p-2', className)}
    {...props}
  />
))
MobileSidebarTrigger.displayName = 'MobileSidebarTrigger'

const Sidebar = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col h-full', className)}
    {...props}
  />
))
Sidebar.displayName = 'Sidebar'

const SidebarHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('border-b border-border p-4', className)}
    {...props}
  />
))
SidebarHeader.displayName = 'SidebarHeader'

const SidebarContent = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex-1 overflow-y-auto p-4', className)}
    {...props}
  />
))
SidebarContent.displayName = 'SidebarContent'

const SidebarGroup = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('space-y-4', className)}
    {...props}
  />
))
SidebarGroup.displayName = 'SidebarGroup'

const SidebarGroupLabel = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider',
      className
    )}
    {...props}
  />
))
SidebarGroupLabel.displayName = 'SidebarGroupLabel'

const SidebarItem = React.forwardRef(
  ({ className, icon, label, active, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium cursor-pointer transition-colors',
        active
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-secondary text-foreground',
        className
      )}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {label && <span>{label}</span>}
    </div>
  )
)
SidebarItem.displayName = 'SidebarItem'

const SidebarFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('border-t border-border p-4', className)}
    {...props}
  />
))
SidebarFooter.displayName = 'SidebarFooter'

export {
  AppShell,
  AppShellSidebar,
  AppShellMain,
  MobileSidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarItem,
  SidebarFooter,
}
