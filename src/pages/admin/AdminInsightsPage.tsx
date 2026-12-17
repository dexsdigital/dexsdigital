import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import {
  deleteInsight,
  duplicateInsight,
  getActiveNewsletterSubscriberCount,
  listAllInsights,
  saveInsight,
  sendInsightNewsletterManual,
  updateInsightStatus,
} from '@/services/adminService'
import type { AdminInsight, AdminInsightInput, InsightPublishStatus, ProjectTone } from '@/types'
import { resolveInsightContentHtml, sanitizeInsightHtml } from '@/utils/insightRichText'
import {
  combineLocalDateAndTimeToIso,
  formatIsoDateToDisplay,
  formatScheduledDateTimeLabel,
  getCurrentLocalTime,
  getTodayIsoDate,
  isInsightLiveNow,
  parsePublishedDateToIsoDate,
  splitIsoTimestampToLocalDateAndTime,
} from '@/utils/insightSchedule'
import { analyzeInsightSeo, sanitizeInsightSeoConfig } from '@/utils/insightSeoAnalyzer'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { TONE_OPTIONS } from '@/components/admin/projects/projectFormHelpers'
import { AdminInsightsSeoPanel } from '@/components/admin/AdminInsightsSeoPanel'
import { AdminRichTextEditor } from '@/components/admin/AdminRichTextEditor'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminDetailActionBar,
  AdminIcon,
  AdminImageField,
  AdminNotice,
  AdminOptionCardGroup,
  AdminStatusBadge,
  AdminUnsavedChangesDialog,
  slugifyText,
} from '@/components/admin/AdminUi'

const STATUS_FILTER_TABS: Array<'all' | InsightPublishStatus> = ['all', 'published', 'scheduled', 'draft', 'archived']

const STATUS_OPTIONS: Array<{ value: InsightPublishStatus; title: string; subtitle: string }> = [
  { value: 'published', title: 'Published', subtitle: 'Langsung tampil di /insights' },
  { value: 'scheduled', title: 'Scheduled', subtitle: 'Tayang sesuai tanggal & jam' },
  { value: 'draft', title: 'Draft', subtitle: 'Hanya tersimpan di Admin' },
  { value: 'archived', title: 'Archived', subtitle: 'Disembunyikan dari daftar' },
]

function emptyInsightInput(nextSort: number): AdminInsightInput {
  const todayIso = getTodayIsoDate()
  return {
    slug: '',
    category: 'Digital Strategy',
    publishedDate: formatIsoDateToDisplay(todayIso),
    scheduledAt: combineLocalDateAndTimeToIso(todayIso, '09:00'),
    title: '',
    excerpt: '',
    tone: 'visual-blue',
    coverImageUrl: null,
    authorName: 'Dexs Editorial Team',
    authorRole: 'Strategy & Growth Team',
    readTime: '4 min read',
    contentHtml: '',
    bodyBlocks: [],
    seo: sanitizeInsightSeoConfig({ tone: 'visual-blue' }),
    status: 'draft',
    sortOrder: nextSort,
  }
}

function toInsightInput(item: AdminInsight): AdminInsightInput {
  const seo = sanitizeInsightSeoConfig(item.seo)
  const resolvedTone: ProjectTone = item.tone ?? seo.tone ?? 'visual-blue'
  const contentHtml = resolveInsightContentHtml(item.contentHtml, item.bodyBlocks)
  const dateIso = parsePublishedDateToIsoDate(item.publishedDate, item.scheduledAt)
  return {
    id: item.id,
    slug: item.slug,
    category: item.category,
    publishedDate: item.publishedDate,
    scheduledAt: item.scheduledAt ?? combineLocalDateAndTimeToIso(dateIso, '09:00'),
    title: item.title,
    excerpt: item.excerpt,
    tone: resolvedTone,
    coverImageUrl: item.coverImageUrl,
    authorName: item.authorName || 'Dexs Editorial Team',
    authorRole: item.authorRole || 'Strategy & Growth Team',
    readTime: item.readTime || '4 min read',
    contentHtml,
    bodyBlocks: item.bodyBlocks.map((b) => ({ ...b })),
    seo: { ...seo, tone: resolvedTone },
    status: item.status,
    sortOrder: item.sortOrder,
  }
}

