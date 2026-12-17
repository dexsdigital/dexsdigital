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
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'blockquote',
  'a',
  'img',
  'figure',
  'figcaption',
  'hr',
])

export interface RichTextHeadingItem {
  id: string
  level: 2 | 3 | 4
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

    if (tag === 'h1') tag = 'h2'
    if (tag === 'div') tag = 'p'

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

    if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const text = (el.textContent ?? '').trim()
      const existingId = (el.getAttribute('id') ?? '').replace(/[^a-zA-Z0-9_-]/g, '')
      const resolvedId = existingId || headingSlug(text, headingIdx)
      headingIdx += 1
      cleanEl.setAttribute('id', resolvedId)
    }

    if (tag === 'p' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'blockquote') {
      const alignStyle = (el as HTMLElement).style?.textAlign?.toLowerCase()
      const alignAttr = (el.getAttribute('align') ?? '').toLowerCase()
      const resolvedAlign = ['left', 'center', 'right', 'justify'].includes(alignStyle)
        ? alignStyle
        : ['left', 'center', 'right', 'justify'].includes(alignAttr)
          ? alignAttr
          : ''
      if (resolvedAlign && resolvedAlign !== 'left') {
        ;(cleanEl as HTMLElement).style.textAlign = resolvedAlign
      }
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

    if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      blocks.push({
        id: node.getAttribute('id') || `h-${idx}`,
        type: 'heading',
        level: tag === 'h2' ? 2 : 3,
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

/** Extracts H2/H3 outline items for the public Table of Contents navigation. */
export function extractHeadingsFromHtml(html: string | null | undefined): RichTextHeadingItem[] {
  const clean = sanitizeInsightHtml(html)
  if (!clean) return []

  if (typeof DOMParser === 'undefined') {
    const headings: RichTextHeadingItem[] = []
    const re = /<(h[23])(?:\s+id="([^"]*)")?[^>]*>([\s\S]*?)<\/\1>/gi
    let match: RegExpExecArray | null
    let i = 0
    while ((match = re.exec(clean)) !== null) {
      const text = match[3].replace(/<[^>]+>/g, '').trim()
      if (!text) continue
      headings.push({
        id: match[2] || headingSlug(text, i),
        level: match[1].toLowerCase() === 'h2' ? 2 : 3,
        text,
      })
      i += 1
    }
    return headings
  }

  const doc = new DOMParser().parseFromString(`<body>${clean}</body>`, 'text/html')
  const items: RichTextHeadingItem[] = []
  const els = Array.from(doc.body.querySelectorAll('h2, h3, h4'))
  els.forEach((el, i) => {
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!text) return
    const tag = el.tagName.toLowerCase()
    const level: 2 | 3 | 4 = tag === 'h2' ? 2 : tag === 'h3' ? 3 : 4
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
  const headings = Array.from(doc.body.querySelectorAll('h2, h3, h4'))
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
