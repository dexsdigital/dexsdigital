import type {
  AboutData,
  CaseStudySection,
  ContactData,
  ContentBlock,
  HomeData,
  InsightArticle,
  InsightDetail,
  InsightsPageData,
  Project,
  ProjectDetail,
  ServicePlanHighlight,
  ServicePlanItem,
  ServicesOverviewData,
  SiteSettings,
  WorkPageData,
} from '@/types'
import { ABOUT_DATA } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import {
  HOME_BRIEF_DEFAULT,
  HOME_DATA,
  HOME_PILLARS_DEFAULT,
  HOME_SELECTED_WORK_DEFAULT,
  SERVICES_CONNECTED_GROWTH_DEFAULT,
  SERVICES_OVERVIEW,
  SERVICES_PLAN_HIGHLIGHTS_DEFAULT,
  SERVICES_PLANS_DEFAULT,
  SERVICES_PORTFOLIO_PROOF_DEFAULT,
  SERVICES_PROCESS_DEFAULT,
} from '@/data/services'
import { INSIGHTS_PAGE_DEFAULT, SITE_SETTINGS, WORK_PAGE_DEFAULT } from '@/data/site'
import {
  OFFICIAL_ABOUT_PHILOSOPHY,
  OFFICIAL_HOME_ABOUT_BANNER,
  stripPeriodsInData,
  stripTrailingPeriod,
} from '@/utils/contentNormalization'
import type { SiteLang } from './ui'

function matchesDefault(value: string | undefined | null, defaults: string | readonly string[]): boolean {
  const clean = (value ?? '').trim().toLowerCase().replace(/\.$/, '')
  if (!clean) return true
  const list = Array.isArray(defaults) ? defaults : [defaults]
  return list.some((item) => item.trim().toLowerCase().replace(/\.$/, '') === clean)
}

function pickLocalized(
  current: string | undefined | null,
  defaults: string | readonly string[],
  indonesian: string,
): string {
  return stripTrailingPeriod(matchesDefault(current, defaults) ? indonesian : (current ?? '').trim())
}

function sameStringList(current: string[] | undefined, factory: string[]): boolean {
  if (!Array.isArray(current) || current.length !== factory.length) return false
  return current.every(
    (item, idx) =>
      item.trim().toLowerCase().replace(/\.$/, '') === factory[idx].trim().toLowerCase().replace(/\.$/, ''),
  )
}

const NAV_LABELS_IN: Record<string, string> = {
  '/services': 'Layanan',
  '/work': 'Portofolio',
  '/about': 'Tentang',
  '/insights': 'Insight',
  '/services#web-development': 'Web Development',
  '/services#performance-marketing': 'Performance Marketing',
  'All Services': 'Semua Layanan',
  'Privacy Policy': 'Kebijakan Privasi',
  'Terms & Conditions': 'Syarat & Ketentuan',
}

export function localizeSiteSettings(settings: SiteSettings, lang: SiteLang): SiteSettings {
  if (lang === 'ENG') {
    return {
      ...settings,
      tagline: stripTrailingPeriod(settings.tagline),
      footerCopyrightTagline: settings.footerCopyrightTagline
        ? stripTrailingPeriod(settings.footerCopyrightTagline)
        : settings.footerCopyrightTagline,
      responseTimeText: stripTrailingPeriod(settings.responseTimeText),
      whatsappMessage: settings.whatsappMessage
        ? stripTrailingPeriod(settings.whatsappMessage)
        : settings.whatsappMessage,
    }
  }

  const tagLower = settings.tagline.trim().toLowerCase()
  const isDefaultTagline =
    settings.tagline.trim() === SITE_SETTINGS.tagline.trim() ||
    tagLower.includes('digital marketing, web & creative agency helping brands') ||
    tagLower.includes('digital growth partner')

  const isDefaultResponse = matchesDefault(settings.responseTimeText, 'within 1x24 hours')
  const isDefaultWaMsg = matchesDefault(settings.whatsappMessage, SITE_SETTINGS.whatsappMessage ?? '')
  const isDefaultHeaderCta = matchesDefault(settings.headerCtaLabel, ["let's talk", 'lets talk'])
  const isDefaultFooterTagline = matchesDefault(
    settings.footerCopyrightTagline,
    SITE_SETTINGS.footerCopyrightTagline ?? 'Advertise Digital Choice',
  )

  return {
    ...settings,
    tagline: isDefaultTagline
      ? 'Agensi Digital Marketing, Web & Kreatif yang membantu brand meningkatkan leads berkualitas, penjualan, dan pertumbuhan merek jangka panjang melalui strategi, konten kreatif, dan iklan berbasis data'
      : settings.tagline,
    footerCopyrightTagline: isDefaultFooterTagline ? 'Advertise Digital Choice' : settings.footerCopyrightTagline,
    headerCtaLabel: isDefaultHeaderCta ? 'Konsultasi' : settings.headerCtaLabel,
    responseTimeText: isDefaultResponse ? 'Dalam 1x24 jam' : settings.responseTimeText,
    whatsappMessage: isDefaultWaMsg
      ? 'Halo Dexs Digital, saya ingin berdiskusi tentang proyek'
      : settings.whatsappMessage,
    navLinks: settings.navLinks.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.to] ?? NAV_LABELS_IN[item.label] ?? item.label,
    })),
    footerServices: settings.footerServices.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.label] ?? NAV_LABELS_IN[item.to] ?? item.label,
    })),
    footerCompany: settings.footerCompany.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.to] ?? NAV_LABELS_IN[item.label] ?? item.label,
    })),
    legalLinks: settings.legalLinks.map((item) => ({
      ...item,
      label: NAV_LABELS_IN[item.label] ?? item.label,
    })),
  }
}

const HOME_PILLARS_IN: Record<string, { description: string; ctaLabel: string }> = {
  'meta-ads': {
    description:
      'Iklan kreatif di Instagram & Facebook untuk menjangkau calon pembeli yang tepat dan tertarik dengan produk Anda',
    ctaLabel: 'PELAJARI',
  },
  'google-ads': {
    description:
      'Menangkap calon pembeli yang sedang aktif mencari produk atau jasa Anda lewat pencarian Google',
    ctaLabel: 'PELAJARI',
  },
  'commercial-paid': {
    description:
      'Pengelolaan iklan khusus marketplace & e-commerce seperti Shopee Ads, Tokopedia Ads, dan TikTok Shop Ads untuk mendongkrak trafik produk dan penjualan toko online',
    ctaLabel: 'PELAJARI',
  },
  'web-development': {
    description:
      'Website siap pakai yang cepat, tampilan meyakinkan, mudah dikelola sendiri, dan membantu menambah pelanggan',
    ctaLabel: 'PELAJARI',
  },
  'seo-geo': {
    description:
      'Optimasi agar bisnis Anda mudah ditemukan di hasil pencarian Google maupun rekomendasi asisten AI',
    ctaLabel: 'PELAJARI',
  },
  'ads-creative': {
    description:
      'Pembuatan desain gambar iklan dan video singkat yang menarik perhatian serta diuji berkala untuk hasil terbaik',
    ctaLabel: 'PELAJARI',
  },
}

