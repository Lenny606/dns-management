import React, { useState, useEffect } from 'react'
import { useRouter } from '@tanstack/react-router'
import { X, Loader2 } from 'lucide-react'
import { fetchDomainByIdFn, createDomainFn, updateDomainFn } from '#/server/domains'

interface DomainModalProps {
  mode: 'new' | 'edit'
  domainId?: number
  onClose: () => void
}

export default function DomainModal({ mode, domainId, onClose }: DomainModalProps) {
  const router = useRouter()
  
  // Form fields state
  const [name, setName] = useState('')
  const [type, setType] = useState<'primary' | 'secondary'>('primary')
  const [status, setStatus] = useState<'active' | 'inactive'>('active')
  const [serial, setSerial] = useState('')
  const [folder, setFolder] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  
  // Loading & error states
  const [loadingDomain, setLoadingDomain] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)

  // Generate a default serial based on the current date: YYYYMMDD01
  const generateDefaultSerial = () => {
    const now = new Date()
    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    return `${yyyy}${mm}${dd}01`
  }

  // Load domain data for editing
  useEffect(() => {
    if (mode === 'edit' && domainId) {
      setLoadingDomain(true)
      setServerError(null)
      fetchDomainByIdFn({ data: domainId })
        .then((domain) => {
          if (domain) {
            setName(domain.name)
            setType(domain.type as 'primary' | 'secondary')
            setStatus(domain.status as 'active' | 'inactive')
            setSerial(domain.serial)
            setFolder(domain.folder ?? '')
            if (domain.expiresAt) {
              const d = new Date(domain.expiresAt)
              const yyyy = d.getFullYear()
              const mm = String(d.getMonth() + 1).padStart(2, '0')
              const dd = String(d.getDate()).padStart(2, '0')
              setExpiresAt(`${yyyy}-${mm}-${dd}`)
            } else {
              setExpiresAt('')
            }
          } else {
            setServerError('Doména nebyla nalezena.')
          }
        })
        .catch((err) => {
          console.error(err)
          setServerError('Nepodařilo se načíst data domény.')
        })
        .finally(() => {
          setLoadingDomain(false)
        })
    } else {
      // Clear values and generate default serial for new domain
      setName('')
      setType('primary')
      setStatus('active')
      setSerial(generateDefaultSerial())
      setFolder('')
      setExpiresAt('')
      setErrors({})
      setServerError(null)
    }
  }, [mode, domainId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setServerError(null)

    // Basic client-side validation
    const newErrors: Record<string, string> = {}
    if (!name.trim()) {
      newErrors.name = 'Název domény je povinný.'
    } else if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(name.trim())) {
      newErrors.name = 'Neplatný formát domény (např. example.com).'
    }
    if (!serial.trim()) {
      newErrors.serial = 'Sériové číslo je povinné.'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: name.trim().toLowerCase(),
        type,
        status,
        serial: serial.trim(),
        folder: folder.trim() || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      }

      if (mode === 'edit' && domainId) {
        await updateDomainFn({
          data: {
            id: domainId,
            ...payload,
          },
        })
      } else {
        await createDomainFn({
          data: payload,
        })
      }

      // Refresh route data and close modal
      await router.invalidate()
      onClose()
    } catch (err: any) {
      console.error(err)
      setServerError(err?.message || 'Při ukládání došlo k chybě.')
    } finally {
      setSubmitting(false)
    }
  }

  // Handle click outside modal container to close
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(10,20,24,0.4)] p-4 backdrop-blur-md transition-opacity duration-200"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] shadow-2xl transition-all duration-200 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <h3 className="text-lg font-bold tracking-tight text-[var(--sea-ink)]">
            {mode === 'edit' ? 'Upravit doménu' : 'Přidat novou doménu'}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
            aria-label="Zavřít"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {loadingDomain ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <Loader2 size={32} className="animate-spin text-[var(--lagoon)]" />
            <p className="text-sm text-[var(--sea-ink-soft)]">Načítání dat domény...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            {serverError && (
              <div className="demo-alert-danger mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
                {serverError}
              </div>
            )}

            <div className="space-y-4">
              {/* Domain Name */}
              <div>
                <label className="mb-1.5 block text-sm font-bold text-[var(--sea-ink)]">
                  Název domény
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="example.com"
                  className={`demo-input ${errors.name ? 'border-red-500/50 focus:border-red-500' : ''}`}
                  disabled={submitting}
                  autoFocus={mode === 'new'}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              {/* Grid for Type and Status */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[var(--sea-ink)]">
                    Typ domény
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as 'primary' | 'secondary')}
                    className="demo-select"
                    disabled={submitting}
                  >
                    <option value="primary">Primární (primary)</option>
                    <option value="secondary">Sekundární (secondary)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[var(--sea-ink)]">
                    Stav
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                    className="demo-select"
                    disabled={submitting}
                  >
                    <option value="active">Aktivní (active)</option>
                    <option value="inactive">Neaktivní (inactive)</option>
                  </select>
                </div>
              </div>

              {/* Serial Number */}
              <div>
                <label className="mb-1.5 block text-sm font-bold text-[var(--sea-ink)]">
                  Sériové číslo (SOA serial)
                </label>
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="2026060703"
                  className={`demo-input ${errors.serial ? 'border-red-500/50 focus:border-red-500' : ''}`}
                  disabled={submitting}
                />
                {errors.serial && (
                  <p className="mt-1 text-xs text-red-600">{errors.serial}</p>
                )}
              </div>

              {/* Grid for Folder and Expires At */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[var(--sea-ink)]">
                    Složka <span className="text-xs font-normal text-[var(--sea-ink-soft)]">(nepovinné)</span>
                  </label>
                  <input
                    type="text"
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                    placeholder="Klientské projekty"
                    className="demo-input"
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[var(--sea-ink)]">
                    Datum expirace <span className="text-xs font-normal text-[var(--sea-ink-soft)]">(nepovinné)</span>
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="demo-input"
                    disabled={submitting}
                  />
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-[var(--line)] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="demo-button demo-button-secondary py-2"
                disabled={submitting}
              >
                Zrušit
              </button>
              <button
                type="submit"
                className="demo-button py-2 bg-[var(--lagoon)] text-white hover:bg-[var(--lagoon-deep)] border-none font-bold"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Ukládání...
                  </>
                ) : (
                  'Uložit'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
