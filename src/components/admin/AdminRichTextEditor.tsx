import { type ClipboardEvent, useCallback, useEffect, useRef, useState } from 'react'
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

interface ActiveFormatsState {
  block: 'p' | 'h2' | 'h3' | 'blockquote'
  bold: boolean
  italic: boolean
  underline: boolean
  ul: boolean
  ol: boolean
  link: boolean
}

const DEFAULT_FORMATS: ActiveFormatsState = {
  block: 'p',
  bold: false,
  italic: false,
  underline: false,
  ul: false,
  ol: false,
  link: false,
}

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

  // Link popover state
  const [linkModalOpen, setLinkModalOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkText, setLinkText] = useState('')
  const [linkError, setLinkError] = useState<string | null>(null)

  // Image insert modal state
  const [imageModalOpen, setImageModalOpen] = useState(false)
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null)
  const [pendingImageAlt, setPendingImageAlt] = useState('')

  // Populate editable area when opening a new/different article or returning from HTML mode
  useEffect(() => {
    if (mode !== 'visual') return
    const el = editorRef.current
    if (!el) return

    try {
      document.execCommand('defaultParagraphSeparator', false, 'p')
    } catch {
      // Ignore if unsupported by browser engine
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

    let block: ActiveFormatsState['block'] = 'p'
    let cur: Node | null = node
    let inLink = false
    while (cur && cur !== el) {
      if (cur.nodeType === Node.ELEMENT_NODE) {
        const tag = (cur as Element).tagName.toLowerCase()
        if (tag === 'a') inLink = true
        if (tag === 'h2' || tag === 'h3' || tag === 'blockquote' || tag === 'p') {
          if (block === 'p') {
            block = tag as ActiveFormatsState['block']
          }
        }
      }
      cur = cur.parentNode
    }

    setFormats({
      block,
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      ul: document.queryCommandState('insertUnorderedList'),
      ol: document.queryCommandState('insertOrderedList'),
      link: inLink,
    })
  }, [saveSelection])

  useEffect(() => {
    if (mode !== 'visual') return
    const onSelectionChange = () => syncToolbarState()
    document.addEventListener('selectionchange', onSelectionChange)
    return () => document.removeEventListener('selectionchange', onSelectionChange)
  }, [mode, syncToolbarState])

  function runCommand(command: string, commandVal?: string) {
    if (mode !== 'visual') return
    restoreSelection()
    document.execCommand(command, false, commandVal)
    emitHtml()
    syncToolbarState()
  }

  function applyBlockFormat(tag: 'p' | 'h2' | 'h3' | 'blockquote') {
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

  function openLinkPopover() {
    saveSelection()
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
      setMode('html')
    } else {
      const cleaned = sanitizeInsightHtml(value)
      onChange(cleaned)
      setMode('visual')
    }
  }

  const toolbarBtnClass = (active: boolean) =>
    `inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${
      active
        ? 'border-blue bg-blue text-white shadow-xs'
        : 'border-line/70 bg-white text-navy hover:border-navy hover:bg-ice/60'
    }`

  return (
    <div className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-xs">
      {/* Classic WordPress-style Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-ice/75 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Toolbar pemformatan artikel">
          <div className="flex items-center gap-1 pr-1.5">
            {(
              [
                { id: 'p', label: 'Paragraf' },
                { id: 'h2', label: 'H2' },
                { id: 'h3', label: 'H3' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={mode !== 'visual'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyBlockFormat(opt.id)}
                className={`${toolbarBtnClass(mode === 'visual' && formats.block === opt.id)} disabled:opacity-40`}
                title={`Ubah ke ${opt.label}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          <div className="flex items-center gap-1 px-1">
            <button
              type="button"
              disabled={mode !== 'visual'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand('bold')}
              className={`${toolbarBtnClass(mode === 'visual' && formats.bold)} font-bold disabled:opacity-40`}
              title="Tebal (Bold)"
              aria-label="Bold"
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
              aria-label="Italic"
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
              aria-label="Underline"
            >
              U
            </button>
          </div>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          <div className="flex items-center gap-1 px-1">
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
          </div>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          <div className="flex items-center gap-1 px-1">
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
          </div>

          <span className="h-5 w-px bg-line/80" aria-hidden="true" />

          <div className="flex items-center gap-1 pl-1">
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

        {/* Classic Visual / HTML Tab Switcher */}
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

      {/* Inline Insert Image Panel (Uses unified AdminImageField without mockup) */}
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
              Mulai ketik isi artikel Anda di sini seperti menulis di WordPress... Gunakan toolbar di atas untuk membuat Subjudul (H2/H3), daftar poin, kutipan, tautan, atau gambar.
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
            onKeyUp={syncToolbarState}
            onMouseUp={syncToolbarState}
            onPaste={handlePaste}
            onBlur={() => {
              emitHtml()
            }}
            className="admin-rte-editor insight-prose min-h-[440px] w-full bg-white p-6 text-base text-navy outline-none focus:ring-2 focus:ring-blue/20 focus:ring-inset sm:p-8"
          />
        </div>
      ) : (
        <textarea
          aria-label="Kode HTML artikel"
          rows={18}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${ADMIN_TEXTAREA_CLASS} min-h-[440px] rounded-none border-0 bg-navy/[0.02] p-6 font-mono text-xs leading-relaxed`}
          placeholder="<p>Tulis paragraf atau HTML artikel...</p>"
        />
      )}
    </div>
  )
}