export function localizeHomeData(home: HomeData, lang: SiteLang): HomeData {
  if (lang === 'ENG') return stripPeriodsInData(home)

  const localizedTestimonials = (home.testimonials ?? []).map((item) => ({
    ...item,
    eyebrow: pickLocalized(item.eyebrow, [OFFICIAL_HOME_ABOUT_BANNER.eyebrow, 'FOUNDER SAY', 'PARTNERS SAY'], 'ABOUT DEXS'),
    heading: pickLocalized(item.heading, OFFICIAL_HOME_ABOUT_BANNER.heading, 'DEXS DIGITAL'),
    quote: pickLocalized(
      item.quote,
      OFFICIAL_HOME_ABOUT_BANNER.quote,
      'Dexs Digital adalah agensi Digital Marketing, Website & Kreatif yang menggabungkan perencanaan yang jelas, materi visual menarik, pembuatan website, dan iklan berbasis data agar bisnis Anda terus mendapatkan calon pembeli potensial',
    ),
    author: pickLocalized(item.author, OFFICIAL_HOME_ABOUT_BANNER.author, 'LAYANAN TERPADU UNTUK PERTUMBUHAN'),
    role: pickLocalized(item.role, OFFICIAL_HOME_ABOUT_BANNER.role, 'Perencanaan · Kreatif · Website · Iklan Digital'),
  }))

  const rawBrief = home.briefSection?.heading ? home.briefSection : HOME_BRIEF_DEFAULT
  const localizedBrief = {
    ...rawBrief,
    eyebrow: pickLocalized(rawBrief.eyebrow, HOME_BRIEF_DEFAULT.eyebrow, 'DAFTAR KE'),
    heading: pickLocalized(rawBrief.heading, HOME_BRIEF_DEFAULT.heading, 'DIGITAL BRIEF'),
    boxTitle: pickLocalized(rawBrief.boxTitle, HOME_BRIEF_DEFAULT.boxTitle, 'PANDUAN SINGKAT'),
    boxBody: pickLocalized(
      rawBrief.boxBody,
      HOME_BRIEF_DEFAULT.boxBody,
      'Dapatkan tips praktis seputar website yang menarik pembeli dan cara beriklan yang efektif untuk bisnis modern',
    ),
    highlightText: pickLocalized(
      rawBrief.highlightText,
      HOME_BRIEF_DEFAULT.highlightText,
      'Setiap edisi berisi panduan bisnis digital yang langsung bisa dipraktikkan, contoh studi kasus, dan catatan dari tim Dexs — tanpa spam',
    ),
    emailPlaceholder: pickLocalized(rawBrief.emailPlaceholder, HOME_BRIEF_DEFAULT.emailPlaceholder, 'ALAMAT EMAIL ANDA'),
    buttonLabel: pickLocalized(rawBrief.buttonLabel, HOME_BRIEF_DEFAULT.buttonLabel, 'DAFTAR'),
  }

  const rawSelectedWork = home.selectedWork
  const localizedSelectedWork = rawSelectedWork
    ? {
        ...rawSelectedWork,
        eyebrow: pickLocalized(rawSelectedWork.eyebrow, [HOME_SELECTED_WORK_DEFAULT.eyebrow, 'OUR WORK'], 'PORTOFOLIO KAMI'),
        title: pickLocalized(rawSelectedWork.title, HOME_SELECTED_WORK_DEFAULT.title, 'Karya Pilihan Kami'),
        subtitle: rawSelectedWork.subtitle
          ? pickLocalized(
              rawSelectedWork.subtitle,
              ['Selected web builds and paid growth systems', 'Website siap pakai dan iklan berbayar terstruktur yang fokus mendatangkan pelanggan'],
              'Website siap pakai dan iklan berbayar terstruktur yang fokus mendatangkan pelanggan',
            )
          : undefined,
        ctaLabel: rawSelectedWork.ctaLabel
          ? pickLocalized(rawSelectedWork.ctaLabel, 'SEE MORE PROJECTS', 'LIHAT PROYEK LAINNYA')
          : undefined,
      }
    : undefined

  const rawBottomCta = home.bottomCta
  const localizedBottomCta = rawBottomCta
    ? {
        ...rawBottomCta,
        badge: pickLocalized(rawBottomCta.badge, 'COME SAY HELLO', 'MARI BERKENALAN'),
        prompt: pickLocalized(
          rawBottomCta.prompt,
          ['Ready to build something measurable?', 'Siap membangun pertumbuhan usaha yang terukur?'],
          'Siap membangun pertumbuhan usaha yang terukur?',
        ),
        buttonLabel: pickLocalized(rawBottomCta.buttonLabel, ["LET'S TALK →", 'START A CONVERSATION'], 'MULAI DISKUSI →'),
      }
    : undefined

  return stripPeriodsInData({
    ...home,
    hero: {
      ...home.hero,
      tag: pickLocalized(home.hero?.tag, [HOME_DATA.hero.tag, 'DIGITAL GROWTH PARTNER'], 'PARTNER PERTUMBUHAN DIGITAL'),
      titlePrefix: pickLocalized(
        home.hero?.titlePrefix,
        [HOME_DATA.hero.titlePrefix, 'Beyond traffic. We scale', 'We turn digital potential into'],
        'Kami bantu ubah potensi digital menjadi',
      ),
      titleEmphasis: pickLocalized(
        home.hero?.titleEmphasis,
        [HOME_DATA.hero.titleEmphasis, 'measurable growth'],
        'penjualan yang nyata',
      ),
      description: pickLocalized(
        home.hero?.description,
        HOME_DATA.hero.description,
        'Kami membangun website profesional dan menjalankan iklan strategis agar bisnis Anda lebih cepat dikenal dan dipercaya pembeli',
      ),
      primaryCta: {
        ...home.hero.primaryCta,
        label: pickLocalized(home.hero?.primaryCta?.label, HOME_DATA.hero.primaryCta.label, 'HUBUNGI KAMI'),
      },
      secondaryCta: {
        ...home.hero.secondaryCta,
        label: pickLocalized(home.hero?.secondaryCta?.label, HOME_DATA.hero.secondaryCta.label, 'Lihat Layanan Kami'),
      },
    },
    intro: {
      ...home.intro,
      index: pickLocalized(home.intro?.index, [HOME_DATA.intro.index, '01 / STRATEGY & EXECUTION'], '01 / PENDEKATAN'),
      title: pickLocalized(
        home.intro?.title,
        [HOME_DATA.intro.title, 'Great digital experiences start with a clear strategy'],
        'Rencana yang tepat membuat biaya iklan lebih hemat dan hasil lebih maksimal',
      ),
      text: pickLocalized(
        home.intro?.text,
        HOME_DATA.intro.text,
        'Tanpa perencanaan yang jelas, biaya iklan mudah terbuang percuma. Kami menyatukan perencanaan, konten kreatif, pembuatan website, dan iklan berbasis data dalam satu layanan terpadu',
      ),
    },
    pillars: (home.pillars ?? []).map((pillar) => {
      const mapped = HOME_PILLARS_IN[pillar.id]
      const factory = HOME_PILLARS_DEFAULT.find((item) => item.id === pillar.id)
      if (!mapped || !factory) return pillar
      const fallbackDescriptions =
        pillar.id === 'commercial-paid'
          ? [
              factory.description,
              'Full-funnel paid commercial campaigns engineered from offer positioning to closed revenue',
            ]
          : factory.description
      return {
        ...pillar,
        description: pickLocalized(pillar.description, fallbackDescriptions, mapped.description),
        ctaLabel: pickLocalized(pillar.ctaLabel, factory.ctaLabel, mapped.ctaLabel),
      }
    }),
    testimonials: localizedTestimonials,
    briefSection: localizedBrief,
    selectedWork: localizedSelectedWork,
    bottomCta: localizedBottomCta,
  })
}

