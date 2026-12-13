import type {
  AboutTeamMember,
  ClientLogoItem,
  HomePillarItem,
  HomeTestimonialItem,
  PrincipleItem,
  ServicesOverviewData,
  SocialLink,
} from '@/types'

export const OFFICIAL_FOUNDER_ROLE = 'Founder & CEO Dexs Digital'
export const OFFICIAL_CONTACT_EMAIL = 'dexsinfo@dexsdigital.com'
export const OFFICIAL_WHATSAPP_NUMBER = '6285117625851'

const LEGACY_WHATSAPP_NUMBERS = new Set(['6281200000000', '6285117625951'])

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { label: 'Instagram', href: '' },
  { label: 'Threads', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'TikTok', href: '' },
  { label: 'Facebook', href: '' },
]

const PRESERVED_TRAILING_DOT_RE =
  /(\.{2,}|\.(?:com|id|io|org|net|co|ai|dev)|(?:^|[\s(])(?:pt|cv|tbk|inc|ltd|corp|llc|etc|dkk|dst|dll|dlm|mis|e\.g|i\.e|vs|min|max|no)\.)\s*$/i

const SKIP_PERIOD_STRIP_KEYS = new Set([
  'id',
  'slug',
  'to',
  'href',
  'url',
  'imageUrl',
  'coverImageUrl',
  'overviewImageUrl',
  'logoUrl',
  'liveUrl',
  'repoUrl',
  'email',
  'contactEmail',
  'leadNotifyEmail',
  'bodyBlocks',
  'legalLinks',
  'privacySections',
  'termsSections',
])

/** Strip a closing sentence period while preserving prices, domains, ellipsis, and abbreviations. */
export function stripTrailingPeriod(value: string): string {
  const trimmed = value.trimEnd()
  if (!trimmed.endsWith('.')) return value
  if (PRESERVED_TRAILING_DOT_RE.test(trimmed)) return value
  if (/^(https?:\/\/|\/|mailto:|tel:)/i.test(trimmed)) return value
  return trimmed.slice(0, -1)
}

/** Recursively strip trailing closing periods from public UI copy objects. */
export function stripPeriodsInData<T>(input: T, skipKeys: Set<string> = SKIP_PERIOD_STRIP_KEYS): T {
  if (typeof input === 'string') {
    return stripTrailingPeriod(input) as unknown as T
  }
  if (Array.isArray(input)) {
    return input.map((item) => stripPeriodsInData(item, skipKeys)) as unknown as T
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      out[key] = skipKeys.has(key) ? val : stripPeriodsInData(val, skipKeys)
    }
    return out as T
  }
  return input
}

export const OFFICIAL_ABOUT_PHILOSOPHY: {
  eyebrow: string
  title: string
  items: PrincipleItem[]
} = {
  eyebrow: 'OUR PHILOSOPHY',
  title: 'Professional, High Integrity, and Best-in-Class Service',
  items: [
    {
      number: '01',
      title: 'Professional Execution',
      description:
        'Specialist teams executing strategy, web engineering, creative content, and performance ads to rigorous studio standards',
    },
    {
      number: '02',
      title: 'Integrity & Transparency',
      description:
        'Honest metrics, open real-time reporting, and disciplined budget accountability built on mutual trust',
    },
    {
      number: '03',
      title: 'Best-in-Class Service',
      description:
        'Responsive communication, tailored digital solutions, and dedicated long-term partner support',
    },
  ],
}

export const OFFICIAL_HOME_ABOUT_BANNER: HomeTestimonialItem = {
  eyebrow: 'ABOUT DEXS',
  heading: 'DEXS DIGITAL',
  quote:
    'Dexs Digital is a Digital Marketing, Web & Creative Agency uniting strategy, creative content, web engineering, and data-driven advertising into one integrated system focused on qualified leads and measurable growth',
  author: 'INTEGRATED GROWTH SYSTEM',
  role: 'Strategy · Creative · Web · Paid Ads',
}

const LEGACY_FOUNDER_ROLES = new Set([
  'ceo founder dexs digital',
  'ceo & founder, dexs digital',
  'ceo & founder dexs digital',
  'web platform & custom cms engagement',
])

const LEGACY_BANNER_EYEBROWS = new Set(['founder say', 'partners say'])
const LEGACY_PHILOSOPHY_TITLES = new Set([
  'simple principles. serious standards.',
  'transparent, measurable, and result-oriented.',
])

