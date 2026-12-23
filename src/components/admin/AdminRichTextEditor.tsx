import { type ClipboardEvent, type KeyboardEvent as ReactKeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'
import { hasMeaningfulRichText, sanitizeInsightHtml } from '@/utils/insightRichText'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminImageField,
} from './AdminUi'

interface AdminRichTextEditorProps {
  editorKey: string
  value: string
  onChange: (nextHtml: string) => void
}

type BlockTag = 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'blockquote'

interface ActiveFormatsState {
  block: BlockTag
  bold: boolean
  italic: boolean
  underline: boolean
  ul: boolean
  ol: boolean
  link: boolean
  align: 'left' | 'center' | 'right' | 'justify'
  fontFamily: string
  fontColor: string
}

const DEFAULT_FORMATS: ActiveFormatsState = {
  block: 'p',
  bold: false,
  italic: false,
  underline: false,
  ul: false,
  ol: false,
  link: false,
  align: 'left',
  fontFamily: '',
  fontColor: '#111827',
}

const BLOCK_FORMAT_BUTTONS: Array<{ value: BlockTag; label: string; title: string }> = [
  { value: 'p', label: 'Paragraf', title: 'Paragraf Normal' },
  { value: 'h1', label: 'H1', title: 'Heading 1' },
  { value: 'h2', label: 'H2', title: 'Heading 2' },
  { value: 'h3', label: 'H3', title: 'Heading 3' },
  { value: 'h4', label: 'H4', title: 'Heading 4' },
  { value: 'h5', label: 'H5', title: 'Heading 5' },
  { value: 'h6', label: 'H6', title: 'Heading 6' },
]

const FONT_FAMILY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "'Inter', sans-serif", label: 'Inter (Default)' },
  { value: "'Manrope', sans-serif", label: 'Manrope (Tegas)' },
  { value: "'Plus Jakarta Sans', sans-serif", label: 'Plus Jakarta Sans' },
  { value: "'Lora', Georgia, serif", label: 'Lora (Serif Editorial)' },
  { value: "'Playfair Display', Georgia, serif", label: 'Playfair Display (Klasik)' },
  { value: "'JetBrains Mono', monospace", label: 'JetBrains Mono (Kode/Data)' },
]

const TEXT_COLOR_SWATCHES: Array<{ hex: string; name: string }> = [
  { hex: '#111827', name: 'Navy Gelap (Default)' },
  { hex: '#245bdb', name: 'Biru DEXS' },
  { hex: '#5e6779', name: 'Abu Slate' },
  { hex: '#047857', name: 'Hijau Emerald' },
  { hex: '#dc2626', name: 'Merah Tegas' },
  { hex: '#d97706', name: 'Oranye Amber' },
  { hex: '#7b61ff', name: 'Ungu Aksen' },
  { hex: '#ffffff', name: 'Putih' },
]

const INTERNAL_QUICK_LINKS = [
  { label: 'Layanan (/services)', href: '/services' },
  { label: 'Portofolio (/work)', href: '/work' },
  { label: 'Tentang (/about)', href: '/about' },
  { label: 'Konsultasi (/contact)', href: '/contact' },
]

type ImageAlign = 'left' | 'center' | 'right'

const IMAGE_WIDTH_PRESETS: Array<{ value: number; label: string }> = [
  { value: 100, label: '100% Penuh' },
  { value: 75, label: '75% Besar' },
  { value: 50, label: '50% Sedang' },
  { value: 25, label: '25% Kecil' },
]

const IMAGE_ALIGN_OPTIONS: Array<{ value: ImageAlign; label: string }> = [
  { value: 'left', label: 'Kiri' },
  { value: 'center', label: 'Tengah' },
  { value: 'right', label: 'Kanan' },
]

function clampImageWidthPct(raw: number): number {
  if (!Number.isFinite(raw)) return 100
  return Math.max(20, Math.min(100, Math.round(raw)))
}

function buildImageStyleString(widthPct: number, align: ImageAlign): string {
  const w = clampImageWidthPct(widthPct)
  const margin =
    align === 'center'
      ? 'margin-left: auto; margin-right: auto'
      : align === 'right'
        ? 'margin-left: auto; margin-right: 0'
        : 'margin-left: 0; margin-right: auto'
  return `width: ${w}%; max-width: 100%; height: auto; display: block; ${margin}`
}

