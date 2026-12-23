import { type DragEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { listMediaFiles, uploadMediaImage } from '@/services/adminMediaService'
import type { AdminMediaFolder, AdminMediaItem, MockupFitMode, ProjectMockupStyle } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import {
  DEFAULT_MOCKUP_FIT,
  MOCKUP_FIT_CHOICES,
  MOCKUP_SIZE_GUIDES,
  sanitizeBackdropMeta,
  sanitizeBackdropText,
  sanitizeMockupFit,
} from '@/utils/homography'
import {
  formatFileSize,
  type ImageAspectPreset,
  type ProcessedImageStats,
  validateRawImageFile,
} from '@/utils/imageProcessor'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { AdminImageEditorModal, MOCKUP_STYLE_CHOICES } from './AdminImageEditorModal'

export const ADMIN_CARD_CLASS =
  'rounded-2xl bg-white shadow-[0_4px_24px_rgba(17,24,39,0.04)] border border-line/60'

export const ADMIN_INPUT_CLASS =
  'min-h-11 w-full rounded-xl border border-line/80 bg-ice/45 px-4 py-3 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm'

export const ADMIN_TEXTAREA_CLASS =
  'w-full rounded-xl border border-line/80 bg-ice/45 px-4 py-3 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm'

export const ADMIN_PILL_BTN_PRIMARY =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue px-6 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(36,91,219,0.22)] transition hover:bg-blue-hover disabled:opacity-60'

export const ADMIN_PILL_BTN_SECONDARY =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-xs font-semibold text-navy transition hover:border-navy disabled:opacity-50'

const stableKeyMap = new WeakMap<object, string>()
let stableKeyCounter = 0

/** Returns a stable React key for an object across array reorders and deletions. */
export function getStableObjectKey(item: object, prefix = 'item'): string {
  let key = stableKeyMap.get(item)
  if (!key) {
    key = `${prefix}-${++stableKeyCounter}`
    stableKeyMap.set(item, key)
  }
  return key
}