const WEB_SHARED_FEATURES_IN = [
  'Desain Profesional & Responsive',
  'Domain .com / .id 1 Tahun',
  'Hosting 1 Tahun',
  'SSL HTTPS',
  'Basic SEO On Page',
  'Integrasi WhatsApp',
  'Formulir Kontak',
  'Setup Google Analytics',
  'Buku Panduan Pengelolaan Website',
  'Garansi Support 30 Hari',
]

const WEB_PLANS_IN: Record<string, Partial<ServicePlanItem>> = {
  STELLAR: {
    cadence: '3 HALAMAN',
    summary: 'Cocok untuk bisnis pemula',
    techBadge: 'Koding Kustom',
    featuresHeading: 'SUDAH TERMASUK',
    features: ['3 Halaman: Home, About, Contact', ...WEB_SHARED_FEATURES_IN],
  },
  PLUS: {
    highlightBadge: 'PAKET 2',
    cadence: '5 HALAMAN',
    summary: 'Cocok untuk bisnis berkembang',
    techBadge: 'Koding Kustom',
    featuresHeading: 'SUDAH TERMASUK',
    features: ['5 Halaman: Home, About, Service, Blog, Contact', ...WEB_SHARED_FEATURES_IN],
  },
  BISNIS: {
    cadence: '7 HALAMAN',
    summary: 'Cocok untuk bisnis profesional',
    techBadge: 'Koding Kustom',
    featuresHeading: 'SUDAH TERMASUK',
    features: [
      '7 Halaman: Home, About, Service, Portfolio, Blog, Testimoni, Contact',
      ...WEB_SHARED_FEATURES_IN,
    ],
  },
}

const MARKETING_PLANS_IN: Record<string, Partial<ServicePlanItem>> = {
  Starter: {
    cadence: 'Untuk Usaha Rintisan · Fleksibel',
    summary:
      'Cocok untuk bisnis yang baru mulai beriklan berbayar dengan pelacakan hasil akurat, penargetan audiens rapi, dan biaya iklan awal yang terkendali',
    features: [
      'Pengecekan pasar, kompetitor & pelacak iklan (Meta Pixel/GA4)',
      'Penyiapan kampanye Meta Ads atau Google Search terstruktur',
      'Pengaturan target audiens, penempatan & alur kampanye',
      'Laporan bulanan jumlah prospek & biaya per prospek yang jelas',
    ],
  },
  Growth: {
    cadence: 'Paling Populer · Naikkan Penjualan',
    summary:
      'Dirancang untuk menambah prospek penjualan sekaligus mencegah biaya iklan terbuang lewat optimasi target & penawaran berkala',
    features: [
      'Optimasi alur iklan & penjangkauan ulang (retargeting)',
      'Uji coba variasi target audiens & penempatan iklan terbaik',
      'Penyesuaian tujuan kampanye dengan halaman penawaran Anda',
      'Pemantauan target 30–180 hari & penurunan biaya per prospek',
    ],
  },
  Scale: {
    cadence: 'Pengelolaan Iklan Lintas Platform',
    summary:
      'Pengelolaan penuh iklan berbayar di Meta Ads, Google Ads, dan TikTok Ads beserta optimasi anggaran harian sesuai skala usaha Anda',
    features: [
      'Pengelolaan & optimasi iklan lintas platform secara penuh',
      'Tim khusus Strategi Iklan Berbayar & Analis Performa',
      'Pelacakan konversi lanjutan & pantauan hasil secara langsung',
      'Evaluasi ROI berkala & pengaturan kenaikan anggaran iklan aman',
    ],
  },
}

const WEB_HIGHLIGHTS_IN: ServicePlanHighlight[] = [
  { title: 'Tampilan Modern', subtitle: 'Desain profesional & responsif', icon: 'design' },
  { title: 'Custom Coding', subtitle: 'Koding bersih dari landing page hingga ERP', icon: 'shield' },
  { title: 'Performa Optimal', subtitle: 'Akses cepat & ramah SEO', icon: 'speed' },
  { title: 'Support', subtitle: 'Dukungan teknis berkelanjutan', icon: 'support' },
]

