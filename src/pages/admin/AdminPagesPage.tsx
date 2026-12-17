import { type FormEvent, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ABOUT_DATA, ABOUT_TEAM_DEFAULT } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import {
  HOME_BRIEF_DEFAULT,
  HOME_CLIENT_LOGOS_DEFAULT,
  HOME_DATA,
  HOME_PILLARS_DEFAULT,
  HOME_SELECTED_WORK_DEFAULT,
  SERVICES_OVERVIEW,
} from '@/data/services'
import { INSIGHTS_PAGE_DEFAULT, WORK_PAGE_DEFAULT } from '@/data/site'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { getAdminPageContent, listAllInsights, listPageContents, saveInsightsOrder, savePageContent } from '@/services/adminService'
import {
  normalizeAboutCapabilities,
  normalizeAboutPhilosophy,
  normalizeAboutTeamMembers,
  normalizeClientLogos,
  normalizeHomeAboutBanner,
  normalizeServicesData,
} from '@/utils/contentNormalization'
import type {
  AboutData,
  AboutTeamMember,
  AdminInsight,
  ClientLogoItem,
  ContactData,
  HomeBriefSectionCopy,
  HomeData,
  HomePillarItem,
  InsightsPageData,
  PageContentSlug,
  ServicesOverviewData,
  WorkPageData,
} from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { ClientLogosEditorSection } from '@/components/admin/ClientLogosEditorSection'
import {
  DetailBadgeList,
  DetailField,
  DetailSectionCard,
  FieldInput,
  LinesEditor,
  StandardHeroCard,
} from '@/components/admin/AdminPageFieldUi'
import {
  ReadOnlyServicesGeneralDetail,
  ServicesGeneralEditorSection,
} from '@/components/admin/AdminServicesGeneralSection'
import {
  ADMIN_CARD_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminDetailActionBar,
  AdminIcon,
  AdminImageField,
  AdminNotice,
  AdminStatusBadge,
  AdminUnsavedChangesDialog,
  getStableObjectKey,
  preserveObjectKey,
} from '@/components/admin/AdminUi'

const PAGE_TABS: Array<{ slug: PageContentSlug; label: string; publicPath: string; description: string }> = [
  { slug: 'home', label: 'Home', publicPath: '/', description: 'Statement banner, 6 pilar layanan, About Dexs, Logo Klien, Portofolio Beranda & Digital Brief' },
  { slug: 'services', label: 'Services', publicPath: '/services', description: 'Hero, 01–02 Offerings, Connected Growth, Proses Kerja & CTA (Kartu Paket di menu Paket Layanan)' },
  { slug: 'work', label: 'Work', publicPath: '/work', description: 'Hero banner & teks ajakan (CTA) halaman daftar Portofolio' },
  { slug: 'about', label: 'About', publicPath: '/about', description: 'Identitas studio, misi, filosofi, keahlian & daftar tim' },
  { slug: 'insights', label: 'Insights', publicPath: '/insights', description: 'Hero banner, CTA bawah & urutan tampil artikel Insights' },
  { slug: 'contact', label: 'Contact', publicPath: '/contact', description: 'Hero konsultasi, panel kontak & pilihan layanan formulir' },
]

const FALLBACK_PAGES: Record<PageContentSlug, Record<string, unknown>> = {
  home: HOME_DATA as unknown as Record<string, unknown>,
  services: SERVICES_OVERVIEW as unknown as Record<string, unknown>,
  work: WORK_PAGE_DEFAULT as unknown as Record<string, unknown>,
  about: ABOUT_DATA as unknown as Record<string, unknown>,
  insights: INSIGHTS_PAGE_DEFAULT as unknown as Record<string, unknown>,
  contact: CONTACT_DATA as unknown as Record<string, unknown>,
}

function cloneRecord(value: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>
}

function getHeroSummary(slug: PageContentSlug, data: Record<string, unknown>): { eyebrow: string; title: string; summary: string } {
  if (slug === 'home') {
    const h = (data as unknown as HomeData).hero
    return {
      eyebrow: h.tag,
      title: `${h.titlePrefix} ${h.titleEmphasis}`.trim(),
      summary: h.description,
    }
  }
  const std = data as unknown as { hero?: { eyebrow?: string; title?: string; text?: string } }
  return {
    eyebrow: std.hero?.eyebrow ?? slug,
    title: std.hero?.title ?? slug,
    summary: std.hero?.text ?? '',
  }
}