/** Propagates an object's stable React key onto its cloned replacement after an immutable update. */
export function preserveObjectKey<T extends object>(prev: object, next: T): T {
  const existing = stableKeyMap.get(prev)
  if (existing) {
    stableKeyMap.set(next, existing)
  }
  return next
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export type AdminIconName =
  | 'overview'
  | 'leads'
  | 'projects'
  | 'insights'
  | 'services'
  | 'pages'
  | 'media'
  | 'settings'
  | 'users'
  | 'key'
  | 'eyeOff'
  | 'logout'
  | 'external'
  | 'menu'
  | 'search'
  | 'upload'
  | 'info'
  | 'alert'
  | 'edit'
  | 'trash'
  | 'back'
  | 'eye'
  | 'bell'
  | 'copy'
  | 'download'
  | 'printer'
  | 'close'

export function AdminIcon({ name, className = 'h-4 w-4 shrink-0' }: { name: AdminIconName; className?: string }) {
  const paths: Record<AdminIconName, string> = {
    overview: 'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z',
    leads: 'M4 4h16v12H5.17L4 17.17V4Zm4 4h8m-8 4h5',
    projects: 'M3 7h18v13H3V7Zm6-4h6v4H9V3Z',
    insights: 'M5 3h11l3 3v15H5V3Zm3 6h8m-8 4h8m-8 4h5',
    services: 'M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5',
    pages: 'M4 5h16M4 12h16M4 19h10',
    media: 'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm4 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm12 7-4.5-4.5L11 16l-2.5-2.5L4 18',
    settings:
      'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm9 4-2.1.8a7.4 7.4 0 0 1-.8 1.9l1 2-2.2 2.2-2-1a7.4 7.4 0 0 1-1.9.8L12 21l-1-2.1a7.4 7.4 0 0 1-1.9-.8l-2 1L4.9 16.9l1-2a7.4 7.4 0 0 1-.8-1.9L3 12l2.1-.8a7.4 7.4 0 0 1 .8-1.9l-1-2 2.2-2.2 2 1a7.4 7.4 0 0 1 1.9-.8L12 3l1 2.1a7.4 7.4 0 0 1 1.9.8l2-1 2.2 2.2-1 2a7.4 7.4 0 0 1 .8 1.9L21 12Z',
    users:
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87m-4-12a4 4 0 0 1 0 7.75',
    key: 'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777Zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4',
    eyeOff:
      'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9',
    external: 'M14 4h6v6m0-6L10 14M18 14v5H5V6h5',
    menu: 'M4 7h16M4 12h16M4 17h16',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.35-4.35',
    upload: 'M12 16V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-10v4m0-8h.01',
    alert: 'M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
    edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5Z',
    trash: 'M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14Zm-9 5v6m4-6v6',
    back: 'M19 12H5m0 0 7 7m-7-7 7-7',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Zm11 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9Zm-4.27 13a2 2 0 0 1-3.46 0',
    copy: 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm-4 6H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1',
    download: 'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
    printer: 'M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6v-7Z',
    close: 'M18 6 6 18M6 6l12 12',
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d={paths[name]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AdminNotice({
  type,
  message,
  onDismiss,
}: {
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  onDismiss?: () => void
}) {
  const styles =
    type === 'success'
      ? 'bg-soft/75 text-navy border border-blue/20'
      : type === 'info'
        ? 'bg-soft/55 text-navy border border-blue/20'
        : type === 'warning'
          ? 'bg-amber-50 text-amber-900 border border-amber-200'
          : 'bg-danger/8 text-danger border border-danger/25'

  return (
    <div role="alert" className={`flex items-center justify-between gap-3 rounded-2xl px-5 py-3 text-sm font-medium ${styles}`}>
      <div className="flex min-w-0 items-center gap-3">
        <AdminIcon name={type === 'success' || type === 'info' ? 'info' : 'alert'} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-current opacity-70 transition hover:bg-white/60 hover:opacity-100"
        >
          <AdminIcon name="close" />
        </button>
      )}
    </div>
  )
}

export function AdminUnsavedChangesDialog({
  open,
  onKeepEditing,
  onDiscard,
}: {
  open: boolean
  onKeepEditing: () => void
  onDiscard: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onKeepEditing()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onKeepEditing])

  if (!open) return null

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unsaved-dialog-title"
        className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl sm:p-7`}
      >
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
            Unsaved Edits
          </span>
          <h2 id="unsaved-dialog-title" className="font-display text-xl font-bold text-navy">
            Discard unsaved changes?
          </h2>
          <p className="text-sm leading-relaxed text-slate">
            You have unsubmitted edits in this form. If you leave now, your draft changes will be discarded.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line/60 pt-4">
          <button type="button" onClick={onKeepEditing} className={ADMIN_PILL_BTN_SECONDARY}>
            Keep Editing
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-danger px-6 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Discard
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: 'bg-emerald-50 text-emerald-800',
    scheduled: 'bg-indigo-50 text-indigo-700',
    qualified: 'bg-emerald-50 text-emerald-800',
    new: 'bg-soft text-blue',
    contacted: 'bg-ice text-navy',
    draft: 'bg-amber-50 text-amber-800',
    archived: 'bg-ice text-slate',
    featured: 'bg-soft text-navy',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
        styles[status] ?? 'bg-ice text-slate'
      }`}
    >
      {status === 'scheduled' ? 'Terjadwal' : status}
    </span>
  )
}

export function TwoStepDeleteButton({
  label = 'Delete',
  confirmLabel = 'Confirm Delete',
  ariaLabel,
  disabled = false,
  onConfirm,
}: {
  label?: string
  confirmLabel?: string
  ariaLabel?: string
  disabled?: boolean
  onConfirm: () => Promise<void> | void
}) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleConfirm() {
    setBusy(true)
    try {
      await onConfirm()
      setConfirming(false)
    } finally {
      setBusy(false)
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5 disabled:opacity-50"
      >
        <AdminIcon name="trash" />
        <span>{label}</span>
      </button>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={handleConfirm}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-danger px-5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        <AdminIcon name="trash" />
        <span>{busy ? 'Deleting...' : confirmLabel}</span>
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => setConfirming(false)}
        className={ADMIN_PILL_BTN_SECONDARY}
      >
        Cancel
      </button>
    </div>
  )
}