const OFFICIAL_PILLAR_IDS = new Set([
  'meta-ads',
  'google-ads',
  'commercial-paid',
  'web-development',
  'seo-geo',
  'ads-creative',
])

const LEGACY_ABOUT_CAPABILITIES = new Set([
  'digital strategy',
  'experience design',
  'conversion optimization',
  'analytics & insight',
  'brand & market audit',
  'web development & cro',
  'creative content & short-form video',
  'meta & google performance ads',
  'funnel & retargeting optimization',
  'transparent analytics & reporting',
])

/** Normalize legacy Founder role variants into the official studio title. */
export function normalizeFounderRole(role?: string | null): string {
  const clean = (role ?? '').trim()
  if (!clean) return OFFICIAL_FOUNDER_ROLE
  return LEGACY_FOUNDER_ROLES.has(clean.toLowerCase()) ? OFFICIAL_FOUNDER_ROLE : clean
}

const LEGACY_COMMERCIAL_PAID_DESC =
  'full-funnel paid commercial campaigns engineered from offer positioning to closed revenue'
export const OFFICIAL_COMMERCIAL_PAID_DESCRIPTION =
  'Marketplace & e-commerce ad management across Shopee Ads, Tokopedia Ads, TikTok Shop Ads, and similar platforms to boost product traffic and online store sales'

/** Normalize homepage pillars when Supabase JSONB still holds deprecated capability IDs or legacy copy. */
export function normalizeHomePillars(
  pillars: HomePillarItem[] | undefined | null,
  fallback: HomePillarItem[],
): HomePillarItem[] {
  if (!Array.isArray(pillars) || pillars.length === 0) return fallback
  const hasAllOfficial =
    pillars.length === fallback.length && pillars.every((item) => OFFICIAL_PILLAR_IDS.has(item.id))
  if (!hasAllOfficial) return fallback

  return pillars.map((item) => {
    if (item.id !== 'commercial-paid') return item
    const descClean = (item.description ?? '').trim().toLowerCase().replace(/\.$/, '')
    if (!descClean || descClean === LEGACY_COMMERCIAL_PAID_DESC) {
      const factoryItem = fallback.find((f) => f.id === 'commercial-paid')
      return {
        ...item,
        description: factoryItem?.description || OFFICIAL_COMMERCIAL_PAID_DESCRIPTION,
      }
    }
    return item
  })
}

/** Normalize About capabilities array when Supabase JSONB still holds deprecated labels. */
export function normalizeAboutCapabilities(
  capabilities: string[] | undefined | null,
  fallback: string[],
  options?: { aboutManaged?: boolean },
): string[] {
  if (!Array.isArray(capabilities)) return fallback
  if (options?.aboutManaged) return capabilities
  if (capabilities.length === 0) return fallback
  const hasLegacy = capabilities.some((item) => LEGACY_ABOUT_CAPABILITIES.has(item.trim().toLowerCase()))
  return hasLegacy ? fallback : capabilities
}

const TEAM_IMAGE_VERSION = '?v=2'

const TEAM_IMAGE_REMAP: Record<string, string> = {
  '/media/team/falva-putra.webp': '/media/team/falva-fidellilah.webp',
  '/media/team/aditya-putra.webp': '/media/team/aditya-maulana.webp',
}

const TEAM_INITIAL_REMAP: Record<string, string> = {
  'AFRIZAR KUMAR': 'Mr. AFK',
  'MR. AFK': 'Mr. AFK',
  'WAHYU HANDOKO': 'Mr. WHO',
  'MR. WHO': 'Mr. WHO',
  'MAHESA ALGHIFARI': 'Mr. MHS',
  'MR. MHS': 'Mr. MHS',
  'FALVA PUTRA': 'Mr. FVH',
  'FALVA FIDELLILAH': 'Mr. FVH',
  'MR. FVH': 'Mr. FVH',
  'ADITYA PUTRA': 'Mr. MAM',
  'ADITYA MAULANA': 'Mr. MAM',
  'MR. MAM': 'Mr. MAM',
  'ABDUL LATIEF': 'Mr. ABL',
  'MR. ABL': 'Mr. ABL',
}

