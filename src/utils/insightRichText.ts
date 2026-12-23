import type { ContentBlock } from '@/types'

const BLOCKED_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'link',
  'meta',
  'base',
  'noscript',
])

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'sub',
  'sup',
  'ul',
  'ol',
  'li',
  'blockquote',
  'a',
  'img',
  'figure',
  'figcaption',
  'hr',
  'span',
])

export interface RichTextHeadingItem {
  id: string
  level: 1 | 2 | 3 | 4 | 5 | 6
  text: string
}

export interface RichTextAnalysisStats {
  plainText: string
  introText: string
  headings: string[]
  paragraphWordCounts: number[]
  sentences: string[]
  internalLinks: number
  externalLinks: number
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeSafeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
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
  return null
}

function sanitizeSafeImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return null
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  return null
}

export function isInternalHref(href: string): boolean {
  const clean = href.trim().toLowerCase()
  return clean.startsWith('/') || clean.includes('dexsdigital.com')
}

function headingSlug(text: string, index: number): string {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48)
  return clean ? `sec-${clean}-${index + 1}` : `sec-heading-${index + 1}`
}

function sanitizeInlineColor(raw: string): string | null {
  const clean = raw.trim()
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(clean)) return clean
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(clean)) return clean
  if (/^[a-z]{3,20}$/i.test(clean)) return clean.toLowerCase()
  return null
}