function readImageAttributes(img: HTMLImageElement): { widthPct: number; align: ImageAlign; alt: string } {
  const dataW = img.getAttribute('data-width')
  const styleW = img.style.width || img.getAttribute('style')?.match(/width\s*:\s*(\d{1,3})%/i)?.[1] || ''
  const rawW = Number.parseInt(dataW || styleW.replace('%', ''), 10)
  const widthPct = Number.isFinite(rawW) && rawW >= 20 && rawW <= 100 ? rawW : 100

  const dataA = (img.getAttribute('data-align') ?? '').toLowerCase()
  const align: ImageAlign =
    dataA === 'center' || (img.style.marginLeft === 'auto' && img.style.marginRight === 'auto')
      ? 'center'
      : dataA === 'right' || img.style.marginLeft === 'auto'
        ? 'right'
        : 'left'

  return { widthPct, align, alt: img.getAttribute('alt') ?? '' }
}

function writeImageAttributes(img: HTMLImageElement, widthPct: number, align: ImageAlign, alt?: string) {
  const w = clampImageWidthPct(widthPct)
  img.setAttribute('data-width', String(w))
  img.setAttribute('data-align', align)
  img.setAttribute('style', buildImageStyleString(w, align))
  if (typeof alt === 'string') {
    img.setAttribute('alt', alt)
  }
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getSafeHref(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return null
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed) ||
    /^tel:/i.test(trimmed)
  ) {
    return trimmed
  }
  return `https://${trimmed}`
}

function AlignIcon({ type }: { type: 'left' | 'center' | 'right' | 'justify' }) {
  if (type === 'center') {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M2 3.5h12M4 6.5h8M2 9.5h12M4.5 12.5h7" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'right') {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M2 3.5h12M6 6.5h8M2 9.5h12M7 12.5h7" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'justify') {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M2 3.5h12M2 6.5h12M2 9.5h12M2 12.5h12" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M2 3.5h12M2 6.5h8M2 9.5h12M2 12.5h7" strokeLinecap="round" />
    </svg>
  )
}

