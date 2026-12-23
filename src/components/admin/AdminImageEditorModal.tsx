import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react'
import type { MockupFitMode, ProjectMockupStyle } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import {
  MOCKUP_FIT_CHOICES,
  MOCKUP_SIZE_GUIDES,
  sanitizeBackdropMeta,
  sanitizeBackdropText,
  sanitizeMockupFit,
} from '@/utils/homography'
import {
  formatFileSize,
  getPresetAspectNumber,
  type ImageAspectPreset,
  loadImageElement,
  type ProcessedImageStats,
  processImageForUpload,
  renderTransformedCanvas,
  validateRawImageFile,
} from '@/utils/imageProcessor'
import { bakeMockupToFile } from '@/utils/mockupCanvas'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminNotice,
} from './AdminUi'

export const MOCKUP_STYLE_CHOICES: Array<{ value: ProjectMockupStyle; label: string; description: string }> = [
  { value: 'slate-macbook', label: 'Slate MacBook', description: 'Laptop 16:10 · Rasio utuh' },
  { value: 'studio-glass', label: 'Studio Glass', description: 'Glass Float · Rasio utuh' },
  { value: 'volcanic-laptop', label: 'Volcanic Laptop', description: 'Warm 3D · Backdrop teks' },
  { value: 'neon-tablet', label: 'Neon Tablet', description: 'Tablet + Hand · Rasio utuh' },
  { value: 'graphite-laptop', label: 'Graphite Laptop', description: 'Close-Up Kanan' },
  { value: 'none', label: 'Tanpa Mockup', description: 'Banner · Aspect Ratio' },
]

export function getMockupChoiceLabel(style?: ProjectMockupStyle): string {
  return MOCKUP_STYLE_CHOICES.find((item) => item.value === (style ?? 'none'))?.label ?? 'Tanpa Mockup'
}

const ASPECT_OPTIONS: Array<{ value: ImageAspectPreset; label: string }> = [
  { value: 'free', label: 'Original' },
  { value: '16:10', label: '16:10' },
  { value: '16:9', label: '16:9' },
  { value: '4:3', label: '4:3' },
  { value: '1:1', label: '1:1' },
]

