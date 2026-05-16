import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../lib/utils'

const SelectContext = React.createContext(undefined)

const useSelectContext = () => {
  const context = React.useContext(SelectContext)
  if (!context) {
    throw new Error('Select components must be used dentro de Select')
  }
  return context
}

const Select = ({ children, value = '', onValueChange }) => {
  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState(value)

  const handleChange = (val) => {
    setInternalValue(val)
    onValueChange?.(val)
    setOpen(false)
  }

  return (
    <SelectContext.Provider
      value={{
        value: internalValue,
        onChange: handleChange,
        open,
        setOpen,
      }}
    >
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  )
}

const SelectTrigger = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { setOpen, open } = useSelectContext()

    return (
      <button
        ref={ref}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm',
          className
        )}
        {...props}
      >
        {children}
        <ChevronDown className="h-4 w-4 opacity-50" />
      </button>
    )
  }
)

SelectTrigger.displayName = 'SelectTrigger'

const SelectValue = ({ placeholder }) => {
  const { value } = useSelectContext()
  return <span>{value || placeholder || 'Selecciona una opción'}</span>
}

const SelectContent = ({ children }) => {
  const { open, setOpen } = useSelectContext()
  const contentRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        contentRef.current &&
        !contentRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      return () =>
        document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open, setOpen])

  if (!open) return null

  return (
    <div
      ref={contentRef}
      className="absolute top-full left-0 right-0 z-50 mt-1 max-h-[300px] w-full overflow-y-auto rounded-md border border-border bg-popover"
    >
      {children}
    </div>
  )
}

const SelectItem = ({ value, children }) => {
  const { value: selectedValue, onChange } = useSelectContext()

  return (
    <button
      onClick={() => onChange(value)}
      className={cn(
        'flex w-full items-center px-3 py-2 text-sm hover:bg-accent',
        value === selectedValue && 'bg-accent'
      )}
      type="button"
    >
      {children}
    </button>
  )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
