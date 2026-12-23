import { useState } from 'react'
import type { AdminInsightInput, InsightSeoConfig } from '@/types'
import {
  type InsightSeoAnalysis,
  type InsightSeoCheckItem,
  sanitizeInsightSeoConfig,
} from '@/utils/insightSeoAnalyzer'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
} from './AdminUi'

function YoastChecklistColumn({
  title,
  items,
}: {
  title: string
  items: InsightSeoCheckItem[]
}) {
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-bold tracking-wide text-navy uppercase">{title}</p>
      <div className="space-y-2">
        {items.map((item) => {
          const pill =
            item.status === 'good'
              ? { label: 'Hijau · Bagus', cls: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' }
              : item.status === 'improve'
                ? { label: 'Kuning · Perbaiki', cls: 'bg-amber-50 text-amber-800', dot: 'bg-amber-500' }
                : { label: 'Merah · Kurang', cls: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' }

          return (
            <div key={item.id} className="rounded-xl border border-line/70 bg-ice/45 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${pill.dot}`} aria-hidden="true" />
                  <p className="text-xs font-bold text-navy">{item.title}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${pill.cls}`}>
                  {pill.label}
                </span>
              </div>
              <p className="mt-1.5 pl-4.5 text-xs leading-relaxed text-slate">{item.detail}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AdminInsightsSeoPanel({
  form,
  analysis,
  onChangeForm,
  onEditSlug,
}: {
  form: AdminInsightInput
  analysis: InsightSeoAnalysis
  onChangeForm: (updater: (prev: AdminInsightInput) => AdminInsightInput) => void
  onEditSlug?: () => void
}) {
  const seo = sanitizeInsightSeoConfig(form.seo)
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [relatedInput, setRelatedInput] = useState('')

  function updateSeo(patch: Partial<InsightSeoConfig>) {
    onChangeForm((prev) => ({
      ...prev,
      seo: {
        ...sanitizeInsightSeoConfig(prev.seo),
        ...patch,
      },
    }))
  }

  function addRelatedKeyword() {
    const clean = relatedInput.trim()
    if (!clean) return
    const existing = seo.relatedKeywords ?? []
    if (existing.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      setRelatedInput('')
      return
    }
    updateSeo({ relatedKeywords: [...existing, clean] })
    setRelatedInput('')
  }

  function removeRelatedKeyword(idx: number) {
    updateSeo({
      relatedKeywords: (seo.relatedKeywords ?? []).filter((_, i) => i !== idx),
    })
  }

  const serpTitleRaw = analysis.effectiveTitle || 'Judul Artikel Anda di Google'
  const serpDescRaw =
    analysis.effectiveDescription || 'Ringkasan singkat artikel Anda akan muncul di sini.'
  const serpTitleDisplay =
    serpDevice === 'mobile' && serpTitleRaw.length > 58
      ? `${serpTitleRaw.slice(0, 55)}...`
      : serpTitleRaw.length > 64
        ? `${serpTitleRaw.slice(0, 61)}...`
        : serpTitleRaw
  const serpDescDisplay = serpDescRaw.length > 160 ? `${serpDescRaw.slice(0, 157)}...` : serpDescRaw

  const socialTitle = analysis.effectiveTitle || 'Judul Artikel Dexs Digital'
  const socialDesc = analysis.effectiveDescription || 'Wawasan strategi digital dari Dexs Digital.'
  const resolvedTone = form.tone ?? seo.tone ?? 'visual-blue'

  const seoChecks = analysis.checks.filter((c) => c.group === 'seo')
  const readabilityChecks = analysis.checks.filter((c) => c.group === 'readability')
  const poorCount = analysis.checks.filter((c) => c.status === 'poor').length
  const improveCount = analysis.checks.filter((c) => c.status === 'improve').length
  const goodCount = analysis.checks.filter((c) => c.status === 'good').length
  const scoreBadgeClass =
    analysis.score >= 75
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : analysis.score >= 50
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : 'border-rose-200 bg-rose-50 text-rose-700'

  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-6 p-6 sm:p-8`} aria-label="SEO dan Pratinjau Google">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-navy">SEO &amp; Pratinjau Google</h3>
          <p className="mt-0.5 text-xs text-slate">
            Atur Kata Kunci, Meta Google, pratinjau hasil pencarian Desktop/HP, dan analisis SEO serta keterbacaan.
          </p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${scoreBadgeClass}`}>
          <span>Skor SEO: {analysis.score}/100</span>
          <span>·</span>
          <span>{analysis.ratingLabel}</span>
        </span>
      </div>

      {/* 1. Kata Kunci & Meta Google */}
      <div className="space-y-5">

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="seo-focus-kw" className="text-xs font-semibold text-navy">
              Kata Kunci Utama (Focus Keyword)
            </label>
            <input
              id="seo-focus-kw"
              value={seo.focusKeyword ?? ''}
              onChange={(e) => updateSeo({ focusKeyword: e.target.value })}
              placeholder="Contoh: jasa pembuatan website"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="seo-related-kw" className="text-xs font-semibold text-navy">
              Kata Kunci Terkait (Opsional)
            </label>
            <div className="flex gap-2">
              <input
                id="seo-related-kw"
                value={relatedInput}
                onChange={(e) => setRelatedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addRelatedKeyword()
                  }
                }}
                placeholder="Tambah kata kunci..."
                className={ADMIN_INPUT_CLASS}
              />
              <button type="button" onClick={addRelatedKeyword} className={`${ADMIN_PILL_BTN_SECONDARY} shrink-0 whitespace-nowrap`}>
                + Tambah
              </button>
            </div>
            {(seo.relatedKeywords ?? []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(seo.relatedKeywords ?? []).map((kw, idx) => (
                  <span
                    key={`${kw}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ice px-3 py-1 text-xs font-semibold text-navy"
                  >
                    <span>{kw}</span>
                    <button
                      type="button"
                      onClick={() => removeRelatedKeyword(idx)}
                      aria-label={`Hapus kata kunci ${kw}`}
                      className="text-slate hover:text-danger"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 border-t border-line/70 pt-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="seo-title" className="text-xs font-semibold text-navy">
                Judul di Google (SEO Title)
              </label>
              <button
                type="button"
                onClick={() => updateSeo({ seoTitle: form.title.trim() })}
                className="text-xs font-semibold text-blue hover:underline"
              >
                Isi dari Judul
              </button>
            </div>
            <input
              id="seo-title"
              value={seo.seoTitle ?? ''}
              onChange={(e) => updateSeo({ seoTitle: e.target.value })}
              placeholder={form.title || 'Judul menarik 50–60 karakter...'}
              className={ADMIN_INPUT_CLASS}
            />
            <p className="text-[11px] text-slate">{analysis.metrics.seoTitleLength} karakter</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="seo-desc" className="text-xs font-semibold text-navy">
                Ringkasan Google (Meta Description)
              </label>
              <button
                type="button"
                onClick={() => updateSeo({ metaDescription: form.excerpt.trim() })}
                className="text-xs font-semibold text-blue hover:underline"
              >
                Isi dari Ringkasan
              </button>
            </div>
            <textarea
              id="seo-desc"
              rows={2}
              value={seo.metaDescription ?? ''}
              onChange={(e) => updateSeo({ metaDescription: e.target.value })}
              placeholder={form.excerpt || 'Ringkasan singkat 155–160 karakter...'}
              className={ADMIN_TEXTAREA_CLASS}
            />
            <p className="text-[11px] text-slate">{analysis.metrics.metaDescLength} karakter</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-navy">URL Artikel (Slug)</span>
              {onEditSlug && (
                <button
                  type="button"
                  onClick={onEditSlug}
                  className="text-xs font-semibold text-blue hover:underline"
                >
                  Ubah Slug di Tab 01
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/70 bg-ice/50 px-3.5 py-2.5 text-xs">
              <span className="break-all font-mono text-blue">
                https://dexsdigital.com/insights/{form.slug || 'judul-artikel'}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate">
                Diatur di Tab 01
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Preview SERP Desktop / HP */}
      <div className="space-y-4 border-t border-line/70 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="font-display text-sm font-bold text-navy">Pratinjau Google &amp; Sosmed</h4>
          <div className="flex gap-1.5 rounded-full bg-ice p-1">
            <button
              type="button"
              onClick={() => setSerpDevice('desktop')}
              className={`min-h-8 rounded-full px-3 text-xs font-semibold transition ${
                serpDevice === 'desktop' ? 'bg-navy text-white' : 'text-slate hover:text-navy'
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setSerpDevice('mobile')}
              className={`min-h-8 rounded-full px-3 text-xs font-semibold transition ${
                serpDevice === 'mobile' ? 'bg-navy text-white' : 'text-slate hover:text-navy'
              }`}
            >
              HP
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-bold text-navy">Hasil Google ({serpDevice === 'desktop' ? 'Desktop' : 'HP'})</p>
            <div className={`rounded-2xl border border-line bg-white p-4 shadow-xs ${serpDevice === 'mobile' ? 'max-w-[360px]' : 'w-full'}`}>
              <div className="flex items-center gap-2 text-xs text-[#202124]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-white">D</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold leading-tight text-[#202124]">Dexs Digital</p>
                  <p className="truncate text-[11px] text-[#4d5156]">
                    dexsdigital.com › insights › {form.slug || 'judul-artikel'}
                  </p>
                </div>
              </div>
              <p className="mt-2 font-sans text-base leading-snug font-medium text-[#1a0dab] hover:underline sm:text-lg">{serpTitleDisplay}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4d5156]">{serpDescDisplay}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-navy">Kartu Bagikan Sosmed</p>
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
              <div className={`aspect-video w-full overflow-hidden ${form.coverImageUrl ? 'bg-navy' : resolvedTone}`}>
                {form.coverImageUrl ? (
                  <img
                    src={resolveMediaUrl(form.coverImageUrl)}
                    alt={seo.coverImageAlt || socialTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span
                      className={`h-14 w-14 rounded-none border-[10px] ${
                        resolvedTone === 'visual-navy' ? 'border-blue' : 'border-navy/25'
                      }`}
                    />
                  </div>
                )}
              </div>
              <div className="space-y-1 border-t border-line/60 bg-ice/50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">dexsdigital.com</p>
                <p className="line-clamp-1 font-display text-sm font-bold text-navy">{socialTitle}</p>
                <p className="line-clamp-2 text-xs text-slate">{socialDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Analisis SEO & Keterbacaan (Yoast SEO Style) */}
      <div className="space-y-5 border-t border-line/70 pt-6" aria-label="Analisis SEO dan Keterbacaan">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-bold text-navy">Analisis SEO &amp; Keterbacaan</h4>
            <p className="mt-0.5 text-xs text-slate">
              Pantau kekuatan kata kunci, meta tag, struktur heading, serta keterbacaan artikel secara langsung.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              {goodCount} Hijau
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              {improveCount} Kuning
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
              <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
              {poorCount} Merah
            </span>
          </div>
        </div>

        {/* Ringkasan Metrik */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {(
            [
              { label: 'Total Kata', value: `${analysis.metrics.wordCount}` },
              { label: 'Waktu Baca', value: `${analysis.metrics.estimatedReadMinutes} mnt` },
              { label: 'Subjudul', value: `${analysis.metrics.headingCount}` },
              { label: 'Kepadatan', value: `${analysis.metrics.keywordDensityPct}%` },
              { label: 'Link Internal', value: `${analysis.metrics.internalLinkCount}` },
              { label: 'Link Luar', value: `${analysis.metrics.externalLinkCount}` },
            ] as const
          ).map((metric) => (
            <div key={metric.label} className="rounded-xl border border-line/70 bg-ice/60 px-3.5 py-2.5">
              <p className="text-[11px] font-medium text-slate">{metric.label}</p>
              <p className="mt-0.5 font-display text-base font-bold text-navy">{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Checklist SEO Google & Keterbacaan */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <YoastChecklistColumn title={`SEO Google (${seoChecks.length})`} items={seoChecks} />
          <YoastChecklistColumn title={`Keterbacaan / Readability (${readabilityChecks.length})`} items={readabilityChecks} />
        </div>
      </div>
    </section>
  )
}