export function localizeServicesData(data: ServicesOverviewData, lang: SiteLang): ServicesOverviewData {
  if (lang === 'ENG') return stripPeriodsInData(data)

  const factoryWebOff = SERVICES_OVERVIEW.offerings[0]
  const factoryMktOff = SERVICES_OVERVIEW.offerings[1]

  const webInDefaults = {
    title: 'Bangun website kustom yang meyakinkan bagi bisnis Anda',
    description:
      'Kami membangun website dengan koding kustom mulai dari landing page promosi, company profile, hingga sistem aplikasi web kompleks seperti ERP — cepat, rapi, dan sepenuhnya Anda miliki',
    features: [
      'Perencanaan alur & tampilan website',
      'Desain rapi dan nyaman dilihat',
      'Koding kustom (Landing Page hingga sistem ERP)',
      'Halaman Admin untuk edit isi web sendiri',
      'Penyiapan hosting, domain & publish hingga online',
      'Pendampingan setelah website tayang',
    ],
  }

  const mktInDefaults = {
    title: 'Ubah anggaran iklan menjadi calon pembeli nyata',
    description:
      'Kami fokus penuh mengelola iklan berbayar berbasis data di Meta Ads, Google Ads, dan TikTok Ads untuk menambah prospek penjualan serta menjaga biaya iklan tetap hemat',
    features: [
      'Riset target pasar & penentuan audiens iklan',
      'Pasang pelacak iklan (Meta Pixel, CAPI & GA4)',
      'Pengaturan kampanye Meta Ads & Google Ads',
      'Penjangkauan ulang (retargeting) calon pembeli',
      'Optimasi anggaran agar biaya per prospek lebih hemat',
      'Laporan hasil iklan yang jelas & transparan',
    ],
  }

  const cgWebFactory = SERVICES_CONNECTED_GROWTH_DEFAULT.web
  const cgMktFactory = SERVICES_CONNECTED_GROWTH_DEFAULT.marketing
  const cgWebRaw = data.connectedGrowthByCategory?.web ?? cgWebFactory
  const cgMktRaw = data.connectedGrowthByCategory?.marketing ?? cgMktFactory

  const localizeConnectedBlock = (
    raw: typeof cgWebRaw,
    factory: typeof cgWebFactory,
    ind: { eyebrow: string; title: string; text: string; nodes: Array<{ title: string; subtitle: string }> },
  ) => ({
    eyebrow: pickLocalized(raw.eyebrow, factory.eyebrow, ind.eyebrow),
    title: pickLocalized(raw.title, factory.title, ind.title),
    text: pickLocalized(raw.text, factory.text, ind.text),
    nodes: (raw.nodes ?? factory.nodes).map((node, i) => {
      const fNode = factory.nodes[i]
      const iNode = ind.nodes[i]
      if (!fNode || !iNode) return node
      return {
        title: pickLocalized(node.title, fNode.title, iNode.title),
        subtitle: pickLocalized(node.subtitle, fNode.subtitle, iNode.subtitle),
      }
    }),
  })

  const webStepsIn = [
    {
      title: 'Riset & Perencanaan',
      description: 'Memetakan tujuan bisnis, kebutuhan calon pembeli, dan susunan halaman atau fitur sistem yang dibutuhkan',
      tags: ['Riset Kebutuhan', 'Peta Alur'],
    },
    {
      title: 'Desain Tampilan',
      description: 'Menyusun tampilan bersih dan profesional yang meyakinkan pengunjung mengambil tindakan',
      tags: ['Desain Visual', 'Tata Letak'],
    },
    {
      title: 'Koding Website & Fitur',
      description: 'Membangun website atau sistem aplikasi lewat koding kustom yang cepat, aman, dan rapi di HP maupun laptop',
      tags: ['Custom Coding', 'Ramah HP'],
    },
    {
      title: 'Hosting, Publish & Buku Panduan',
      description: 'Penyiapan domain, hosting & HTTPS hingga website resmi online, disertai buku panduan lengkap untuk tim Anda',
      tags: ['Hosting & Publish', 'Buku Panduan'],
    },
  ]

  const mktStepsIn = [
    {
      title: 'Cek Akun & Pelacak Iklan',
      description: 'Memeriksa riwayat iklan sebelumnya, kebocoran anggaran, serta akurasi Meta Pixel & GA4',
      tags: ['Audit Iklan', 'Cek Pelacak'],
    },
    {
      title: 'Riset Audiens & Struktur Iklan',
      description: 'Menentukan segmen target pembeli, penawaran iklan, serta pembagian anggaran per kampanye',
      tags: ['Riset Audiens', 'Struktur Kampanye'],
    },
    {
      title: 'Tayang Iklan & Uji Target',
      description: 'Meluncurkan kampanye terstruktur di Meta Ads, Google Ads, atau TikTok Ads dengan pengujian penargetan',
      tags: ['Setup Iklan', 'Uji Target'],
    },
    {
      title: 'Optimasi Anggaran & Laporan',
      description: 'Menggeser anggaran ke iklan yang paling menghasilkan, menjangkau ulang calon pembeli, dan mengirim laporan jelas',
      tags: ['Optimasi Biaya', 'Laporan Jelas'],
    },
  ]

  const localizeProcessSteps = (
    rawSteps: typeof SERVICES_PROCESS_DEFAULT.web,
    factorySteps: typeof SERVICES_PROCESS_DEFAULT.web,
    indSteps: typeof webStepsIn,
  ) =>
    rawSteps.map((step, i) => {
      const f = factorySteps[i]
      const ind = indSteps[i]
      if (!f || !ind) return step
      return {
        ...step,
        title: pickLocalized(step.title, f.title, ind.title),
        description: pickLocalized(step.description, f.description, ind.description),
        tags: sameStringList(step.tags, f.tags) ? ind.tags : step.tags,
      }
    })

  const rawProof = data.portfolioProof?.title ? data.portfolioProof : SERVICES_PORTFOLIO_PROOF_DEFAULT

  return stripPeriodsInData({
    ...data,
    hero: {
      eyebrow: pickLocalized(data.hero?.eyebrow, [SERVICES_OVERVIEW.hero.eyebrow, 'OUR SERVICES'], 'LAYANAN KAMI'),
      title: pickLocalized(
        data.hero?.title,
        [SERVICES_OVERVIEW.hero.title, 'Strategy, creative, and performance built for growth'],
        'Pembuatan Website & Pengelolaan Iklan Berbayar',
      ),
      text: pickLocalized(
        data.hero?.text,
        SERVICES_OVERVIEW.hero.text,
        'Website custom coding mulai dari landing page hingga sistem bisnis seperti ERP, serta iklan berbayar terarah sesuai anggaran Anda',
      ),
    },
    offerings: data.offerings.map((off) => {
      if (off.eyebrow.toUpperCase().includes('WEB')) {
        return {
          ...off,
          eyebrow: pickLocalized(off.eyebrow, factoryWebOff.eyebrow, 'PEMBUATAN WEBSITE'),
          title: pickLocalized(off.title, factoryWebOff.title, webInDefaults.title),
          description: pickLocalized(off.description, factoryWebOff.description, webInDefaults.description),
          features: sameStringList(off.features, factoryWebOff.features) ? webInDefaults.features : off.features,
        }
      }
      if (off.eyebrow.toUpperCase().includes('MARKETING')) {
        return {
          ...off,
          eyebrow: pickLocalized(off.eyebrow, factoryMktOff.eyebrow, 'IKLAN BERBAYAR'),
          title: pickLocalized(off.title, factoryMktOff.title, mktInDefaults.title),
          description: pickLocalized(off.description, factoryMktOff.description, mktInDefaults.description),
          features: sameStringList(off.features, factoryMktOff.features) ? mktInDefaults.features : off.features,
        }
      }
      return off
    }),
    connectedGrowthByCategory: {
      web: localizeConnectedBlock(cgWebRaw, cgWebFactory, {
        eyebrow: 'SISTEM WEBSITE TERPADU',
        title: 'Desain rapi, koding bersih, dan siap mendatangkan pelanggan',
        text: 'Setiap halaman dibuat dengan koding kustom agar loading cepat, nyaman diakses di HP, dan mampu mendukung kebutuhan sederhana hingga sistem seperti ERP',
        nodes: [
          { title: 'PERENCANAAN', subtitle: 'Susunan halaman & alur bisnis yang jelas' },
          { title: 'KODING KUSTOM', subtitle: 'Landing page hingga sistem aplikasi web/ERP' },
          { title: 'SIAP BERKEMBANG', subtitle: 'Mudah dikelola & siap dihubungkan iklan' },
        ],
      }),
      marketing: localizeConnectedBlock(cgMktRaw, cgMktFactory, {
        eyebrow: 'SISTEM IKLAN BERBAYAR',
        title: 'Riset audiens, pengaturan iklan, dan optimasi anggaran berjalan bersama',
        text: 'Fokus murni kami adalah mengelola iklan berbayar secara terstruktur — mulai dari pembacaan target pasar, pelacakan hasil yang akurat, hingga optimasi biaya agar prospek terus bertambah',
        nodes: [
          { title: 'RISET & PELACAK', subtitle: 'Target pembeli & pasang Pixel/GA4' },
          { title: 'KELOLA IKLAN', subtitle: 'Pengaturan Meta Ads & Google Ads' },
          { title: 'OPTIMASI HASIL', subtitle: 'Prospek naik & biaya lebih hemat' },
        ],
      }),
    },
    processByCategory: {
      web: localizeProcessSteps(
        data.processByCategory?.web ?? SERVICES_PROCESS_DEFAULT.web,
        SERVICES_PROCESS_DEFAULT.web,
        webStepsIn,
      ),
      marketing: localizeProcessSteps(
        data.processByCategory?.marketing ?? SERVICES_PROCESS_DEFAULT.marketing,
        SERVICES_PROCESS_DEFAULT.marketing,
        mktStepsIn,
      ),
    },
    plansByCategory: {
      web: (data.plansByCategory?.web ?? []).map((plan) => {
        const key = plan.name.trim().toUpperCase()
        const patch = WEB_PLANS_IN[key]
        const factory = SERVICES_PLANS_DEFAULT.web.find((p) => p.name.toUpperCase() === key)
        if (!patch || !factory) return plan
        return {
          ...plan,
          ...(patch.highlightBadge
            ? {
                highlightBadge: pickLocalized(
                  plan.highlightBadge,
                  [factory.highlightBadge ?? '', 'PAKET 3'],
                  patch.highlightBadge,
                ),
              }
            : {}),
          cadence: pickLocalized(plan.cadence, factory.cadence, patch.cadence ?? plan.cadence),
          summary: pickLocalized(plan.summary, factory.summary, patch.summary ?? plan.summary),
          techBadge: patch.techBadge
            ? pickLocalized(plan.techBadge, factory.techBadge ?? '', patch.techBadge)
            : plan.techBadge,
          featuresHeading: patch.featuresHeading
            ? pickLocalized(plan.featuresHeading, factory.featuresHeading ?? '', patch.featuresHeading)
            : plan.featuresHeading,
          features:
            patch.features && sameStringList(plan.features, factory.features) ? patch.features : plan.features,
        }
      }),
      marketing: (data.plansByCategory?.marketing ?? []).map((plan) => {
        const key = plan.name.trim()
        const patch = MARKETING_PLANS_IN[key]
        const factory = SERVICES_PLANS_DEFAULT.marketing.find((p) => p.name === key)
        if (!patch || !factory) return plan
        return {
          ...plan,
          cadence: pickLocalized(plan.cadence, factory.cadence, patch.cadence ?? plan.cadence),
          summary: pickLocalized(plan.summary, factory.summary, patch.summary ?? plan.summary),
          features:
            patch.features && sameStringList(plan.features, factory.features) ? patch.features : plan.features,
        }
      }),
    },
    planHighlightsByCategory: {
      web: (data.planHighlightsByCategory?.web ?? SERVICES_PLAN_HIGHLIGHTS_DEFAULT.web).map((hl, i) => {
        const factory = SERVICES_PLAN_HIGHLIGHTS_DEFAULT.web[i]
        const ind = WEB_HIGHLIGHTS_IN[i]
        if (!factory || !ind) return hl
        return {
          ...hl,
          title: pickLocalized(hl.title, factory.title, ind.title),
          subtitle: pickLocalized(hl.subtitle, factory.subtitle, ind.subtitle),
        }
      }),
      marketing: data.planHighlightsByCategory?.marketing ?? [],
    },
    planDisclaimerByCategory: {
      web:
        data.planDisclaimerByCategory?.web &&
        !data.planDisclaimerByCategory.web.toLowerCase().includes('prices already include all services') &&
        !data.planDisclaimerByCategory.web.toLowerCase().includes('harga sudah termasuk seluruh layanan')
          ? data.planDisclaimerByCategory.web
          : '',
      marketing: data.planDisclaimerByCategory?.marketing ?? '',
    },
    portfolioProof: {
      eyebrow: pickLocalized(rawProof.eyebrow, SERVICES_PORTFOLIO_PROOF_DEFAULT.eyebrow, 'BUKTI PORTOFOLIO'),
      title: pickLocalized(
        rawProof.title,
        SERVICES_PORTFOLIO_PROOF_DEFAULT.title,
        'Ingin melihat penerapan proses ini pada proyek nyata?',
      ),
      ctaLabel: pickLocalized(rawProof.ctaLabel, SERVICES_PORTFOLIO_PROOF_DEFAULT.ctaLabel, 'LIHAT PORTOFOLIO'),
    },
    ctaTitle: pickLocalized(
      data.ctaTitle,
      SERVICES_OVERVIEW.ctaTitle,
      'Mari rancang jalur pertumbuhan yang lebih cerdas',
    ),
  })
}

