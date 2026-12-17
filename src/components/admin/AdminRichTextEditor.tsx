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
  strike: boolean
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
  strike: false,
  ul: false,
  ol: false,
  link: false,
  align: 'left',
  fontFamily: '',
  fontColor: '#111827',
}

const BLOCK_FORMAT_OPTIONS: Array<{ value: BlockTag; label: string }> = [
  { value: 'p', label: 'Paragraf Normal' },
  { value: 'h1', label: 'Heading 1 (Raksasa)' },
  { value: 'h2', label: 'Heading 2 (Besar)' },
  { value: 'h3', label: 'Heading 3 (Sedang)' },
  { value: 'h4', label: 'Heading 4 (Subjudul)' },
  { value: 'h5', label: 'Heading 5 (Kecil)' },
  { value: 'h6', label: 'Heading 6 (Label)' },
]

const FONT_FAMILY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "'Inter', sans-serif", label: 'Inter (Default)' },
  { value: "'Manrope', sans-serif", label: 'Manrope (Tegas)' },
  { value: "'Plus Jakarta Sans', sans-serif", label: 'Plus Jakarta Sans' },
  { value: "'Lora', Georgia, serif", label: 'Lora (Serif Editorial)' },
  { value: "'Playfair Display', Georgia, serif", label: 'Playfair Display (Klasik)' },
  { value: "'JetBrains Mono', monospace", label: 'JetBrains Mono (Kode/Data)' },
]

