import { useState } from 'react'
import type { AdminInsightInput, InsightSeoConfig } from '@/types'
import { type InsightSeoAnalysis, sanitizeInsightSeoConfig } from '@/utils/insightSeoAnalyzer'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  slugifyText,
} from './AdminUi'

function LengthProgressBar({
  current,
  idealMin,
  idealMax,
  hardMax,
}: {
  current: number
  idealMin: number
  idealMax: number
  hardMax: number
}) {
  const pct = Math.min(100, Math.round((current / hardMax) * 100))
  const inIdeal = current >= idealMin && current <= idealMax
  const nearIdeal = current > 0 && current <= hardMax + 8 && !inIdeal
  const barColor =
    current === 0
      ? 'bg-line'
      : inIdeal
        ? 'bg-emerald-500'
        : nearIdeal
          ? 'bg-amber-500'
          : 'bg-rose-500'

  return (
    <div className="space-y-1">
      <div className="h-2 w-full overflow-hidden rounded-full bg-ice">
        <div className={`h-full transition-all duration-200 ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center justify-between text-[11px] text-slate">
        <span>Ideal {idealMin}–{idealMax} karakter</span>
        <span className={inIdeal ? 'font-semibold text-emerald-700' : 'font-semibold text-navy'}>
          {current} karakter
        </span>
      </div>
    </div>
  )
}

export function AdminInsightsSeoPanel({
  form,
  analysis,
  onChangeForm,
}: {
  form: AdminInsightInput
  analysis: InsightSeoAnalysis
  onChangeForm: (updater: (prev: AdminInsightInput) => AdminInsightInput) => void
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
  const slugLower = form.slug.trim().toLowerCase()
  const focusLower = (seo.focusKeyword ?? '').trim().toLowerCase()
  const slugHasKeyword =
    Boolean(focusLower) &&
    (slugLower.includes(focusLower.replace(/\s+/g, '-')) ||
      focusLower
        .split(/\s+/)
        .filter((t) => t.length >= 2)
        .every((t) => slugLower.includes(t)))

  const resolvedTone = form.tone ?? seo.tone ?? 'visual-blue'

  return (
    <div className="space-y-6">
      {/* 1. Kata Kunci & Meta Google */}
      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4">
          <h3 className="font-display text-xl font-bold text-navy">Pengaturan Kata Kunci &amp; Meta Google</h3>
        </div>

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
            <LengthProgressBar current={analysis.metrics.seoTitleLength} idealMin={50} idealMax={60} hardMax={65} />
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
            <LengthProgressBar current={analysis.metrics.metaDescLength} idealMin={155} idealMax={160} hardMax={165} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="seo-slug-mirror" className="text-xs font-semibold text-navy">
              URL Artikel (Slug)
            </label>
            <div className="flex gap-2">
              <input
                id="seo-slug-mirror"
                value={form.slug}
                onChange={(e) => onChangeForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="judul-artikel-ringkas"
                className={ADMIN_INPUT_CLASS}
              />
              <button
                type="button"
                onClick={() => onChangeForm((p) => ({ ...p, slug: slugifyText(seo.seoTitle || p.title) }))}
                className={`${ADMIN_PILL_BTN_SECONDARY} shrink-0 whitespace-nowrap`}
              >
                Auto
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-mono text-slate">dexsdigital.com/insights/{form.slug || 'slug-artikel'}</span>
              {form.slug.trim() && (
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    form.slug.trim().length <= 65 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {form.slug.trim().length <= 65 ? 'Ringkas' : 'Terlalu Panjang'}
                </span>
              )}
              {focusLower && (
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    slugHasKeyword ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {slugHasKeyword ? 'Ada Kata Kunci' : 'Belum Ada Kata Kunci'}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Preview SERP & Sosmed */}
      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-navy">Pratinjau Google &amp; Sosmed</h3>
          <div className="flex gap-1.5 rounded-full bg-ice p-1">
            <button
              type="button"
              onClick={() => setSerpDevice('desktop')}
              className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition ${
                serpDevice === 'desktop' ? 'bg-navy text-white' : 'text-slate hover:text-navy'
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setSerpDevice('mobile')}
              className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition ${
                serpDevice === 'mobile' ? 'bg-navy text-white' : 'text-slate hover:text-navy'
              }`}
            >
              HP
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-bold text-navy">Hasil Google ({serpDevice === 'desktop' ? 'Desktop' : 'HP'})</p>
            <div className={`rounded-2xl border border-line bg-white p-5 shadow-xs ${serpDevice === 'mobile' ? 'max-w-[360px]' : 'w-full'}`}>
              <div className="flex items-center gap-2 text-xs text-[#202124]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-white">D</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold leading-tight text-[#202124]">Dexs Digital</p>
                  <p className="truncate text-[11px] text-[#4d5156]">
                    dexsdigital.com › insights › {form.slug || 'judul-artikel'}
                  </p>
                </div>
              </div>
              <p className="mt-2 font-sans text-lg leading-snug font-medium text-[#1a0dab] hover:underline">{serpTitleDisplay}</p>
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
                      className={`h-16 w-16 rounded-none border-[12px] ${
                        resolvedTone === 'visual-navy' ? 'border-blue' : 'border-navy/25'
                      }`}
                    />
                  </div>
                )}
              </div>
              <div className="space-y-1 border-t border-line/60 bg-ice/50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">dexsdigital.com</p>
                <p className="line-clamp-1 font-display text-sm font-bold text-navy">{socialTitle}</p>
                <p className="line-clamp-2 text-xs text-slate">{socialDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