/** Normalize local team portrait paths and append cache-buster query for updated WebP assets. */
function normalizeTeamImageUrl(rawImg: string, upperName: string): string {
  const basePath = rawImg.split('?')[0].trim()
  const remappedBase =
    TEAM_IMAGE_REMAP[basePath] ??
    (upperName === 'FALVA PUTRA' || upperName === 'FALVA FIDELLILAH' || upperName === 'MR. FVH'
      ? basePath === '/media/team/falva-putra.webp' || !basePath
        ? '/media/team/falva-fidellilah.webp'
        : basePath
      : upperName === 'ADITYA PUTRA' || upperName === 'ADITYA MAULANA' || upperName === 'MR. MAM'
        ? basePath === '/media/team/aditya-putra.webp' || !basePath
          ? '/media/team/aditya-maulana.webp'
          : basePath
        : rawImg)

  if (remappedBase.startsWith('/media/team/')) {
    return `${remappedBase.split('?')[0]}${TEAM_IMAGE_VERSION}`
  }
  return remappedBase
}

/** Normalize About team members into official initials (Mr. AFK .. Mr. ABL) and current WebP portraits. */
export function normalizeAboutTeamMembers(
  members: AboutTeamMember[] | undefined | null,
  fallback: AboutTeamMember[],
  options?: { aboutManaged?: boolean },
): AboutTeamMember[] {
  const aboutManaged = Boolean(options?.aboutManaged)
  const source = !Array.isArray(members)
    ? fallback
    : aboutManaged || members.length > 0
      ? members
      : fallback

  const mapped = source.map((member) => {
    const cleanName = member.name.trim()
    const upperName = cleanName.toUpperCase()
    const mappedName = TEAM_INITIAL_REMAP[upperName] ?? member.name
    const rawImg = (member.imageUrl ?? '').trim()
    return {
      ...member,
      name: mappedName,
      role: normalizeFounderRole(member.role),
      imageUrl: normalizeTeamImageUrl(rawImg, upperName),
    }
  })

  if (!aboutManaged) {
    const hasCfo = mapped.some(
      (m) =>
        m.name.trim().toUpperCase() === 'MR. WHO' ||
        m.name.trim().toUpperCase() === 'WAHYU HANDOKO' ||
        (m.imageUrl ?? '').split('?')[0].trim() === '/media/team/wahyu-handoko.webp',
    )
    if (!hasCfo) {
      const cfoMember: AboutTeamMember = {
        name: 'Mr. WHO',
        role: 'Chief Finance Officer Dexs',
        imageUrl: `/media/team/wahyu-handoko.webp${TEAM_IMAGE_VERSION}`,
      }
      const ceoIdx = mapped.findIndex((m) => {
        const up = m.name.trim().toUpperCase()
        return up === 'MR. AFK' || up.includes('AFRIZAR')
      })
      const insertAt = ceoIdx >= 0 ? ceoIdx + 1 : Math.min(1, mapped.length)
      mapped.splice(insertAt, 0, cfoMember)
    }
  }

  return mapped
}

const LEGACY_BANNER_AUTHORS = new Set(['afrizar kumar', 'founder & product lead'])
const LEGACY_PHILOSOPHY_ITEM_TITLES = new Set([
  'clarity over complexity.',
  'results-oriented focus beyond vanity traffic.',
])

/** Normalize Homepage banner section from legacy Founder/Partners Say into About Dexs. */
export function normalizeHomeAboutBanner(
  items: HomeTestimonialItem[] | undefined | null,
): HomeTestimonialItem {
  const raw = Array.isArray(items) && items.length > 0 ? items[0] : null
  if (!raw) return OFFICIAL_HOME_ABOUT_BANNER

  const eyeLower = (raw.eyebrow ?? '').trim().toLowerCase()
  const authorLower = (raw.author ?? '').trim().toLowerCase()
  const isCompletelyEmpty = !(raw.heading ?? '').trim() && !(raw.quote ?? '').trim()
  if (isCompletelyEmpty || LEGACY_BANNER_EYEBROWS.has(eyeLower) || LEGACY_BANNER_AUTHORS.has(authorLower)) {
    return OFFICIAL_HOME_ABOUT_BANNER
  }

  return {
    ...raw,
    eyebrow: stripTrailingPeriod((raw.eyebrow ?? '').trim()),
    heading: stripTrailingPeriod(raw.heading?.trim() || OFFICIAL_HOME_ABOUT_BANNER.heading),
    quote: stripTrailingPeriod(raw.quote?.trim() || OFFICIAL_HOME_ABOUT_BANNER.quote),
    author: stripTrailingPeriod(raw.author?.trim() || OFFICIAL_HOME_ABOUT_BANNER.author),
    role: stripTrailingPeriod(raw.role?.trim() || OFFICIAL_HOME_ABOUT_BANNER.role),
  }
}

