import React, { useState } from 'react'
import { AlertTriangle, Loader2, X } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  isDanger?: boolean
  onConfirm: () => Promise<void> | void
  onClose: () => void
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Potvrdit',
  cancelLabel = 'Zrušit',
  isDanger = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleConfirm = async () => {
    setError(null)
    setSubmitting(true)
    try {
      await onConfirm()
      onClose()
    } catch (err: any) {
      console.error(err)
      setError(err?.message || 'Akce se nezdařila.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose()
    }
  }

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(10,20,24,0.4)] p-4 backdrop-blur-md transition-opacity duration-200 animate-in fade-in"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] shadow-2xl transition-all duration-200 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--line)] px-6 py-4">
          <div className="flex items-center gap-3">
            {isDanger && (
              <div className="rounded-full bg-red-500/10 p-2 text-red-600">
                <AlertTriangle size={20} />
              </div>
            )}
            <h3 className="text-lg font-bold tracking-tight text-[var(--sea-ink)]">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] disabled:opacity-50"
            aria-label="Zavřít"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="demo-alert-danger mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <p className="text-sm text-[var(--sea-ink-soft)] leading-relaxed">
            {message}
          </p>

          {/* Footer actions */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[var(--line)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="demo-button demo-button-secondary py-2"
              disabled={submitting}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className={`demo-button py-2 border-none font-bold flex items-center gap-1.5 ${
                isDanger
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-[var(--lagoon)] text-white hover:bg-[var(--lagoon-deep)]'
              }`}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Zpracování...
                </>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
