import { useEffect, useMemo, useRef } from 'react'
import { Link, useLoaderData, useNavigate } from 'react-router'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeInsightCategory, localizeInsightDetail, localizeReadTimeLabel, useLanguage } from '@/i18n'
import type { InsightDetail } from '@/types'
import { getAuthorInitials, resolveReadTime } from '@/utils/insightMeta'
import { extractHeadingsFromHtml, resolveInsightContentHtml } from '@/utils/insightRichText'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { InsightArticleCard } from '@/components/insights/InsightArticleCard'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'
import { ReadingProgressBar } from '@/components/ui/ReadingProgressBar'
import { SectionTitle } from '@/components/ui/SectionTitle'
import NotFoundPage from './NotFoundPage'

export default function InsightDetailPage() {
  const rawArticle = useLoaderData() as InsightDetail | null
  const { lang, t } = useLanguage()
  const navigate = useNavigate()
  const proseRef = useRef<HTMLDivElement>(null)
  const article = rawArticle ? localizeInsightDetail(rawArticle, lang) : null
  const seo = article?.seo

  const metaTitle = article
    ? seo?.seoTitle?.trim() || `${article.title} | Dexs Digital`
    : t.meta.notFound.title
  const metaDescription = article ? seo?.metaDescription?.trim() || article.excerpt : undefined
  const resolvedCover = article?.coverImageUrl ? resolveMediaUrl(article.coverImageUrl) : undefined

  const jsonLdSchemas = useMemo(() => {
    if (!article) return undefined
    const pageUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : `https://dexsdigital.com/insights/${article.slug}`

    const keywordsList = [seo?.focusKeyword, ...(seo?.relatedKeywords ?? [])]
      .map((item) => item?.trim())
      .filter((item): item is string => Boolean(item))

    const articleSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: seo?.seoTitle?.trim() || article.title,
      description: seo?.metaDescription?.trim() || article.excerpt,
      author: {
        '@type': 'Person',
        name: article.authorName || 'Dexs Editorial Team',
      },
      publisher: {
        '@type': 'Organization',
        name: 'DEXS DIGITAL',
      },
      datePublished: article.date,
      mainEntityOfPage: pageUrl,
    }
    if (resolvedCover) {
      articleSchema.image = resolvedCover
    }
    if (keywordsList.length > 0) {
      articleSchema.keywords = keywordsList.join(', ')
    }

    return [articleSchema]
  }, [article, seo, resolvedCover])

  usePageMeta(metaTitle, metaDescription, {
    ogImage: resolvedCover,
    ogTitle: metaTitle,
    ogDescription: metaDescription,
    ogType: article ? 'article' : 'website',
    robotsDirective: article ? 'index, follow' : 'noindex, nofollow',
    jsonLdSchemas,
  })
  const { copied, copy } = useCopyFeedback()

  const resolvedHtml = useMemo(
    () => (article ? resolveInsightContentHtml(article.contentHtml, article.bodyBlocks) : ''),
    [article],
  )
  const tocHeadings = useMemo(() => extractHeadingsFromHtml(resolvedHtml), [resolvedHtml])

  // Intercept internal relative links inside rendered rich text so SPA routing stays instant
  useEffect(() => {
    const el = proseRef.current
    if (!el) return
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''
      if (href.startsWith('/')) {
        event.preventDefault()
        navigate(href)
      }
    }
    el.addEventListener('click', onClick)
    return () => el.removeEventListener('click', onClick)
  }, [navigate, resolvedHtml])

  if (!article) {
    return <NotFoundPage />
  }

  const authorName = article.authorName || 'Dexs Editorial Team'
  const authorRole = article.authorRole || 'Strategy & Growth Team'
  const readTime = localizeReadTimeLabel(
    resolveReadTime(article.readTime, article.bodyBlocks, article.excerpt, resolvedHtml),
    lang,
  )
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  const hasToc = tocHeadings.length >= 2

  return (
    <>
      <ReadingProgressBar />

      <header className="surface-dark relative overflow-hidden bg-navy py-12 text-white sm:py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#245bdb]/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#7b61ff]/14 blur-[110px]"
        />

        <div className={`shell relative z-10 ${hasToc ? 'max-w-[1080px]' : 'max-w-[780px]'}`}>
          <div className="max-w-[780px]">
            <Link
              to="/insights"
              className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-xs font-semibold text-white/90 transition hover:border-white/30 hover:bg-white/16"
            >
              ← {t.insights.backToInsights}
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue px-3.5 py-1 text-[11px] font-semibold text-white">
                {localizeInsightCategory(article.category, lang)}
              </span>
              <span className="rounded-full border border-white/12 bg-white/10 px-3.5 py-1 text-[11px] font-medium text-white/90">
                {readTime}
              </span>
              <span className="rounded-full border border-white/12 bg-white/10 px-3.5 py-1 text-[11px] font-medium text-white/80">
                {article.date}
              </span>
            </div>

            <h1 className="mt-5 font-display text-[30px] leading-[1.14] font-extrabold tracking-[-0.025em] text-white sm:text-[44px] lg:text-[48px]">
              {article.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-[1.7] text-white/80 sm:text-lg">
              {article.excerpt}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue font-display text-xs font-bold text-white shadow-sm">
                  {getAuthorInitials(authorName)}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-white">{authorName}</p>
                  <p className="text-xs text-white/70">{authorRole}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void copy(shareUrl)}
                  className="inline-flex min-h-9 items-center rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/20"
                >
                  {copied ? t.insights.linkCopied : t.insights.copyLink}
                </button>
                <span className="sr-only" aria-live="polite">
                  {copied ? t.insights.linkCopiedAria : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <article className={`shell ${hasToc ? 'max-w-[1080px]' : 'max-w-[780px]'} py-12 sm:py-16 lg:py-20`}>
        <div
          className={
            hasToc
              ? 'grid grid-cols-1 items-start gap-10 lg:grid-cols-[240px_minmax(0,740px)] lg:justify-between xl:grid-cols-[256px_minmax(0,760px)]'
              : ''
          }
        >
          {hasToc && (
            <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-7.5rem)] lg:overflow-y-auto">
              <nav
                aria-label={t.insights.inThisArticle}
                className="rounded-2xl border border-line/70 bg-ice/60 p-5"
              >
                <span className="block text-[11px] font-bold tracking-[0.14em] text-blue uppercase">
                  {t.insights.inThisArticle}
                </span>
                <ul className="mt-3 flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
                  {tocHeadings.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-lg px-2.5 py-1.5 text-xs leading-snug font-medium text-slate transition hover:bg-white hover:text-blue"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}

          <div className="min-w-0 max-w-[760px]">
            <div
              ref={proseRef}
              className="insight-prose"
              dangerouslySetInnerHTML={{ __html: resolvedHtml }}
            />

            <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-line/70 bg-ice/55 p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-blue/20 bg-soft font-display text-sm font-bold text-blue">
                  {getAuthorInitials(authorName)}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-navy">
                    {t.insights.writtenByPrefix} {authorName}
                  </h3>
                  <p className="text-xs font-semibold text-blue">{authorRole}</p>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-slate">{t.insights.authorBio}</p>
                </div>
              </div>

              <Button to="/contact" className="shrink-0 rounded-full!">
                {t.insights.discussTopic} <ArrowIcon />
              </Button>
            </div>
          </div>
        </div>
      </article>

      {article.related.length > 0 && (
        <section className="border-t border-line/70 bg-ice/45 py-16 lg:py-20">
          <div className="shell">
            <SectionTitle eyebrow={t.insights.keepReading} title={t.insights.relatedTitle} />
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8">
              {article.related.map((item, i) => (
                <InsightArticleCard key={item.slug} article={item} index={i} headingTag="h3" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
