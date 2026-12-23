import { useEffect, useRef, useState } from 'react'
import { useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeInsightCategory, localizeInsightsPageData, useLanguage } from '@/i18n'
import type { InsightArticle, InsightsPageData } from '@/types'
import { InsightArticleCard } from '@/components/insights/InsightArticleCard'
import { CtaSection } from '@/components/ui/CtaSection'
import { SubpageHero } from '@/components/ui/SubpageHero'

export default function InsightsPage() {
  const { lang, t } = useLanguage()
  usePageMeta(t.meta.insights.title, t.meta.insights.description)
  useAutoIntroScroll('insights-mvp')
  const { articles, page: rawPage } = useLoaderData() as { articles: InsightArticle[]; page: InsightsPageData }
  const page = localizeInsightsPageData(rawPage, lang)
  const [searchParams, setSearchParams] = useSearchParams()

  const categories = ['All', ...new Set(articles.map((a) => a.category))]
  const rawCategory = searchParams.get('category') ?? 'All'
  const activeCategory = categories.includes(rawCategory) ? rawCategory : 'All'

  const filtered = activeCategory === 'All' ? articles : articles.filter((a) => a.category === activeCategory)
  const navigation = useNavigation()
  const resultsRef = useRef<HTMLElement>(null)
  const pendingScrollRef = useRef(false)
  const [scrollTick, setScrollTick] = useState(0)

  useEffect(() => {
    if (!pendingScrollRef.current || navigation.state !== 'idle') return
    const timer = window.setTimeout(() => {
      pendingScrollRef.current = false
      const el = resultsRef.current
      if (!el) return
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 80)
      window.scrollTo({ top, behavior: 'smooth' })
    }, 50)
    return () => window.clearTimeout(timer)
  }, [scrollTick, navigation.state])

  function selectCategory(category: string) {
    pendingScrollRef.current = true
    if (category === 'All') {
      setSearchParams({}, { preventScrollReset: true })
    } else {
      setSearchParams({ category }, { preventScrollReset: true })
    }
    setScrollTick((n) => n + 1)
  }

  return (
    <>
      <SubpageHero
        pattern="insights"
        eyebrow={page.hero.eyebrow}
        title={page.hero.title}
        text={page.hero.text}
        showBottomNotch={false}
      />

      <section
        id="insights-mvp"
        ref={resultsRef}
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col"
      >
        <div className="bg-white pt-12 pb-16 sm:pt-14 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-20">
          <div className="shell">
          <div className="mb-12 flex flex-wrap justify-center gap-2.5" role="group" aria-label={t.insights.filterAria}>
            {categories.map((category) => {
              const isActive = category === activeCategory
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => selectCategory(category)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-5 py-2.5 font-display text-xs font-semibold tracking-wide transition-colors ${
                    isActive
                      ? 'border-navy bg-navy text-white shadow-xs'
                      : 'border-line/80 bg-white text-navy hover:border-blue hover:text-blue'
                  }`}
                >
                  {category === 'All' ? t.insights.allCategory : localizeInsightCategory(category, lang)}
                </button>
              )
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-line/80 bg-ice/60 p-10 text-center">
              <p className="text-sm text-slate">{t.insights.emptyText}</p>
              <button
                type="button"
                onClick={() => selectCategory('All')}
                className="mt-5 inline-flex min-h-11 items-center rounded-full bg-blue px-6 font-display text-xs font-semibold tracking-wide text-white transition-colors hover:bg-navy"
              >
                {t.insights.showAllArticles}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8">
              {filtered.map((article, i) => (
                <InsightArticleCard key={article.slug} article={article} index={i} />
              ))}
            </div>
          )}
          </div>
        </div>
      </section>

      <CtaSection title={page.ctaTitle} />
    </>
  )
}