export function localizeAboutData(data: AboutData, lang: SiteLang): AboutData {
  if (lang === 'ENG') return stripPeriodsInData(data)

  const philInItems = [
    {
      title: 'Eksekusi Profesional',
      description:
        'Tim ahli yang mengerjakan perencanaan, pembuatan website, konten kreatif, dan iklan digital dengan standar kualitas yang terjaga',
    },
    {
      title: 'Integritas & Transparansi',
      description:
        'Laporan angka yang jujur, dapat dipantau secara langsung, serta pengelolaan biaya yang jelas berlandaskan rasa saling percaya',
    },
    {
      title: 'Layanan Terbaik',
      description:
        'Komunikasi yang cepat tanggap, solusi digital yang disesuaikan kebutuhan bisnis Anda, serta pendampingan jangka panjang',
    },
  ]

  const capHeading = data.capabilitiesHeading ?? {
    eyebrow: 'OUR CAPABILITIES',
    title: 'Strategy through execution',
  }

  return stripPeriodsInData({
    ...data,
    hero: {
      eyebrow: pickLocalized(data.hero?.eyebrow, [ABOUT_DATA.hero.eyebrow, 'ABOUT DEXS DIGITAL'], 'TENTANG DEXS'),
      title: pickLocalized(
        data.hero?.title,
        [ABOUT_DATA.hero.title, 'Built on strategy. Driven by measurable growth', 'Built on strategy. Driven by purpose'],
        'Berawal dari rencana yang tepat\nFokus pada hasil nyata',
      ),
      text: pickLocalized(
        data.hero?.text,
        ABOUT_DATA.hero.text,
        'Kami adalah agensi Digital Marketing, Website & Kreatif yang membantu brand bertumbuh melalui perencanaan matang, konten menarik, dan iklan berbasis data',
      ),
    },
    whoWeAre: {
      eyebrow: pickLocalized(data.whoWeAre?.eyebrow, ABOUT_DATA.whoWeAre.eyebrow, 'SIAPA KAMI'),
      title: pickLocalized(
        data.whoWeAre?.title,
        ABOUT_DATA.whoWeAre.title,
        'Satu layanan terpadu yang fokus melampaui sekadar jumlah klik',
      ),
      text: pickLocalized(
        data.whoWeAre?.text,
        ABOUT_DATA.whoWeAre.text,
        'Didukung tim khusus di bidang iklan digital, konten kreatif, penulisan penawaran, dan pembuatan website, kami fokus membantu Anda meraih calon pembeli potensial dan pertumbuhan usaha jangka panjang',
      ),
    },
    mission: {
      eyebrow: pickLocalized(data.mission?.eyebrow, ABOUT_DATA.mission.eyebrow, 'MISI KAMI'),
      title: pickLocalized(
        data.mission?.title,
        ABOUT_DATA.mission.title,
        'Rencana yang tepat membuat biaya iklan berkembang menjadi aset bisnis',
      ),
      text: pickLocalized(
        data.mission?.text,
        ABOUT_DATA.mission.text,
        'Tanpa perencanaan yang jelas, biaya iklan mudah membengkak dan tidak efisien. Kami menyatukan perencanaan, materi iklan yang tepat sasaran, dan pengelolaan kampanye dalam satu sistem agar calon pembeli meningkat & biaya iklan lebih hemat',
      ),
    },
    philosophy: {
      eyebrow: pickLocalized(data.philosophy?.eyebrow, OFFICIAL_ABOUT_PHILOSOPHY.eyebrow, 'FILOSOFI KAMI'),
      title: pickLocalized(
        data.philosophy?.title,
        OFFICIAL_ABOUT_PHILOSOPHY.title,
        'Profesional, Berintegritas, dan Layanan Terbaik',
      ),
      items: (data.philosophy?.items ?? OFFICIAL_ABOUT_PHILOSOPHY.items).map((item, i) => {
        const f = OFFICIAL_ABOUT_PHILOSOPHY.items[i]
        const ind = philInItems[i]
        if (!f || !ind) return item
        return {
          ...item,
          title: pickLocalized(item.title, f.title, ind.title),
          description: pickLocalized(item.description, f.description ?? '', ind.description),
        }
      }),
    },
    capabilitiesHeading: {
      eyebrow: pickLocalized(capHeading.eyebrow, 'OUR CAPABILITIES', 'KEAHLIAN KAMI'),
      title: pickLocalized(capHeading.title, 'Strategy through execution', 'Dari perencanaan hingga siap tayang'),
    },
  })
}