const FONT_SIZE_OPTIONS: Array<{ px: string; label: string }> = [
  { px: '13px', label: '13 px (Kecil)' },
  { px: '15px', label: '15 px (Ringkas)' },
  { px: '16px', label: '16 px (Normal)' },
  { px: '18px', label: '18 px (Sedang)' },
  { px: '22px', label: '22 px (Besar)' },
  { px: '28px', label: '28 px (Ekstra Besar)' },
  { px: '36px', label: '36 px (Raksasa)' },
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

const HIGHLIGHT_SWATCHES: Array<{ hex: string; name: string }> = [
  { hex: 'transparent', name: 'Tanpa Sorotan' },
  { hex: '#fef08a', name: 'Kuning Stabilo' },
  { hex: '#dce7ff', name: 'Biru Lembut DEXS' },
  { hex: '#d1fae5', name: 'Hijau Muda' },
  { hex: '#fee2e2', name: 'Merah Muda' },
  { hex: '#ede9fe', name: 'Ungu Muda' },
  { hex: '#111827', name: 'Latar Navy' },
]

const INTERNAL_QUICK_LINKS = [
  { label: 'Layanan (/services)', href: '/services' },
  { label: 'Portofolio (/work)', href: '/work' },
  { label: 'Tentang (/about)', href: '/about' },
  { label: 'Konsultasi (/contact)', href: '/contact' },
]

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

export function AdminRichTextEditor({ editorKey, value, onChange }: AdminRichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const lastLoadedKeyRef = useRef<string>('')
  const latestValueRef = useRef<string>(value)
  latestValueRef.current = value

  const [mode, setMode] = useState<'visual' | 'html'>('visual')
  const [formats, setFormats] = useState<ActiveFormatsState>(DEFAULT_FORMATS)
  const [colorPopover, setColorPopover] = useState<'text' | 'hilite' | null>(null)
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
    if (keyChanged || (!isFocused && el.innerHTML !== value)) {
      lastLoadedKeyRef.current = editorKey
      el.innerHTML = value || ''
    }
  }, [editorKey, value, mode])

  const emitHtml = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const html = el.innerHTML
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
      strike: document.queryCommandState('strikeThrough'),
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

  function applySpanStyle(styleProp: 'fontSize' | 'fontFamily' | 'color' | 'backgroundColor', styleVal: string) {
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
    else if (styleProp === 'color') runCommand('foreColor', styleVal, true)
    else if (styleProp === 'backgroundColor') runCommand('hiliteColor', styleVal, true)
    else {
      const sizeMap: Record<string, string> = {
        '13px': '2',
        '15px': '3',
        '16px': '3',
        '18px': '4',
        '22px': '5',
        '28px': '6',
        '36px': '7',
      }
      runCommand('fontSize', sizeMap[styleVal] ?? '4', true)
    }
  }

  function openLinkPopover() {
    saveSelection()
    setColorPopover(null)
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
    const html = `<p><img src="${cleanSrc}" alt="${cleanAlt}" /></p><p><br /></p>`
    document.execCommand('insertHTML', false, html)
    emitHtml()
    setPendingImageUrl(null)
    setPendingImageAlt('')
    setImageModalOpen(false)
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
      emitHtml()
      setLinkModalOpen(false)
      setImageModalOpen(false)
      setColorPopover(null)
      setMode('html')
    } else {
      const cleaned = sanitizeInsightHtml(value)
      onChange(cleaned)
      setMode('visual')
    }
  }

  const toolbarBtnClass = (active: boolean) =>
    `inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition ${
      active
        ? 'border-blue bg-blue text-white shadow-xs'
        : 'border-line/70 bg-white text-navy hover:border-navy hover:bg-ice/60'
    }`

  const selectClass =
    'h-8 rounded-lg border border-line/70 bg-white px-2 text-xs font-semibold text-navy outline-none focus:border-blue disabled:opacity-40'

  return (
    <div className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-xs">
      {/* Row 1 + Row 2 Classic Rich Toolbar */}
      <div className="space-y-2 border-b border-line/70 bg-ice/75 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Toolbar utama editor">
            {/* Heading H1-H6 Selector + Quick Buttons */}
            <select
              aria-label="Format blok atau heading"
              disabled={mode !== 'visual'}
              value={formats.block === 'blockquote' ? 'p' : formats.block}
              onMouseDown={() => saveSelection()}
              onChange={(e) => applyBlockFormat(e.target.value as BlockTag)}
              className={selectClass}
            >
              {BLOCK_FORMAT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="hidden items-center gap-1 sm:flex">
              {(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  disabled={mode !== 'visual'}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyBlockFormat(h)}
                  className={`${toolbarBtnClass(mode === 'visual' && formats.block === h)} uppercase disabled:opacity-40`}
                  title={`Heading ${h.slice(1)}`}
                >
                  {h}
                </button>
              ))}
            </div>

            <span className="h-5 w-px bg-line/80" aria-hidden="true" />

            {/* Font Family Selector */}
            <select
              aria-label="Jenis font"
              disabled={mode !== 'visual'}
              value={FONT_FAMILY_OPTIONS.find((f) => formats.fontFamily.toLowerCase().includes(f.label.split(' ')[0].toLowerCase()))?.value ?? ''}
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

            {/* Font Size Selector */}
            <select
              aria-label="Ukuran huruf"
              disabled={mode !== 'visual'}
              defaultValue=""
              onMouseDown={() => saveSelection()}
              onChange={(e) => {
                if (e.target.value) {
                  applySpanStyle('fontSize', e.target.value)
                  e.target.value = ''
                }
              }}
              className={selectClass}
            >
              <option value="">Ukuran</option>
              {FONT_SIZE_OPTIONS.map((s) => (
                <option key={s.px} value={s.px}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Visual / Teks HTML Mode Switch */}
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
              Teks HTML
            </button>
          </div>
        </div>

        {/* Row 2: Inline Styling, Colors, Alignment, Lists, Blocks, Media, Undo/Redo */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line/50 pt-2">
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('bold')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.bold)} font-bold disabled:opacity-40`}
            title="Tebal (Bold)"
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
          >
            U
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('strikeThrough')}
            className={`${toolbarBtnClass(mode === 'visual' && formats.strike)} line-through disabled:opacity-40`}
            title="Coret (Strikethrough)"
          >
            S
          </button>

          {/* Font Color Popover Toggle */}
          <div className="relative">
            <button
              type="button"
              disabled={mode !== 'visual'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                saveSelection()
                setColorPopover((prev) => (prev === 'text' ? null : 'text'))
              }}
              className={`${toolbarBtnClass(colorPopover === 'text')} gap-1.5 disabled:opacity-40`}
              title="Warna Huruf"
            >
              <span className="font-bold">A</span>
              <span
                className="h-2.5 w-3.5 rounded-xs border border-line"
                style={{ backgroundColor: formats.fontColor || '#111827' }}
                aria-hidden="true"
              />
            </button>
            {colorPopover === 'text' && mode === 'visual' && (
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
                        setColorPopover(null)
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

          {/* Highlight / Background Color Popover Toggle */}
          <div className="relative">
            <button
              type="button"
              disabled={mode !== 'visual'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                saveSelection()
                setColorPopover((prev) => (prev === 'hilite' ? null : 'hilite'))
              }}
              className={`${toolbarBtnClass(colorPopover === 'hilite')} disabled:opacity-40`}
              title="Warna Sorot / Stabilo Teks"
            >
              Sorot
            </button>
            {colorPopover === 'hilite' && mode === 'visual' && (
              <div className="absolute top-10 left-0 z-30 w-52 space-y-2 rounded-xl border border-line bg-white p-3 shadow-xl">
                <p className="text-[11px] font-bold text-navy">Warna Sorot Teks</p>
                <div className="flex flex-wrap gap-1.5">
                  {HIGHLIGHT_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        applySpanStyle('backgroundColor', sw.hex)
                        setColorPopover(null)
                      }}
                      title={sw.name}
                      aria-label={sw.name}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-line text-[10px] transition hover:scale-110"
                      style={{ backgroundColor: sw.hex === 'transparent' ? '#ffffff' : sw.hex }}
                    >
                      {sw.hex === 'transparent' ? '×' : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          {/* Text Alignment */}
          {(
            [
              { cmd: 'justifyLeft', key: 'left', label: 'Kiri' },
              { cmd: 'justifyCenter', key: 'center', label: 'Tengah' },
              { cmd: 'justifyRight', key: 'right', label: 'Kanan' },
              { cmd: 'justifyFull', key: 'justify', label: 'Rata' },
            ] as const
          ).map((item) => (
            <button
              key={item.cmd}
              type="button"
              disabled={mode !== 'visual'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand(item.cmd)}
              className={`${toolbarBtnClass(mode === 'visual' && formats.align === item.key)} disabled:opacity-40`}
              title={`Perataan ${item.label}`}
            >
              {item.label}
            </button>
          ))}

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          {/* Lists, Indent & Structure */}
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
            onClick={() => runCommand('indent')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Tambah Indentasi"
          >
            →|
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('outdent')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Kurangi Indentasi"
          >
            |←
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

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          {/* Links & Image */}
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
            onClick={() => {
              saveSelection()
              setColorPopover(null)
              setLinkModalOpen(false)
              setPendingImageUrl(null)
              setPendingImageAlt('')
              setImageModalOpen(true)
            }}
            className={`${toolbarBtnClass(imageModalOpen)} border-blue/40 text-blue disabled:opacity-40`}
            title="Sisipkan Gambar ke Dalam Artikel"
          >
            + Gambar
          </button>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          {/* Undo, Redo & Clean */}
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('undo')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Urungkan (Undo)"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('redo')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Ulangi (Redo)"
          >
            ↷
          </button>
          <button
            type="button"
            disabled={mode !== 'visual'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand('removeFormat')}
            className={`${toolbarBtnClass(false)} disabled:opacity-40`}
            title="Bersihkan Format Teks"
          >
            Bersihkan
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
            <p className="text-xs font-bold text-navy">Sisip Gambar ke Dalam Isi Artikel</p>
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

      {/* Main Writing Canvas */}
      {mode === 'visual' ? (
        <div className="relative bg-white">
          {!hasMeaningfulRichText(value) && (
            <div className="pointer-events-none absolute top-6 left-6 right-6 text-sm text-slate/65">
              Mulai ketik isi artikel Anda di sini seperti menulis di WordPress... Pilih H1–H6, jenis font, ukuran, warna teks, perataan, daftar poin, kutipan, tautan, atau gambar di toolbar atas.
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
              emitHtml()
              syncToolbarState()
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={syncToolbarState}
            onMouseUp={() => {
              setColorPopover(null)
              syncToolbarState()
            }}
            onPaste={handlePaste}
            onBlur={() => {
              emitHtml()
            }}
            className="admin-rte-editor insight-prose min-h-[460px] w-full bg-white p-6 text-base text-navy outline-none focus:ring-2 focus:ring-blue/20 focus:ring-inset sm:p-8"
          />
        </div>
      ) : (
        <textarea
          aria-label="Kode HTML artikel"
          rows={18}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${ADMIN_TEXTAREA_CLASS} min-h-[460px] rounded-none border-0 bg-navy/[0.02] p-6 font-mono text-xs leading-relaxed`}
          placeholder="<p>Tulis paragraf atau HTML artikel...</p>"
        />
      )}
    </div>
  )
}