function FullscreenIcon({ active }: { active: boolean }) {
  if (active) {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AdminRichTextEditor({ editorKey, value, onChange }: AdminRichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const lastLoadedKeyRef = useRef<string>('')
  const latestValueRef = useRef<string>(value)
  latestValueRef.current = value

  const [mode, setMode] = useState<'visual' | 'html'>('visual')
  const [fullscreen, setFullscreen] = useState(false)
  const [formats, setFormats] = useState<ActiveFormatsState>(DEFAULT_FORMATS)
  const [colorPopoverOpen, setColorPopoverOpen] = useState(false)
  const [customTextColor, setCustomTextColor] = useState('#245bdb')

  // Link popover state
  const [linkModalOpen, setLinkModalOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkText, setLinkText] = useState('')
  const [linkError, setLinkError] = useState<string | null>(null)

  // Image insert modal state
  const [imageModalOpen, setImageModalOpen] = useState(false)
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null)
  const [pendingImageAlt, setPendingImageAlt] = useState('')
  const [pendingImageWidth, setPendingImageWidth] = useState<number>(100)
  const [pendingImageAlign, setPendingImageAlign] = useState<ImageAlign>('center')

  // Active clicked image inside editor canvas
  const selectedImgRef = useRef<HTMLImageElement | null>(null)
  const [selectedImageState, setSelectedImageState] = useState<{
    widthPct: number
    align: ImageAlign
    alt: string
  } | null>(null)

  const clearSelectedImage = useCallback(() => {
    const el = editorRef.current
    if (el) {
      el.querySelectorAll('img[data-rte-selected]').forEach((img) => {
        img.removeAttribute('data-rte-selected')
      })
    }
    selectedImgRef.current = null
    setSelectedImageState(null)
  }, [])

  useEffect(() => {
    if (!fullscreen) return
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFullscreen(false)
      }
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [fullscreen])

  useEffect(() => {
    if (mode !== 'visual') return
    const el = editorRef.current
    if (!el) return

    try {
      document.execCommand('defaultParagraphSeparator', false, 'p')
    } catch {
      // Ignore if unsupported
    }

    const keyChanged = lastLoadedKeyRef.current !== editorKey
    const isFocused = document.activeElement === el || el.contains(document.activeElement)
    const cleanDomHtml = el.innerHTML.replace(/\sdata-rte-selected(?:="[^"]*")?/gi, '')
    if (keyChanged || (!isFocused && cleanDomHtml !== value)) {
      lastLoadedKeyRef.current = editorKey
      el.innerHTML = value || ''
      if (keyChanged) {
        selectedImgRef.current = null
        setSelectedImageState(null)
      }
    }
  }, [editorKey, value, mode])

  const emitHtml = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const html = el.innerHTML.replace(/\sdata-rte-selected(?:="[^"]*")?/gi, '')
    if (!hasMeaningfulRichText(html)) {
      if (latestValueRef.current !== '') onChange('')
      return
    }
    if (html !== latestValueRef.current) {
      onChange(html)
    }
  }, [onChange])

  const saveSelection = useCallback(() => {
    const sel = window.getSelection()
    const el = editorRef.current
    if (!sel || sel.rangeCount === 0 || !el) return
    const range = sel.getRangeAt(0)
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange()
    }
  }, [])

  const restoreSelection = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    el.focus()
    const sel = window.getSelection()
    if (!sel) return
    if (savedRangeRef.current) {
      try {
        sel.removeAllRanges()
        sel.addRange(savedRangeRef.current)
        return
      } catch {
        // Fallback to placing caret at the end
      }
    }
    const range = document.createRange()
    range.selectNodeContents(el)
    range.collapse(false)
    sel.removeAllRanges()
    sel.addRange(range)
  }, [])

  const syncToolbarState = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return
    const node = sel.anchorNode
    if (!node || !el.contains(node)) return

    saveSelection()

    let block: BlockTag = 'p'
    let cur: Node | null = node
    let inLink = false
    let detectedFont = ''
    let detectedColor = '#111827'
    while (cur && cur !== el) {
      if (cur.nodeType === Node.ELEMENT_NODE) {
        const htmlEl = cur as HTMLElement
        const tag = htmlEl.tagName.toLowerCase()
        if (tag === 'a') inLink = true
        if (!detectedFont && htmlEl.style.fontFamily) {
          detectedFont = htmlEl.style.fontFamily
        }
        if (detectedColor === '#111827' && htmlEl.style.color) {
          detectedColor = htmlEl.style.color
        }
        if (/^(h[1-6]|blockquote|p)$/.test(tag) && block === 'p') {
          block = tag as BlockTag
        }
      }
      cur = cur.parentNode
    }

    const align: ActiveFormatsState['align'] = document.queryCommandState('justifyCenter')
      ? 'center'
      : document.queryCommandState('justifyRight')
        ? 'right'
        : document.queryCommandState('justifyFull')
          ? 'justify'
          : 'left'

    setFormats({
      block,
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      ul: document.queryCommandState('insertUnorderedList'),
      ol: document.queryCommandState('insertOrderedList'),
      link: inLink,
      align,
      fontFamily: detectedFont,
      fontColor: detectedColor,
    })
  }, [saveSelection])

  useEffect(() => {
    if (mode !== 'visual') return
    const onSelectionChange = () => syncToolbarState()
    document.addEventListener('selectionchange', onSelectionChange)
    return () => document.removeEventListener('selectionchange', onSelectionChange)
  }, [mode, syncToolbarState])

  function runCommand(command: string, commandVal?: string, useCss = false) {
    if (mode !== 'visual') return
    restoreSelection()
    if (useCss) {
      try {
        document.execCommand('styleWithCSS', false, 'true')
      } catch {
        // Ignore if unsupported
      }
    }
    document.execCommand(command, false, commandVal)
    emitHtml()
    syncToolbarState()
  }

  function applyBlockFormat(tag: BlockTag) {
    if (mode !== 'visual') return
    restoreSelection()
    if (tag === 'blockquote' && formats.block === 'blockquote') {
      document.execCommand('formatBlock', false, '<p>')
    } else {
      document.execCommand('formatBlock', false, `<${tag}>`)
    }
    emitHtml()
    syncToolbarState()
  }

  function applySpanStyle(styleProp: 'fontFamily' | 'color', styleVal: string) {
    if (mode !== 'visual') return
    restoreSelection()
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0)
      const span = document.createElement('span')
      span.style[styleProp] = styleVal
      try {
        span.appendChild(range.extractContents())
        range.insertNode(span)
        sel.removeAllRanges()
        const nextRange = document.createRange()
        nextRange.selectNodeContents(span)
        sel.addRange(nextRange)
        savedRangeRef.current = nextRange.cloneRange()
        emitHtml()
        syncToolbarState()
        return
      } catch {
        // Fall through to execCommand fallback
      }
    }
    if (styleProp === 'fontFamily') runCommand('fontName', styleVal, true)
    else runCommand('foreColor', styleVal, true)
  }

  function openLinkPopover() {
    saveSelection()
    setColorPopoverOpen(false)
    setLinkError(null)
    const sel = window.getSelection()
    let selectedText = ''
    let existingHref = ''
    if (sel && sel.rangeCount > 0) {
      selectedText = sel.toString().trim()
      let node: Node | null = sel.anchorNode
      while (node && node !== editorRef.current) {
        if (node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName.toLowerCase() === 'a') {
          existingHref = (node as HTMLAnchorElement).getAttribute('href') ?? ''
          if (!selectedText) selectedText = (node.textContent ?? '').trim()
          break
        }
        node = node.parentNode
      }
    }
    setLinkUrl(existingHref)
    setLinkText(selectedText)
    setImageModalOpen(false)
    setLinkModalOpen(true)
  }

  function handleApplyLink() {
    const safeHref = getSafeHref(linkUrl)
    if (!safeHref) {
      setLinkError('Masukkan URL yang valid, misalnya /services atau https://dexsdigital.com')
      return
    }
    restoreSelection()
    const sel = window.getSelection()
    const hasSelectionText = Boolean(sel && sel.toString().trim().length > 0)
    const displayLabel = linkText.trim() || safeHref
    const isExternal = /^https?:\/\//i.test(safeHref) && !safeHref.toLowerCase().includes('dexsdigital.com')
    const targetAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''

    if (hasSelectionText && (!linkText.trim() || linkText.trim() === sel?.toString().trim())) {
      document.execCommand('createLink', false, safeHref)
      const activeAnchor = sel?.anchorNode?.parentElement?.closest('a')
      if (activeAnchor && isExternal) {
        activeAnchor.setAttribute('target', '_blank')
        activeAnchor.setAttribute('rel', 'noopener noreferrer')
      }
    } else {
      const anchorHtml = `<a href="${escapeHtmlAttr(safeHref)}"${targetAttrs}>${escapeHtmlAttr(displayLabel)}</a>&nbsp;`
      document.execCommand('insertHTML', false, anchorHtml)
    }

    emitHtml()
    syncToolbarState()
    setLinkModalOpen(false)
  }

  function handleInsertImage() {
    if (!pendingImageUrl) return
    restoreSelection()
    const cleanSrc = escapeHtmlAttr(resolveMediaUrl(pendingImageUrl))
    const cleanAlt = escapeHtmlAttr(pendingImageAlt.trim() || 'Ilustrasi artikel Dexs Digital')
    const safeW = clampImageWidthPct(pendingImageWidth)
    const styleStr = escapeHtmlAttr(buildImageStyleString(safeW, pendingImageAlign))
    const html = `<p><img src="${cleanSrc}" alt="${cleanAlt}" data-width="${safeW}" data-align="${pendingImageAlign}" style="${styleStr}" /></p><p><br /></p>`
    document.execCommand('insertHTML', false, html)
    emitHtml()
    setPendingImageUrl(null)
    setPendingImageAlt('')
    setPendingImageWidth(100)
    setPendingImageAlign('center')
    setImageModalOpen(false)
  }

  function updateSelectedImage(patch: { widthPct?: number; align?: ImageAlign; alt?: string }) {
    const img = selectedImgRef.current
    if (!img || !editorRef.current?.contains(img)) {
      clearSelectedImage()
      return
    }
    const current = readImageAttributes(img)
    const nextWidth = patch.widthPct !== undefined ? clampImageWidthPct(patch.widthPct) : current.widthPct
    const nextAlign = patch.align ?? current.align
    const nextAlt = patch.alt !== undefined ? patch.alt : current.alt
    writeImageAttributes(img, nextWidth, nextAlign, nextAlt)
    setSelectedImageState({ widthPct: nextWidth, align: nextAlign, alt: nextAlt })
    emitHtml()
  }

  function removeSelectedImage() {
    const img = selectedImgRef.current
    if (!img || !editorRef.current?.contains(img)) {
      clearSelectedImage()
      return
    }
    const parentP = img.parentElement
    img.remove()
    if (parentP && parentP.tagName.toLowerCase() === 'p' && !parentP.textContent?.trim() && !parentP.querySelector('img')) {
      parentP.remove()
    }
    clearSelectedImage()
    emitHtml()
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' && !event.shiftKey && mode === 'visual') {
      const sel = window.getSelection()
      const anchorEl =
        sel?.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.anchorNode as Element)
          : sel?.anchorNode?.parentElement
      if (anchorEl?.closest('h1, h2, h3, h4, h5, h6')) {
        window.setTimeout(() => {
          const nextSel = window.getSelection()
          const nextEl =
            nextSel?.anchorNode?.nodeType === Node.ELEMENT_NODE
              ? (nextSel.anchorNode as Element)
              : nextSel?.anchorNode?.parentElement
          const headingEl = nextEl?.closest('h1, h2, h3, h4, h5, h6')
          if (headingEl && !(headingEl.textContent ?? '').trim()) {
            try {
              document.execCommand('formatBlock', false, '<p>')
            } catch {
              // Ignore if unsupported
            }
            emitHtml()
            syncToolbarState()
          }
        }, 0)
      }
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const htmlData = event.clipboardData.getData('text/html')
    const plainData = event.clipboardData.getData('text/plain')
    if (htmlData) {
      event.preventDefault()
      const clean = sanitizeInsightHtml(htmlData)
      if (clean) {
        document.execCommand('insertHTML', false, clean)
      } else if (plainData) {
        document.execCommand('insertText', false, plainData)
      }
      emitHtml()
      syncToolbarState()
    }
  }

  function switchMode(nextMode: 'visual' | 'html') {
    if (nextMode === mode) return
    if (nextMode === 'html') {
      clearSelectedImage()
      emitHtml()
      setLinkModalOpen(false)
      setImageModalOpen(false)
      setColorPopoverOpen(false)
      setMode('html')
    } else {
      const cleaned = sanitizeInsightHtml(value)
      onChange(cleaned)
      setMode('visual')
    }
  }

  const toolbarBtnClass = (active: boolean) =>
    `inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${
      active
        ? 'border-blue bg-blue text-white shadow-xs'
        : 'border-line/70 bg-white text-navy hover:border-navy hover:bg-ice/60'
    }`

  const selectClass =
    'h-8 rounded-lg border border-line/70 bg-white px-2.5 text-xs font-semibold text-navy outline-none focus:border-blue disabled:opacity-40'

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-white shadow-2xl'
          : 'overflow-hidden rounded-2xl border border-line/80 bg-white shadow-xs'
      }
    >
      {/* Top Classic Action Strip (+ Tambah Media, Visual | Code, Layar Penuh) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-ice/80 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              saveSelection()
              clearSelectedImage()
              setColorPopoverOpen(false)
              setLinkModalOpen(false)
              setPendingImageUrl(null)
              setPendingImageAlt('')
              setPendingImageWidth(100)
              setPendingImageAlign('center')
              setImageModalOpen((prev) => !prev)
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue/40 bg-white px-3 text-xs font-semibold text-blue transition hover:border-blue hover:bg-soft/40 disabled:opacity-40"
            title="Tambahkan gambar ke dalam artikel"
          >
            + Tambah Media
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-line bg-white p-0.5">
            <button
              type="button"
              onClick={() => switchMode('visual')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                mode === 'visual' ? 'bg-navy text-white' : 'text-slate hover:text-navy'
              }`}
            >
              Visual
            </button>
            <button
              type="button"
              onClick={() => switchMode('html')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                mode === 'html' ? 'bg-navy text-white' : 'text-slate hover:text-navy'
              }`}
            >
              Code
            </button>
          </div>

          <button
            type="button"
            aria-pressed={fullscreen}
            onClick={() => setFullscreen((prev) => !prev)}
            title={fullscreen ? 'Keluar dari Layar Penuh (Esc)' : 'Layar Penuh'}
            aria-label={fullscreen ? 'Keluar dari Layar Penuh' : 'Layar Penuh'}
            className={`${toolbarBtnClass(fullscreen)} gap-1.5`}
          >
            <FullscreenIcon active={fullscreen} />
            <span className="hidden sm:inline">{fullscreen ? 'Keluar' : 'Layar Penuh'}</span>
          </button>
        </div>
      </div>

      {/* Formatting Toolbar (Button-Group Headings, Font, Color, Inline, Align Icons, Lists, Blockquote, Link, HR, Clear) */}
      <div
        role="toolbar"
        aria-label="Toolbar pemformatan artikel"
        className="space-y-2 border-b border-line/70 bg-ice/45 px-3 py-2.5 sm:px-4"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Heading Pill / Button Group (No dropdown) */}
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Pilih paragraf atau heading">
            {BLOCK_FORMAT_BUTTONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={mode !== 'visual'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyBlockFormat(opt.value)}
                title={opt.title}
                className={`${toolbarBtnClass(mode === 'visual' && formats.block === opt.value)} disabled:opacity-40`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          {/* Jenis Font Selector */}
          <select
            aria-label="Jenis font"
            disabled={mode !== 'visual'}
            value={
              FONT_FAMILY_OPTIONS.find((f) =>
                formats.fontFamily.toLowerCase().includes(f.label.split(' ')[0].toLowerCase()),
              )?.value ?? ''
            }
            onMouseDown={() => saveSelection()}
            onChange={(e) => {
              if (e.target.value) applySpanStyle('fontFamily', e.target.value)
            }}
            className={selectClass}
          >
            <option value="">Jenis Font</option>
            {FONT_FAMILY_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          {/* Warna Font Picker */}
          <div className="relative">
            <button
              type="button"
              disabled={mode !== 'visual'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                saveSelection()
                setColorPopoverOpen((prev) => !prev)
              }}
              className={`${toolbarBtnClass(colorPopoverOpen)} gap-1.5 disabled:opacity-40`}
              title="Warna Font"
              aria-label="Warna Font"
            >
              <span className="font-bold">A</span>
              <span
                className="h-2.5 w-3.5 rounded-xs border border-line"
                style={{ backgroundColor: formats.fontColor || '#111827' }}
                aria-hidden="true"
              />
            </button>
            {colorPopoverOpen && mode === 'visual' && (
              <div className="absolute top-10 left-0 z-30 w-52 space-y-2.5 rounded-xl border border-line bg-white p-3 shadow-xl">
                <p className="text-[11px] font-bold text-navy">Pilih Warna Font</p>
                <div className="flex flex-wrap gap-1.5">
                  {TEXT_COLOR_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        applySpanStyle('color', sw.hex)
                        setCustomTextColor(sw.hex)
                        setColorPopoverOpen(false)
                      }}
                      title={sw.name}
                      aria-label={sw.name}
                      className="h-6 w-6 rounded-md border border-line transition hover:scale-110"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-line/60 pt-2">
                  <label htmlFor="rte-custom-color" className="text-[11px] text-slate">
                    Bebas:
                  </label>
                  <input
                    id="rte-custom-color"
                    type="color"
                    value={customTextColor}
                    onChange={(e) => {
                      setCustomTextColor(e.target.value)
                      applySpanStyle('color', e.target.value)
                    }}
                    className="h-7 w-12 cursor-pointer rounded border border-line bg-white p-0.5"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Row 2: B I U, Alignment Icons Only, Lists, Kutipan, Tautan, Garis, Clear */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line/50 pt-2">
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('bold')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.bold)} font-bold disabled:opacity-40`}
            title="Tebal (Bold)"
            aria-label="Tebal"
          >
            B
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('italic')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.italic)} italic disabled:opacity-40`}
            title="Miring (Italic)"
            aria-label="Miring"
          >
            I
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('underline')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.underline)} underline disabled:opacity-40`}
            title="Garis Bawah (Underline)"
            aria-label="Garis Bawah"
          >
            U
          </button>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          {/* Text Alignment Icons ONLY */}
          {(
            [
              { cmd: 'justifyLeft', key: 'left', label: 'Rata Kiri' },
              { cmd: 'justifyCenter', key: 'center', label: 'Rata Tengah' },
              { cmd: 'justifyRight', key: 'right', label: 'Rata Kanan' },
              { cmd: 'justifyFull', key: 'justify', label: 'Rata Kiri-Kanan (Justify)' },
            ] as const
          ).map((item) => (
            <button
              key={item.cmd}
              type="button"
              disabled={mode !== 'visual'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand(item.cmd)}
              className={`${toolbarBtnClass(mode === 'visual' && formats.align === item.key)} px-2 disabled:opacity-40`}
              title={item.label}
              aria-label={item.label}
            >
              <AlignIcon type={item.key} />
            </button>
          ))}

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('insertUnorderedList')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.ul)} disabled:opacity-40`}
            title="Daftar Poin (Bullet List)"
          >
            • List
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('insertOrderedList')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.ol)} disabled:opacity-40`}
            title="Daftar Bernomor (Numbered List)"
          >
            1. List
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyBlockFormat('blockquote')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.block === 'blockquote')} disabled:opacity-40`}
            title="Kutipan (Blockquote)"
          >
            &ldquo; Kutipan
          </button>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={openLinkPopover}
            className={`${toolbarBtnClass(mode === 'visual' && (formats.link || linkModalOpen))} disabled:opacity-40`}
            title="Sisip Tautan Internal / Eksternal"
          >
            Tautan
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('insertHorizontalRule')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Sisipkan Garis Pemisah"
          >
            ― Garis
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('removeFormat')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Bersihkan Format Teks"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Inline Insert Link Bar */}
      {linkModalOpen && mode === 'visual' && (
        <div className="space-y-3 border-b border-line/70 bg-soft/30 px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-navy">Sisipkan atau Ubah Tautan</p>
            <div className="flex flex-wrap gap-1.5">
              {INTERNAL_QUICK_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setLinkUrl(item.href)
                    if (!linkText.trim()) setLinkText(item.label.split(' ')[0])
                    setLinkError(null)
                  }}
                  className="rounded-full border border-line bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy hover:border-blue hover:text-blue"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => {
                setLinkUrl(e.target.value)
                setLinkError(null)
              }}
              placeholder="URL tujuan (/services atau https://...)"
              aria-label="URL tautan artikel"
              className={ADMIN_INPUT_CLASS}
            />
            <input
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="Teks yang tampil (opsional jika teks sudah diblok)"
              aria-label="Teks tautan artikel"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          {linkError && <p className="text-xs font-medium text-danger">{linkError}</p>}

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleApplyLink} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-9 px-4 text-xs`}>
              Terapkan Tautan
            </button>
            {formats.link && (
              <button
                type="button"
                onClick={() => {
                  runCommand('unlink')
                  setLinkModalOpen(false)
                }}
                className="inline-flex min-h-9 items-center rounded-full border border-danger/35 bg-white px-3.5 text-xs font-semibold text-danger hover:border-danger"
              >
                Lepas Tautan
              </button>
            )}
            <button
              type="button"
              onClick={() => setLinkModalOpen(false)}
              className={`${ADMIN_PILL_BTN_SECONDARY} min-h-9 px-4`}
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Inline Insert Image Panel */}
      {imageModalOpen && mode === 'visual' && (
        <div className="space-y-4 border-b border-line/70 bg-ice/60 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-navy">Sisip Media ke Dalam Isi Artikel</p>
            <button
              type="button"
              onClick={() => setImageModalOpen(false)}
              className={`${ADMIN_PILL_BTN_SECONDARY} min-h-9 px-3.5`}
            >
              Batal
            </button>
          </div>

          <AdminImageField
            id="rte-inline-image"
            label="Upload Gambar Baru atau Pilih dari Galeri Media"
            value={pendingImageUrl}
            folder="insights"
            defaultAspect="free"
            defaultMockupStyle="none"
            enableMockupPicker={false}
            showUrlInput={false}
            onChange={(url) => setPendingImageUrl(url)}
          />

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-line/70 bg-white p-3.5 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="rte-inline-img-width" className="text-xs font-semibold text-navy">
                  Ukuran Lebar Gambar
                </label>
                <span className="rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-bold text-blue">
                  {pendingImageWidth}%
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {IMAGE_WIDTH_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setPendingImageWidth(preset.value)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      pendingImageWidth === preset.value
                        ? 'border-blue bg-blue text-white'
                        : 'border-line bg-ice/60 text-navy hover:border-blue/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                id="rte-inline-img-width"
                type="range"
                min={20}
                max={100}
                step={5}
                value={pendingImageWidth}
                onChange={(e) => setPendingImageWidth(clampImageWidthPct(Number(e.target.value)))}
                className="w-full accent-blue"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-navy">Perataan Gambar</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Perataan gambar baru">
                {IMAGE_ALIGN_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={pendingImageAlign === opt.value}
                    onClick={() => setPendingImageAlign(opt.value)}
                    className={`min-h-9 rounded-lg border px-3.5 text-xs font-semibold transition ${
                      pendingImageAlign === opt.value
                        ? 'border-navy bg-navy text-white'
                        : 'border-line bg-ice/60 text-navy hover:border-navy'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate">
                Ukuran dan posisi masih bisa diubah kapan saja dengan mengklik gambar di editor.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="rte-inline-img-alt" className="text-xs font-semibold text-navy">
                Keterangan Gambar (Alt Text)
              </label>
              <input
                id="rte-inline-img-alt"
                type="text"
                value={pendingImageAlt}
                onChange={(e) => setPendingImageAlt(e.target.value)}
                placeholder="Contoh: Grafik pertumbuhan konversi landing page klien"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <button
              type="button"
              disabled={!pendingImageUrl}
              onClick={handleInsertImage}
              className={`${ADMIN_PILL_BTN_PRIMARY} min-h-11 px-5`}
            >
              Sisipkan ke Artikel
            </button>
          </div>
        </div>
      )}

      {/* Selected Image Resize & Alignment Bar */}
      {selectedImageState && mode === 'visual' && (
        <div
          role="region"
          aria-label="Pengaturan gambar terpilih"
          className="sticky top-16 z-10 space-y-3 border-b border-blue/30 bg-soft/95 px-4 py-3.5 shadow-sm backdrop-blur-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-navy">Atur Gambar Terpilih</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue shadow-xs">
                Lebar {selectedImageState.widthPct}% · {selectedImageState.align === 'center' ? 'Tengah' : selectedImageState.align === 'right' ? 'Kanan' : 'Kiri'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={removeSelectedImage}
                className="inline-flex min-h-8 items-center rounded-lg border border-danger/40 bg-white px-3 text-xs font-semibold text-danger transition hover:border-danger hover:bg-rose-50"
              >
                Hapus Gambar
              </button>
              <button
                type="button"
                onClick={clearSelectedImage}
                className="inline-flex min-h-8 items-center rounded-lg border border-line bg-white px-3 text-xs font-semibold text-slate transition hover:border-navy hover:text-navy"
              >
                Selesai
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_0.9fr_1fr] lg:items-end">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-navy">Ukuran Lebar</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => updateSelectedImage({ widthPct: pct })}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      selectedImageState.widthPct === pct
                        ? 'border-blue bg-blue text-white'
                        : 'border-line bg-white text-navy hover:border-blue/50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
                <input
                  type="range"
                  aria-label="Slider ukuran gambar"
                  min={20}
                  max={100}
                  step={5}
                  value={selectedImageState.widthPct}
                  onChange={(e) => updateSelectedImage({ widthPct: clampImageWidthPct(Number(e.target.value)) })}
                  className="ml-1 min-w-[90px] flex-1 accent-blue"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-navy">Perataan Posisi</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Perataan gambar terpilih">
                {IMAGE_ALIGN_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selectedImageState.align === opt.value}
                    onClick={() => updateSelectedImage({ align: opt.value })}
                    className={`min-h-8 rounded-lg border px-3 text-xs font-semibold transition ${
                      selectedImageState.align === opt.value
                        ? 'border-navy bg-navy text-white'
                        : 'border-line bg-white text-navy hover:border-navy'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="rte-selected-img-alt" className="block text-[11px] font-semibold text-navy">
                Alt Text Gambar
              </label>
              <input
                id="rte-selected-img-alt"
                type="text"
                value={selectedImageState.alt}
                onChange={(e) => updateSelectedImage({ alt: e.target.value })}
                placeholder="Keterangan gambar..."
                className={`${ADMIN_INPUT_CLASS} min-h-9 bg-white py-1.5 text-xs`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Writing Canvas */}
      {mode === 'visual' ? (
        <div className={`relative bg-white ${fullscreen ? 'flex-1 overflow-y-auto' : ''}`}>
          {!hasMeaningfulRichText(value) && (
            <div className="pointer-events-none absolute top-6 left-6 right-6 text-sm text-slate/65">
              Mulai ketik isi artikel Anda di sini seperti menulis di WordPress... Pilih Paragraf atau Heading H1–H6, jenis font, warna huruf, perataan, daftar poin, kutipan, tautan, atau sisip media di toolbar atas.
            </div>
          )}
          <div
            ref={editorRef}
            id="ins-rich-editor"
            role="textbox"
            aria-multiline="true"
            aria-label="Editor isi artikel"
            contentEditable
            suppressContentEditableWarning
            spellCheck
            onInput={() => {
              if (selectedImgRef.current && !editorRef.current?.contains(selectedImgRef.current)) {
                clearSelectedImage()
              }
              emitHtml()
              syncToolbarState()
            }}
            onClick={(e) => {
              const target = e.target as HTMLElement | null
              if (target && target.tagName.toLowerCase() === 'img') {
                const imgEl = target as HTMLImageElement
                editorRef.current?.querySelectorAll('img[data-rte-selected]').forEach((node) => {
                  if (node !== imgEl) node.removeAttribute('data-rte-selected')
                })
                imgEl.setAttribute('data-rte-selected', 'true')
                selectedImgRef.current = imgEl
                setSelectedImageState(readImageAttributes(imgEl))
              } else {
                clearSelectedImage()
              }
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={syncToolbarState}
            onMouseUp={() => {
              setColorPopoverOpen(false)
              syncToolbarState()
            }}
            onPaste={handlePaste}
            onBlur={() => {
              emitHtml()
            }}
            className={`admin-rte-editor insight-prose w-full bg-white p-6 text-base text-navy outline-none focus:ring-2 focus:ring-blue/20 focus:ring-inset sm:p-8 ${
              fullscreen ? 'min-h-full' : 'min-h-[460px]'
            }`}
          />
        </div>
      ) : (
        <textarea
          aria-label="Kode HTML artikel"
          rows={fullscreen ? 28 : 18}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${ADMIN_TEXTAREA_CLASS} rounded-none border-0 bg-navy/[0.02] p-6 font-mono text-xs leading-relaxed ${
            fullscreen ? 'min-h-full flex-1' : 'min-h-[460px]'
          }`}
          placeholder="<p>Tulis paragraf atau HTML artikel...</p>"
        />
      )}
    </div>
  )
}