export function localizeContactData(data: ContactData, lang: SiteLang): ContactData {
  if (lang === 'ENG') return stripPeriodsInData(data)
  return stripPeriodsInData({
    ...data,
    hero: {
      eyebrow: pickLocalized(data.hero?.eyebrow, CONTACT_DATA.hero.eyebrow, 'KONTAK'),
      title: pickLocalized(data.hero?.title, CONTACT_DATA.hero.title, 'Mari diskusikan langkah berikutnya'),
      text: pickLocalized(
        data.hero?.text,
        CONTACT_DATA.hero.text,
        'Ceritakan kebutuhan bisnis, tujuan utama, serta tantangan yang ingin Anda selesaikan bersama tim kami',
      ),
    },
    side: {
      ...data.side,
      heading: pickLocalized(data.side?.heading, CONTACT_DATA.side.heading, 'Mulai diskusi'),
      description: pickLocalized(
        data.side?.description,
        CONTACT_DATA.side.description,
        'Bagikan sedikit konteks agar kami dapat menyiapkan saran dan langkah awal yang paling relevan',
      ),
      inquiriesLabel: pickLocalized(data.side?.inquiriesLabel, CONTACT_DATA.side.inquiriesLabel, 'PERTANYAAN UMUM'),
      responseLabel: pickLocalized(data.side?.responseLabel, CONTACT_DATA.side.responseLabel, 'WAKTU RESPON'),
      responseTime: pickLocalized(data.side?.responseTime, CONTACT_DATA.side.responseTime, 'Dalam 1x24 jam'),
    },
  })
}

export function localizeWorkPageData(data: WorkPageData, lang: SiteLang): WorkPageData {
  if (lang === 'ENG') return stripPeriodsInData(data)
  return stripPeriodsInData({
    hero: {
      eyebrow: pickLocalized(data.hero?.eyebrow, WORK_PAGE_DEFAULT.hero.eyebrow, 'PORTOFOLIO KAMI'),
      title: pickLocalized(data.hero?.title, WORK_PAGE_DEFAULT.hero.title, 'Setiap karya dibuat untuk hasil nyata'),
      text: pickLocalized(
        data.hero?.text,
        WORK_PAGE_DEFAULT.hero.text,
        'Website siap pakai dan kampanye iklan terarah untuk membantu menarik lebih banyak pelanggan',
      ),
    },
    ctaTitle: pickLocalized(
      data.ctaTitle,
      WORK_PAGE_DEFAULT.ctaTitle,
      'Keunggulan digital Anda berikutnya dimulai di sini',
    ),
  })
}

export function localizeInsightsPageData(data: InsightsPageData, lang: SiteLang): InsightsPageData {
  if (lang === 'ENG') return stripPeriodsInData(data)
  return stripPeriodsInData({
    hero: {
      eyebrow: pickLocalized(data.hero?.eyebrow, INSIGHTS_PAGE_DEFAULT.hero.eyebrow, 'INSIGHT'),
      title: pickLocalized(data.hero?.title, INSIGHTS_PAGE_DEFAULT.hero.title, 'Tips & wawasan bisnis digital'),
      text: pickLocalized(
        data.hero?.text,
        INSIGHTS_PAGE_DEFAULT.hero.text,
        'Panduan praktis seputar website, iklan berbayar, dan cara membantu pengunjung lebih yakin membeli',
      ),
    },
    ctaTitle: pickLocalized(
      data.ctaTitle,
      INSIGHTS_PAGE_DEFAULT.ctaTitle,
      'Langkah yang tepat membawa pertumbuhan usaha yang lebih baik',
    ),
  })
}

