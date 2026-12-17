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

  return (
    <>
      <ReadingProgressBar />

      <section className="surface-dark relative overflow-hidden bg-navy py-14 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-none bg-[#245bdb]/26 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-none bg-[#7b61ff]/18 blur-[110px]"
        />

        <div className="shell relative z-10 max-w-[960px]">
          <Link
            to="/insights"
            className="inline-flex min-h-10 items-center gap-2 rounded-none bg-white/10 px-4 text-xs font-semibold text-white/90 transition hover:bg-white/18"
          >
            ← {t.insights.backToInsights}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-none bg-blue px-3.5 py-1 text-[11px] font-semibold text-white">
              {localizeInsightCategory(article.category, lang)}
            </span>
            <span className="rounded-none bg-white/12 px-3.5 py-1 text-[11px] font-semibold text-white">
              {readTime}
            </span>
            <span className="rounded-none bg-white/12 px-3.5 py-1 text-[11px] font-medium text-white/85">
              {article.date}
            </span>
          </div>

          <h1 className="mt-5 font-display text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em] text-white sm:text-[50px]">
            {article.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{article.excerpt}</p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-none border border-white/12 bg-white/10 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-blue font-display text-sm font-bold text-white">
                {getAuthorInitials(authorName)}
              </span>
              <div>
                <p className="font-display text-sm font-bold text-white">{authorName}</p>
                <p className="text-xs text-white/75">{authorRole}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void copy(shareUrl)}
                className="inline-flex min-h-10 items-center rounded-none bg-white/15 px-4 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                {copied ? t.insights.linkCopied : t.insights.copyLink}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? t.insights.linkCopiedAria : ''}
              </span>
            </div>
          </div>
        </div>
      </section>

      {article.coverImageUrl ? (
        <section className="shell relative z-20 -mt-6 max-w-[960px] pt-8 sm:pt-10">
          <div className="aspect-video overflow-hidden rounded-none bg-ice shadow-xl">
            <img
              src={resolveMediaUrl(article.coverImageUrl)}
              alt={seo?.coverImageAlt?.trim() || article.title}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        </section>
      ) : (
        <section className="shell relative z-20 -mt-6 max-w-[960px] pt-8 sm:pt-10">
          <div
            className={`relative flex aspect-[21/9] items-center justify-center overflow-hidden rounded-none border-2 border-navy shadow-xl ${
              article.tone ?? seo?.tone ?? 'visual-blue'
            }`}
          >
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <span
                aria-hidden="true"
                className={`h-16 w-16 rounded-none border-[12px] ${
                  (article.tone ?? seo?.tone) === 'visual-navy' ? 'border-blue' : 'border-navy/25'
                }`}
              />
              <span
                className={`font-display text-xs font-bold tracking-[0.18em] uppercase ${
                  (article.tone ?? seo?.tone) === 'visual-navy' ? 'text-white/80' : 'text-navy/75'
                }`}
              >
                {localizeInsightCategory(article.category, lang)} · DEXS INSIGHTS
              </span>
            </div>
          </div>
        </section>
      )}

      <section className="shell max-w-[820px] py-14 sm:py-20">
        {tocHeadings.length >= 2 && (
          <nav aria-label={t.insights.inThisArticle} className="mb-12 rounded-none bg-ice p-4 sm:p-5">
            <span className="block text-[11px] font-semibold tracking-[0.14em] text-blue uppercase">
              {t.insights.inThisArticle}
            </span>
            <div className="mt-3 flex flex-wrap gap-2">
              {tocHeadings.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="inline-flex min-h-9 items-center rounded-none border border-line/60 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
                >
                  {item.text}
                </a>
              ))}
            </div>
          </nav>
        )}

        <div
          ref={proseRef}
          className="insight-prose"
          dangerouslySetInnerHTML={{ __html: resolvedHtml }}
        />

        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-none bg-ice p-7 sm:flex-row sm:items-center sm:p-9">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-none bg-soft font-display text-base font-bold text-blue">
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

          <Button to="/contact" className="shrink-0">
            {t.insights.discussTopic} <ArrowIcon />
          </Button>
        </div>
      </section>

      {article.related.length > 0 && (
        <section className="bg-ice/60 py-16 lg:py-24">
          <div className="shell">
            <SectionTitle eyebrow={t.insights.keepReading} title={t.insights.relatedTitle} />
            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8">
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
