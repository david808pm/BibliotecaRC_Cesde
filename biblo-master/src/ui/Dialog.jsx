import React, { useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../lib/utils'

const DialogContext = React.createContext(undefined)

const useDialogContext = () => {
  const context = React.useContext(DialogContext)
  if (!context) {
    throw new Error('Dialog components must be used within a Dialog component')
  }
  return context
}

const Dialog = ({ open = false, onOpenChange, children }) => {
  const [internalOpen, setInternalOpen] = useState(open)

  useEffect(() => {
    setInternalOpen(open)
  }, [open])

  const handleOpenChange = (newOpen) => {
    setInternalOpen(newOpen)
    onOpenChange?.(newOpen)
  }

  return (
    <DialogContext.Provider value={{ open: internalOpen, onOpenChange: handleOpenChange }}>
      {children}
    </DialogContext.Provider>
  )
}

const DialogTrigger = React.forwardRef(
  ({ onClick, children, ...props }, ref) => {
    const { onOpenChange } = useDialogContext()

    const handleClick = (e) => {
      onOpenChange(true)
      onClick?.(e)
    }

    return (
      <button ref={ref} onClick={handleClick} {...props}>
        {children}
      </button>
    )
  }
)

DialogTrigger.displayName = 'DialogTrigger'

const DialogContent = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { open, onOpenChange } = useDialogContext()
    const contentRef = useRef(null)

    useEffect(() => {
      const handleClickOutside = (e) => {
        if (contentRef.current && !contentRef.current.contains(e.target)) {
          onOpenChange(false)
        }
      }

      if (open) {
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
      }
    }, [open, onOpenChange])

    if (!open) return null

    return (
      <>
        <div className="fixed inset-0 z-40 bg-black/50" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            ref={ref}
            className={cn(
              'relative w-full max-w-lg rounded-lg border border-border bg-background p-6 shadow-lg',
              className
            )}
            {...props}
          >
            <button
              onClick={() => onOpenChange(false)}
              className="absolute right-4 top-4 p-1 hover:bg-muted rounded-md transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            {children}
          </div>
        </div>
      </>
    )
  }
)

DialogContent.displayName = 'DialogContent'

const DialogHeader = React.forwardRef(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 text-center sm:text-left mb-4', className)}
      {...props}
    />
  )
)

DialogHeader.displayName = 'DialogHeader'

const DialogTitle = React.forwardRef(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn('text-lg font-semibold leading-none tracking-tight', className)}
      {...props}
    />
  )
)

DialogTitle.displayName = 'DialogTitle'

const DialogDescription = React.forwardRef(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
)

DialogDescription.displayName = 'DialogDescription'

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
}
