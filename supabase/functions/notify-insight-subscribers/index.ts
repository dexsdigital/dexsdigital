// Supabase Edge Function: notify-insight-subscribers
// Dispatches email announcements via Resend to active Newsletter subscribers:
// 1) Automatically on Database Webhook INSERT / UPDATE of `public.insights`
//    when status = 'published' AND newsletter_sent_at IS NULL (first publish only).
// 2) Manually from Admin Insights page (`{ action: 'send_manual', insightId }`)
//    after verifying caller JWT & active admin 'insights' permission.

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface InsightRecord {
  id: string
  slug: string
  category?: string
  published_date?: string
  scheduled_at?: string | null
  title: string
  excerpt?: string
  cover_image_url?: string | null
  author_name?: string | null
  read_time?: string | null
  status: string
  newsletter_sent_at?: string | null
}

function isInsightReadyForBroadcast(record: InsightRecord, nowMs = Date.now()): boolean {
  if (record.status === 'published') return true
  if (record.status === 'scheduled' && record.scheduled_at) {
    const ts = Date.parse(record.scheduled_at)
    return Number.isFinite(ts) && ts <= nowMs
  }
  return false
}

interface AdminUserRow {
  user_id: string
  email: string
  role: string
  is_active?: boolean
  permissions?: unknown
}

interface WebhookPayload {
  action?: string
  insightId?: string
  type?: string
  table?: string
  record?: InsightRecord
  old_record?: Partial<InsightRecord> | null
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  })
}

function escapeHtml(value: string | null | undefined): string {
  if (!value) return ''
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

async function serviceFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? ''
  const headers = new Headers(init.headers)
  headers.set('apikey', serviceKey)
  headers.set('Authorization', `Bearer ${serviceKey}`)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers,
  })
}

function hasInsightsPermission(row: AdminUserRow | undefined): boolean {
  if (!row || row.is_active === false) return false
  if (row.role === 'super_admin' || row.role === 'admin') return true
  if (Array.isArray(row.permissions)) {
    return row.permissions.includes('insights')
  }
  return false
}