/** Normalize About Philosophy when legacy DB JSONB still holds old slogans or lacks descriptions. */
export function normalizeAboutPhilosophy(
  philosophy: { eyebrow?: string; title?: string; items?: PrincipleItem[] } | undefined | null,
  fallback: { eyebrow: string; title: string; items: PrincipleItem[] } = OFFICIAL_ABOUT_PHILOSOPHY,
  options?: { aboutManaged?: boolean },
): { eyebrow: string; title: string; items: PrincipleItem[] } {
  if (!philosophy) return fallback
  const aboutManaged = Boolean(options?.aboutManaged)
  const items = Array.isArray(philosophy.items) ? philosophy.items : []
  if (aboutManaged) {
    return {
      eyebrow: stripTrailingPeriod((philosophy.eyebrow ?? '').trim() || 'OUR PHILOSOPHY'),
      title: stripTrailingPeriod((philosophy.title ?? '').trim()),
      items: stripPeriodsInData(items),
    }
  }

  const eyeLower = (philosophy.eyebrow ?? '').trim().toLowerCase()
  const titleLower = (philosophy.title ?? '').trim().toLowerCase()
  const hasLegacyItem =
    items.length === 0 ||
    items.some(
      (it) => LEGACY_PHILOSOPHY_ITEM_TITLES.has((it.title ?? '').trim().toLowerCase()) || !(it.description ?? '').trim(),
    )

  if (eyeLower === 'why choose dexs' || !titleLower || LEGACY_PHILOSOPHY_TITLES.has(titleLower) || hasLegacyItem) {
    return fallback
  }

  return {
    eyebrow: stripTrailingPeriod(philosophy.eyebrow?.trim() || 'OUR PHILOSOPHY'),
    title: stripTrailingPeriod(philosophy.title!.trim()),
    items: stripPeriodsInData(items),
  }
}

/** Upgrade missing or legacy placeholder WhatsApp numbers to official DEXS number; preserve explicit empty string. */
export function normalizeWhatsappNumberValue(raw?: string | null): string {
  if (raw === undefined || raw === null) {
    return OFFICIAL_WHATSAPP_NUMBER
  }
  const trimmed = raw.trim()
  if (!trimmed) {
    return ''
  }
  const digits = trimmed.replace(/[^\d]/g, '')
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  if (LEGACY_WHATSAPP_NUMBERS.has(normalized)) {
    return OFFICIAL_WHATSAPP_NUMBER
  }
  return normalized
}

/** Preserve admin-edited social links (including removals & ordering), while upgrading pre-v2 seeds. */
export function normalizeSocialLinks(links?: SocialLink[] | null): SocialLink[] {
  if (!Array.isArray(links)) {
    return DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item }))
  }

  const cleaned = links
    .filter((item) => (item.label ?? '').trim().length > 0)
    .map((item) => ({ label: item.label.trim(), href: (item.href ?? '').trim() }))

  if (cleaned.length === 0) {
    return []
  }

  const hasModernPlatform = cleaned.some((item) =>
    /instagram|threads|tiktok|facebook/i.test(item.label),
  )
  const hasLegacyDevSeed = cleaned.some((item) =>
    ['github', 'dribbble', 'behance', 'x', 'twitter'].includes(item.label.toLowerCase()),
  )
  if (hasModernPlatform || !hasLegacyDevSeed) {
    return cleaned
  }

  const matchedSourceIndices = new Set<number>()
  const merged = DEFAULT_SOCIAL_LINKS.map((def) => {
    const defKey = def.label.toLowerCase()
    const matchIdx = cleaned.findIndex((item, idx) => {
      if (matchedSourceIndices.has(idx)) return false
      const itemKey = item.label.toLowerCase()
      return itemKey === defKey || itemKey.includes(defKey)
    })
    if (matchIdx !== -1) {
      matchedSourceIndices.add(matchIdx)
      return { label: def.label, href: cleaned[matchIdx]?.href ?? '' }
    }
    return { ...def }
  })

  const extras = cleaned.filter((_, idx) => !matchedSourceIndices.has(idx))
  return [...merged, ...extras]
}