function sanitizeFontFamily(raw: string): string | null {
  const clean = raw.trim()
  if (!clean || /url\s*\(|expression|;|[{}<>]/i.test(clean)) return null
  if (/^[a-zA-Z0-9\s,'"-]+$/.test(clean)) return clean
  return null
}

function sanitizeFontSize(raw: string): string | null {
  const clean = raw.trim().toLowerCase()
  const pxMatch = /^(\d{1,2}(?:\.\d+)?)px$/.exec(clean)
  if (pxMatch) {
    const val = Number(pxMatch[1])
    return val >= 10 && val <= 72 ? `${val}px` : null
  }
  const remMatch = /^(\d(?:\.\d+)?)rem$/.exec(clean)
  if (remMatch) {
    const val = Number(remMatch[1])
    return val >= 0.6 && val <= 4.5 ? `${val}rem` : null
  }
  const namedMap: Record<string, string> = {
    'x-small': '12px',
    small: '14px',
    medium: '16px',
    large: '20px',
    'x-large': '24px',
    'xx-large': '30px',
  }
  return namedMap[clean] ?? null
}

function sanitizeDimension(val: string, allowPercent = true): string | null {
  const trimmed = val.trim().toLowerCase()
  if (trimmed === 'auto') return 'auto'
  if (allowPercent && /^\d{1,3}(?:\.\d+)?%$/.test(trimmed)) {
    const n = Number.parseFloat(trimmed)
    if (n >= 10 && n <= 100) return `${Math.round(n)}%`
  }
  if (/^\d{2,4}(?:\.\d+)?px$/.test(trimmed)) {
    const n = Number.parseFloat(trimmed)
    if (n >= 20 && n <= 2000) return `${Math.round(n)}px`
  }
  return null
}

function parseWidthPctFromImg(el: Element): number | null {
  const dataWidth = el.getAttribute('data-width')
  if (dataWidth && /^\d{1,3}$/.test(dataWidth.trim())) {
    const n = Number.parseInt(dataWidth.trim(), 10)
    if (n >= 20 && n <= 100) return n
  }
  const inlineStyle = el.getAttribute('style') ?? ''
  const styleMatch = inlineStyle.match(/(?:^|;)\s*width\s*:\s*(\d{1,3})(?:\.\d+)?%/i)
  if (styleMatch) {
    const n = Number.parseInt(styleMatch[1], 10)
    if (n >= 20 && n <= 100) return n
  }
  const widthAttr = el.getAttribute('width')
  if (widthAttr && /^\d{1,3}%$/.test(widthAttr.trim())) {
    const n = Number.parseInt(widthAttr.trim(), 10)
    if (n >= 20 && n <= 100) return n
  }
  return null
}

function parseAlignFromImg(el: Element): 'left' | 'center' | 'right' | null {
  const dataAlign = (el.getAttribute('data-align') ?? el.getAttribute('align') ?? '').trim().toLowerCase()
  if (dataAlign === 'left' || dataAlign === 'center' || dataAlign === 'right') {
    return dataAlign
  }
  const inlineStyle = el.getAttribute('style') ?? ''
  const mlMatch = inlineStyle.match(/margin-left\s*:\s*([^;]+)/i)?.[1]?.trim().toLowerCase()
  const mrMatch = inlineStyle.match(/margin-right\s*:\s*([^;]+)/i)?.[1]?.trim().toLowerCase()
  if (mlMatch === 'auto' && mrMatch === 'auto') return 'center'
  if (mlMatch === 'auto' && (mrMatch === '0' || mrMatch === '0px')) return 'right'
  if ((mlMatch === '0' || mlMatch === '0px') && mrMatch === 'auto') return 'left'
  if (/margin\s*:\s*0(?:\s+|px\s+)auto/i.test(inlineStyle)) return 'center'
  return null
}

function sanitizeStyleDeclaration(styleStr: string | null): string {
  if (!styleStr) return ''
  const allowed: string[] = []
  for (const part of styleStr.split(';')) {
    const colon = part.indexOf(':')
    if (colon === -1) continue
    const prop = part.slice(0, colon).trim().toLowerCase()
    const val = part.slice(colon + 1).trim()
    if (!val) continue

    if (prop === 'color' || prop === 'background-color') {
      const safe = sanitizeInlineColor(val)
      if (safe) allowed.push(`${prop}: ${safe}`)
    } else if (prop === 'font-family') {
      const safe = sanitizeFontFamily(val)
      if (safe) allowed.push(`font-family: ${safe}`)
    } else if (prop === 'font-size') {
      const safe = sanitizeFontSize(val)
      if (safe) allowed.push(`font-size: ${safe}`)
    } else if (prop === 'text-align' && /^(left|center|right|justify)$/i.test(val)) {
      allowed.push(`text-align: ${val.toLowerCase()}`)
    } else if (prop === 'width' || prop === 'max-width') {
      const safe = sanitizeDimension(val, true)
      if (safe) allowed.push(`${prop}: ${safe}`)
    } else if (prop === 'height' && /^auto$/i.test(val)) {
      allowed.push('height: auto')
    } else if (prop === 'display' && /^(block|inline-block)$/i.test(val)) {
      allowed.push(`display: ${val.toLowerCase()}`)
    } else if ((prop === 'margin-left' || prop === 'margin-right') && /^(auto|0|0px)$/i.test(val)) {
      allowed.push(`${prop}: ${val.toLowerCase() === '0px' ? '0' : val.toLowerCase()}`)
    }
  }
  return allowed.join('; ')
}

function sanitizeHtmlWithDom(rawHtml: string): string {
  const parser = new DOMParser()
  const doc = parser.parseFromString(`<body>${rawHtml}</body>`, 'text/html')
  let headingIdx = 0

  function sanitizeNode(node: Node, outDoc: Document): Node | null {
    if (node.nodeType === Node.TEXT_NODE) {
      return outDoc.createTextNode(node.textContent ?? '')
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null
    }

    const el = node as Element
    let tag = el.tagName.toLowerCase()

    if (BLOCKED_TAGS.has(tag)) {
      return null
    }

    let extraStyle = ''
    if (tag === 'font') {
      tag = 'span'
      const fColor = el.getAttribute('color')
      const fFace = el.getAttribute('face')
      const fSize = el.getAttribute('size')
      const legacyFontSizeMap: Record<string, string> = {
        '1': '12px',
        '2': '14px',
        '3': '16px',
        '4': '18px',
        '5': '22px',
        '6': '28px',
        '7': '36px',
      }
      const parts: string[] = []
      if (fColor) parts.push(`color: ${fColor}`)
      if (fFace) parts.push(`font-family: ${fFace}`)
      if (fSize && legacyFontSizeMap[fSize]) parts.push(`font-size: ${legacyFontSizeMap[fSize]}`)
      extraStyle = parts.join('; ')
    }

    if (tag === 'div') tag = 'p'
    if (tag === 'strike') tag = 's'

    if (!ALLOWED_TAGS.has(tag)) {
      const frag = outDoc.createDocumentFragment()
      for (const child of Array.from(el.childNodes)) {
        const cleanChild = sanitizeNode(child, outDoc)
        if (cleanChild) frag.appendChild(cleanChild)
      }
      return frag
    }

    if (tag === 'img') {
      const safeSrc = sanitizeSafeImageUrl(el.getAttribute('src'))
      if (!safeSrc) return null
      const img = outDoc.createElement('img')
      img.setAttribute('src', safeSrc)
      const alt = (el.getAttribute('alt') ?? '').trim()
      img.setAttribute('alt', alt)
      img.setAttribute('loading', 'lazy')

      const widthPct = parseWidthPctFromImg(el)
      const align = parseAlignFromImg(el)
      const imgStyles: string[] = []

      if (widthPct !== null) {
        img.setAttribute('data-width', String(widthPct))
        imgStyles.push(`width: ${widthPct}%`, 'max-width: 100%', 'height: auto', 'display: block')
      } else {
        const rawStyle = sanitizeStyleDeclaration(el.getAttribute('style'))
        if (rawStyle) {
          imgStyles.push(rawStyle)
        }
      }

      if (align) {
        img.setAttribute('data-align', align)
        if (!imgStyles.some((s) => s.startsWith('display:'))) imgStyles.push('display: block')
        const cleanedStyles = imgStyles.filter((s) => !s.startsWith('margin-left:') && !s.startsWith('margin-right:'))
        imgStyles.length = 0
        imgStyles.push(...cleanedStyles)
        if (align === 'center') {
          imgStyles.push('margin-left: auto', 'margin-right: auto')
        } else if (align === 'right') {
          imgStyles.push('margin-left: auto', 'margin-right: 0')
        } else {
          imgStyles.push('margin-left: 0', 'margin-right: auto')
        }
      }

      if (imgStyles.length > 0) {
        img.setAttribute('style', imgStyles.join('; '))
      }
      return img
    }

    const cleanEl = outDoc.createElement(tag)

    if (tag === 'a') {
      const safeHref = sanitizeSafeUrl(el.getAttribute('href'))
      if (!safeHref) {
        const frag = outDoc.createDocumentFragment()
        for (const child of Array.from(el.childNodes)) {
          const cleanChild = sanitizeNode(child, outDoc)
          if (cleanChild) frag.appendChild(cleanChild)
        }
        return frag
      }
      cleanEl.setAttribute('href', safeHref)
      if (/^https?:\/\//i.test(safeHref) && !isInternalHref(safeHref)) {
        cleanEl.setAttribute('target', '_blank')
        cleanEl.setAttribute('rel', 'noopener noreferrer')
      }
      const title = el.getAttribute('title')?.trim()
      if (title) cleanEl.setAttribute('title', title)
    }

    if (/^h[1-6]$/.test(tag)) {
      const text = (el.textContent ?? '').trim()
      const existingId = (el.getAttribute('id') ?? '').replace(/[^a-zA-Z0-9_-]/g, '')
      const resolvedId = existingId || headingSlug(text, headingIdx)
      headingIdx += 1
      cleanEl.setAttribute('id', resolvedId)
    }

    const alignAttr = (el.getAttribute('align') ?? '').toLowerCase()
    const alignPart = ['left', 'center', 'right', 'justify'].includes(alignAttr) && alignAttr !== 'left' ? `text-align: ${alignAttr}` : ''
    const combinedStyle = [el.getAttribute('style'), extraStyle, alignPart].filter(Boolean).join('; ')
    const safeStyle = sanitizeStyleDeclaration(combinedStyle)
    if (safeStyle) {
      cleanEl.setAttribute('style', safeStyle)
    }

    for (const child of Array.from(el.childNodes)) {
      const cleanChild = sanitizeNode(child, outDoc)
      if (cleanChild) cleanEl.appendChild(cleanChild)
    }

    if (tag === 'p' && !cleanEl.textContent?.trim() && !cleanEl.querySelector('img, br')) {
      return null
    }

    return cleanEl
  }

  const outDoc = parser.parseFromString('<body></body>', 'text/html')
  for (const child of Array.from(doc.body.childNodes)) {
    const cleanChild = sanitizeNode(child, outDoc)
    if (cleanChild) {
      if (cleanChild.nodeType === Node.TEXT_NODE) {
        const text = (cleanChild.textContent ?? '').trim()
        if (text) {
          const p = outDoc.createElement('p')
          p.textContent = text
          outDoc.body.appendChild(p)
        }
      } else {
        outDoc.body.appendChild(cleanChild)
      }
    }
  }

  return outDoc.body.innerHTML.trim()
}

function sanitizeHtmlFallback(rawHtml: string): string {
  return rawHtml
    .replace(/<(script|style|iframe|object|embed|svg|math|form|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/href\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\1/gi, 'href="#"')
    .trim()
}

/** Sanitizes rich text HTML for safe rendering and storage. */
export function sanitizeInsightHtml(rawHtml: string | null | undefined): string {
  const raw = (rawHtml ?? '').trim()
  if (!raw) return ''
  if (typeof DOMParser !== 'undefined') {
    return sanitizeHtmlWithDom(raw)
  }
  return sanitizeHtmlFallback(raw)
}

function inlineMarkdownLinksToHtml(text: string): string {
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g
  let out = ''
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(text.slice(lastIndex, match.index))
    }
    const label = escapeHtml(match[1])
    const safeHref = sanitizeSafeUrl(match[2])
    if (safeHref) {
      const extAttrs =
        /^https?:\/\//i.test(safeHref) && !isInternalHref(safeHref)
          ? ' target="_blank" rel="noopener noreferrer"'
          : ''
      out += `<a href="${escapeHtml(safeHref)}"${extAttrs}>${label}</a>`
    } else {
      out += escapeHtml(match[0])
    }
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    out += escapeHtml(text.slice(lastIndex))
  }
  return out.replace(/\n/g, '<br />')
}

/** Converts legacy structured ContentBlock[] into semantic rich-text HTML. */
export function bodyBlocksToHtml(blocks: ContentBlock[] | null | undefined): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return ''
  const parts: string[] = []
  for (const block of blocks) {
    const text = (block.text ?? '').trim()
    if (!text) continue
    if (block.type === 'heading') {
      const tag = block.level === 3 ? 'h3' : 'h2'
      const safeId = (block.id || '').replace(/[^a-zA-Z0-9_-]/g, '')
      parts.push(safeId ? `<${tag} id="${escapeHtml(safeId)}">${escapeHtml(text)}</${tag}>` : `<${tag}>${escapeHtml(text)}</${tag}>`)
    } else if (block.type === 'quote') {
      parts.push(`<blockquote><p>${inlineMarkdownLinksToHtml(text)}</p></blockquote>`)
    } else if (block.type === 'lead') {
      parts.push(`<p><strong>${inlineMarkdownLinksToHtml(text)}</strong></p>`)
    } else {
      parts.push(`<p>${inlineMarkdownLinksToHtml(text)}</p>`)
    }
  }
  return parts.join('\n')
}

/** Converts rich-text HTML back into coarse ContentBlock[] fallback for compatibility with older consumers. */
export function htmlToBodyBlocks(html: string | null | undefined): ContentBlock[] {
  const clean = sanitizeInsightHtml(html)
  if (!clean) return []

  if (typeof DOMParser === 'undefined') {
    const stripped = clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    return stripped ? [{ id: 'p-1', type: 'paragraph', text: stripped }] : []
  }

  const doc = new DOMParser().parseFromString(`<body>${clean}</body>`, 'text/html')
  const blocks: ContentBlock[] = []
  let idx = 0

  for (const node of Array.from(doc.body.children)) {
    const tag = node.tagName.toLowerCase()
    const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    idx += 1

    if (/^h[1-6]$/.test(tag)) {
      blocks.push({
        id: node.getAttribute('id') || `h-${idx}`,
        type: 'heading',
        level: tag === 'h1' || tag === 'h2' ? 2 : 3,
        text,
      })
    } else if (tag === 'blockquote') {
      blocks.push({ id: `q-${idx}`, type: 'quote', text })
    } else if (idx === 1 && tag === 'p') {
      blocks.push({ id: `lead-${idx}`, type: 'lead', text })
    } else {
      blocks.push({ id: `p-${idx}`, type: 'paragraph', text })
    }
  }

  if (blocks.length === 0) {
    const text = (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (text) blocks.push({ id: 'p-1', type: 'paragraph', text })
  }

  return blocks
}

/** Resolves rich-text HTML, automatically migrating legacy bodyBlocks if contentHtml is empty. */
export function resolveInsightContentHtml(
  contentHtml: string | null | undefined,
  bodyBlocks?: ContentBlock[] | null,
): string {
  const direct = sanitizeInsightHtml(contentHtml)
  if (direct) return direct
  return sanitizeInsightHtml(bodyBlocksToHtml(bodyBlocks))
}

/** Extracts H1–H6 outline items for the public Table of Contents navigation. */
export function extractHeadingsFromHtml(html: string | null | undefined): RichTextHeadingItem[] {
  const clean = sanitizeInsightHtml(html)
  if (!clean) return []

  if (typeof DOMParser === 'undefined') {
    const headings: RichTextHeadingItem[] = []
    const re = /<(h[1-6])(?:\s+id="([^"]*)")?[^>]*>([\s\S]*?)<\/\1>/gi
    let match: RegExpExecArray | null
    let i = 0
    while ((match = re.exec(clean)) !== null) {
      const text = match[3].replace(/<[^>]+>/g, '').trim()
      if (!text) continue
      const level = Number(match[1].slice(1)) as 1 | 2 | 3 | 4 | 5 | 6
      headings.push({
        id: match[2] || headingSlug(text, i),
        level,
        text,
      })
      i += 1
    }
    return headings
  }

  const doc = new DOMParser().parseFromString(`<body>${clean}</body>`, 'text/html')
  const items: RichTextHeadingItem[] = []
  const els = Array.from(doc.body.querySelectorAll('h1, h2, h3, h4, h5, h6'))
  els.forEach((el, i) => {
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!text) return
    const level = Number(el.tagName.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6
    items.push({
      id: el.getAttribute('id') || headingSlug(text, i),
      level,
      text,
    })
  })
  return items
}

export function hasMeaningfulRichText(html: string | null | undefined): boolean {
  const raw = (html ?? '').trim()
  if (!raw) return false
  if (/<img\b[^>]*src=/i.test(raw)) return true
  const plain = raw.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim()
  return plain.length > 0
}

/** Extracts clean text, headings, paragraph lengths, and links for SEO & readability analysis. */
export function extractRichTextStats(
  contentHtml: string | null | undefined,
  bodyBlocks?: ContentBlock[] | null,
): RichTextAnalysisStats {
  const resolvedHtml = resolveInsightContentHtml(contentHtml, bodyBlocks)

  if (!resolvedHtml) {
    return {
      plainText: '',
      introText: '',
      headings: [],
      paragraphWordCounts: [],
      sentences: [],
      internalLinks: 0,
      externalLinks: 0,
    }
  }

  if (typeof DOMParser === 'undefined') {
    const plain = resolvedHtml.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim()
    return {
      plainText: plain,
      introText: plain.slice(0, 320),
      headings: extractHeadingsFromHtml(resolvedHtml).map((h) => h.text),
      paragraphWordCounts: plain ? [plain.split(/\s+/).filter(Boolean).length] : [],
      sentences: plain.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean),
      internalLinks: 0,
      externalLinks: 0,
    }
  }

  const doc = new DOMParser().parseFromString(`<body>${resolvedHtml}</body>`, 'text/html')
  const headings = Array.from(doc.body.querySelectorAll('h1, h2, h3, h4, h5, h6'))
    .map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  const paragraphEls = Array.from(doc.body.querySelectorAll('p, li, blockquote'))
  const paragraphTexts = paragraphEls
    .map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  const paragraphWordCounts = paragraphTexts.map((txt) => txt.split(/\s+/).filter(Boolean).length)

  const firstParagraph = Array.from(doc.body.querySelectorAll('p'))
    .map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
    .find(Boolean)

  const plainText = (doc.body.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const introText = firstParagraph ?? paragraphTexts[0] ?? plainText

  const sentences = plainText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean)

  let internalLinks = 0
  let externalLinks = 0
  const anchors = Array.from(doc.body.querySelectorAll('a[href]'))
  for (const a of anchors) {
    const href = (a.getAttribute('href') ?? '').trim()
    if (!href || href === '#') continue
    if (isInternalHref(href)) {
      internalLinks += 1
    } else if (/^https?:\/\//i.test(href)) {
      externalLinks += 1
    }
  }

  return {
    plainText,
    introText,
    headings,
    paragraphWordCounts,
    sentences,
    internalLinks,
    externalLinks,
  }
}