export function AdminImageEditorModal({
  file,
  defaultAspect = 'free',
  lockAspect = false,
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
  onCancel,
  onConfirm,
}: {
  file: File | null
  defaultAspect?: ImageAspectPreset
  lockAspect?: boolean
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
  onCancel: () => void
  onConfirm: (processedFile: File, stats: ProcessedImageStats) => Promise<void> | void
}) {
  const resolvedInitialMockup: ProjectMockupStyle = enableMockupPicker
    ? (mockupStyle ?? (onMockupStyleChange ? 'slate-macbook' : 'none'))
    : 'none'
  const resolvedInitialFit = sanitizeMockupFit(mockupFit)
  const resolvedInitialBackdrop = sanitizeBackdropText(backdropText)
  const resolvedInitialMetaLeft = sanitizeBackdropMeta(backdropMetaLeft)
  const resolvedInitialMetaRight = sanitizeBackdropMeta(backdropMetaRight)

  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const loadedRef = useRef<{ img: HTMLImageElement; width: number; height: number; revoke: () => void } | null>(null)
  const dragStateRef = useRef<{ pointerId: number; startX: number; startY: number; startPanX: number; startPanY: number } | null>(null)
  const initialConfigRef = useRef({
    defaultAspect,
    lockAspect,
    enableMockupPicker,
    mockupStyle: resolvedInitialMockup,
    mockupFit: resolvedInitialFit,
    backdropText: resolvedInitialBackdrop,
    backdropMetaLeft: resolvedInitialMetaLeft,
    backdropMetaRight: resolvedInitialMetaRight,
  })
  initialConfigRef.current = {
    defaultAspect,
    lockAspect,
    enableMockupPicker,
    mockupStyle: resolvedInitialMockup,
    mockupFit: resolvedInitialFit,
    backdropText: resolvedInitialBackdrop,
    backdropMetaLeft: resolvedInitialMetaLeft,
    backdropMetaRight: resolvedInitialMetaRight,
  }

  const [localMockupStyle, setLocalMockupStyle] = useState<ProjectMockupStyle>(resolvedInitialMockup)
  const [localMockupFit, setLocalMockupFit] = useState<MockupFitMode>(resolvedInitialFit)
  const [localBackdropText, setLocalBackdropText] = useState<string>(resolvedInitialBackdrop)
  const [localMetaLeft, setLocalMetaLeft] = useState<string>(resolvedInitialMetaLeft)
  const [localMetaRight, setLocalMetaRight] = useState<string>(resolvedInitialMetaRight)
  const [previewMode, setPreviewMode] = useState<'mockup' | 'crop'>('mockup')
  const [aspectPreset, setAspectPreset] = useState<ImageAspectPreset>(
    enableMockupPicker && resolvedInitialMockup !== 'none' ? 'free' : defaultAspect,
  )
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [coarseRotationDeg, setCoarseRotationDeg] = useState(0)
  const [fineTiltDeg, setFineTiltDeg] = useState(0)
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)
  const [rawObjectUrl, setRawObjectUrl] = useState<string | null>(null)
  const [transformedPreviewUrl, setTransformedPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const isUsingMockup = enableMockupPicker && localMockupStyle !== 'none'
  const sizeGuide = MOCKUP_SIZE_GUIDES[localMockupStyle]
  const resolvedAspectPreset: ImageAspectPreset = isUsingMockup
    ? 'free'
    : lockAspect
      ? defaultAspect
      : aspectPreset
  // Mockup mode never crops via aspect preset — only 'none' exposes Aspect Ratio presets
  const resolvedAspectRatio = isUsingMockup ? null : getPresetAspectNumber(resolvedAspectPreset)
  const totalRotationDeg = coarseRotationDeg + fineTiltDeg
  const hasImageTransform =
    resolvedAspectRatio !== null ||
    zoom > 1.001 ||
    Math.abs(panX) > 0.001 ||
    Math.abs(panY) > 0.001 ||
    Math.abs(totalRotationDeg) > 0.001

  useEffect(() => {
    if (!file) {
      setRawObjectUrl(null)
      setTransformedPreviewUrl(null)
      return
    }

    const cfg = initialConfigRef.current
    const initialMockup: ProjectMockupStyle = cfg.enableMockupPicker ? cfg.mockupStyle : 'none'
    const initialUsingMockup = cfg.enableMockupPicker && initialMockup !== 'none'
    setLocalMockupStyle(initialMockup)
    setLocalMockupFit(cfg.mockupFit)
    setLocalBackdropText(cfg.backdropText)
    setLocalMetaLeft(cfg.backdropMetaLeft)
    setLocalMetaRight(cfg.backdropMetaRight)
    setPreviewMode('mockup')
    setAspectPreset(initialUsingMockup ? 'free' : cfg.defaultAspect)
    setZoom(1)
    setPanX(0)
    setPanY(0)
    setCoarseRotationDeg(0)
    setFineTiltDeg(0)
    setTransformedPreviewUrl(null)
    setError(null)

    const validationError = validateRawImageFile(file)
    if (validationError) {
      setRawObjectUrl(null)
      setError(validationError)
      return
    }

    const nextObjectUrl = URL.createObjectURL(file)
    setRawObjectUrl(nextObjectUrl)

    let cancelled = false
    loadImageElement(file)
      .then((loaded) => {
        if (cancelled) {
          loaded.revoke()
          return
        }
        loadedRef.current?.revoke()
        loadedRef.current = loaded
        setNaturalSize({ width: loaded.width, height: loaded.height })
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to preview image.')
        }
      })

    return () => {
      cancelled = true
      URL.revokeObjectURL(nextObjectUrl)
      loadedRef.current?.revoke()
      loadedRef.current = null
      setNaturalSize(null)
      setRawObjectUrl(null)
    }
  }, [file])

  useEffect(() => {
    if (!file) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        onCancel()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [file, busy, onCancel])

  useEffect(() => {
    const loaded = loadedRef.current
    if (!loaded || !naturalSize) return

    if (isUsingMockup && previewMode === 'mockup') {
      if (!hasImageTransform) {
        setTransformedPreviewUrl(null)
        return
      }
      const timer = window.setTimeout(() => {
        const currentLoaded = loadedRef.current
        if (!currentLoaded) return
        const rendered = renderTransformedCanvas(
          currentLoaded.img,
          currentLoaded.width,
          currentLoaded.height,
          {
            aspectRatio: null,
            zoom,
            panX,
            panY,
            rotationDeg: totalRotationDeg,
          },
          1080,
        )
        setTransformedPreviewUrl(rendered.toDataURL('image/webp', 0.85))
      }, 40)
      return () => window.clearTimeout(timer)
    }

    const canvas = previewCanvasRef.current
    if (!canvas) return

    const rendered = renderTransformedCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      {
        aspectRatio: resolvedAspectRatio,
        zoom,
        panX,
        panY,
        rotationDeg: totalRotationDeg,
      },
      720,
    )

    canvas.width = rendered.width
    canvas.height = rendered.height
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(rendered, 0, 0)
    }
  }, [resolvedAspectRatio, zoom, panX, panY, totalRotationDeg, naturalSize, isUsingMockup, previewMode, hasImageTransform])

  if (!file) return null

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (busy || !naturalSize) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: panX,
      startPanY: panY,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = (event.clientX - drag.startX) / Math.max(80, rect.width / 2)
    const dy = (event.clientY - drag.startY) / Math.max(80, rect.height / 2)
    setPanX(Math.max(-1, Math.min(1, drag.startPanX - dx)))
    setPanY(Math.max(-1, Math.min(1, drag.startPanY - dy)))
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (drag && drag.pointerId === event.pointerId) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      dragStateRef.current = null
    }
  }

  function handleSelectMockupStyle(next: ProjectMockupStyle) {
    if (busy) return
    setLocalMockupStyle(next)
    if (next === 'none') {
      setPreviewMode('crop')
      setAspectPreset(defaultAspect)
      setPanX(0)
      setPanY(0)
    } else {
      setPreviewMode('mockup')
      setAspectPreset('free')
      setZoom(1)
      setPanX(0)
      setPanY(0)
    }
  }

  function resetAll() {
    setAspectPreset(isUsingMockup ? 'free' : defaultAspect)
    setZoom(1)
    setPanX(0)
    setPanY(0)
    setCoarseRotationDeg(0)
    setFineTiltDeg(0)
  }

  const shouldBakeMockup = isUsingMockup && !onMockupStyleChange

  async function handleConfirm() {
    if (!file || busy) return
    setBusy(true)
    setError(null)
    try {
      const { file: processedFile, stats } = shouldBakeMockup
        ? await bakeMockupToFile(file, totalRotationDeg, localMockupStyle as Exclude<ProjectMockupStyle, 'none'>, {
            aspectRatio: null,
            zoom,
            panX,
            panY,
            fitMode: localMockupFit,
            backdropText: localBackdropText,
            backdropMetaLeft: localMetaLeft,
            backdropMetaRight: localMetaRight,
          })
        : await processImageForUpload(file, {
            aspectRatio: resolvedAspectRatio,
            zoom,
            panX,
            panY,
            rotationDeg: totalRotationDeg,
          })
      await onConfirm(processedFile, stats)
      if (enableMockupPicker && onMockupStyleChange) {
        onMockupStyleChange(localMockupStyle)
      }
      if (enableMockupPicker && onMockupFitChange) {
        onMockupFitChange(localMockupFit)
      }
      if (enableMockupPicker && localMockupStyle === 'volcanic-laptop') {
        onBackdropTextChange?.(sanitizeBackdropText(localBackdropText))
        onBackdropMetaLeftChange?.(sanitizeBackdropMeta(localMetaLeft))
        onBackdropMetaRightChange?.(sanitizeBackdropMeta(localMetaRight))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress and upload image.')
    } finally {
      setBusy(false)
    }
  }

  const mockupPreviewSrc = hasImageTransform ? transformedPreviewUrl ?? rawObjectUrl : rawObjectUrl

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-editor-title"
        className={`${ADMIN_CARD_CLASS} flex max-h-[92vh] w-full max-w-2xl flex-col overflow-y-auto text-navy shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line/70 px-4 py-4 sm:px-6">
          <div>
            <h2 id="image-editor-title" className="font-display text-lg font-bold text-navy">
              {enableMockupPicker ? 'Prepare Visual, Mockup & Upload' : 'Crop, Position & Compress Image'}
            </h2>
            <p className="mt-0.5 text-xs text-slate">
              {isUsingMockup
                ? 'Pilih frame mockup di atas, pantau preview di tengah, lalu sesuaikan Fit / Zoom / Kemiringan di bawah.'
                : lockAspect
                  ? `Rasio crop dikunci ke ${defaultAspect}. Geser posisi di frame atau atur zoom & kemiringan, lalu upload sebagai WebP ringan.`
                  : 'Drag inside the frame to adjust position, set aspect ratio, then upload as lightweight WebP.'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Close image editor"
            onClick={onCancel}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-sm font-semibold text-navy hover:border-navy disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {error && <AdminNotice type="error" message={error} onDismiss={() => setError(null)} />}

          {/* 1. Mockup Style + Size Guide */}
          {enableMockupPicker && (
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-navy">Mockup Style</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Mockup style selector">
                {MOCKUP_STYLE_CHOICES.map((opt) => {
                  const active = localMockupStyle === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={busy}
                      aria-pressed={active}
                      onClick={() => handleSelectMockupStyle(opt.value)}
                      className={`flex min-h-11 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-blue bg-soft/45 text-navy ring-2 ring-blue/20'
                          : 'border-line/75 bg-ice/40 text-slate hover:border-blue/50 hover:text-navy'
                      }`}
                    >
                      <span className="text-xs font-bold text-navy">{opt.label}</span>
                      <span className="mt-0.5 text-[10px] leading-snug text-slate">{opt.description}</span>
                    </button>
                  )
                })}
              </div>

              <div className="rounded-xl border border-blue/15 bg-soft/35 px-3 py-2 text-[11px] text-navy">
                <span className="font-semibold">{sizeGuide.recommended}</span>
                <span className="block text-[10px] text-slate">{sizeGuide.compatible}</span>
              </div>
            </div>
          )}

          {/* 2. Preview Viewport: Live Mockup Frame OR Zoom/Position Canvas */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-navy p-4 sm:p-5">
            {isUsingMockup && (
              <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/10 p-1" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewMode === 'mockup'}
                  onClick={() => setPreviewMode('mockup')}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${
                    previewMode === 'mockup' ? 'bg-blue text-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Live Mockup Preview
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewMode === 'crop'}
                  onClick={() => setPreviewMode('crop')}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${
                    previewMode === 'crop' ? 'bg-blue text-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Atur Zoom, Posisi &amp; Kemiringan
                </button>
              </div>
            )}

            {isUsingMockup && previewMode === 'mockup' && mockupPreviewSrc ? (
              <div className="aspect-[16/9] w-full max-w-xl overflow-hidden rounded-xl border border-white/15 bg-[#060c1d]">
                <ProjectMockupFrame
                  imageUrl={mockupPreviewSrc}
                  alt="Live mockup preview"
                  style={localMockupStyle}
                  projectName="Live Preview"
                  mockupFit={localMockupFit}
                  backdropText={localBackdropText}
                  backdropMetaLeft={localMetaLeft}
                  backdropMetaRight={localMetaRight}
                  variant="overview"
                />
              </div>
            ) : (
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                title="Drag to reposition image"
                className="relative flex max-h-[42vh] max-w-full cursor-grab items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-black/30 select-none active:cursor-grabbing touch-none"
              >
                <canvas ref={previewCanvasRef} className="block max-h-[42vh] max-w-full object-contain" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <span className="border-r border-b border-white/15" />
                  <span className="border-r border-b border-white/15" />
                  <span className="border-b border-white/15" />
                  <span className="border-r border-b border-white/15" />
                  <span className="border-r border-b border-white/15" />
                  <span className="border-b border-white/15" />
                  <span className="border-r border-white/15" />
                  <span className="border-r border-white/15" />
                  <span />
                </div>
              </div>
            )}
            <p className="mt-2.5 text-[11px] text-white/75">
              Original: {formatFileSize(file.size)}
              {naturalSize ? ` (${naturalSize.width}×${naturalSize.height})` : ''} · Target: WebP Auto-Compress
            </p>
          </div>

          {/* 3. BELOW Preview: Tampilan Layar (Fill | Fit | Crop) */}
          {isUsingMockup && (
            <div className="space-y-2 rounded-2xl border border-line/70 bg-ice/45 p-4">
              <span className="block text-xs font-semibold text-navy">Tampilan Layar (Screen Fit)</span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Modal screen fit mode">
                {MOCKUP_FIT_CHOICES.map((opt) => {
                  const active = localMockupFit === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={busy}
                      aria-pressed={active}
                      onClick={() => setLocalMockupFit(opt.value)}
                      className={`flex min-h-11 flex-col items-center justify-center rounded-xl px-2.5 py-2 text-center transition ${
                        active ? 'bg-navy text-white shadow-xs' : 'bg-white text-slate hover:text-navy'
                      }`}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className={`mt-0.5 text-[10px] leading-tight ${active ? 'text-white/80' : 'text-slate'}`}>
                        {opt.description}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 4. BELOW Preview: Volcanic Laptop Backdrop Text & Corner Labels */}
          {enableMockupPicker && localMockupStyle === 'volcanic-laptop' && (
            <div className="space-y-3 rounded-2xl border border-line/70 bg-ice/55 p-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="modal-backdrop-text" className="text-xs font-semibold text-navy">
                    Tulisan Belakang Laptop (Backdrop Text)
                  </label>
                  <span className="font-mono text-[10px] font-semibold text-slate">
                    {localBackdropText.length}/12
                  </span>
                </div>
                <input
                  id="modal-backdrop-text"
                  type="text"
                  maxLength={12}
                  disabled={busy}
                  value={localBackdropText}
                  onChange={(e) => setLocalBackdropText(e.target.value.toUpperCase().slice(0, 12))}
                  placeholder="Misal: FLUXOR (kosong = tanpa teks)"
                  className={`${ADMIN_INPUT_CLASS} uppercase tracking-[0.06em]`}
                />
                <p className="text-[10px] text-slate">
                  Optimal 4–8 huruf · Maks 12 karakter (1 baris). Kosongkan bila ingin latar oranye bersih.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 border-t border-line/50 pt-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <label htmlFor="modal-meta-left" className="text-[11px] font-semibold text-navy">
                      Label Kiri Atas
                    </label>
                    <span className="font-mono text-[10px] text-slate">{localMetaLeft.length}/32</span>
                  </div>
                  <input
                    id="modal-meta-left"
                    type="text"
                    maxLength={32}
                    disabled={busy}
                    value={localMetaLeft}
                    onChange={(e) => setLocalMetaLeft(e.target.value.slice(0, 32))}
                    placeholder="Landing Page + Mobile App"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <label htmlFor="modal-meta-right" className="text-[11px] font-semibold text-navy">
                      Label Kanan Atas
                    </label>
                    <span className="font-mono text-[10px] text-slate">{localMetaRight.length}/32</span>
                  </div>
                  <input
                    id="modal-meta-right"
                    type="text"
                    maxLength={32}
                    disabled={busy}
                    value={localMetaRight}
                    onChange={(e) => setLocalMetaRight(e.target.value.slice(0, 32))}
                    placeholder="UX / UI Design"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 5. Transform Controls: Aspect Ratio ONLY when !isUsingMockup && !lockAspect; Zoom, Pan X/Y & Kemiringan always active */}
          <div className="space-y-4 rounded-2xl border border-line/65 bg-ice/45 p-4">
            {!isUsingMockup && !lockAspect && (
              <div className="space-y-2 border-b border-line/60 pb-3">
                <span className="block text-xs font-semibold text-navy">Aspect Ratio</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Crop aspect ratio presets">
                  {ASPECT_OPTIONS.map((opt) => {
                    const active = aspectPreset === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={busy}
                        aria-pressed={active}
                        onClick={() => {
                          setAspectPreset(opt.value)
                          setPanX(0)
                          setPanY(0)
                        }}
                        className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-xs font-semibold transition ${
                          active ? 'bg-blue text-white shadow-xs' : 'bg-white text-slate hover:bg-soft/60 hover:text-navy'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-navy">
                  <label htmlFor="editor-zoom">Zoom</label>
                  <span className="text-blue">{zoom.toFixed(2)}x</span>
                </div>
                <input
                  id="editor-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  disabled={busy}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-blue"
                />
              </div>

              {(zoom > 1.001 || Math.abs(totalRotationDeg) > 0.001 || (!isUsingMockup && resolvedAspectRatio !== null)) && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-navy">
                      <label htmlFor="editor-pan-x">Geser X</label>
                      <span className="font-mono text-[10px] text-slate">{Math.round(panX * 100)}%</span>
                    </div>
                    <input
                      id="editor-pan-x"
                      type="range"
                      min={-1}
                      max={1}
                      step={0.05}
                      disabled={busy}
                      value={panX}
                      onChange={(e) => setPanX(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-blue"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-navy">
                      <label htmlFor="editor-pan-y">Geser Y</label>
                      <span className="font-mono text-[10px] text-slate">{Math.round(panY * 100)}%</span>
                    </div>
                    <input
                      id="editor-pan-y"
                      type="range"
                      min={-1}
                      max={1}
                      step={0.05}
                      disabled={busy}
                      value={panY}
                      onChange={(e) => setPanY(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-blue"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 border-t border-line/60 pt-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-navy">
                    <label htmlFor="editor-tilt">Kemiringan Halus (Rotate)</label>
                    <span className="font-mono text-[11px] text-blue">
                      {fineTiltDeg > 0 ? `+${fineTiltDeg.toFixed(1)}°` : `${fineTiltDeg.toFixed(1)}°`}
                      {coarseRotationDeg !== 0 ? ` (${coarseRotationDeg}°)` : ''}
                    </span>
                  </div>
                  <input
                    id="editor-tilt"
                    type="range"
                    min={-15}
                    max={15}
                    step={0.5}
                    disabled={busy}
                    value={fineTiltDeg}
                    onChange={(e) => setFineTiltDeg(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-blue"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setCoarseRotationDeg((deg) => (deg - 90 + 360) % 360)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    -90°
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setCoarseRotationDeg((deg) => (deg + 90) % 360)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    +90°
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setPanX(0)
                      setPanY(0)
                    }}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    Center
                  </button>
                  <button type="button" disabled={busy} onClick={resetAll} className={ADMIN_PILL_BTN_SECONDARY}>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 px-4 py-4 sm:px-6">
          <button type="button" disabled={busy} onClick={onCancel} className={ADMIN_PILL_BTN_SECONDARY}>
            Cancel
          </button>
          <button
            type="button"
            disabled={busy || !naturalSize}
            onClick={() => void handleConfirm()}
            className={ADMIN_PILL_BTN_PRIMARY}
          >
            {busy ? 'Compressing & Uploading...' : 'Compress & Upload'}
          </button>
        </div>
      </div>
    </div>
  )
}