const LEGACY_WEB_PLAN_NAMES = new Set([
  'starter landing site',
  'business growth website',
  'custom web platform',
])

/**
 * Upgrade legacy Web Development plan arrays (without price / old template names) to the current
 * STELLAR / PLUS / BISNIS packages while preserving any admin-customized plans & Marketing plans.
 */
export function normalizeServicesData(
  raw: ServicesOverviewData | undefined | null,
  fallback: ServicesOverviewData,
): ServicesOverviewData {
  if (!raw) return fallback

  const fallbackPlans = fallback.plansByCategory ?? { web: [], marketing: [] }
  const fallbackHighlights = fallback.planHighlightsByCategory ?? { web: [], marketing: [] }
  const fallbackDisclaimers = fallback.planDisclaimerByCategory ?? { web: '', marketing: '' }
  const isAdminManagedPackages = raw.packagesManaged === true
  const isAdminManagedContent = raw.contentManaged === true

  const rawWebPlans = raw.plansByCategory?.web
  const hasExplicitWebPlans = Array.isArray(rawWebPlans)
  const isLegacyWebPlans =
    !hasExplicitWebPlans ||
    (!isAdminManagedPackages &&
      rawWebPlans.some((plan) => LEGACY_WEB_PLAN_NAMES.has((plan.name ?? '').trim().toLowerCase())))

  const webPlans = (isLegacyWebPlans ? fallbackPlans.web : rawWebPlans).map((plan) => ({
    ...plan,
    highlightBadge:
      plan.name?.trim().toUpperCase() === 'PLUS' && plan.highlightBadge?.trim().toUpperCase() === 'PAKET 3'
        ? 'PAKET 2'
        : plan.highlightBadge,
    techBadge:
      plan.techBadge?.trim().toLowerCase() === 'wordpress based' ? 'Custom Coded' : plan.techBadge,
    features: (plan.features ?? []).map((feat) =>
      feat.trim().toLowerCase() === 'website management training'
        ? 'Website Management User Manual'
        : feat,
    ),
  }))

  const rawMarketingPlans = raw.plansByCategory?.marketing
  const hasExplicitMarketingPlans = Array.isArray(rawMarketingPlans)
  const isLegacyMarketingPlanCopy =
    !hasExplicitMarketingPlans ||
    (!isAdminManagedPackages &&
      rawMarketingPlans.length === 3 &&
      rawMarketingPlans.every((plan) =>
        ['starter', 'growth', 'scale'].includes((plan.name ?? '').trim().toLowerCase()),
      ) &&
      rawMarketingPlans.some((plan) =>
        (plan.features ?? []).some((feat) => /creative testing|short-form video|ad creative/i.test(feat)),
      ))
  const marketingPlans = (isLegacyMarketingPlanCopy ? fallbackPlans.marketing : rawMarketingPlans).map((plan) => ({
    ...plan,
    to: plan.to === '/contact?service=Both+Services' ? '/contact?service=Performance+Marketing' : plan.to,
  }))

  const rawMktConnected = raw.connectedGrowthByCategory?.marketing
  const hasLegacyMktConnected =
    !rawMktConnected ||
    (!isAdminManagedContent &&
      `${rawMktConnected.title ?? ''} ${rawMktConnected.text ?? ''} ${(rawMktConnected.nodes ?? []).map((n) => n.title).join(' ')}`
        .toLowerCase()
        .includes('creative'))
  const normalizedConnectedByCategory = {
    web: raw.connectedGrowthByCategory?.web ?? fallback.connectedGrowthByCategory?.web ?? fallback.connectedGrowth,
    marketing: hasLegacyMktConnected
      ? (fallback.connectedGrowthByCategory?.marketing ?? fallback.connectedGrowth)
      : rawMktConnected,
  }

  const rawWebHighlights = raw.planHighlightsByCategory?.web
  const hasExplicitWebHighlights = Array.isArray(rawWebHighlights)
  const hasLegacyWebHighlight =
    !hasExplicitWebHighlights ||
    (!isAdminManagedPackages &&
      rawWebHighlights.some((h) => (h.subtitle ?? '').toLowerCase().includes('trusted platform')))
  const webHighlights = hasLegacyWebHighlight ? fallbackHighlights.web : rawWebHighlights

  const rawMarketingHighlights = raw.planHighlightsByCategory?.marketing
  const marketingHighlights = Array.isArray(rawMarketingHighlights)
    ? rawMarketingHighlights
    : fallbackHighlights.marketing

  const rawWebDisclaimer = raw.planDisclaimerByCategory?.web
  const isLegacyWebDisclaimer =
    typeof rawWebDisclaimer === 'string' &&
    (rawWebDisclaimer.toLowerCase().includes('prices already include all services') ||
      rawWebDisclaimer.toLowerCase().includes('harga sudah termasuk seluruh layanan'))
  const webDisclaimer =
    rawWebDisclaimer !== undefined && !isLegacyWebDisclaimer
      ? rawWebDisclaimer
      : fallbackDisclaimers.web
  const marketingDisclaimer =
    raw.planDisclaimerByCategory?.marketing !== undefined
      ? raw.planDisclaimerByCategory.marketing
      : fallbackDisclaimers.marketing

  const showPriceByCategory: Record<'web' | 'marketing', boolean> = {
    web: raw.planShowPriceByCategory?.web !== false,
    marketing: raw.planShowPriceByCategory?.marketing !== false,
  }

  const normalizedOfferings = (raw.offerings ?? fallback.offerings).map((off) => {
    if (isAdminManagedContent) return off
    const isMarketing = (off.eyebrow ?? '').toLowerCase().includes('marketing')
    if (!isMarketing) {
      return {
        ...off,
        features: (off.features ?? []).map((feat) =>
          feat.trim().toLowerCase() === 'seo & analytics foundation'
            ? 'Hosting setup & production publish'
            : feat,
        ),
      }
    }
    const hasLegacyContentCopy =
      (off.description ?? '').toLowerCase().includes('creative content') ||
      (off.features ?? []).some((feat) => {
        const low = feat.trim().toLowerCase()
        return low === 'creative testing' || low.includes('short-form video')
      })
    if (hasLegacyContentCopy) {
      const mktFallback = fallback.offerings.find((item) =>
        (item.eyebrow ?? '').toLowerCase().includes('marketing'),
      )
      return mktFallback ?? off
    }
    return off
  })

  const rawMktProcess = raw.processByCategory?.marketing
  const hasLegacyMktProcess =
    !Array.isArray(rawMktProcess) ||
    (!isAdminManagedContent &&
      (rawMktProcess.length === 0 ||
        rawMktProcess.some(
          (step) =>
            (step.title ?? '').toLowerCase().includes('creative') ||
            (step.description ?? '').toLowerCase().includes('short-form video'),
        )))

  return {
    ...raw,
    offerings: normalizedOfferings,
    connectedGrowthByCategory: normalizedConnectedByCategory,
    processByCategory: raw.processByCategory
      ? {
          web: Array.isArray(raw.processByCategory.web)
            ? raw.processByCategory.web
            : (fallback.processByCategory?.web ?? []),
          marketing: hasLegacyMktProcess
            ? (fallback.processByCategory?.marketing ?? [])
            : rawMktProcess,
        }
      : fallback.processByCategory,
    plansByCategory: {
      web: webPlans,
      marketing: marketingPlans,
    },
    planHighlightsByCategory: {
      web: webHighlights,
      marketing: marketingHighlights,
    },
    planDisclaimerByCategory: {
      web: webDisclaimer,
      marketing: marketingDisclaimer,
    },
    planShowPriceByCategory: showPriceByCategory,
    ...(isAdminManagedPackages ? { packagesManaged: true } : {}),
    ...(isAdminManagedContent ? { contentManaged: true } : {}),
  }
}

/**
 * Normalize homepage client logos when legacy Supabase JSONB lacks `clientLogos`,
 * while preserving admin edits (visibility toggles, ordering, additions, deletions, including empty lists).
 */
export function normalizeClientLogos(
  logos: ClientLogoItem[] | undefined | null,
  fallback: ClientLogoItem[],
): ClientLogoItem[] {
  if (!Array.isArray(logos)) {
    return fallback
  }

  return logos
    .map((item, idx) => ({
      id: (item.id ?? '').trim() || `client-${idx + 1}`,
      name: (item.name ?? '').trim() || `Klien ${idx + 1}`,
      logoUrl: (item.logoUrl ?? '').trim(),
      active: Boolean(item.active),
      ...(item.framed ? { framed: true } : {}),
    }))
    .filter((item) => item.logoUrl.length > 0)
}