const PROJECT_TRANSLATIONS_IN: Record<
  string,
  Partial<Pick<Project, 'scopeLabel' | 'overviewTitle' | 'overview' | 'timeline' | 'services' | 'clientName' | 'industry' | 'metrics'>>
> = {
  'dexs-digital-platform': {
    clientName: 'Dexs Digital (Produk Internal)',
    industry: 'Agensi Pertumbuhan Digital',
    services: 'Arsitektur Web, Sistem UI/UX, Ruang Kerja Konten, SEO Teknis',
    scopeLabel: 'Platform Agensi & Ruang Kerja Admin',
    overviewTitle: 'Membangun website agensi yang efektif menarik klien dan mudah dikelola dari Admin',
    timeline: 'Dibangun Internal · Tayang Penuh',
    overview:
      'Kami merancang dan mengkodekan platform utama Dexs Digital dari nol — menggabungkan struktur penyampaian penawaran yang jelas, showcase studi kasus interaktif, serta ruang kerja Admin mandiri dengan optimasi gambar WebP otomatis',
    metrics: [
      {
        label: 'Kontrol Pengelolaan Mandiri',
        value: '100% Bisa Diedit',
        detail: 'Ubah isi halaman, studi kasus portofolio, artikel insight, layanan, dan pengaturan langsung dari dashboard Admin',
      },
      {
        label: 'Kecepatan & Optimasi Gambar',
        value: '< 70 KB WebP',
        detail: 'Kompresi otomatis gambar portofolio ke format WebP ringan serta pratinjau Open Graph 1200×630 siap bagikan',
      },
      {
        label: 'Fleksibilitas Penayangan',
        value: 'Build Dual-Base',
        detail: 'Satu codebase terstruktur yang berjalan mulus baik di domain utama maupun jalur pratinjau subpath',
      },
    ],
  },
  'karyaflow-workspace': {
    clientName: 'KaryaFlow Software (Konsep)',
    industry: 'Software B2B',
    services: 'Aplikasi Web Full-Stack, Sistem Desain, Arsitektur Database',
    scopeLabel: 'Aplikasi Web Full-Stack',
    overviewTitle: 'Dirancang agar tim dan klien berkolaborasi rapi tanpa spreadsheet terpisah',
    timeline: '8 Minggu · Studi Kasus Konsep',
    overview:
      'KaryaFlow menggantikan berkas kerja yang tercecer di chat dan email sehingga tim dapat memantau progres proyek, persetujuan, dan penagihan dalam satu ruang kerja terpusat',
    metrics: [
      {
        label: 'Waktu onboarding klien',
        value: '3x Lebih Cepat',
        detail: 'Penyiapan ruang kerja terpandu hingga papan proyek klien siap digunakan',
      },
      {
        label: 'Target skor kecepatan mobile',
        value: '99/100',
        detail: 'Akses ringan dan responsif baik di layar HP maupun laptop',
      },
      {
        label: 'Pembaruan konten oleh tim internal',
        value: '100% Mandiri',
        detail: 'Kelola halaman dan materi kerja tanpa perlu menyentuh kode',
      },
    ],
  },
  'aurelia-botanicals-scale': {
    clientName: 'Aurelia Botanicals (Konsep)',
    industry: 'Perawatan Kulit & Kecantikan D2C',
    services: 'Meta Ads, TikTok Ads, Optimasi Funnel, Pelacakan Server-Side',
    scopeLabel: 'Iklan Berbayar & Funnel',
    overviewTitle: 'Menyelaraskan materi kreatif iklan media sosial langsung dengan halaman konversi',
    timeline: '12 Minggu · Studi Kasus Konsep',
    overview:
      'Menghubungkan setiap angle iklan Meta dan TikTok ke halaman penawaran produk khusus membantu calon pembeli bergerak mulus dari tahap penemuan hingga transaksi',
    metrics: [
      {
        label: 'Target imbal hasil kampanye gabungan',
        value: '4.1x ROAS',
        detail: 'Pengembalian iklan stabil di kampanye audiens baru maupun retargeting',
      },
      {
        label: 'Efisiensi biaya per pembelian',
        value: '-32% CPA',
        detail: 'Biaya akuisisi lebih hemat lewat halaman penawaran yang cepat dibuka',
      },
      {
        label: 'Keselarasan iklan & halaman tujuan',
        value: '2.4x CTR',
        detail: 'Pesan promosi yang konsisten sejak dari iklan media sosial sampai checkout',
      },
    ],
  },
}

const SECTION_HEADING_IN: Record<string, { label: string; heading: string; summary: string; text: string }> = {
  'UI & UX Design': {
    label: '03 / DESAIN',
    heading: 'Desain UI & UX',
    summary: 'Alur pengguna bersih & tampilan visual tajam',
    text: 'Merancang antarmuka modern yang membuat pengunjung langsung memahami penawaran Anda dan nyaman menghubungi bisnis Anda dari perangkat apa pun',
  },
  Development: {
    label: '04 / PENGEMBANGAN',
    heading: 'Pengembangan Web',
    summary: 'Build cepat & mudah diperbarui dari admin',
    text: 'Mengubah desain menjadi website responsif berkecepatan tinggi yang mudah diperbarui oleh tim internal Anda kapan saja tanpa menyentuh kode',
  },
  'Testing & Deploy': {
    label: '05 / PELUNCURAN',
    heading: 'Pengujian & Peluncuran',
    summary: 'QA lintas perangkat & rilis live aman',
    text: 'Memeriksa setiap tombol, formulir, dan tampilan seluler secara menyeluruh sebelum peluncuran publik dengan keamanan HTTPS aktif',
  },
  'Documentation & User Manual': {
    label: '06 / SERAH TERIMA',
    heading: 'Dokumentasi & Panduan Tim',
    summary: 'Buku panduan visual untuk tim Anda',
    text: 'Setiap proyek ditutup dengan dokumentasi jelas dan Panduan Pengguna visual agar tim Anda dapat mengelola konten secara mandiri',
  },
}

export function localizeProject<T extends Project>(project: T, lang: SiteLang): T {
  if (lang === 'ENG') return stripPeriodsInData(project)
  const mapped = PROJECT_TRANSLATIONS_IN[project.slug]
  if (!mapped) return stripPeriodsInData(project)
  return stripPeriodsInData({
    ...project,
    ...mapped,
  })
}