export function AdminDetailActionBar({
  backLabel,
  onBack,
  onEdit,
  editLabel = 'Edit',
  editAriaLabel,
  deleteLabel = 'Delete',
  deleteAriaLabel,
  onDelete,
  extraActions,
}: {
  backLabel: string
  onBack: () => void
  onEdit?: () => void
  editLabel?: string
  editAriaLabel?: string
  deleteLabel?: string
  deleteAriaLabel?: string
  onDelete?: () => Promise<void> | void
  extraActions?: ReactNode
}) {
  return (
    <div className={`${ADMIN_CARD_CLASS} no-print flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
      <button type="button" onClick={onBack} className={ADMIN_PILL_BTN_SECONDARY}>
        <AdminIcon name="back" />
        <span>{backLabel}</span>
      </button>

      <div className="flex flex-wrap items-center gap-2.5">
        {extraActions}
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={editAriaLabel ?? editLabel}
            className={`${ADMIN_PILL_BTN_SECONDARY} min-w-11 hover:border-blue hover:text-blue`}
          >
            <AdminIcon name="edit" />
            <span>{editLabel}</span>
          </button>
        )}
        {onDelete && (
          <TwoStepDeleteButton label={deleteLabel} ariaLabel={deleteAriaLabel ?? deleteLabel} onConfirm={onDelete} />
        )}
      </div>
    </div>
  )
}

export function AdminOptionCardGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  columns = 3,
}: {
  label: string
  options: Array<{ value: T; title: string; subtitle?: string }>
  value: T
  onChange: (next: T) => void
  columns?: 2 | 3 | 4
}) {
  const gridCols =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : columns === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-3'

  return (
    <div className="space-y-2.5">
      <span className="block text-xs font-semibold text-navy">{label}</span>
      <div className={`grid gap-3 ${gridCols}`} role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const active = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={`flex min-h-11 items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                active
                  ? 'border-blue bg-soft/35 ring-1 ring-blue/30'
                  : 'border-line/80 bg-white hover:border-navy/40 hover:bg-ice/40'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  active ? 'border-blue bg-white' : 'border-line bg-white'
                }`}
              >
                {active && <span className="h-2 w-2 rounded-full bg-blue" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-navy capitalize">{opt.title}</span>
                {opt.subtitle && <span className="mt-0.5 block text-[11px] text-slate">{opt.subtitle}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function AdminMockupControlsPanel({
  id,
  label,
  style,
  fit,
  backdropText,
  metaLeft,
  metaRight,
  isBakedConsumer,
  switchedFromNone,
  onSelectStyle,
  onSelectFit,
  onChangeBackdropText,
  onChangeMetaLeft,
  onChangeMetaRight,
}: {
  id: string
  label: string
  style: ProjectMockupStyle
  fit: MockupFitMode
  backdropText: string
  metaLeft: string
  metaRight: string
  isBakedConsumer: boolean
  switchedFromNone: boolean
  onSelectStyle: (next: ProjectMockupStyle) => void
  onSelectFit: (next: MockupFitMode) => void
  onChangeBackdropText: (next: string) => void
  onChangeMetaLeft: (next: string) => void
  onChangeMetaRight: (next: string) => void
}) {
  const sizeGuide = MOCKUP_SIZE_GUIDES[style]

  return (
    <div className="space-y-2.5">
      <div
        className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
        role="group"
        aria-label={`${label} mockup style`}
      >
        {MOCKUP_STYLE_CHOICES.map((opt) => {
          const active = style === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectStyle(opt.value)}
              className={`inline-flex min-h-9 items-center justify-center rounded-xl px-2.5 text-[11px] font-semibold transition ${
                active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {switchedFromNone && style !== 'none' && !isBakedConsumer && (
        <p className="text-[11px] text-slate">
          Bingkai diganti dari file eksisting. Jika file lama terlanjur ter-crop sebelumnya, klik Remove Image lalu upload ulang aset penuh.
        </p>
      )}

      {isBakedConsumer && style !== 'none' && (
        <p className="text-[11px] text-slate">
          Mode Baked Canvas: bingkai mockup, Screen Fit, dan Backdrop Text di bawah akan dirender permanen menjadi WebP 1600×900 saat upload file baru.
        </p>
      )}

      <div className="rounded-xl border border-blue/15 bg-soft/35 px-3 py-2 text-[11px] text-navy">
        <span className="font-semibold">{sizeGuide.recommended}</span>
        <span className="block text-[10px] text-slate">{sizeGuide.compatible}</span>
      </div>

      {style !== 'none' && (
        <div className="space-y-1.5 rounded-xl border border-line/70 bg-ice/45 p-3">
          <span className="block text-[11px] font-semibold text-navy">Tampilan Layar (Screen Fit)</span>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={`${label} screen fit`}>
            {MOCKUP_FIT_CHOICES.map((opt) => {
              const active = fit === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectFit(opt.value)}
                  className={`flex min-h-10 flex-col items-center justify-center rounded-lg px-2 py-1.5 text-center transition ${
                    active ? 'bg-navy text-white shadow-xs' : 'bg-white text-slate hover:text-navy'
                  }`}
                >
                  <span className="text-[11px] font-bold">{opt.label}</span>
                  <span className={`text-[9px] leading-tight ${active ? 'text-white/80' : 'text-slate/85'}`}>
                    {opt.description}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {style === 'volcanic-laptop' && (
        <div className="space-y-2.5 rounded-xl border border-line/70 bg-ice/45 p-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-backdrop-text`} className="text-[11px] font-semibold text-navy">
                Tulisan Belakang Laptop (Backdrop Text)
              </label>
              <span className="font-mono text-[10px] font-semibold text-slate">{backdropText.length}/12</span>
            </div>
            <input
              id={`${id}-backdrop-text`}
              type="text"
              maxLength={12}
              value={backdropText}
              onChange={(e) => onChangeBackdropText(e.target.value.toUpperCase().slice(0, 12))}
              placeholder="Misal: FLUXOR (kosong = tanpa teks)"
              className={`${ADMIN_INPUT_CLASS} uppercase tracking-[0.06em]`}
            />
            <p className="text-[10px] text-slate">
              Optimal 4–8 huruf · Maks 12 karakter (1 baris). Kosongkan bila ingin latar oranye bersih.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 border-t border-line/50 pt-2 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <label htmlFor={`${id}-meta-left`} className="text-[10px] font-semibold text-navy">
                  Label Kiri Atas
                </label>
                <span className="font-mono text-[10px] text-slate">{metaLeft.length}/32</span>
              </div>
              <input
                id={`${id}-meta-left`}
                type="text"
                maxLength={32}
                value={metaLeft}
                onChange={(e) => onChangeMetaLeft(e.target.value.slice(0, 32))}
                placeholder="Landing Page + Mobile App"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <label htmlFor={`${id}-meta-right`} className="text-[10px] font-semibold text-navy">
                  Label Kanan Atas
                </label>
                <span className="font-mono text-[10px] text-slate">{metaRight.length}/32</span>
              </div>
              <input
                id={`${id}-meta-right`}
                type="text"
                maxLength={32}
                value={metaRight}
                onChange={(e) => onChangeMetaRight(e.target.value.slice(0, 32))}
                placeholder="UX / UI Design"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function AdminImageField({
  id,
  label,
  value,
  folder,
  onChange,
  showUrlInput = true,
  showLibraryPicker = true,
  persistPreview = true,
  onUploadComplete,
  defaultAspect = 'free',
  lockAspect = false,
  defaultMockupStyle = 'none',
  enableMockupPicker = true,
  mockupStyle,
  onMockupStyleChange,
  mockupFit,
  onMockupFitChange,
  backdropText,
  onBackdropTextChange,
  backdropMetaLeft,
  onBackdropMetaLeftChange,
  backdropMetaRight,
  onBackdropMetaRightChange,
}: {
  id: string
  label: string
  value: string | null
  folder: AdminMediaFolder
  onChange: (nextUrl: string | null) => void
  showUrlInput?: boolean
  showLibraryPicker?: boolean
  persistPreview?: boolean
  onUploadComplete?: (url: string, file: File, stats: ProcessedImageStats) => Promise<void> | void
  defaultAspect?: ImageAspectPreset
  lockAspect?: boolean
  defaultMockupStyle?: ProjectMockupStyle
  enableMockupPicker?: boolean
  mockupStyle?: ProjectMockupStyle
  onMockupStyleChange?: (next: ProjectMockupStyle) => void
  mockupFit?: MockupFitMode | null
  onMockupFitChange?: (next: MockupFitMode) => void
  backdropText?: string | null
  onBackdropTextChange?: (next: string) => void
  backdropMetaLeft?: string | null
  onBackdropMetaLeftChange?: (next: string) => void
  backdropMetaRight?: string | null
  onBackdropMetaRightChange?: (next: string) => void
}) {
  const isControlledMockup = Boolean(onMockupStyleChange)
  const [internalMockupStyle, setInternalMockupStyle] = useState<ProjectMockupStyle>(defaultMockupStyle)
  const [internalMockupFit, setInternalMockupFit] = useState<MockupFitMode>(DEFAULT_MOCKUP_FIT)
  const [internalBackdropText, setInternalBackdropText] = useState('')
  const [internalMetaLeft, setInternalMetaLeft] = useState('')
  const [internalMetaRight, setInternalMetaRight] = useState('')

  const effectiveMockupStyle: ProjectMockupStyle = !enableMockupPicker
    ? 'none'
    : isControlledMockup
      ? (mockupStyle ?? 'slate-macbook')
      : internalMockupStyle
  const effectiveMockupFit: MockupFitMode = isControlledMockup
    ? sanitizeMockupFit(mockupFit)
    : internalMockupFit
  const effectiveBackdropText = isControlledMockup ? (backdropText ?? '') : internalBackdropText
  const effectiveMetaLeft = isControlledMockup ? (backdropMetaLeft ?? '') : internalMetaLeft
  const effectiveMetaRight = isControlledMockup ? (backdropMetaRight ?? '') : internalMetaRight

  const fileRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [lastStats, setLastStats] = useState<ProcessedImageStats | null>(null)
  const [switchedFromNone, setSwitchedFromNone] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [libraryItems, setLibraryItems] = useState<AdminMediaItem[]>([])
  const [libraryLoading, setLibraryLoading] = useState(false)
  const [libraryError, setLibraryError] = useState<string | null>(null)
  const [libraryFilter, setLibraryFilter] = useState<'all' | AdminMediaFolder>(folder)
  const lastHandledChangeRef = useRef<{ id: string; value: string | null }>({ id, value })

  useEffect(() => {
    const prev = lastHandledChangeRef.current
    if (prev.id === id && prev.value === value) return
    lastHandledChangeRef.current = { id, value }
    setLastStats(null)
    setUploadError(null)
    setSwitchedFromNone(false)
    if (!isControlledMockup) {
      setInternalMockupStyle(defaultMockupStyle)
      setInternalMockupFit(DEFAULT_MOCKUP_FIT)
      setInternalBackdropText('')
      setInternalMetaLeft('')
      setInternalMetaRight('')
    }
  }, [id, value, defaultMockupStyle, isControlledMockup])

  useEffect(() => {
    if (!libraryOpen) return
    let active = true
    setLibraryLoading(true)
    setLibraryError(null)
    listMediaFiles()
      .then((items) => {
        if (active) setLibraryItems(items)
      })
      .catch((err) => {
        if (active) setLibraryError(err instanceof Error ? err.message : 'Failed to load media library.')
      })
      .finally(() => {
        if (active) setLibraryLoading(false)
      })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLibraryOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      active = false
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [libraryOpen])

  function handleFilePicked(file: File | undefined, extraError?: string) {
    if (!file) return
    setUploadError(extraError ?? null)
    const validationError = validateRawImageFile(file)
    if (validationError) {
      setUploadError(validationError)
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    setPendingFile(file)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleConfirmEditor(processedFile: File, stats: ProcessedImageStats) {
    setUploadError(null)
    const url = await uploadMediaImage(processedFile, folder)
    setLastStats(stats)
    setPendingFile(null)
    if (!isControlledMockup) {
      // Baked upload already rendered any chosen frame cleanly into the image file
      setInternalMockupStyle(defaultMockupStyle)
    }
    if (persistPreview) {
      lastHandledChangeRef.current = { id, value: url }
      onChange(url)
    }
    await onUploadComplete?.(url, processedFile, stats)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const files = event.dataTransfer.files
    const dropped = files?.[0]
    if (dropped) {
      handleFilePicked(dropped)
    }
  }

  function handleRemove() {
    setLastStats(null)
    setUploadError(null)
    setSwitchedFromNone(false)
    onChange(null)
  }

  const handleStyleChange = (next: ProjectMockupStyle) => {
    setSwitchedFromNone(effectiveMockupStyle === 'none' && next !== 'none')
    if (onMockupStyleChange) {
      onMockupStyleChange(next)
    } else {
      setInternalMockupStyle(next)
    }
  }

  const handleFitChange = (next: MockupFitMode) => {
    const clean = sanitizeMockupFit(next)
    if (onMockupFitChange) {
      onMockupFitChange(clean)
    } else {
      setInternalMockupFit(clean)
    }
  }

  const handleBackdropTextChange = (next: string) => {
    const clean = sanitizeBackdropText(next)
    if (onBackdropTextChange) {
      onBackdropTextChange(clean)
    } else {
      setInternalBackdropText(clean)
    }
  }

  const handleMetaLeftChange = (next: string) => {
    const clean = sanitizeBackdropMeta(next)
    if (onBackdropMetaLeftChange) {
      onBackdropMetaLeftChange(clean)
    } else {
      setInternalMetaLeft(clean)
    }
  }

  const handleMetaRightChange = (next: string) => {
    const clean = sanitizeBackdropMeta(next)
    if (onBackdropMetaRightChange) {
      onBackdropMetaRightChange(clean)
    } else {
      setInternalMetaRight(clean)
    }
  }

  const visibleLibrary =
    libraryFilter === 'all' ? libraryItems : libraryItems.filter((item) => item.folder === libraryFilter)

  const mockupControlsNode = enableMockupPicker ? (
    <AdminMockupControlsPanel
      id={id}
      label={label}
      style={effectiveMockupStyle}
      fit={effectiveMockupFit}
      backdropText={effectiveBackdropText}
      metaLeft={effectiveMetaLeft}
      metaRight={effectiveMetaRight}
      isBakedConsumer={!isControlledMockup}
      switchedFromNone={switchedFromNone}
      onSelectStyle={handleStyleChange}
      onSelectFit={handleFitChange}
      onChangeBackdropText={handleBackdropTextChange}
      onChangeMetaLeft={handleMetaLeftChange}
      onChangeMetaRight={handleMetaRightChange}
    />
  ) : null

  return (
    <div className="space-y-3">
      <input
        ref={fileRef}
        id={showUrlInput || (value && persistPreview) ? undefined : id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={(e) => handleFilePicked(e.target.files?.[0])}
      />

      {value && persistPreview ? (
        <span className="block text-xs font-semibold text-navy">{label}</span>
      ) : (
        <label htmlFor={id} className="block text-xs font-semibold text-navy">
          {label}
        </label>
      )}

      {value && persistPreview ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-line/75 bg-white p-4">
          <div
            className={`${
              defaultAspect === '16:9' ? 'aspect-video' : defaultAspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/10]'
            } w-full max-w-md overflow-hidden rounded-2xl bg-ice`}
          >
            {enableMockupPicker && isControlledMockup && effectiveMockupStyle !== 'none' ? (
              <ProjectMockupFrame
                imageUrl={resolveMediaUrl(value)}
                alt={`${label} preview`}
                style={effectiveMockupStyle}
                projectName="Preview"
                mockupFit={effectiveMockupFit}
                backdropText={effectiveBackdropText}
                backdropMetaLeft={effectiveMetaLeft}
                backdropMetaRight={effectiveMetaRight}
                variant="overview"
              />
            ) : (
              <img
                src={resolveMediaUrl(value)}
                alt={`${label} preview`}
                className={`h-full w-full ${
                  enableMockupPicker || defaultAspect === 'free' ? 'object-contain' : 'object-cover'
                }`}
                loading="lazy"
              />
            )}
          </div>

          {mockupControlsNode}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-semibold text-blue">
              {lastStats
                ? `Uploaded · ${formatFileSize(lastStats.compressedBytes)} (${lastStats.width}×${lastStats.height})`
                : 'Uploaded · Ready'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                Replace File
              </button>
              {showLibraryPicker && (
                <button
                  type="button"
                  onClick={() => {
                    setLibraryFilter(folder)
                    setLibraryOpen(true)
                  }}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <AdminIcon name="media" />
                  <span>Choose from Library</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5"
              >
                Remove Image
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-line/75 bg-white p-4">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-4 text-center transition sm:p-6 ${
              dragging ? 'border-blue bg-soft/35' : 'border-line bg-ice/60 hover:border-blue/50'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue shadow-sm">
              <AdminIcon name="upload" className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-navy">
                Drag &amp; drop image into <code className="font-mono text-blue">{folder}/</code>, or choose an asset
              </p>
              <p className="mt-1 text-[11px] text-slate">
                JPEG, PNG, WebP, AVIF · raw up to 15 MB · Optimized WebP/JPEG
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-11 items-center rounded-full bg-navy px-5 text-xs font-semibold text-white transition hover:bg-blue"
              >
                Browse File
              </button>
              {showLibraryPicker && (
                <button
                  type="button"
                  onClick={() => {
                    setLibraryFilter(folder)
                    setLibraryOpen(true)
                  }}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <AdminIcon name="media" />
                  <span>Choose from Library</span>
                </button>
              )}
            </div>
          </div>

          {mockupControlsNode}

          {showUrlInput && (
            <input
              id={id}
              type="url"
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value || null)}
              placeholder="Or paste existing image URL (https://...)"
              className={ADMIN_INPUT_CLASS}
            />
          )}
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-xs text-danger">
          {uploadError}
        </p>
      )}

      <AdminImageEditorModal
        file={pendingFile}
        defaultAspect={defaultAspect}
        lockAspect={lockAspect}
        enableMockupPicker={enableMockupPicker}
        mockupStyle={effectiveMockupStyle}
        mockupFit={effectiveMockupFit}
        onMockupFitChange={isControlledMockup ? (next) => handleFitChange(next) : undefined}
        backdropText={effectiveBackdropText}
        onBackdropTextChange={isControlledMockup ? (next) => handleBackdropTextChange(next) : undefined}
        backdropMetaLeft={effectiveMetaLeft}
        onBackdropMetaLeftChange={isControlledMockup ? (next) => handleMetaLeftChange(next) : undefined}
        backdropMetaRight={effectiveMetaRight}
        onBackdropMetaRightChange={isControlledMockup ? (next) => handleMetaRightChange(next) : undefined}
        onMockupStyleChange={isControlledMockup ? (next) => handleStyleChange(next) : undefined}
        onCancel={() => setPendingFile(null)}
        onConfirm={handleConfirmEditor}
      />

      {libraryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLibraryOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="media-picker-title"
            className={`${ADMIN_CARD_CLASS} flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden shadow-2xl`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line/70 px-4 py-4 sm:px-6">
              <div>
                <h3 id="media-picker-title" className="font-display text-lg font-bold text-navy">
                  Choose from Media Library
                </h3>
                <p className="text-xs text-slate">Select an uploaded asset from Supabase Storage (`media`)</p>
              </div>
              <button
                type="button"
                aria-label="Close media library picker"
                onClick={() => setLibraryOpen(false)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-white text-navy hover:border-navy"
              >
                <AdminIcon name="close" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-line/60 bg-ice/50 px-4 py-3 sm:px-6">
              {(['all', 'projects', 'insights', 'pages'] as const).map((tab) => {
                const active = libraryFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLibraryFilter(tab)}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold capitalize transition ${
                      active ? 'bg-blue text-white' : 'bg-white text-slate hover:text-navy'
                    }`}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {libraryError && <AdminNotice type="error" message={libraryError} />}

              {libraryLoading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3" aria-busy="true">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-36 rounded-xl bg-ice" />
                  ))}
                </div>
              ) : visibleLibrary.length === 0 ? (
                <div className="rounded-xl bg-ice/60 p-10 text-center text-sm text-slate">
                  No uploaded images found in `{libraryFilter}` yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {visibleLibrary.map((item) => {
                    const selected = item.publicUrl === value
                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => {
                          setLastStats(null)
                          setUploadError(null)
                          setSwitchedFromNone(false)
                          lastHandledChangeRef.current = { id, value: item.publicUrl }
                          onChange(item.publicUrl)
                          setLibraryOpen(false)
                        }}
                        className={`group overflow-hidden rounded-xl border text-left transition ${
                          selected
                            ? 'border-blue ring-2 ring-blue/30'
                            : 'border-line/70 bg-white hover:border-blue/60'
                        }`}
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-ice">
                          <img
                            src={item.publicUrl}
                            alt={item.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                        <div className="space-y-1 p-3">
                          <span className="inline-flex rounded-full bg-soft px-2 py-0.5 text-[10px] font-semibold text-blue">
                            {item.folder}
                          </span>
                          <p className="truncate text-xs font-semibold text-navy">{item.name}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