function formatUpdatedAt(iso?: string): string {
  if (!iso) return 'Default seed'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Default seed'
  return `Updated ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
}

function ReadOnlyPageDetail({
  slug,
  data,
  insightsOrder = [],
}: {
  slug: PageContentSlug
  data: Record<string, unknown>
  insightsOrder?: AdminInsight[]
}) {
  if (slug === 'home') {
    const d = data as unknown as HomeData
    const pillars = d.pillars && d.pillars.length > 0 ? d.pillars : HOME_PILLARS_DEFAULT
    const aboutBanner = normalizeHomeAboutBanner(d.testimonials)
    const brief = d.briefSection?.heading ? d.briefSection : HOME_BRIEF_DEFAULT
    const selectedWork = d.selectedWork ?? HOME_SELECTED_WORK_DEFAULT
    const clientLogos = normalizeClientLogos(d.clientLogos, HOME_CLIENT_LOGOS_DEFAULT)
    const activeLogos = clientLogos.filter((item) => item.active)
    const hiddenLogos = clientLogos.filter((item) => !item.active)

    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Statement Hero" title="Statement Banner Utama">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Kicker Tag" value={d.hero.tag} />
            <DetailField label="Headline" value={`${d.hero.titlePrefix} ${d.hero.titleEmphasis}`} />
            <DetailField label="Tombol CTA Utama" value={`${d.hero.primaryCta.label} (${d.hero.primaryCta.to})`} />
            <DetailField label="Deskripsi Tambahan" value={d.hero.description} />
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Statement Sub-Copy" title={d.intro.title}>
          <DetailField label="Body Copy" value={d.intro.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Pillars Accordion" title={`${pillars.length} Capability Panels`}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pillars.map((pillar, idx) => (
              <div key={`${pillar.id}-${idx}`} className="space-y-2 rounded-xl bg-ice/70 p-4">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue">
                  0{idx + 1} · {pillar.tabLabel}
                </span>
                <h3 className="font-display text-sm font-bold text-navy">{pillar.title}</h3>
                <p className="text-xs leading-relaxed text-slate">{pillar.description}</p>
                <p className="font-mono text-[11px] text-blue">
                  {pillar.ctaLabel} → {pillar.to}
                </p>
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="04 · About Dexs Banner" title="Homepage About Dexs Block">
          <div className="space-y-2 rounded-xl bg-ice/70 p-4">
            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue">
              {aboutBanner.eyebrow}
            </span>
            <h3 className="font-display text-sm font-bold text-navy">{aboutBanner.heading}</h3>
            <p className="text-xs leading-relaxed text-slate">{aboutBanner.quote}</p>
            <p className="text-[11px] font-semibold text-navy">
              {aboutBanner.author} · <span className="font-normal text-slate">{aboutBanner.role}</span>
            </p>
            {aboutBanner.imageUrl && (
              <p className="font-mono text-[11px] text-blue">Custom Photo: {aboutBanner.imageUrl}</p>
            )}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="05 · Karya Pilihan" title={selectedWork.title}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Eyebrow Badge" value={selectedWork.eyebrow} />
            <DetailField label="Tombol Selengkapnya" value={selectedWork.ctaLabel || 'SEE MORE PROJECTS'} />
          </div>
          {selectedWork.subtitle && <DetailField label="Subjudul" value={selectedWork.subtitle} />}
        </DetailSectionCard>

        <DetailSectionCard badge="06 · Digital Brief" title={brief.heading}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Eyebrow" value={brief.eyebrow} />
            <DetailField label="Box Title" value={brief.boxTitle} />
          </div>
          <DetailField label="Directions Copy" value={brief.boxBody} />
          <DetailField label="Highlight Banner" value={brief.highlightText} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Email Placeholder" value={brief.emailPlaceholder} />
            <DetailField label="Submit Button" value={brief.buttonLabel} />
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="06 · Logo Klien" title="Logo Klien (Tampil di Beranda)">
          <p className="text-xs text-slate">
            Semua logo tampil di Beranda; logo yang ditandai Prioritas Atas otomatis muncul di baris teratas.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {activeLogos.length} Prioritas Atas · Baris Teratas
            </span>
            <span className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-semibold text-slate">
              {hiddenLogos.length} Urutan Reguler · Tampil di Bawah
            </span>
          </div>

          {activeLogos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {activeLogos.map((logo) => (
                <div key={logo.id} className="space-y-2 rounded-xl border border-line/60 bg-white p-3 text-center">
                  <div className="flex h-12 items-center justify-center">
                    <img
                      src={resolveMediaUrl(logo.logoUrl)}
                      alt={logo.name}
                      className="max-h-10 w-auto max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <p className="truncate text-[11px] font-semibold text-navy">{logo.name}</p>
                </div>
              ))}
            </div>
          )}

          {hiddenLogos.length > 0 && (
            <div className="border-t border-line/60 pt-4">
              <DetailBadgeList
                label={`Urutan Reguler (${hiddenLogos.length})`}
                items={hiddenLogos.map((item) => item.name)}
              />
            </div>
          )}
        </DetailSectionCard>
      </div>
    )
  }

  if (slug === 'services') {
    return <ReadOnlyServicesGeneralDetail data={data as unknown as ServicesOverviewData} />
  }

  if (slug === 'about') {
    const d = data as unknown as AboutData
    const aboutOpts = { aboutManaged: Boolean(d.aboutManaged) }
    const capHeading = d.capabilitiesHeading?.title
      ? d.capabilitiesHeading
      : { eyebrow: 'OUR CAPABILITIES', title: 'Strategy through execution' }
    const philosophy = normalizeAboutPhilosophy(d.philosophy, ABOUT_DATA.philosophy, aboutOpts)
    const capabilities = normalizeAboutCapabilities(d.capabilities, ABOUT_DATA.capabilities, aboutOpts)
    const teamMembers = normalizeAboutTeamMembers(d.teamMembers, ABOUT_TEAM_DEFAULT, aboutOpts)

    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title={d.hero.title}>
          <DetailField label="Eyebrow" value={d.hero.eyebrow} />
          <DetailField label="Lead Paragraph" value={d.hero.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Identity & Mission" title="Studio Narrative & Showcase">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="space-y-2 rounded-xl bg-ice/70 p-5">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">WHO WE ARE</span>
              <h3 className="font-display text-base font-bold text-navy">{d.whoWeAre.title}</h3>
              <p className="text-xs leading-relaxed text-slate">{d.whoWeAre.text}</p>
            </div>
            <div className="space-y-2 rounded-xl bg-ice/70 p-5">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">OUR MISSION</span>
              <h3 className="font-display text-base font-bold text-navy">{d.mission.title}</h3>
              <p className="text-xs leading-relaxed text-slate">{d.mission.text}</p>
            </div>
          </div>
          {d.showcaseImageUrl ? (
            <div className="space-y-2 border-t border-line/60 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Custom Studio Showcase Image</p>
              <img
                src={resolveMediaUrl(d.showcaseImageUrl)}
                alt={d.showcaseImageAlt || 'Dexs Digital creative studio workspace'}
                className="aspect-[21/9] w-full max-w-2xl rounded-2xl object-cover"
                loading="lazy"
              />
            </div>
          ) : (
            <DetailField label="Studio Showcase Visual" value="Using built-in studio workspace photo & interactive discipline strips" />
          )}
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Philosophy" title={philosophy.title}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {philosophy.items.map((item) => (
              <div key={item.number} className="space-y-1 rounded-xl bg-ice/70 p-4">
                <p className="font-display text-xs font-bold text-blue">{item.number}</p>
                <p className="font-display text-sm font-bold text-navy">{item.title}</p>
                {item.description && <p className="text-xs leading-relaxed text-slate">{item.description}</p>}
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="04 · Capabilities" title={capHeading.title}>
          <DetailField label="Capabilities Eyebrow" value={capHeading.eyebrow} />
          <DetailBadgeList label="Capabilities" items={capabilities} />
        </DetailSectionCard>

        <DetailSectionCard badge="05 · Our Team" title={`${teamMembers.length} Team Portraits`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member, idx) => (
              <div key={`${member.name}-${idx}`} className="flex items-center gap-3 rounded-xl bg-ice/70 p-3">
                <img
                  src={resolveMediaUrl(member.imageUrl)}
                  alt={member.name}
                  className="h-14 w-12 shrink-0 rounded-lg object-cover object-top"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-navy uppercase">{member.name}</p>
                  <p className="truncate text-[11px] text-slate">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </DetailSectionCard>
      </div>
    )
  }

  if (slug === 'work') {
    const d = data as unknown as WorkPageData
    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title={d.hero?.title || WORK_PAGE_DEFAULT.hero.title}>
          <DetailField label="Eyebrow" value={d.hero?.eyebrow || WORK_PAGE_DEFAULT.hero.eyebrow} />
          <DetailField label="Lead Paragraph" value={d.hero?.text || WORK_PAGE_DEFAULT.hero.text} />
        </DetailSectionCard>
        <DetailSectionCard badge="02 · CTA Bawah" title={d.ctaTitle || WORK_PAGE_DEFAULT.ctaTitle}>
          <DetailField label="Page CTA Headline" value={d.ctaTitle || WORK_PAGE_DEFAULT.ctaTitle} />
        </DetailSectionCard>
      </div>
    )
  }

  if (slug === 'insights') {
    const d = data as unknown as InsightsPageData
    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title={d.hero?.title || INSIGHTS_PAGE_DEFAULT.hero.title}>
          <DetailField label="Eyebrow" value={d.hero?.eyebrow || INSIGHTS_PAGE_DEFAULT.hero.eyebrow} />
          <DetailField label="Lead Paragraph" value={d.hero?.text || INSIGHTS_PAGE_DEFAULT.hero.text} />
        </DetailSectionCard>
        <DetailSectionCard badge="02 · CTA Bawah" title={d.ctaTitle || INSIGHTS_PAGE_DEFAULT.ctaTitle}>
          <DetailField label="Page CTA Headline" value={d.ctaTitle || INSIGHTS_PAGE_DEFAULT.ctaTitle} />
        </DetailSectionCard>
        <DetailSectionCard badge="03 · Urutan Tampil Artikel" title={`${insightsOrder.length} Artikel Terdaftar`}>
          {insightsOrder.length === 0 ? (
            <p className="text-xs text-slate">Belum ada artikel di database.</p>
          ) : (
            <div className="space-y-2">
              {insightsOrder.map((article, idx) => (
                <div key={article.id} className="flex items-center justify-between gap-3 rounded-xl bg-ice/60 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-blue">
                      {idx + 1}
                    </span>
                    <span className="truncate text-xs font-semibold text-navy">{article.title}</span>
                  </div>
                  <AdminStatusBadge status={article.status} />
                </div>
              ))}
            </div>
          )}
        </DetailSectionCard>
      </div>
    )
  }

  const d = data as unknown as ContactData
  return (
    <div className="space-y-6">
      <DetailSectionCard badge="01 · Hero" title={d.hero.title}>
        <DetailField label="Eyebrow" value={d.hero.eyebrow} />
        <DetailField label="Lead Paragraph" value={d.hero.text} />
      </DetailSectionCard>

      <AdminNotice
        type="info"
        message="Email Kontak Utama, Nomor WhatsApp, dan Waktu Respon dikelola terpusat di Pengaturan Situs (/admin/settings)."
      />

      <DetailSectionCard badge="02 · Sidebar & Pilihan Formulir" title={d.side.heading}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Label Email" value={d.side.inquiriesLabel} />
          <DetailField label="Label Waktu Respon" value={d.side.responseLabel} />
        </div>
        <DetailField label="Deskripsi Panel Kontak" value={d.side.description} />
        <div className="border-t border-line/60 pt-4">
          <DetailBadgeList label="Pilihan Layanan di Formulir" items={d.serviceOptions} />
        </div>
      </DetailSectionCard>
    </div>
  )
}

export default function AdminPagesPage() {
  usePageMeta('Page Content | Admin | Dexs Digital', undefined, { noIndex: true })

  const [searchParams, setSearchParams] = useSearchParams()
  const [savedPagesMap, setSavedPagesMap] = useState<Record<PageContentSlug, Record<string, unknown>>>(FALLBACK_PAGES)
  const [updatedAtMap, setUpdatedAtMap] = useState<Partial<Record<PageContentSlug, string>>>({})
  const [draftData, setDraftData] = useState<Record<string, unknown>>(FALLBACK_PAGES.home)
  const [draftSlug, setDraftSlug] = useState<PageContentSlug | null>(null)
  const [rawMode, setRawMode] = useState(false)
  const [rawJson, setRawJson] = useState('')
  const [savedInsightsList, setSavedInsightsList] = useState<AdminInsight[]>([])
  const [insightsOrder, setInsightsOrder] = useState<AdminInsight[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const rawSlug = searchParams.get('slug')
  const validTab = PAGE_TABS.find((t) => t.slug === rawSlug) ?? null
  const activeSlug = validTab?.slug ?? null
  const isEditing = Boolean(activeSlug && searchParams.get('mode') === 'edit')

  const insightsOrderChanged =
    activeSlug === 'insights' &&
    JSON.stringify(insightsOrder.map((item) => item.id)) !== JSON.stringify(savedInsightsList.map((item) => item.id))

  const isDirty = Boolean(
    activeSlug &&
      isEditing &&
      draftSlug === activeSlug &&
      ((rawMode
        ? rawJson !== JSON.stringify(savedPagesMap[activeSlug], null, 2)
        : JSON.stringify(draftData) !== JSON.stringify(savedPagesMap[activeSlug])) ||
        insightsOrderChanged),
  )
  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (rawSlug && !validTab) {
      setSearchParams({}, { replace: true })
    }
  }, [rawSlug, validTab, setSearchParams])

  useEffect(() => {
    let active = true
    Promise.all([listPageContents(), listAllInsights().catch(() => [] as AdminInsight[])])
      .then(([rows, insightsList]) => {
        if (!active) return
        const next = { ...FALLBACK_PAGES }
        const timestamps: Partial<Record<PageContentSlug, string>> = {}
        for (const row of rows) {
          next[row.slug] = row.data
          timestamps[row.slug] = row.updatedAt
        }
        setSavedPagesMap(next)
        setUpdatedAtMap(timestamps)
        setSavedInsightsList(insightsList)
        setInsightsOrder(insightsList)
      })
      .catch((err) => {
        if (active) setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load pages.' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!activeSlug || !isEditing) {
      setDraftSlug(null)
      return
    }
    if (loading) return
    if (draftSlug !== activeSlug) {
      const baseline = cloneRecord(savedPagesMap[activeSlug])
      setDraftData(baseline)
      setRawJson(JSON.stringify(baseline, null, 2))
      setRawMode(false)
      setDraftSlug(activeSlug)
    }
  }, [activeSlug, isEditing, loading, draftSlug, savedPagesMap])

  function openDetail(slug: PageContentSlug) {
    setNotice(null)
    setSearchParams({ slug })
  }

  function openEdit(slug: PageContentSlug) {
    const baseline = cloneRecord(savedPagesMap[slug])
    setDraftData(baseline)
    setRawJson(JSON.stringify(baseline, null, 2))
    setRawMode(false)
    setDraftSlug(slug)
    setInsightsOrder(savedInsightsList)
    setNotice(null)
    setSearchParams({ slug, mode: 'edit' })
  }

  function handleCancelEdit() {
    if (!activeSlug) return
    unsavedGuard.confirmOrRun(() => {
      const baseline = cloneRecord(savedPagesMap[activeSlug])
      setDraftData(baseline)
      setRawJson(JSON.stringify(baseline, null, 2))
      setRawMode(false)
      setDraftSlug(null)
      setInsightsOrder(savedInsightsList)
      setNotice(null)
      setSearchParams({ slug: activeSlug })
    })
  }

  function updateDraft<T>(next: T) {
    const obj = next as Record<string, unknown>
    setDraftData(obj)
    setRawJson(JSON.stringify(obj, null, 2))
  }

  function toggleRawMode() {
    setNotice(null)
    if (!rawMode) {
      setRawJson(JSON.stringify(draftData, null, 2))
      setRawMode(true)
      return
    }
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>
      setDraftData(parsed)
      setRawMode(false)
    } catch {
      setNotice({ type: 'error', message: 'Invalid JSON syntax. Fix JSON errors before switching to Visual Editor.' })
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeSlug) return
    setNotice(null)
    let payload = draftData

    if (rawMode) {
      try {
        payload = JSON.parse(rawJson) as Record<string, unknown>
      } catch {
        setNotice({ type: 'error', message: 'Invalid JSON syntax. Cannot save.' })
        return
      }
    }

    setSaving(true)
    try {
      let finalPayload = payload
      if (activeSlug === 'services' && !rawMode) {
        // Pertahankan data paket dari DB terbaru agar edit di /admin/services tidak tertimpa.
        const latestRecord = await getAdminPageContent('services')
        const latestServices = normalizeServicesData(
          (latestRecord?.data as unknown as ServicesOverviewData | undefined) ?? SERVICES_OVERVIEW,
          SERVICES_OVERVIEW,
        )
        const currentDraft = payload as unknown as ServicesOverviewData
        finalPayload = {
          ...currentDraft,
          contentManaged: true,
          plansByCategory: latestServices.plansByCategory,
          planHighlightsByCategory: latestServices.planHighlightsByCategory,
          planDisclaimerByCategory: latestServices.planDisclaimerByCategory,
          planShowPriceByCategory: latestServices.planShowPriceByCategory,
          ...(latestServices.packagesManaged ? { packagesManaged: true } : {}),
        } as unknown as Record<string, unknown>
      } else if (activeSlug === 'about' && !rawMode) {
        const currentAbout = payload as unknown as AboutData
        finalPayload = {
          ...currentAbout,
          aboutManaged: true,
        } as unknown as Record<string, unknown>
      }

      const saved = await savePageContent(activeSlug, finalPayload)
      if (activeSlug === 'insights' && insightsOrderChanged) {
        const orderedIds = insightsOrder.map((item) => item.id)
        await saveInsightsOrder(orderedIds)
        setSavedInsightsList(insightsOrder.map((item, idx) => ({ ...item, sortOrder: idx + 1 })))
      }
      setSavedPagesMap((prev) => ({ ...prev, [activeSlug]: saved.data }))
      setUpdatedAtMap((prev) => ({ ...prev, [activeSlug]: saved.updatedAt }))
      setDraftSlug(null)
      setNotice({ type: 'success', message: `Perubahan halaman "${validTab?.label ?? activeSlug}" berhasil disimpan.` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ slug: activeSlug }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to save page content.' })
    } finally {
      setSaving(false)
    }
  }

  if (!activeSlug) {
    return (
      <div className="space-y-6">
        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
          <div>
            <p className="text-sm font-semibold text-navy">{PAGE_TABS.length} Public Pages Managed via Supabase</p>
            <p className="mt-0.5 text-xs text-slate">Select any page card below to inspect live copy before editing.</p>
          </div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-xs font-semibold text-blue">
            {PAGE_TABS.length} pages
          </span>
        </div>

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-52 rounded-2xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {PAGE_TABS.map((tab) => {
              const hero = getHeroSummary(tab.slug, savedPagesMap[tab.slug])
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => openDetail(tab.slug)}
                  className={`${ADMIN_CARD_CLASS} group flex min-h-11 flex-col justify-between p-6 text-left transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-20px_rgba(36,91,219,0.28)] focus-visible:outline-2 focus-visible:outline-blue`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 font-mono text-[11px] font-semibold text-blue">
                        {tab.slug}
                      </span>
                      <span className="inline-flex rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-medium text-slate">
                        {tab.publicPath}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-xl font-bold text-navy transition group-hover:text-blue">
                        {tab.label}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate">{hero.title}</p>
                    </div>

                    <p className="text-[11px] text-slate">{tab.description}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-3 text-xs">
                    <span className="text-slate">{formatUpdatedAt(updatedAtMap[tab.slug])}</span>
                    <span className="font-semibold text-blue">Inspect →</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  if (!isEditing && validTab) {
    const savedData = savedPagesMap[activeSlug]
    return (
      <div className="space-y-6">
        <AdminDetailActionBar
          backLabel="All Pages"
          onBack={() => {
            setNotice(null)
            setSearchParams({})
          }}
          editLabel="Edit Content"
          editAriaLabel={`Edit ${validTab.label} page content`}
          onEdit={() => openEdit(activeSlug)}
          extraActions={
            <Link
              to={validTab.publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              <AdminIcon name="eye" />
              <span>Preview Route</span>
            </Link>
          }
        />

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-6 sm:px-8`}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-soft px-3 py-1 font-mono text-[11px] font-semibold text-blue">
                {validTab.slug}
              </span>
              <span className="inline-flex rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-slate">
                {validTab.publicPath}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-navy">{validTab.label} Page</h1>
          </div>
          <span className="text-xs text-slate">{formatUpdatedAt(updatedAtMap[activeSlug])}</span>
        </div>

        {loading ? (
          <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
        ) : (
          <ReadOnlyPageDetail slug={activeSlug} data={savedData} insightsOrder={savedInsightsList} />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            <AdminIcon name="back" />
            <span>Cancel</span>
          </button>
          <div>
            <p className="text-xs text-slate">Editing Page Content</p>
            <p className="font-display text-base font-bold text-navy">
              {validTab?.label} <span className="font-mono text-xs font-semibold text-blue">({activeSlug})</span>
            </p>
          </div>
        </div>

        <button type="button" onClick={toggleRawMode} className={ADMIN_PILL_BTN_SECONDARY}>
          {rawMode ? 'Visual Editor' : 'Raw JSON'}
        </button>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} />}

      {isDirty && (
        <AdminNotice
          type="warning"
          message="Perubahan pada halaman ini masih berupa draf lokal. Klik 'Simpan Perubahan' di bawah untuk menerapkan ke website."
        />
      )}

      <AdminNotice
        type="info"
        message="Catatan Bahasa: Teks bawaan otomatis menyesuaikan mode bahasa Inggris (ENG) dan Indonesia (IN). Teks kustom yang Anda ubah di sini akan langsung tampil sesuai ketikan Anda di kedua mode bahasa."
      />

      {loading ? (
        <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
      ) : (
      <form onSubmit={handleSave} className="space-y-6">
        {rawMode ? (
          <section className={`${ADMIN_CARD_CLASS} space-y-3 p-6 sm:p-8`}>
            <label htmlFor="raw-page-json" className="block text-xs font-semibold text-navy">
              Raw JSON (`{activeSlug}`)
            </label>
            <textarea
              id="raw-page-json"
              rows={22}
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              className="w-full rounded-xl border border-line/80 bg-ice/45 p-4 font-mono text-xs focus:border-blue focus:bg-white"
            />
          </section>
        ) : (
          <div className="space-y-6">
            {activeSlug === 'home' && (() => {
              const d = draftData as unknown as HomeData
              const pillars: HomePillarItem[] =
                d.pillars && d.pillars.length > 0 ? d.pillars : HOME_PILLARS_DEFAULT
              const brief: HomeBriefSectionCopy = d.briefSection?.heading ? d.briefSection : HOME_BRIEF_DEFAULT
              const clientLogos: ClientLogoItem[] = normalizeClientLogos(d.clientLogos, HOME_CLIENT_LOGOS_DEFAULT)
              const selectedWork = d.selectedWork ?? HOME_SELECTED_WORK_DEFAULT
              const bottomCta = d.bottomCta ?? {
                badge: 'COME SAY HELLO',
                prompt: 'Ready to build something measurable?',
                buttonLabel: "LET'S TALK →",
              }

              return (
                <>
                  <AdminNotice
                    type="info"
                    message="Animasi Showreel 5-beat di bagian paling atas Beranda bersifat visual studio bawaan sistem. Semua blok teks & gambar di bawahnya (`01`–`08`) dapat diubah langsung di sini."
                  />

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">01 · Statement Hero</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Statement Banner Utama</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="h-tag"
                        label="Kicker Tag"
                        value={d.hero.tag}
                        onChange={(tag) => updateDraft({ ...d, hero: { ...d.hero, tag } })}
                      />
                      <FieldInput
                        id="h-tp"
                        label="Headline Baris 1"
                        value={d.hero.titlePrefix}
                        onChange={(titlePrefix) => updateDraft({ ...d, hero: { ...d.hero, titlePrefix } })}
                      />
                      <FieldInput
                        id="h-te"
                        label="Headline Baris 2 (Highlight)"
                        value={d.hero.titleEmphasis}
                        onChange={(titleEmphasis) => updateDraft({ ...d, hero: { ...d.hero, titleEmphasis } })}
                      />
                      <FieldInput
                        id="h-cta-label"
                        label="Teks Tombol CTA Utama"
                        value={d.hero.primaryCta.label}
                        onChange={(label) =>
                          updateDraft({ ...d, hero: { ...d.hero, primaryCta: { ...d.hero.primaryCta, label } } })
                        }
                      />
                      <FieldInput
                        id="h-cta-to"
                        label="Tujuan Tombol CTA"
                        value={d.hero.primaryCta.to}
                        onChange={(to) =>
                          updateDraft({ ...d, hero: { ...d.hero, primaryCta: { ...d.hero.primaryCta, to } } })
                        }
                      />
                    </div>
                    <FieldInput
                      id="h-hero-desc"
                      label="Deskripsi Tambahan Bawah (Opsional)"
                      value={d.hero.description}
                      onChange={(description) => updateDraft({ ...d, hero: { ...d.hero, description } })}
                      multiline
                    />
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Statement Banner</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Statement Banner Sub-Copy</h2>
                    </div>
                    <FieldInput
                      id="h-intro-title"
                      label="Heading"
                      value={d.intro.title}
                      onChange={(title) => updateDraft({ ...d, intro: { ...d.intro, title } })}
                    />
                    <FieldInput
                      id="h-intro-text"
                      label="Lead Paragraph"
                      value={d.intro.text}
                      onChange={(text) => updateDraft({ ...d, intro: { ...d.intro, text } })}
                      multiline
                    />
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Pillars Accordion</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Capability Pillars ({pillars.length} Panels)</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {pillars.map((pillar, idx) => (
                        <div key={`${pillar.id}-${idx}`} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-4">
                          <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                            Panel 0{idx + 1}
                          </span>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id={`h-pil-tab-${idx}`}
                              label="Strip Tab Label"
                              value={pillar.tabLabel}
                              onChange={(tabLabel) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, tabLabel } : item)),
                                })
                              }
                            />
                            <FieldInput
                              id={`h-pil-title-${idx}`}
                              label="Expanded Title"
                              value={pillar.title}
                              onChange={(title) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, title } : item)),
                                })
                              }
                            />
                          </div>
                          <FieldInput
                            id={`h-pil-desc-${idx}`}
                            label="Description"
                            value={pillar.description}
                            onChange={(description) =>
                              updateDraft({
                                ...d,
                                pillars: pillars.map((item, i) => (i === idx ? { ...item, description } : item)),
                              })
                            }
                            multiline
                          />
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id={`h-pil-cta-${idx}`}
                              label="CTA Label"
                              value={pillar.ctaLabel}
                              onChange={(ctaLabel) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, ctaLabel } : item)),
                                })
                              }
                            />
                            <FieldInput
                              id={`h-pil-to-${idx}`}
                              label="Link Target"
                              value={pillar.to}
                              onChange={(to) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, to } : item)),
                                })
                              }
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">04 · About Dexs</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Homepage About Dexs Banner</h2>
                    </div>
                    {(() => {
                      const founderBlock = normalizeHomeAboutBanner(d.testimonials)
                      const updateFounder = (patch: Partial<typeof founderBlock>) =>
                        updateDraft({
                          ...d,
                          testimonials: [{ ...founderBlock, ...patch }],
                        })
                      return (
                        <div className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id="h-tst-eye-0"
                              label="Eyebrow"
                              value={founderBlock.eyebrow}
                              onChange={(eyebrow) => updateFounder({ eyebrow })}
                            />
                            <FieldInput
                              id="h-tst-hd-0"
                              label="Heading"
                              value={founderBlock.heading}
                              onChange={(heading) => updateFounder({ heading })}
                            />
                          </div>
                          <FieldInput
                            id="h-tst-q-0"
                            label="Narrative"
                            value={founderBlock.quote}
                            onChange={(quote) => updateFounder({ quote })}
                            multiline
                          />
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id="h-tst-au-0"
                              label="Primary Badge"
                              value={founderBlock.author}
                              onChange={(author) => updateFounder({ author })}
                            />
                            <FieldInput
                              id="h-tst-ro-0"
                              label="Secondary Strip"
                              value={founderBlock.role}
                              onChange={(role) => updateFounder({ role })}
                            />
                          </div>
                          <AdminImageField
                            id="h-about-img"
                            label="Foto Visual About Dexs (Opsional — bawaan menggunakan foto studio)"
                            value={founderBlock.imageUrl ?? null}
                            folder="pages"
                            defaultAspect="16:10"
                            defaultMockupStyle="none"
                            showUrlInput
                            onChange={(imageUrl) => updateFounder({ imageUrl })}
                          />
                        </div>
                      )
                    })()}
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">05 · Karya Pilihan</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Judul Bagian Portofolio Beranda</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="h-sw-eye"
                        label="Badge Atas (Eyebrow)"
                        value={selectedWork.eyebrow}
                        onChange={(eyebrow) =>
                          updateDraft({ ...d, selectedWork: { ...selectedWork, eyebrow } })
                        }
                      />
                      <FieldInput
                        id="h-sw-title"
                        label="Judul Bagian"
                        value={selectedWork.title}
                        onChange={(title) =>
                          updateDraft({ ...d, selectedWork: { ...selectedWork, title } })
                        }
                      />
                      <FieldInput
                        id="h-sw-sub"
                        label="Keterangan Singkat (Opsional)"
                        value={selectedWork.subtitle ?? ''}
                        onChange={(subtitle) =>
                          updateDraft({ ...d, selectedWork: { ...selectedWork, subtitle: subtitle || undefined } })
                        }
                      />
                      <FieldInput
                        id="h-sw-cta"
                        label="Teks Tombol Proyek Lainnya (Opsional)"
                        value={selectedWork.ctaLabel ?? ''}
                        onChange={(ctaLabel) =>
                          updateDraft({ ...d, selectedWork: { ...selectedWork, ctaLabel: ctaLabel || undefined } })
                        }
                      />
                    </div>
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">06 · Digital Brief</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Newsletter / Brief Capture</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="h-br-eye"
                        label="Eyebrow"
                        value={brief.eyebrow}
                        onChange={(eyebrow) => updateDraft({ ...d, briefSection: { ...brief, eyebrow } })}
                      />
                      <FieldInput
                        id="h-br-hd"
                        label="Heading"
                        value={brief.heading}
                        onChange={(heading) => updateDraft({ ...d, briefSection: { ...brief, heading } })}
                      />
                      <FieldInput
                        id="h-br-bt"
                        label="Directions Box Title"
                        value={brief.boxTitle}
                        onChange={(boxTitle) => updateDraft({ ...d, briefSection: { ...brief, boxTitle } })}
                      />
                      <FieldInput
                        id="h-br-btn"
                        label="Button Label"
                        value={brief.buttonLabel}
                        onChange={(buttonLabel) => updateDraft({ ...d, briefSection: { ...brief, buttonLabel } })}
                      />
                    </div>
                    <FieldInput
                      id="h-br-body"
                      label="Directions Body"
                      value={brief.boxBody}
                      onChange={(boxBody) => updateDraft({ ...d, briefSection: { ...brief, boxBody } })}
                      multiline
                    />
                    <FieldInput
                      id="h-br-hl"
                      label="Highlight Strip Copy"
                      value={brief.highlightText}
                      onChange={(highlightText) => updateDraft({ ...d, briefSection: { ...brief, highlightText } })}
                      multiline
                    />
                    <FieldInput
                      id="h-br-ph"
                      label="Email Input Placeholder"
                      value={brief.emailPlaceholder}
                      onChange={(emailPlaceholder) =>
                        updateDraft({ ...d, briefSection: { ...brief, emailPlaceholder } })
                      }
                    />
                  </section>

                  <ClientLogosEditorSection
                    logos={clientLogos}
                    onChange={(nextLogos) => updateDraft({ ...d, clientLogos: nextLogos })}
                  />

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">08 · Strip Ajakan Bawah</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Strip Ajakan Bawah Beranda</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <FieldInput
                        id="h-bcta-badge"
                        label="Badge Biru"
                        value={bottomCta.badge}
                        onChange={(badge) =>
                          updateDraft({ ...d, bottomCta: { ...bottomCta, badge } })
                        }
                      />
                      <FieldInput
                        id="h-bcta-prompt"
                        label="Kalimat Ajakan"
                        value={bottomCta.prompt}
                        onChange={(prompt) =>
                          updateDraft({ ...d, bottomCta: { ...bottomCta, prompt } })
                        }
                      />
                      <FieldInput
                        id="h-bcta-btn"
                        label="Teks Tombol"
                        value={bottomCta.buttonLabel}
                        onChange={(buttonLabel) =>
                          updateDraft({ ...d, bottomCta: { ...bottomCta, buttonLabel } })
                        }
                      />
                    </div>
                  </section>
                </>
              )
            })()}

            {activeSlug === 'services' && (
              <ServicesGeneralEditorSection
                data={draftData as unknown as ServicesOverviewData}
                onChange={(next) => updateDraft(next as unknown as Record<string, unknown>)}
              />
            )}

            {activeSlug === 'about' && (() => {
              const d = draftData as unknown as AboutData
              const aboutOpts = { aboutManaged: Boolean(d.aboutManaged) }
              const capHeading = d.capabilitiesHeading ?? {
                eyebrow: 'OUR CAPABILITIES',
                title: 'Strategy through execution',
              }
              const teamMembers: AboutTeamMember[] = normalizeAboutTeamMembers(d.teamMembers, ABOUT_TEAM_DEFAULT, aboutOpts)
              const capabilitiesList = normalizeAboutCapabilities(d.capabilities, ABOUT_DATA.capabilities, aboutOpts)
              return (
                <>
                  <StandardHeroCard prefix="ab" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Identity, Mission &amp; Showcase</span>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      <div className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                        <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">WHO WE ARE</span>
                        <FieldInput id="ab-who-t" label="Title" value={d.whoWeAre.title} onChange={(title) => updateDraft({ ...d, whoWeAre: { ...d.whoWeAre, title } })} />
                        <FieldInput id="ab-who-x" label="Text" value={d.whoWeAre.text} onChange={(text) => updateDraft({ ...d, whoWeAre: { ...d.whoWeAre, text } })} multiline />
                      </div>
                      <div className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                        <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">OUR MISSION</span>
                        <FieldInput id="ab-mis-t" label="Title" value={d.mission.title} onChange={(title) => updateDraft({ ...d, mission: { ...d.mission, title } })} />
                        <FieldInput id="ab-mis-x" label="Text" value={d.mission.text} onChange={(text) => updateDraft({ ...d, mission: { ...d.mission, text } })} multiline />
                      </div>
                    </div>

                    <div className="space-y-4 border-t border-line/60 pt-5">
                      <AdminImageField
                        id="ab-showcase-img"
                        label="Studio Showcase Image (Optional)"
                        value={d.showcaseImageUrl ?? null}
                        folder="pages"
                        defaultAspect="16:9"
                        defaultMockupStyle="none"
                        onChange={(showcaseImageUrl) => updateDraft({ ...d, showcaseImageUrl })}
                      />
                      <FieldInput
                        id="ab-showcase-alt"
                        label="Showcase Image Alt Text"
                        value={d.showcaseImageAlt ?? ''}
                        onChange={(showcaseImageAlt) => updateDraft({ ...d, showcaseImageAlt })}
                      />
                    </div>
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Philosophy</span>
                    {(() => {
                      const phil = normalizeAboutPhilosophy(d.philosophy, ABOUT_DATA.philosophy, aboutOpts)
                      return (
                        <>
                          <FieldInput
                            id="ab-phil-t"
                            label="Section Title"
                            value={phil.title}
                            onChange={(title) => updateDraft({ ...d, aboutManaged: true, philosophy: { ...phil, title } })}
                          />
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {phil.items.map((item, i) => (
                              <div key={item.number} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-4">
                                <FieldInput
                                  id={`ab-phil-${i}`}
                                  label={`Principle ${item.number}`}
                                  value={item.title}
                                  onChange={(title) =>
                                    updateDraft({
                                      ...d,
                                      aboutManaged: true,
                                      philosophy: {
                                        ...phil,
                                        items: phil.items.map((it, idx) => (idx === i ? { ...it, title } : it)),
                                      },
                                    })
                                  }
                                />
                                <FieldInput
                                  id={`ab-phil-desc-${i}`}
                                  label={`Description ${item.number}`}
                                  value={item.description ?? ''}
                                  onChange={(description) =>
                                    updateDraft({
                                      ...d,
                                      aboutManaged: true,
                                      philosophy: {
                                        ...phil,
                                        items: phil.items.map((it, idx) => (idx === i ? { ...it, description } : it)),
                                      },
                                    })
                                  }
                                  multiline
                                />
                              </div>
                            ))}
                          </div>
                        </>
                      )
                    })()}
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">04 · Capabilities</span>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="ab-cap-eye"
                        label="Capabilities Eyebrow"
                        value={capHeading.eyebrow}
                        onChange={(eyebrow) => updateDraft({ ...d, aboutManaged: true, capabilitiesHeading: { ...capHeading, eyebrow } })}
                      />
                      <FieldInput
                        id="ab-cap-title"
                        label="Capabilities Title"
                        value={capHeading.title}
                        onChange={(title) => updateDraft({ ...d, aboutManaged: true, capabilitiesHeading: { ...capHeading, title } })}
                      />
                    </div>
                    <LinesEditor
                      id="ab-caps"
                      label="Capabilities"
                      items={capabilitiesList}
                      onChange={(capabilities) => updateDraft({ ...d, aboutManaged: true, capabilities })}
                    />
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">05 · Our Team</span>
                        <h2 className="mt-3 font-display text-lg font-bold text-navy">Team Member Portraits</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft({
                            ...d,
                            aboutManaged: true,
                            teamMembers: [
                              ...teamMembers,
                              {
                                name: 'NEW TEAM MEMBER',
                                role: 'Specialist Role',
                                imageUrl: '/media/team/afrizar-kumar.webp?v=2',
                              },
                            ],
                          })
                        }
                        className={ADMIN_PILL_BTN_SECONDARY}
                      >
                        + Add Member
                      </button>
                    </div>
                    {teamMembers.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-line bg-ice/45 p-5 text-center text-xs text-slate">
                        Semua anggota tim telah dihapus. Klik "+ Add Member" di atas untuk menambahkan anggota baru.
                      </p>
                    ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      {teamMembers.map((member, idx) => {
                        const moveTeamMember = (dir: -1 | 1) => {
                          const target = idx + dir
                          if (target < 0 || target >= teamMembers.length) return
                          const next = [...teamMembers]
                          const [moved] = next.splice(idx, 1)
                          next.splice(target, 0, moved)
                          updateDraft({ ...d, aboutManaged: true, teamMembers: next })
                        }
                        return (
                        <div key={getStableObjectKey(member, 'about-team')} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                              Anggota 0{idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => moveTeamMember(-1)}
                                disabled={idx === 0}
                                aria-label={`Geser anggota ${idx + 1} ke atas`}
                                className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                onClick={() => moveTeamMember(1)}
                                disabled={idx === teamMembers.length - 1}
                                aria-label={`Geser anggota ${idx + 1} ke bawah`}
                                className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft({
                                    ...d,
                                    aboutManaged: true,
                                    teamMembers: teamMembers.filter((_, i) => i !== idx),
                                  })
                                }
                                className="ml-1 text-xs font-semibold text-danger hover:underline"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                          <FieldInput
                            id={`ab-tm-name-${idx}`}
                            label="Name"
                            value={member.name}
                            onChange={(name) =>
                              updateDraft({
                                ...d,
                                aboutManaged: true,
                                teamMembers: teamMembers.map((m, i) =>
                                  i === idx ? preserveObjectKey(m, { ...m, name }) : m,
                                ),
                              })
                            }
                          />
                          <FieldInput
                            id={`ab-tm-role-${idx}`}
                            label="Role"
                            value={member.role}
                            onChange={(role) =>
                              updateDraft({
                                ...d,
                                aboutManaged: true,
                                teamMembers: teamMembers.map((m, i) =>
                                  i === idx ? preserveObjectKey(m, { ...m, role }) : m,
                                ),
                              })
                            }
                          />
                          <AdminImageField
                            id={`ab-tm-img-${idx}`}
                            label="Portrait Image"
                            value={member.imageUrl || null}
                            folder="pages"
                            defaultAspect="free"
                            defaultMockupStyle="none"
                            showUrlInput
                            onChange={(nextUrl) =>
                              updateDraft({
                                ...d,
                                aboutManaged: true,
                                teamMembers: teamMembers.map((m, i) =>
                                  i === idx ? preserveObjectKey(m, { ...m, imageUrl: nextUrl ?? '' }) : m,
                                ),
                              })
                            }
                          />
                        </div>
                        )
                      })}
                    </div>
                    )}
                  </section>
                </>
              )
            })()}

            {activeSlug === 'work' && (() => {
              const d = draftData as unknown as WorkPageData
              const hero = d.hero ?? WORK_PAGE_DEFAULT.hero
              return (
                <>
                  <StandardHeroCard
                    prefix="wk"
                    hero={hero}
                    onChange={(nextHero) => updateDraft({ ...d, hero: nextHero })}
                  />
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                      02 · Ajakan Bawah (CTA)
                    </span>
                    <FieldInput
                      id="wk-cta-title"
                      label="Judul Ajakan Bawah Halaman Portofolio"
                      value={d.ctaTitle ?? WORK_PAGE_DEFAULT.ctaTitle}
                      onChange={(ctaTitle) => updateDraft({ ...d, ctaTitle })}
                    />
                  </section>
                </>
              )
            })()}

            {activeSlug === 'insights' && (() => {
              const d = draftData as unknown as InsightsPageData
              const hero = d.hero ?? INSIGHTS_PAGE_DEFAULT.hero
              const moveInsightItem = (index: number, dir: -1 | 1) => {
                const target = index + dir
                if (target < 0 || target >= insightsOrder.length) return
                const copy = [...insightsOrder]
                const [moved] = copy.splice(index, 1)
                copy.splice(target, 0, moved)
                setInsightsOrder(copy)
              }
              return (
                <>
                  <StandardHeroCard
                    prefix="ins"
                    hero={hero}
                    onChange={(nextHero) => updateDraft({ ...d, hero: nextHero })}
                  />
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                      02 · Ajakan Bawah (CTA)
                    </span>
                    <FieldInput
                      id="ins-cta-title"
                      label="Judul Ajakan Bawah Halaman Insights"
                      value={d.ctaTitle ?? INSIGHTS_PAGE_DEFAULT.ctaTitle}
                      onChange={(ctaTitle) => updateDraft({ ...d, ctaTitle })}
                    />
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                          03 · Urutan Tampil Artikel Insights
                        </span>
                        <h3 className="mt-2 font-display text-lg font-bold text-navy">Atur Urutan Artikel di Halaman /insights</h3>
                      </div>
                      <span className="text-xs font-medium text-slate">{insightsOrder.length} artikel</span>
                    </div>

                    {insightsOrder.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-line bg-ice/45 p-5 text-center text-xs text-slate">
                        Belum ada artikel di database. Buat artikel di menu Insights terlebih dahulu.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {insightsOrder.map((article, idx) => (
                          <div
                            key={article.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/60 bg-ice/55 px-4 py-3"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white font-display text-xs font-bold text-blue shadow-xs">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-navy">{article.title}</p>
                                <p className="truncate text-[11px] text-slate">
                                  {article.category} · {article.publishedDate}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <AdminStatusBadge status={article.status} />
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveInsightItem(idx, -1)}
                                aria-label={`Naikkan urutan ${article.title}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-xs font-bold text-navy hover:border-navy disabled:opacity-35"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === insightsOrder.length - 1}
                                onClick={() => moveInsightItem(idx, 1)}
                                aria-label={`Turunkan urutan ${article.title}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-xs font-bold text-navy hover:border-navy disabled:opacity-35"
                              >
                                ↓
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )
            })()}

            {activeSlug === 'contact' && (() => {
              const d = draftData as unknown as ContactData
              return (
                <>
                  <StandardHeroCard prefix="ct" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <AdminNotice
                    type="info"
                    message="Email Kontak Utama, Nomor WhatsApp, dan Waktu Respon dikelola langsung di menu Pengaturan Situs (/admin/settings) agar tidak perlu diedit dua kali."
                  />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Panel Kontak &amp; Pilihan Formulir</span>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <FieldInput id="ct-h" label="Judul Panel Kiri" value={d.side.heading} onChange={(heading) => updateDraft({ ...d, side: { ...d.side, heading } })} />
                      <FieldInput id="ct-inq-lbl" label="Label Bagian Email" value={d.side.inquiriesLabel} onChange={(inquiriesLabel) => updateDraft({ ...d, side: { ...d.side, inquiriesLabel } })} />
                      <FieldInput id="ct-resp-lbl" label="Label Bagian Waktu Respon" value={d.side.responseLabel} onChange={(responseLabel) => updateDraft({ ...d, side: { ...d.side, responseLabel } })} />
                    </div>
                    <FieldInput id="ct-d" label="Deskripsi Panel Kontak" value={d.side.description} onChange={(description) => updateDraft({ ...d, side: { ...d.side, description } })} multiline />
                    <div className="border-t border-line/60 pt-4">
                      <LinesEditor id="ct-svc" label="Pilihan Layanan di Formulir" items={d.serviceOptions} onChange={(serviceOptions) => updateDraft({ ...d, serviceOptions })} />
                    </div>
                  </section>
                </>
              )
            })()}
          </div>
        )}

        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-5 sm:px-8`}>
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            Batal
          </button>
          <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
            <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            <ArrowIcon />
          </button>
        </div>
      </form>
      )}

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />
    </div>
  )
}
