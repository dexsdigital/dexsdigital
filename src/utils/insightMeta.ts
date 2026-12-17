import type { ContentBlock } from '@/types'
import { extractRichTextStats } from '@/utils/insightRichText'

/** Extract 1–2 uppercase initials from author name (fallback: 'DX'). */
export function getAuthorInitials(name?: string | null): string {
  const cleaned = (name ?? '').trim()
  if (!cleaned) return 'DX'
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase()
}

/** Return explicit readTime or estimate 3–10 min read from rich text or article text blocks. */
export function resolveReadTime(
  readTime?: string | null,
  blocks?: ContentBlock[],
  excerpt?: string,
  contentHtml?: string | null,
): string {
  const explicit = (readTime ?? '').trim()
  if (explicit) return explicit
  const stats = extractRichTextStats(contentHtml, blocks)
  const textCorpus = [excerpt ?? '', stats.plainText].join(' ')
  const words = textCorpus.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.min(15, Math.ceil(words / 180)))
  return `${minutes} min read`
}