function formatNewsletterSentDate(iso: string | null): string {
  if (!iso) return ''
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return iso
  return dt.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function InsightNewsletterStatusCard({
  insight,
  subscriberCount,
  busy,
  onRequestSend,
}: {
  insight: AdminInsight
  subscriberCount: number | null
  busy: boolean
  onRequestSend: (item: AdminInsight) => void
}) {
  const sent = Boolean(insight.newsletterSentAt)
  const isLiveNow = isInsightLiveNow(insight.status, insight.scheduledAt)

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line/70 bg-ice/55 p-4 sm:flex-row sm:items-center sm:px-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold ${
              sent ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
            }`}
          >
            {sent
              ? `Notifikasi Newsletter Terkirim pada ${formatNewsletterSentDate(insight.newsletterSentAt)}`
              : 'Belum Dikirim ke Subscriber Newsletter'}
          </span>
          {subscriberCount !== null && (
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy">
              {subscriberCount} subscriber aktif
            </span>
          )}
        </div>
        <p className="text-xs text-slate">
          {!isLiveNow
            ? insight.status === 'scheduled'
              ? `Artikel dijadwalkan tayang pada ${formatScheduledDateTimeLabel(insight.scheduledAt)}. Pengiriman email ditahan otomatis sampai waktu tayang tiba.`
              : 'Ubah status artikel ke Published terlebih dahulu sebelum mengirim pengumuman ke pelanggan Newsletter.'
            : subscriberCount === 0
              ? 'Belum ada pelanggan Newsletter aktif di database untuk dikirimi pengumuman.'
              : 'Saat pertama kali dipublish, artikel otomatis dijadwalkan ke subscriber jika webhook aktif — atau Anda dapat mengirim langsung di sini.'}
        </p>
      </div>

      <button
        type="button"
        disabled={!isLiveNow || busy || subscriberCount === 0}
        onClick={() => onRequestSend(insight)}
        className={`${ADMIN_PILL_BTN_SECONDARY} shrink-0 border-blue/40 text-blue hover:border-blue hover:bg-soft/40`}
      >
        <span>{busy ? 'Mengirim...' : 'Kirim Info Artikel ke Newsletter Sekarang'}</span>
      </button>
    </div>
  )
}

function InsightNewsletterConfirmModal({
  target,
  subscriberCount,
  busy,
  onCancel,
  onConfirm,
}: {
  target: AdminInsight | null
  subscriberCount: number | null
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  if (!target) return null
  const alreadySent = Boolean(target.newsletterSentAt)

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-newsletter-title"
        className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl sm:p-7`}
      >
        <div>
          <h2 id="confirm-newsletter-title" className="font-display text-lg font-bold text-navy">
            {alreadySent ? 'Kirim Ulang Notifikasi Artikel?' : 'Kirim Info Artikel ke Newsletter?'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Artikel <strong>&ldquo;{target.title}&rdquo;</strong> akan dikirim melalui email ke{' '}
            <strong>{subscriberCount ?? 0} pelanggan Newsletter aktif</strong>.
            {alreadySent
              ? ' Artikel ini sebelumnya sudah pernah dikirim; pastikan memang ingin mengirim ulang.'
              : ' Pastikan isi artikel dan gambar sampul sudah siap dibaca subscriber.'}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button type="button" disabled={busy} onClick={onCancel} className={ADMIN_PILL_BTN_SECONDARY}>
            Batal
          </button>
          <button type="button" disabled={busy} onClick={onConfirm} className={ADMIN_PILL_BTN_PRIMARY}>
            <span>{busy ? 'Mengirim Email...' : 'Ya, Kirim Sekarang'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminInsightsPage() {
  usePageMeta('Insights | Admin | Dexs Digital', undefined, { noIndex: true })
  const [searchParams, setSearchParams] = useSearchParams()

  const idParam = searchParams.get('id')
  const modeParam = searchParams.get('mode')

  const [insights, setInsights] = useState<AdminInsight[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | InsightPublishStatus>('all')
  const [slugManual, setSlugManual] = useState(false)
  const [form, setForm] = useState<AdminInsightInput>(() => emptyInsightInput(1))
  const [scheduleDateInput, setScheduleDateInput] = useState(() => getTodayIsoDate())
  const [scheduleTimeInput, setScheduleTimeInput] = useState('09:00')
  const [baselineSnapshot, setBaselineSnapshot] = useState('')
  const insightsCountRef = useRef(0)
  const routeInitKeyRef = useRef<string | null>(null)
  insightsCountRef.current = insights.length
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [newsletterBusy, setNewsletterBusy] = useState(false)
  const [activeSubscriberCount, setActiveSubscriberCount] = useState<number | null>(null)
  const [confirmNewsletterTarget, setConfirmNewsletterTarget] = useState<AdminInsight | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const seoAnalysis = useMemo(
    () =>
      analyzeInsightSeo({
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        coverImageUrl: form.coverImageUrl,
        contentHtml: form.contentHtml,
        bodyBlocks: form.bodyBlocks,
        seo: form.seo,
      }),
    [form.title, form.slug, form.excerpt, form.coverImageUrl, form.contentHtml, form.bodyBlocks, form.seo],
  )

  async function refreshList() {
    setLoading(true)
    try {
      const [list, subCount] = await Promise.all([
        listAllInsights(),
        getActiveNewsletterSubscriberCount().catch(() => null),
      ])
      setInsights(list)
      setActiveSubscriberCount(subCount)
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load insights.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshList()
  }, [])

  const matchedInsight = idParam ? insights.find((i) => i.id === idParam) ?? null : null
  const viewMode: 'list' | 'detail' | 'edit' | 'create' =
    modeParam === 'new' && !idParam
      ? 'create'
      : matchedInsight
        ? modeParam === 'edit'
          ? 'edit'
          : 'detail'
        : 'list'

  const isDirty =
    (viewMode === 'edit' || viewMode === 'create') &&
    baselineSnapshot !== '' &&
    JSON.stringify(form) !== baselineSnapshot

  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (!loading && idParam && !matchedInsight) {
      setSearchParams({}, { replace: true })
    }
  }, [loading, idParam, matchedInsight, setSearchParams])

  function syncDateAndTimeInputs(nextForm: AdminInsightInput) {
    const parts = splitIsoTimestampToLocalDateAndTime(nextForm.scheduledAt, nextForm.publishedDate)
    setScheduleDateInput(parts.date)
    setScheduleTimeInput(parts.time)
  }

  // Keep draft synced to canonical insight whenever navigating or cancelling back/forward
  useEffect(() => {
    if (matchedInsight) {
      const key = `edit:${matchedInsight.id}:${modeParam ?? 'detail'}`
      if (routeInitKeyRef.current !== key) {
        routeInitKeyRef.current = key
        const nextForm = toInsightInput(matchedInsight)
        setSlugManual(true)
        setForm(nextForm)
        syncDateAndTimeInputs(nextForm)
        setBaselineSnapshot(JSON.stringify(nextForm))
      }
    } else if (modeParam === 'new') {
      if (routeInitKeyRef.current !== 'new') {
        routeInitKeyRef.current = 'new'
        const fresh = emptyInsightInput(insightsCountRef.current + 1)
        setSlugManual(false)
        setForm(fresh)
        syncDateAndTimeInputs(fresh)
        setBaselineSnapshot(JSON.stringify(fresh))
      }
    } else {
      routeInitKeyRef.current = null
      setBaselineSnapshot('')
    }
  }, [matchedInsight, modeParam])

  function openDetail(id: string) {
    setNotice(null)
    setSearchParams({ id })
  }

  function openEdit(item: AdminInsight) {
    const nextForm = toInsightInput(item)
    routeInitKeyRef.current = `edit:${item.id}:edit`
    setNotice(null)
    setSlugManual(false)
    setForm(nextForm)
    syncDateAndTimeInputs(nextForm)
    setBaselineSnapshot(JSON.stringify(nextForm))
    setSearchParams({ id: item.id, mode: 'edit' })
  }

  function openNew() {
    const fresh = emptyInsightInput(insightsCountRef.current + 1)
    routeInitKeyRef.current = 'new'
    setNotice(null)
    setSlugManual(false)
    setForm(fresh)
    syncDateAndTimeInputs(fresh)
    setBaselineSnapshot(JSON.stringify(fresh))
    setSearchParams({ mode: 'new' })
  }

  function goBackToList() {
    setNotice(null)
    setSearchParams({})
  }

  function handleCancelForm() {
    unsavedGuard.confirmOrRun(() => {
      setNotice(null)
      if (viewMode === 'edit' && matchedInsight) {
        const nextForm = toInsightInput(matchedInsight)
        setForm(nextForm)
        syncDateAndTimeInputs(nextForm)
        setBaselineSnapshot(JSON.stringify(nextForm))
        setSearchParams({ id: matchedInsight.id })
      } else {
        const fresh = emptyInsightInput(insights.length + 1)
        setForm(fresh)
        syncDateAndTimeInputs(fresh)
        setBaselineSnapshot('')
        setSearchParams({})
      }
    })
  }

  function handleDateOrTimeChange(nextDate: string, nextTime: string) {
    setScheduleDateInput(nextDate)
    setScheduleTimeInput(nextTime)
    const combinedIso = combineLocalDateAndTimeToIso(nextDate, nextTime)
    setForm((p) => ({
      ...p,
      publishedDate: nextDate ? formatIsoDateToDisplay(nextDate) : p.publishedDate,
      scheduledAt: combinedIso,
    }))
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    const resolvedSlug = form.slug.trim() || slugifyText(form.title)
    if (!form.title.trim() || !resolvedSlug || !form.excerpt.trim()) {
      const focusTargetId = !form.title.trim()
        ? 'ins-title'
        : !resolvedSlug
          ? 'ins-slug'
          : 'ins-excerpt'
      if (!resolvedSlug) setSlugManual(true)
      setNotice({ type: 'error', message: 'Judul Artikel, Slug URL, dan Ringkasan Singkat (Excerpt) wajib diisi.' })
      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(focusTargetId)
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          el?.focus()
        })
      }
      return
    }

    if (form.status === 'scheduled' && !form.scheduledAt) {
      setNotice({ type: 'error', message: 'Pilih tanggal dan jam posting untuk artikel berstatus Terjadwal (Scheduled).' })
      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          const el = document.getElementById('ins-date')
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          el?.focus()
        })
      }
      return
    }

    const autoReadTime = `${seoAnalysis.metrics.estimatedReadMinutes} min read`
    const payloadToSave: AdminInsightInput = {
      ...form,
      slug: resolvedSlug,
      readTime: form.readTime?.trim() || autoReadTime,
      publishedDate:
        form.status === 'published'
          ? formatIsoDateToDisplay(scheduleDateInput || getTodayIsoDate())
          : form.publishedDate.trim() || formatIsoDateToDisplay(scheduleDateInput || getTodayIsoDate()),
      scheduledAt: form.status === 'scheduled' ? form.scheduledAt : null,
    }

    setSaving(true)
    try {
      const saved = await saveInsight(payloadToSave)
      const list = await listAllInsights()
      const nextForm = toInsightInput(saved)
      routeInitKeyRef.current = `edit:${saved.id}:detail`
      setInsights(list)
      setForm(nextForm)
      syncDateAndTimeInputs(nextForm)
      setBaselineSnapshot(JSON.stringify(nextForm))
      setNotice({
        type: 'success',
        message:
          saved.status === 'scheduled' && saved.scheduledAt
            ? `Artikel "${saved.title}" dijadwalkan tayang pada ${formatScheduledDateTimeLabel(saved.scheduledAt)}.`
            : `Artikel "${saved.title}" berhasil disimpan.`,
      })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ id: saved.id }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Gagal menyimpan artikel.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleStatus(item: AdminInsight) {
    const nextStatus: InsightPublishStatus = item.status === 'published' ? 'draft' : 'published'
    setActionBusy(true)
    setNotice(null)
    try {
      const updated = await updateInsightStatus(item.id, nextStatus)
      const list = await listAllInsights()
      setInsights(list)
      setNotice({
        type: 'success',
        message: `"${updated.title}" moved to ${updated.status}.`,
      })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to update status.' })
    } finally {
      setActionBusy(false)
    }
  }

  async function handleDuplicate(insightId: string) {
    setActionBusy(true)
    setNotice(null)
    try {
      const copy = await duplicateInsight(insightId)
      const list = await listAllInsights()
      setInsights(list)
      setNotice({ type: 'success', message: `Duplicated as "${copy.title}" (draft).` })
      setSearchParams({ id: copy.id })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to duplicate insight.' })
    } finally {
      setActionBusy(false)
    }
  }

  async function handleDelete(insightId: string, insightTitle: string) {
    setNotice(null)
    try {
      await deleteInsight(insightId)
      const list = await listAllInsights()
      setInsights(list)
      setBaselineSnapshot('')
      setNotice({ type: 'success', message: `Deleted "${insightTitle}".` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({}))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to delete insight.' })
    }
  }

  async function handleConfirmSendNewsletter() {
    if (!confirmNewsletterTarget) return
    setNewsletterBusy(true)
    setNotice(null)
    try {
      const result = await sendInsightNewsletterManual(confirmNewsletterTarget.id)
      const list = await listAllInsights()
      setInsights(list)
      setConfirmNewsletterTarget(null)
      setNotice({
        type: result.warning ? 'error' : 'success',
        message:
          result.warning ||
          `Info artikel "${confirmNewsletterTarget.title}" berhasil dikirim ke ${result.sentCount} pelanggan Newsletter.`,
      })
    } catch (err) {
      setConfirmNewsletterTarget(null)
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal mengirim email newsletter.',
      })
    } finally {
      setNewsletterBusy(false)
    }
  }

  const filteredInsights = insights.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
  })

  if (loading && viewMode === 'list') {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-16 rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    )
  }

  // STAGE 1: LIST VIEW
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between`}>
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <label htmlFor="insights-search" className="sr-only">
                Search insights by title or category
              </label>
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
                <AdminIcon name="search" />
              </span>
              <input
                id="insights-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau kategori..."
                className="min-h-11 w-full rounded-full border border-line/80 bg-ice/60 py-2.5 pr-4 pl-10 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status artikel">
              {STATUS_FILTER_TABS.map((tab) => {
                const active = statusFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(tab)}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold capitalize transition ${
                      active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                    }`}
                  >
                    {tab === 'all' ? 'Semua' : tab === 'scheduled' ? 'Terjadwal' : tab}
                  </button>
                )
              })}
            </div>
          </div>

          <button type="button" onClick={openNew} className={`${ADMIN_PILL_BTN_PRIMARY} shrink-0`}>
            + Artikel Baru
          </button>
        </div>

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <p className="px-1 text-xs font-medium text-slate">
          Menampilkan <span className="font-semibold text-navy">{filteredInsights.length}</span> dari {insights.length} artikel
        </p>

        {filteredInsights.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-slate`}>Belum ada artikel yang sesuai.</div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredInsights.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openDetail(item.id)}
                className={`${ADMIN_CARD_CLASS} group flex flex-col overflow-hidden p-4 text-left transition hover:border-blue/40 hover:shadow-md`}
              >
                <div className={`relative h-44 w-full overflow-hidden rounded-xl ${item.coverImageUrl ? 'bg-navy' : item.tone ?? item.seo?.tone ?? 'visual-blue'}`}>
                  {item.coverImageUrl ? (
                    <img
                      src={resolveMediaUrl(item.coverImageUrl)}
                      alt={item.seo?.coverImageAlt || item.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span
                        className={`h-24 w-24 rounded-none border-[16px] shadow-lg ${
                          (item.tone ?? item.seo?.tone) === 'visual-navy' ? 'border-blue' : 'border-navy/25'
                        }`}
                      />
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-medium text-blue">
                      {item.category} · {item.publishedDate}
                    </span>
                    <AdminStatusBadge status={item.status} />
                  </div>

                  {item.status === 'scheduled' && item.scheduledAt && (
                    <p className="mt-2 inline-flex w-fit rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                      Jadwal tayang: {formatScheduledDateTimeLabel(item.scheduledAt)}
                    </p>
                  )}

                  <h2 className="mt-3 line-clamp-2 font-display text-lg font-bold text-navy group-hover:text-blue">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-[1.6] text-slate">{item.excerpt}</p>

                  <p className="mt-auto pt-4 text-[11px] font-medium text-slate">
                    {item.authorName}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // STAGE 2: READ-ONLY DETAIL VIEW
  if (viewMode === 'detail' && matchedInsight) {
    const detailIsLiveNow = isInsightLiveNow(matchedInsight.status, matchedInsight.scheduledAt)
    const sanitizedDetailHtml = sanitizeInsightHtml(
      resolveInsightContentHtml(matchedInsight.contentHtml, matchedInsight.bodyBlocks),
    )

    return (
      <div className="space-y-6">
        <AdminDetailActionBar
          backLabel="Daftar Artikel"
          onBack={goBackToList}
          onEdit={() => openEdit(matchedInsight)}
          editLabel="Edit Artikel"
          editAriaLabel={`Edit ${matchedInsight.title}`}
          deleteLabel="Hapus"
          deleteAriaLabel={`Hapus ${matchedInsight.title}`}
          onDelete={() => handleDelete(matchedInsight.id, matchedInsight.title)}
          extraActions={
            <>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleToggleStatus(matchedInsight)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <span>{matchedInsight.status === 'published' ? 'Jadikan Draft' : 'Terbitkan'}</span>
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleDuplicate(matchedInsight.id)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <AdminIcon name="copy" />
                <span>Duplikat</span>
              </button>
              {detailIsLiveNow && (
                <Link
                  to={`/insights/${matchedInsight.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>Lihat di Web ↗</span>
                </Link>
              )}
            </>
          }
        />

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <InsightNewsletterStatusCard
          insight={matchedInsight}
          subscriberCount={activeSubscriberCount}
          busy={newsletterBusy}
          onRequestSend={setConfirmNewsletterTarget}
        />

        <article className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
          {matchedInsight.coverImageUrl ? (
            <div className="h-56 w-full sm:h-72">
              <img
                src={resolveMediaUrl(matchedInsight.coverImageUrl)}
                alt={matchedInsight.seo?.coverImageAlt || matchedInsight.title}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className={`flex h-44 items-center justify-center ${matchedInsight.tone ?? matchedInsight.seo?.tone ?? 'visual-blue'}`}>
              <span
                className={`h-24 w-24 rounded-none border-[16px] shadow-lg ${
                  (matchedInsight.tone ?? matchedInsight.seo?.tone) === 'visual-navy' ? 'border-blue' : 'border-navy/25'
                }`}
              />
            </div>
          )}

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <AdminStatusBadge status={matchedInsight.status} />
              {matchedInsight.status === 'scheduled' && matchedInsight.scheduledAt && (
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700">
                  Jadwal: {formatScheduledDateTimeLabel(matchedInsight.scheduledAt)}
                </span>
              )}
              <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-semibold text-blue">
                {matchedInsight.category}
              </span>
              <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-slate">
                {matchedInsight.publishedDate}
              </span>
              <span className="font-mono text-[11px] text-slate">/insights/{matchedInsight.slug}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate">
              <span className="font-semibold text-navy">{matchedInsight.authorName}</span>
              <span>·</span>
              <span>{matchedInsight.authorRole}</span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">{matchedInsight.title}</h2>
              <p className="mt-2.5 max-w-3xl text-base leading-[1.65] text-slate">{matchedInsight.excerpt}</p>
            </div>

            <div className="border-t border-line/70 pt-6">
              {sanitizedDetailHtml ? (
                <div
                  className="insight-prose max-w-none text-sm leading-[1.75] text-slate"
                  dangerouslySetInnerHTML={{ __html: sanitizedDetailHtml }}
                />
              ) : (
                <p className="text-sm italic text-slate">Belum ada isi artikel.</p>
              )}
            </div>
          </div>
        </article>

        {(() => {
          const detailSeo = sanitizeInsightSeoConfig(matchedInsight.seo)
          return (
            <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-navy">Ringkasan SEO Google</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Kata Kunci Utama</p>
                  <p className="mt-1 text-sm font-semibold text-navy">{detailSeo.focusKeyword || 'Belum diisi'}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Judul SEO Google</p>
                  <p className="mt-1 text-sm text-navy">{detailSeo.seoTitle || matchedInsight.title}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Ringkasan Google</p>
                  <p className="mt-1 line-clamp-2 text-sm text-navy">{detailSeo.metaDescription || matchedInsight.excerpt}</p>
                </div>
              </div>
            </section>
          )
        })()}

        <InsightNewsletterConfirmModal
          target={confirmNewsletterTarget}
          subscriberCount={activeSubscriberCount}
          busy={newsletterBusy}
          onCancel={() => setConfirmNewsletterTarget(null)}
          onConfirm={() => void handleConfirmSendNewsletter()}
        />
      </div>
    )
  }

  // STAGE 3: CREATE / EDIT VIEW (1 Halaman Menyatu 2 Kolom Gaya WordPress Classic)
  const resolvedTone: ProjectTone = form.tone ?? form.seo?.tone ?? 'visual-blue'
  const isPublishedStatus = form.status === 'published'
  const isScheduledStatus = form.status === 'scheduled'

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <button type="button" onClick={handleCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="back" />
          <span>{viewMode === 'edit' ? 'Batal & Kembali' : 'Kembali ke Daftar'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <AdminStatusBadge status={form.status} />
          <span className="text-xs font-semibold text-slate">
            {viewMode === 'edit' ? `Mengedit: ${matchedInsight?.title ?? form.title}` : 'Tambah Artikel Baru'}
          </span>
        </div>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

      <form
        noValidate
        onSubmit={handleSave}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_385px]"
      >
        {/* KOLOM KIRI (~68%): Judul + Permalink, Rich Text Editor, Excerpt, & Yoast SEO Panel */}
        <div className="min-w-0 space-y-6">
          {/* 1. Judul Artikel & Permalink */}
          <section className={`${ADMIN_CARD_CLASS} space-y-3.5 p-5 sm:p-6`}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ins-title" className="text-xs font-semibold text-navy">
                Judul Artikel *
              </label>
              <input
                id="ins-title"
                required
                value={form.title}
                onChange={(e) => {
                  const nextTitle = e.target.value
                  setForm((p) => ({
                    ...p,
                    title: nextTitle,
                    ...(viewMode === 'create' && !slugManual ? { slug: slugifyText(nextTitle) } : {}),
                  }))
                }}
                placeholder="Tambahkan judul — Contoh: Mengapa Website Penting untuk Pertumbuhan Bisnis"
                className="min-h-12 w-full rounded-xl border border-line/90 bg-ice/35 px-4 font-display text-lg font-bold text-navy outline-none transition placeholder:font-normal placeholder:text-slate/60 focus:border-blue focus:bg-white focus:ring-2 focus:ring-blue/15 sm:text-xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-3 text-xs text-slate">
              <span className="font-semibold text-navy">Permalink:</span>
              <span className="break-all font-mono text-[11px] text-blue underline decoration-blue/40">
                https://dexsdigital.com/insights/{form.slug || 'judul-artikel'}
              </span>
              <button
                type="button"
                onClick={() => setSlugManual((prev) => !prev)}
                className="rounded-lg border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-navy"
              >
                {slugManual ? 'Tutup Edit' : 'Edit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSlugManual(false)
                  setForm((p) => ({ ...p, slug: slugifyText(p.title) }))
                }}
                className="rounded-lg border border-line bg-ice px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-blue hover:text-blue"
              >
                Auto Slug
              </button>
            </div>

            {slugManual && (
              <div className="flex flex-col gap-1.5 pt-1">
                <label htmlFor="ins-slug" className="text-[11px] font-semibold text-navy">
                  Slug URL Custom *
                </label>
                <input
                  id="ins-slug"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManual(true)
                    setForm((p) => ({ ...p, slug: e.target.value }))
                  }}
                  placeholder="slug-url-artikel"
                  className={`${ADMIN_INPUT_CLASS} font-mono text-xs`}
                />
              </div>
            )}
          </section>

          {/* 2. Rich Text Editor Menyatu (WordPress Classic) */}
          <section className="space-y-2.5" aria-label="Isi Artikel">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="font-display text-sm font-bold text-navy">Isi Artikel</h2>
              <span className="text-xs font-medium text-slate">
                {seoAnalysis.metrics.wordCount} kata · {seoAnalysis.metrics.headingCount} Heading
              </span>
            </div>
            <AdminRichTextEditor
              editorKey={matchedInsight ? `edit-${matchedInsight.id}` : 'create-new'}
              value={form.contentHtml}
              onChange={(nextHtml) => setForm((p) => ({ ...p, contentHtml: nextHtml }))}
            />
          </section>

          {/* 3. Ringkasan Singkat (Excerpt) */}
          <section className={`${ADMIN_CARD_CLASS} space-y-2.5 p-5 sm:p-6`}>
            <label htmlFor="ins-excerpt" className="block font-display text-sm font-bold text-navy">
              Ringkasan Singkat (Excerpt) *
            </label>
            <textarea
              id="ins-excerpt"
              required
              rows={3}
              value={form.excerpt}
              onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="Ringkasan pendek yang tampil di kartu halaman /insights dan awal pratinjau..."
              className={ADMIN_TEXTAREA_CLASS}
            />
          </section>

          {/* 4. Panel SEO & Pratinjau Google */}
          <AdminInsightsSeoPanel form={form} analysis={seoAnalysis} onChangeForm={setForm} />
        </div>

        {/* KOLOM KANAN (~32% sticky): Terbitkan & Jadwal, Gambar Cover, Kategori & Info Penulis */}
        <aside className="space-y-5 lg:sticky lg:top-4">
          {/* Box 1: Terbitkan & Jadwal */}
          <section className={`${ADMIN_CARD_CLASS} space-y-4 p-5`}>
            <div className="flex items-center justify-between border-b border-line/70 pb-3">
              <h3 className="font-display text-base font-bold text-navy">Terbitkan &amp; Jadwal</h3>
              <AdminStatusBadge status={form.status} />
            </div>

            <AdminOptionCardGroup
              label="Status Publikasi"
              options={STATUS_OPTIONS}
              value={form.status}
              onChange={(nextStatus) => {
                if (nextStatus === 'published') {
                  const today = getTodayIsoDate()
                  const nowTime = getCurrentLocalTime()
                  setScheduleDateInput(today)
                  setScheduleTimeInput(nowTime)
                  setForm((p) => ({
                    ...p,
                    status: nextStatus,
                    publishedDate: formatIsoDateToDisplay(today),
                    scheduledAt: null,
                  }))
                } else if (nextStatus === 'scheduled') {
                  const resolvedDate = scheduleDateInput || getTodayIsoDate()
                  const resolvedTime = scheduleTimeInput || '09:00'
                  setForm((p) => ({
                    ...p,
                    status: nextStatus,
                    publishedDate: formatIsoDateToDisplay(resolvedDate),
                    scheduledAt: combineLocalDateAndTimeToIso(resolvedDate, resolvedTime),
                  }))
                } else {
                  setForm((p) => ({ ...p, status: nextStatus }))
                }
              }}
              columns={2}
            />

            <div className="space-y-2 border-t border-line/60 pt-3">
              <label htmlFor="ins-date" className="block text-xs font-semibold text-navy">
                {isScheduledStatus ? 'Tanggal & Jam Jadwal Tayang' : 'Tanggal Terbit'}
              </label>
              <div className={`grid grid-cols-1 gap-2 ${isScheduledStatus ? 'sm:grid-cols-2' : ''}`}>
                <input
                  id="ins-date"
                  type="date"
                  required
                  disabled={isPublishedStatus}
                  value={scheduleDateInput}
                  onClick={(e) => {
                    if (isPublishedStatus) return
                    try {
                      e.currentTarget.showPicker?.()
                    } catch {
                      // Fallback gracefully
                    }
                  }}
                  onChange={(e) => handleDateOrTimeChange(e.target.value, scheduleTimeInput)}
                  className={`${ADMIN_INPUT_CLASS} ${
                    isPublishedStatus ? 'cursor-not-allowed bg-ice/80 text-slate opacity-80' : 'cursor-pointer'
                  }`}
                />
                {isScheduledStatus && (
                  <input
                    id="ins-time"
                    type="time"
                    aria-label="Jam Posting"
                    value={scheduleTimeInput}
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker?.()
                      } catch {
                        // Ignore if unsupported
                      }
                    }}
                    onChange={(e) => handleDateOrTimeChange(scheduleDateInput, e.target.value)}
                    className={`${ADMIN_INPUT_CLASS} cursor-pointer`}
                  />
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-slate">
                {isPublishedStatus
                  ? `Terkunci di tanggal hari ini (${form.publishedDate || '-'}). Pilih Scheduled untuk atur jadwal tayang.`
                  : isScheduledStatus
                    ? `Tayang otomatis pada ${form.publishedDate || '-'} pukul ${scheduleTimeInput}.`
                    : `Tampil sebagai: ${form.publishedDate || '-'}`}
              </p>
            </div>

            {matchedInsight && (
              <div className="border-t border-line/60 pt-3">
                <InsightNewsletterStatusCard
                  insight={matchedInsight}
                  subscriberCount={activeSubscriberCount}
                  busy={newsletterBusy}
                  onRequestSend={setConfirmNewsletterTarget}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line/70 pt-4">
              <button type="button" onClick={handleCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-11 flex-1 px-5`}>
                <span>{saving ? 'Menyimpan...' : 'Simpan Artikel'}</span>
                <ArrowIcon />
              </button>
            </div>
          </section>

          {/* Box 2: Gambar Cover (Tanpa Mockup) */}
          <section className={`${ADMIN_CARD_CLASS} space-y-4 p-5`}>
            <div className="border-b border-line/70 pb-3">
              <h3 className="font-display text-base font-bold text-navy">Gambar Cover</h3>
            </div>

            <AdminImageField
              id="ins-cover"
              label="Upload / Pilih Gambar Cover (Tanpa Mockup)"
              value={form.coverImageUrl}
              folder="insights"
              defaultAspect="16:9"
              defaultMockupStyle="none"
              enableMockupPicker={false}
              showUrlInput={false}
              onChange={(url) => setForm((p) => ({ ...p, coverImageUrl: url }))}
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ins-cover-alt" className="text-xs font-semibold text-navy">
                Teks Alt Gambar Cover
              </label>
              <input
                id="ins-cover-alt"
                value={form.seo?.coverImageAlt ?? ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    seo: { ...sanitizeInsightSeoConfig(p.seo), coverImageAlt: e.target.value },
                  }))
                }
                placeholder="Jelaskan isi gambar secara singkat..."
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <AdminOptionCardGroup
              label="Fallback Visual Tone (Saat Cover Kosong)"
              options={TONE_OPTIONS}
              value={resolvedTone}
              onChange={(tone) =>
                setForm((p) => ({
                  ...p,
                  tone,
                  seo: { ...sanitizeInsightSeoConfig(p.seo), tone },
                }))
              }
              columns={2}
            />

            {/* Compact Card Preview */}
            <div className="space-y-2 border-t border-line/60 pt-3">
              <span className="block text-[11px] font-semibold text-navy">Pratinjau Kartu</span>
              <div className="overflow-hidden rounded-xl border border-line/70 bg-white">
                <div className={`relative h-32 overflow-hidden ${form.coverImageUrl ? 'bg-navy' : resolvedTone}`}>
                  {form.coverImageUrl ? (
                    <img
                      src={resolveMediaUrl(form.coverImageUrl)}
                      alt={form.seo?.coverImageAlt || form.title || 'Pratinjau artikel'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span
                        className={`h-14 w-14 rounded-none border-[10px] shadow-md ${
                          resolvedTone === 'visual-navy' ? 'border-blue' : 'border-navy/25'
                        }`}
                      />
                    </div>
                  )}
                </div>
                <div className="space-y-1 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-semibold text-blue">
                      {form.category || 'Category'}
                    </span>
                    <span className="shrink-0 text-[10px] text-slate">{form.publishedDate || 'Date'}</span>
                  </div>
                  <p className="line-clamp-1 font-display text-xs font-bold text-navy">
                    {form.title || 'Judul Artikel Baru'}
                  </p>
                  <p className="line-clamp-1 text-[11px] text-slate">
                    {form.excerpt || 'Ringkasan singkat artikel...'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Box 3: Kategori & Info Penulis */}
          <section className={`${ADMIN_CARD_CLASS} space-y-4 p-5`}>
            <div className="border-b border-line/70 pb-3">
              <h3 className="font-display text-base font-bold text-navy">Kategori &amp; Info Penulis</h3>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ins-cat" className="text-xs font-semibold text-navy">
                Kategori
              </label>
              <input
                id="ins-cat"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  'Digital Strategy',
                  'Conversion Optimization',
                  'Performance Marketing',
                  'Website & UX',
                  'Business & Technology',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, category: preset }))}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      form.category.trim().toLowerCase() === preset.toLowerCase()
                        ? 'bg-blue text-white'
                        : 'bg-ice text-slate hover:bg-soft hover:text-navy'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ins-author-name" className="text-xs font-semibold text-navy">
                Nama Penulis
              </label>
              <input
                id="ins-author-name"
                value={form.authorName ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, authorName: e.target.value }))}
                placeholder="Dexs Editorial Team"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ins-author-role" className="text-xs font-semibold text-navy">
                Jabatan Penulis
              </label>
              <input
                id="ins-author-role"
                value={form.authorRole ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, authorRole: e.target.value }))}
                placeholder="Strategy & Growth Team"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ins-sort" className="text-xs font-semibold text-navy">
                  Urutan Tampil
                </label>
                <input
                  id="ins-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <label htmlFor="ins-read-time" className="text-xs font-semibold text-navy">
                    Estimasi Baca
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        readTime: `${seoAnalysis.metrics.estimatedReadMinutes} min read`,
                      }))
                    }
                    className="text-[10px] font-semibold text-blue hover:underline"
                  >
                    Auto
                  </button>
                </div>
                <input
                  id="ins-read-time"
                  value={form.readTime ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))}
                  placeholder="4 min read"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </section>
        </aside>
      </form>

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />

      <InsightNewsletterConfirmModal
        target={confirmNewsletterTarget}
        subscriberCount={activeSubscriberCount}
        busy={newsletterBusy}
        onCancel={() => setConfirmNewsletterTarget(null)}
        onConfirm={() => void handleConfirmSendNewsletter()}
      />
    </div>
  )
}
