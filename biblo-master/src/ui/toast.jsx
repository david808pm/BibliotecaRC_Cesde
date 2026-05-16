import React, { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { cn } from '../lib/utils'

const toastState = {
  toasts: [],
  listeners: [],
  addListener(listener) {
    this.listeners.push(listener)
  },
  removeListener(listener) {
    this.listeners = this.listeners.filter(l => l !== listener)
  },
  notify() {
    this.listeners.forEach(listener => listener([...this.toasts]))
  },
  add(toast) {
    this.toasts.push(toast)
    this.notify()
    setTimeout(() => {
      this.remove(toast.id)
    }, 3000)
  },
  remove(id) {
    this.toasts = this.toasts.filter(t => t.id !== id)
    this.notify()
  },
}

export const toast = {
  success(message) {
    toastState.add({
      id: Math.random().toString(36).substring(7),
      message,
      type: 'success',
    })
  },
  error(message) {
    toastState.add({
      id: Math.random().toString(36).substring(7),
      message,
      type: 'error',
    })
  },
  info(message) {
    toastState.add({
      id: Math.random().toString(36).substring(7),
      message,
      type: 'info',
    })
  },
}

const ToastItem = ({ toast: t, onClose }) => {
  const bgColor = {
    success: 'bg-green-100 border-green-200',
    error: 'bg-red-100 border-red-200',
    info: 'bg-blue-100 border-blue-200',
  }

  const textColor = {
    success: 'text-green-800',
    error: 'text-red-800',
    info: 'text-blue-800',
  }

  return (
    <div
      className={cn(
        'rounded-md border p-4 flex items-center justify-between gap-2 min-w-80 max-w-sm',
        bgColor[t.type]
      )}
    >
      <p className={cn('text-sm font-medium', textColor[t.type])}>
        {t.message}
      </p>

      <button
        onClick={() => onClose(t.id)}
        className="flex-shrink-0 inline-flex text-gray-400 hover:text-gray-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export const Toaster = () => {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    toastState.addListener(setToasts)
    return () => {
      toastState.removeListener(setToasts)
    }
  }, [])

  return (
    <div className="fixed bottom-0 right-0 p-4 space-y-2 z-50">
      {toasts.map(t => (
        <ToastItem
          key={t.id}
          toast={t}
          onClose={() => toastState.remove(t.id)}
        />
      ))}
    </div>
  )
}