async function fetchActiveSubscribers(): Promise<string[]> {
  const res = await serviceFetch(
    '/rest/v1/leads?select=email&or=(lead_source.eq.newsletter,service.eq.Digital%20Brief,company.eq.Newsletter%20Subscription)&status=neq.archived&unsubscribed_at=is.null&limit=2000',
  )
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar pelanggan newsletter (${res.status}).`)
  }
  const rows = (await res.json()) as Array<{ email?: string | null }>
  const seen = new Set<string>()
  for (const row of rows) {
    const email = row.email?.trim().toLowerCase() ?? ''
    if (email && EMAIL_REGEX.test(email)) {
      seen.add(email)
    }
  }
  return Array.from(seen)
}

async function resolveReplyToEmail(): Promise<string | undefined> {
  try {
    const res = await serviceFetch('/rest/v1/site_settings?id=eq.1&select=contact_email&limit=1')
    if (!res.ok) return undefined
    const rows = (await res.json()) as Array<{ contact_email?: string | null }>
    const candidate = rows[0]?.contact_email?.trim() ?? ''
    return candidate && EMAIL_REGEX.test(candidate) ? candidate : undefined
  } catch {
    return undefined
  }
}

function buildArticleEmailHtml(insight: InsightRecord, siteUrl: string): {
  subject: string
  html: string
  articleUrl: string
} {
  const articleUrl = `${siteUrl}/insights/${encodeURIComponent(insight.slug)}`
  const rawCover = insight.cover_image_url?.trim() ?? ''
  const coverUrl =
    rawCover.startsWith('http://') || rawCover.startsWith('https://')
      ? rawCover
      : rawCover.startsWith('/')
        ? `${siteUrl}${rawCover}`
        : ''

  const safeCategory = escapeHtml(insight.category || 'INSIGHTS')
  const safeTitle = escapeHtml(insight.title)
  const safeExcerpt = escapeHtml(insight.excerpt || '')
  const safeMeta = [insight.author_name?.trim(), insight.read_time?.trim(), insight.published_date?.trim()]
    .filter(Boolean)
    .map((item) => escapeHtml(item))
    .join(' · ')

  const coverBlock = coverUrl
    ? `<div style="margin: 0 0 24px 0; border: 2px solid #111827;"><img src="${escapeHtml(coverUrl)}" alt="${safeTitle}" style="display: block; width: 100%; max-height: 320px; object-fit: cover;" /></div>`
    : ''

  const html = `
    <div style="background-color: #f3f6fa; padding: 32px 16px; font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 2px solid #111827;">
        <div style="background-color: #111827; padding: 20px 28px; border-bottom: 4px solid #245bdb;">
          <span style="font-size: 18px; font-weight: 800; letter-spacing: 0.04em; color: #ffffff;">DEXS <span style="color: #60a5fa;">DIGITAL</span></span>
          <span style="float: right; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #93c5fd; text-transform: uppercase; padding-top: 4px;">DIGITAL BRIEF</span>
        </div>

        <div style="padding: 28px;">
          <p style="margin: 0 0 12px 0; display: inline-block; background-color: #eff6ff; border: 1px solid #245bdb; padding: 4px 10px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #245bdb; text-transform: uppercase;">
            ${safeCategory}
          </p>

          <h1 style="margin: 0 0 12px 0; font-size: 26px; line-height: 1.25; font-weight: 800; color: #111827;">
            ${safeTitle}
          </h1>

          ${safeMeta ? `<p style="margin: 0 0 20px 0; font-size: 12px; color: #5e6779;">${safeMeta}</p>` : ''}

          ${coverBlock}

          <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.65; color: #334155;">
            ${safeExcerpt}
          </p>

          <a href="${escapeHtml(articleUrl)}" style="display: inline-block; background-color: #245bdb; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 700; padding: 14px 24px; border: 2px solid #111827;">
            Baca Artikel Lengkap &rarr;
          </a>
        </div>

        <div style="background-color: #f8fafc; padding: 18px 28px; border-top: 1px solid #e2e8f0; font-size: 12px; line-height: 1.5; color: #64748b;">
          Anda menerima email ini karena berlangganan <strong>Digital Brief</strong> dari Dexs Digital Studio. Jika tidak ingin menerima pembaruan artikel lagi, cukup balas email ini untuk berhenti berlangganan.
        </div>
      </div>
    </div>
  `

  return {
    subject: `Artikel Baru: ${insight.title} — Dexs Digital`,
    html,
    articleUrl,
  }
}

async function sendEmailsViaResend(params: {
  apiKey: string
  from: string
  replyTo?: string
  recipients: string[]
  subject: string
  html: string
}): Promise<number> {
  const chunkSize = 100
  let sentCount = 0

  for (let i = 0; i < params.recipients.length; i += chunkSize) {
    const chunk = params.recipients.slice(i, i + chunkSize)
    const batchBody = chunk.map((email) => ({
      from: params.from,
      to: [email],
      reply_to: params.replyTo,
      subject: params.subject,
      html: params.html,
    }))

    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(batchBody),
    })

    if (!res.ok) {
      const errText = await res.text()
      if (errText.toLowerCase().includes('verify a domain') || errText.toLowerCase().includes('testing emails')) {
        throw new Error(
          'Pengiriman gagal karena pengirim masih memakai domain sandbox Resend (onboarding@resend.dev). Verifikasi domain email Anda di Resend lalu atur secret LEAD_NOTIFY_FROM agar bisa mengirim ke email subscriber.',
        )
      }
      throw new Error(`Resend API gagal (${res.status}): ${errText}`)
    }
    sentCount += chunk.length
  }

  return sentCount
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Metode request tidak didukung.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim()
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim()
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse({ error: 'Konfigurasi server Supabase belum lengkap.' }, 500)
  }

  let payload: WebhookPayload
  try {
    payload = (await req.json()) as WebhookPayload
  } catch {
    return jsonResponse({ error: 'Format payload JSON tidak valid.' }, 400)
  }

  const isManual = payload.action === 'send_manual'
  let insight: InsightRecord | null = null

  if (isManual) {
    // 1. Verifikasi JWT admin pemanggil
    const authHeader = req.headers.get('authorization')?.trim() ?? ''
    const token = authHeader.replace(/^Bearer\s+/i, '').trim()
    if (!token) {
      return jsonResponse({ error: 'Sesi login tidak ditemukan. Silakan login ulang.' }, 401)
    }

    const callerRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${token}`,
      },
    })
    if (!callerRes.ok) {
      return jsonResponse({ error: 'Sesi login Anda habis. Silakan login ulang.' }, 401)
    }
    const callerAuth = (await callerRes.json()) as { id?: string }
    if (!callerAuth?.id) {
      return jsonResponse({ error: 'Akun admin tidak valid.' }, 401)
    }

    const adminRes = await serviceFetch(
      `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(callerAuth.id)}&select=user_id,email,role,is_active,permissions&limit=1`,
    )
    const adminRows = adminRes.ok ? ((await adminRes.json()) as AdminUserRow[]) : []
    if (!hasInsightsPermission(adminRows[0])) {
      return jsonResponse({ error: 'Akses ditolak. Akun Anda tidak memiliki izin mengelola Insights.' }, 403)
    }

    const insightId = typeof payload.insightId === 'string' ? payload.insightId.trim() : ''
    if (!insightId) {
      return jsonResponse({ error: 'ID artikel wajib disertakan.' }, 400)
    }

    const insightRes = await serviceFetch(
      `/rest/v1/insights?id=eq.${encodeURIComponent(insightId)}&select=id,slug,category,published_date,scheduled_at,title,excerpt,cover_image_url,author_name,read_time,status,newsletter_sent_at&limit=1`,
    )
    if (!insightRes.ok) {
      return jsonResponse({ error: 'Gagal membaca data artikel.' }, 500)
    }
    const rows = (await insightRes.json()) as InsightRecord[]
    insight = rows[0] ?? null
    if (!insight) {
      return jsonResponse({ error: 'Artikel tidak ditemukan.' }, 404)
    }
    if (!isInsightReadyForBroadcast(insight)) {
      const msg =
        insight.status === 'scheduled'
          ? 'Artikel masih terjadwal dan belum memasuki tanggal & jam tayang. Pengiriman diblokir agar tidak terkirim prematur.'
          : 'Artikel harus berstatus Published sebelum dikirim ke subscriber Newsletter.'
      return jsonResponse({ error: msg }, 400)
    }
  } else {
    // 2. Mode Database Webhook
    const webhookSecret = Deno.env.get('WEBHOOK_SECRET')?.trim()
    if (webhookSecret) {
      const providedHeader =
        req.headers.get('x-webhook-secret')?.trim() ??
        req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ??
        ''
      if (providedHeader !== webhookSecret) {
        return jsonResponse({ error: 'Unauthorized' }, 401)
      }
    }

    if (payload.table !== 'insights' || !payload.record) {
      return jsonResponse({ skipped: true, reason: 'Ignored non-insight event' }, 200)
    }

    const rec = payload.record
    const prevStatus = payload.old_record?.status
    if (!isInsightReadyForBroadcast(rec)) {
      return jsonResponse({ skipped: true, reason: 'Insight is not live/published yet (scheduled or draft)' }, 200)
    }
    if (rec.newsletter_sent_at) {
      return jsonResponse({ skipped: true, reason: 'Newsletter already dispatched for this article' }, 200)
    }
    if (payload.type === 'UPDATE' && prevStatus === 'published') {
      return jsonResponse({ skipped: true, reason: 'Article was already published; skipped typo/SEO edit' }, 200)
    }
    insight = rec
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim()
  if (!resendApiKey) {
    if (isManual) {
      return jsonResponse(
        { error: 'RESEND_API_KEY belum diatur di Supabase Edge Function Secrets.' },
        500,
      )
    }
    return jsonResponse({ skipped: true, reason: 'RESEND_API_KEY not configured' }, 200)
  }

  let subscribers: string[] = []
  try {
    subscribers = await fetchActiveSubscribers()
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Gagal membaca daftar subscriber.' }, 500)
  }

  if (subscribers.length === 0) {
    if (isManual) {
      return jsonResponse({ error: 'Belum ada pelanggan Newsletter aktif untuk dikirimi email.' }, 400)
    }
    return jsonResponse({ skipped: true, reason: 'No active newsletter subscribers' }, 200)
  }

  const notifyFrom = Deno.env.get('LEAD_NOTIFY_FROM')?.trim() || 'Dexs Digital <onboarding@resend.dev>'
  const siteUrl = (Deno.env.get('SITE_URL')?.trim() || 'https://dexsdigital.com').replace(/\/+$/, '')
  const replyTo = await resolveReplyToEmail()
  const { subject, html } = buildArticleEmailHtml(insight, siteUrl)

  let sentCount = 0
  try {
    sentCount = await sendEmailsViaResend({
      apiKey: resendApiKey,
      from: notifyFrom,
      replyTo,
      recipients: subscribers,
      subject,
      html,
    })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Gagal mengirim email melalui Resend.' },
      502,
    )
  }

  const sentAt = new Date().toISOString()
  const markRes = await serviceFetch(`/rest/v1/insights?id=eq.${encodeURIComponent(insight.id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ newsletter_sent_at: sentAt }),
  })

  if (!markRes.ok) {
    const errText = await markRes.text()
    return jsonResponse(
      {
        ok: true,
        warning: `Email terkirim (${sentCount}), tetapi gagal mencatat tanggal kirim: ${errText}`,
        sentCount,
        insightId: insight.id,
        newsletterSentAt: sentAt,
      },
      200,
    )
  }

  return jsonResponse(
    {
      ok: true,
      sentCount,
      insightId: insight.id,
      newsletterSentAt: sentAt,
    },
    200,
  )
})
