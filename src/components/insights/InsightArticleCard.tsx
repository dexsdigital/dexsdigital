import { Link } from 'react-router'
import { localizeInsightArticle, localizeInsightCategory, useLanguage } from '@/i18n'
import type { InsightArticle } from '@/types'
import { getAuthorInitials, resolveReadTime } from '@/utils/insightMeta'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function InsightArticleCard({
  article: rawArticle,
  index,
  headingTag = 'h2',
}: {
  article: InsightArticle
  index: number
  headingTag?: 'h2' | 'h3'
}) {
  const { lang, t } = useLanguage()
  const article = localizeInsightArticle(rawArticle, lang)
  const authorName = article.authorName || 'Dexs Editorial Team'
  const readTime = resolveReadTime(article.readTime, undefined, article.excerpt)
  const coverSrc = resolveMediaUrl(article.coverImageUrl)
  const fallbackTone = article.tone ?? article.seo?.tone
  const toneClass = fallbackTone ?? `bg-soft thumb-${index % 4}`
  const Heading = headingTag

  return (
    <Link
      to={`/insights/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line/80 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-blue/40 hover:shadow-lg"
    >
      <div className={`relative aspect-video w-full overflow-hidden ${coverSrc ? `bg-soft thumb-${index % 4}` : toneClass}`}>
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={article.seo?.coverImageAlt?.trim() || article.title}
            className="cover-zoom-img h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span
              aria-hidden="true"
              className={`h-24 w-24 rounded-2xl border-[14px] shadow-md ${
                fallbackTone === 'visual-navy' ? 'border-blue' : 'border-navy/20'
              }`}
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy/30 via-navy/8 to-transparent"
        />
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2">
          <span className="rounded-full bg-navy/90 px-3.5 py-1 font-display text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
            {localizeInsightCategory(article.category, lang)}
          </span>
          <span className="rounded-full bg-blue/95 px-3 py-1 font-display text-[11px] font-semibold text-white">
            {readTime}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <Heading className="font-display text-xl leading-[1.3] font-bold tracking-[-0.015em] text-navy transition-colors group-hover:text-blue sm:text-[22px]">
          {article.title}
        </Heading>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate">{article.excerpt}</p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/60 bg-ice/45 px-6 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue font-display text-xs font-bold text-white">
            {getAuthorInitials(authorName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-navy">{authorName}</p>
            <p className="truncate text-[11px] text-slate">{article.date}</p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center font-display text-xs font-bold tracking-[0.08em] text-navy transition-colors group-hover:text-blue">
          {t.insights.readMore}
        </span>
      </div>
    </Link>
  )
}