export function localizeProjectDetail(detail: ProjectDetail, lang: SiteLang): ProjectDetail {
  if (lang === 'ENG') return stripPeriodsInData(detail)
  const base = localizeProject(detail, lang)
  const localizeSection = (sec: CaseStudySection): CaseStudySection => {
    const mapped = SECTION_HEADING_IN[sec.heading]
    if (!mapped) return sec
    return {
      ...sec,
      sectionLabel: mapped.label,
      heading: mapped.heading,
      shortSummary: mapped.summary,
      text: mapped.text,
    }
  }
  return stripPeriodsInData({
    ...base,
    sections: detail.sections.map(localizeSection),
    related: detail.related.map((rel) => localizeProject(rel, lang)),
  })
}

const INSIGHT_TRANSLATIONS_IN: Record<string, { title: string; excerpt: string; category?: string }> = {
  'website-beyond-brochure': {
    title: 'Mengapa Website Anda Lebih dari Sekadar Brosur Digital',
    excerpt: 'Peran strategis website dalam membangun kredibilitas, menjaring permintaan, dan menumbuhkan bisnis',
  },
  'landing-pages-convert': {
    title: 'Apa yang Membuat Sebuah Landing Page Mampu Menghasilkan Konversi?',
    excerpt: 'Tinjauan praktis seputar kejelasan pesan, hierarki informasi, relevansi, dan momentum aksi',
  },
  'paid-advertising-metrics': {
    title: 'Memahami Metrik Penting di Balik Iklan Berbayar',
    excerpt: 'Cara menghubungkan angka performa kampanye dengan hasil bisnis komersial yang nyata',
  },
  'design-and-performance': {
    title: 'Mengapa Desain dan Performa Harus Berjalan Beriringan',
    excerpt: 'Antarmuka yang menarik baru bernilai bisnis ketika memudahkan audiens mengambil keputusan',
  },
  'website-growth-mistakes': {
    title: 'Kesalahan Website yang Sering Menghambat Pertumbuhan Bisnis',
    excerpt: 'Lima persoalan yang mudah dihindari namun kerap melemahkan kredibilitas dan konversi digital',
  },
}

const PROTOTYPE_BLOCKS_IN: Record<string, string> = {
  lead: 'Website bisnis bukan sekadar media informasi statis. Di sanalah positioning menjadi nyata, kepercayaan dinilai oleh calon klien, dan minat berubah menjadi aksi.',
  'h-role': 'Mulai dari perannya bagi bisnis, bukan sekadar jumlah halaman.',
  'p-role':
    'Sebelum membahas tata letak atau teknologi, tentukan terlebih dahulu peran website bagi bisnis dan audiens Anda. Tujuan inilah yang semestinya menuntun setiap keputusan — dari arsitektur informasi hingga pengukuran hasil.',
  'h-clarity': 'Kejelasan pesan adalah keunggulan performa.',
  'p-clarity':
    'Pengunjung harus cepat memahami apa yang Anda tawarkan, mengapa hal itu relevan, dan apa langkah selanjutnya. Desain yang kuat tidak menambah kerumitan; ia menciptakan keteraturan dan mempermudah keputusan penting.',
  'q-intent': '“Pengalaman digital berkinerja tinggi menyelaraskan tujuan bisnis dengan kebutuhan audiens secara presisi.”',
  'h-evidence': 'Hubungkan pengalaman pengguna dengan bukti data.',
  'p-evidence':
    'Analitik, perilaku pengguna, konteks kampanye, serta data komersial harus menjadi dasar penyempurnaan berkelanjutan. Peluncuran bukanlah garis akhir pekerjaan — melainkan awal dari keputusan berbasis data yang lebih tajam.',
}

const INSIGHT_CATEGORY_IN: Record<string, string> = {
  'Digital Strategy': 'Strategi Digital',
  'Conversion Optimization': 'Optimasi Konversi',
  'Performance Marketing': 'Iklan Berbayar',
  'Website & UX': 'Website & UX',
  'Business & Technology': 'Bisnis & Teknologi',
}

const INSIGHT_MONTH_IN: Array<[RegExp, string]> = [
  [/\bJanuary\b/gi, 'Januari'],
  [/\bFebruary\b/gi, 'Februari'],
  [/\bMarch\b/gi, 'Maret'],
  [/\bApril\b/gi, 'April'],
  [/\bMay\b/gi, 'Mei'],
  [/\bJune\b/gi, 'Juni'],
  [/\bJuly\b/gi, 'Juli'],
  [/\bAugust\b/gi, 'Agustus'],
  [/\bSeptember\b/gi, 'September'],
  [/\bOctober\b/gi, 'Oktober'],
  [/\bNovember\b/gi, 'November'],
  [/\bDecember\b/gi, 'Desember'],
]

export function localizeInsightCategory(category: string, lang: SiteLang): string {
  if (lang === 'ENG') return category
  return INSIGHT_CATEGORY_IN[category.trim()] ?? category
}

export function localizeInsightDate(dateStr: string, lang: SiteLang): string {
  if (lang === 'ENG' || !dateStr) return dateStr
  let out = dateStr
  for (const [pattern, replacement] of INSIGHT_MONTH_IN) {
    out = out.replace(pattern, replacement)
  }
  return out
}

export function localizeReadTimeLabel(readTime: string, lang: SiteLang): string {
  if (lang === 'ENG') return readTime
  return readTime.replace(/min\s*read/i, 'menit baca')
}

export function localizeInsightArticle<T extends InsightArticle>(article: T, lang: SiteLang): T {
  if (lang === 'ENG') return stripPeriodsInData(article)
  const mapped = INSIGHT_TRANSLATIONS_IN[article.slug]
  return stripPeriodsInData({
    ...article,
    ...(mapped ?? {}),
    date: localizeInsightDate(article.date, lang),
    readTime: article.readTime ? localizeReadTimeLabel(article.readTime, lang) : article.readTime,
  })
}

export function localizeInsightDetail(detail: InsightDetail, lang: SiteLang): InsightDetail {
  if (lang === 'ENG') return stripPeriodsInData(detail)
  const base = localizeInsightArticle(detail, lang)
  const blocks: ContentBlock[] = detail.bodyBlocks.map((b) =>
    PROTOTYPE_BLOCKS_IN[b.id] ? { ...b, text: PROTOTYPE_BLOCKS_IN[b.id] } : b,
  )
  const isPrototypeContent =
    detail.bodyBlocks.length > 0 &&
    detail.bodyBlocks.every((b) => Boolean(PROTOTYPE_BLOCKS_IN[b.id]))
  return stripPeriodsInData({
    ...base,
    contentHtml: isPrototypeContent ? undefined : detail.contentHtml,
    bodyBlocks: blocks,
    related: detail.related.map((r) => localizeInsightArticle(r, lang)),
  })
}
