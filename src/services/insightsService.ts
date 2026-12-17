import { INSIGHT_ARTICLES, PROTOTYPE_INSIGHT_BLOCKS } from '@/data/insights'
import { hasSupabase, supabase } from '@/lib/supabase'
import type { ContentBlock, InsightArticle, InsightDetail } from '@/types'
import type { Database } from '@/types/database'
import { resolveInsightContentHtml } from '@/utils/insightRichText'
import { isInsightLiveNow } from '@/utils/insightSchedule'
import { sanitizeInsightSeoConfig } from '@/utils/insightSeoAnalyzer'

type InsightRow = Database['public']['Tables']['insights']['Row']

function mapInsightRow(row: InsightRow): InsightArticle {
  const seo = sanitizeInsightSeoConfig((row as { seo_config?: unknown }).seo_config)
  return {
    slug: row.slug,
    category: row.category,
    date: row.published_date,
    title: row.title,
    excerpt: row.excerpt,
    tone: seo.tone ?? 'visual-blue',
    coverImageUrl: row.cover_image_url,
    authorName: row.author_name || 'Dexs Editorial Team',
    authorRole: row.author_role || 'Strategy & Growth Team',
    readTime: row.read_time || '4 min read',
    scheduledAt: (row as { scheduled_at?: string | null }).scheduled_at ?? null,
    seo,
  }
}

export async function getInsights(): Promise<InsightArticle[]> {
  if (hasSupabase() && supabase) {
    try {
      const { data, error } = await supabase
        .from('insights')
        .select('*')
        .in('status', ['published', 'scheduled'])
        .order('sort_order', { ascending: true })

      if (!error && data) {
        const nowMs = Date.now()
        const liveRows = data.filter((row) =>
          isInsightLiveNow(row.status, (row as { scheduled_at?: string | null }).scheduled_at, nowMs),
        )
        if (liveRows.length > 0) {
          return liveRows.map(mapInsightRow)
        }
        if (data.length > 0) {
          // If rows exist in DB (e.g. only future scheduled rows), do not mix with static seed
          return []
        }
      }
    } catch {
      // Fall back to static seed articles when Supabase is unreachable or lacks table privileges.
    }
  }

  return INSIGHT_ARTICLES
}

export async function getInsightBySlug(slug: string): Promise<InsightDetail | null> {
  if (hasSupabase() && supabase) {
    try {
      const { data: articleRow, error } = await supabase
        .from('insights')
        .select('*')
        .in('status', ['published', 'scheduled'])
        .eq('slug', slug)
        .maybeSingle()

      if (!error) {
        const nowMs = Date.now()
        const isLive =
          articleRow !== null &&
          isInsightLiveNow(
            articleRow.status,
            (articleRow as { scheduled_at?: string | null }).scheduled_at,
            nowMs,
          )

        if (!articleRow || !isLive) {
          const { count } = await supabase
            .from('insights')
            .select('id', { count: 'exact', head: true })
            .in('status', ['published', 'scheduled'])
          if ((count ?? 0) > 0 || (articleRow && !isLive)) {
            return null
          }
        } else {
          const { data: relatedRows, error: relError } = await supabase
            .from('insights')
            .select('*')
            .in('status', ['published', 'scheduled'])
            .neq('slug', slug)
            .order('sort_order', { ascending: true })
            .limit(8)

          if (!relError) {
            const bodyBlocks = Array.isArray(articleRow.body_blocks)
              ? (articleRow.body_blocks as unknown as ContentBlock[])
              : []
            const contentHtml = resolveInsightContentHtml(
              (articleRow as { content_html?: string | null }).content_html,
              bodyBlocks,
            )
            const liveRelated = (relatedRows ?? [])
              .filter((row) =>
                isInsightLiveNow(row.status, (row as { scheduled_at?: string | null }).scheduled_at, nowMs),
              )
              .slice(0, 2)

            return {
              ...mapInsightRow(articleRow),
              contentHtml,
              bodyBlocks,
              related: liveRelated.map(mapInsightRow),
            }
          }
        }
      }
    } catch {
      // Fall back to static seed article below.
    }
  }

  const article = INSIGHT_ARTICLES.find((item) => item.slug === slug)
  if (!article) return null
  return {
    ...article,
    contentHtml: resolveInsightContentHtml(undefined, PROTOTYPE_INSIGHT_BLOCKS),
    bodyBlocks: PROTOTYPE_INSIGHT_BLOCKS,
    related: INSIGHT_ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 2),
  }
}
