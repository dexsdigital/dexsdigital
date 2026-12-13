import type {
  ClientLogoItem,
  HomeBriefSectionCopy,
  HomeData,
  HomePillarItem,
  HomeTestimonialItem,
  ServiceConnectedGrowthBlock,
  ServiceDeliveryStep,
  ServicePlanHighlight,
  ServicePlanItem,
  ServicesOverviewData,
} from '@/types'

export const HOME_PILLARS_DEFAULT: HomePillarItem[] = [
  {
    id: 'meta-ads',
    tabLabel: 'META ADS',
    title: 'META ADS',
    description: 'Creative-led acquisition campaigns across Instagram & Facebook built for qualified demand',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'google-ads',
    tabLabel: 'GOOGLE ADS',
    title: 'GOOGLE ADS',
    description: 'High-intent search and display capture structured around unit economics',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'commercial-paid',
    tabLabel: 'COMMERCIAL PAID',
    title: 'COMMERCIAL PAID',
    description:
      'Marketplace & e-commerce ad management across Shopee Ads, Tokopedia Ads, TikTok Shop Ads, and similar platforms to boost product traffic and online store sales',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'web-development',
    tabLabel: 'WEB DEVELOPMENT',
    title: 'WEB DEVELOPMENT',
    description: 'Custom high-converting websites and web apps built for speed, clarity, and ownership',
    to: '/services#web-development',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'seo-geo',
    tabLabel: 'SEO/GEO',
    title: 'SEO/GEO',
    description: 'Organic search and AI answer engine visibility backed by clean technical architecture',
    to: '/services#web-development',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'ads-creative',
    tabLabel: 'ADS CREATIVE',
    title: 'ADS CREATIVE',
    description: 'Conversion-focused static, carousel, and short-form video hooks tested to scale winning angles',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
]

export const HOME_TESTIMONIALS_DEFAULT: HomeTestimonialItem[] = [
  {
    eyebrow: 'ABOUT DEXS',
    heading: 'DEXS DIGITAL',
    quote:
      'Dexs Digital is a Digital Marketing, Web & Creative Agency uniting strategy, creative content, web engineering, and data-driven advertising into one integrated system focused on qualified leads and measurable growth',
    author: 'INTEGRATED GROWTH SYSTEM',
    role: 'Strategy · Creative · Web · Paid Ads',
  },
]

export const HOME_BRIEF_DEFAULT: HomeBriefSectionCopy = {
  eyebrow: 'SIGN UP TO OUR',
  heading: 'DIGITAL BRIEF',
  boxTitle: 'DIRECTIONS FOR USE',
  boxBody:
    'Stay sharp on web performance, conversion UX, and paid growth tactics built for modern businesses',
  highlightText:
    'Every issue delivers practical digital strategy, case breakdowns, and tech notes straight from the Dexs team — zero spam',
  emailPlaceholder: 'YOUR EMAIL',
  buttonLabel: 'SUBSCRIBE',
}

export const HOME_APPROACH_HIGHLIGHTS_DEFAULT: Array<{ title: string; description: string }> = [
  {
    title: 'Strategy First',
    description: 'Every engagement begins with commercial goals and clear buyer positioning',
  },
  {
    title: 'Built for Speed & UX',
    description: 'Modern, lightweight digital experiences crafted to convert across every screen',
  },
  {
    title: 'Within 1x24 Hours Reply',
    description: 'Direct communication, structured milestones, and transparent reporting',
  },
]

export const HOME_SELECTED_WORK_DEFAULT: NonNullable<HomeData['selectedWork']> = {
  eyebrow: 'SELECTED WORK',
  title: 'Good work speaks through results',
}

/**
 * Default client logos shown in Admin & Homepage.
 * The first 8 logos (active: true) match the running client marquee on https://dexsdigital.com/.
 * The remaining 45 local logos stay ready in Admin (active: false) for one-click activation.
 */
export const HOME_CLIENT_LOGOS_DEFAULT: ClientLogoItem[] = [
  // Active (8) — tampil di running marquee https://dexsdigital.com/
  { id: 'bahari-outbound', name: 'Bahari Outbound & Event', logoUrl: '/media/clients/bahari-outbound.webp', active: true },
  { id: 'estetikos', name: 'Estetikos', logoUrl: '/media/clients/estetikos.webp', active: true },
  { id: 'nsi', name: 'Nadira Sejahtera Indonesia (NSI)', logoUrl: '/media/clients/nsi.webp', active: true },
  { id: 'ar-rohmat', name: 'Masjid Ar-Rohmat Modernhill', logoUrl: '/media/clients/ar-rohmat.webp', active: true, framed: true },
  { id: 'naratama', name: 'Naratama', logoUrl: '/media/clients/naratama.webp', active: true },
  { id: 'mastah-properti', name: 'Mastah Properti', logoUrl: '/media/clients/mastah-properti.webp', active: true },
  { id: 'dahlia-group', name: 'Dahlia Group', logoUrl: '/media/clients/dahlia-group.webp', active: true },
  { id: 'agp', name: 'PT Alexandra Garmindo Perkasa (AGP)', logoUrl: '/media/clients/agp.webp', active: true },
  // Inactive (45) — tersedia di Admin untuk dinyalakan kapan saja
  { id: 'saudagar-properti', name: 'PT Saudagar Property Syariah', logoUrl: '/media/clients/saudagar-properti.webp', active: false },
  { id: 'muco', name: 'PT Maju Usaha Kolaborasi (muco)', logoUrl: '/media/clients/muco.webp', active: false },
  { id: 'baja-sumber-rezeki', name: 'PT Baja Sumber Rezeki', logoUrl: '/media/clients/baja-sumber-rezeki.webp', active: false },
  { id: 'tasnim-garden', name: 'Tasnim Garden', logoUrl: '/media/clients/tasnim-garden.webp', active: false },
  { id: 'tiga-cipta-estetika', name: 'PT Tiga Cipta Estetika', logoUrl: '/media/clients/tiga-cipta-estetika.webp', active: false },
  { id: 'cdi-facility', name: 'CDI Facility Services', logoUrl: '/media/clients/cdi-facility.webp', active: false },
  { id: 'organik-inti', name: 'PT Organik Inti Indonesia', logoUrl: '/media/clients/organik-inti.webp', active: false },
  { id: 'punakawan', name: 'Punakawan Build', logoUrl: '/media/clients/punakawan.webp', active: false },
  { id: 'dinar-multi-gemilang', name: 'PT Dinar Multi Gemilang', logoUrl: '/media/clients/dinar-multi-gemilang.webp', active: false },
  { id: 'berkah-amanah', name: 'CV Berkah Amanah', logoUrl: '/media/clients/berkah-amanah.webp', active: false },
  { id: 'pawon-arep', name: 'Pawon Arep', logoUrl: '/media/clients/pawon-arep.webp', active: false },
  { id: 'talaga-hijau', name: 'Talaga Hijau Cianjur', logoUrl: '/media/clients/talaga-hijau.webp', active: false },
  { id: 'enzo-room', name: 'Enzo Room', logoUrl: '/media/clients/enzo-room.webp', active: false },
  { id: 'azkail', name: 'Azkail', logoUrl: '/media/clients/azkail.webp', active: false },
  { id: 'zona-fried-chicken', name: 'Zona Fried Chicken', logoUrl: '/media/clients/zona-fried-chicken.webp', active: false },
  { id: 'sa-ta-ra', name: 'Sa Ta Ra', logoUrl: '/media/clients/sa-ta-ra.webp', active: false },
  { id: 'saudi-rental-mobil', name: 'SRM Saudi Rental Mobil', logoUrl: '/media/clients/saudi-rental-mobil.webp', active: false },
  { id: 'toko-jaya', name: 'Toko Jaya', logoUrl: '/media/clients/toko-jaya.webp', active: false },
  { id: 'tripitory', name: 'Tripitory', logoUrl: '/media/clients/tripitory.webp', active: false },
  { id: 'usman-properties', name: 'Usman Properties', logoUrl: '/media/clients/usman-properties.webp', active: false },
  { id: 'a-natural-brand', name: 'Organic Brand Partner', logoUrl: '/media/clients/a-natural-brand.webp', active: false },
  { id: 'babyboo', name: 'Babyboo', logoUrl: '/media/clients/babyboo.webp', active: false },
  { id: 'karya-verisa', name: 'CV Karya Verisa', logoUrl: '/media/clients/karya-verisa.webp', active: false },
  { id: 'facilitator-competent', name: 'Facilitator to Competent', logoUrl: '/media/clients/facilitator-competent.webp', active: false },
  { id: 'wisuda-id', name: 'Wisuda.id', logoUrl: '/media/clients/wisuda-id.webp', active: false },
  { id: 'kabisa', name: 'Kabisa+', logoUrl: '/media/clients/kabisa.webp', active: false },
  { id: 'kafidza-hijab', name: 'Kafidza Hijab', logoUrl: '/media/clients/kafidza-hijab.webp', active: false },
  { id: 'kangen-water', name: 'Kangen Water (Enagic)', logoUrl: '/media/clients/kangen-water.webp', active: false },
  { id: 'kavling-buah-tin', name: 'Kavling Buah Tin', logoUrl: '/media/clients/kavling-buah-tin.webp', active: false },
  { id: 'apotek-kawi-jaya', name: 'Apotek Kawi Jaya', logoUrl: '/media/clients/apotek-kawi-jaya.webp', active: false },
  { id: 'konsen', name: 'Konsen', logoUrl: '/media/clients/konsen.webp', active: false },
  { id: 'mata-pena-news', name: 'Mata Pena News', logoUrl: '/media/clients/mata-pena-news.webp', active: false },
  { id: 'mg-gold', name: 'MG', logoUrl: '/media/clients/mg-gold.webp', active: false },
  { id: 'momo-coffee', name: 'Momo Coffee', logoUrl: '/media/clients/momo-coffee.webp', active: false },
  { id: 'mahad-abu-bakar', name: "Ma'had Abu Bakar Bogor", logoUrl: '/media/clients/mahad-abu-bakar.webp', active: false },
  { id: 'utsman-properti', name: 'Utsman Properti Indonesia', logoUrl: '/media/clients/utsman-properti.webp', active: false },
  { id: 'roti-datoek', name: 'Roti Datoek', logoUrl: '/media/clients/roti-datoek.webp', active: false },
  { id: 'al-muchtar-cimande', name: 'Yayasan Al-Muchtar Cimande', logoUrl: '/media/clients/al-muchtar-cimande.webp', active: false },
  { id: 'karamiharjo', name: 'Karamiharjo', logoUrl: '/media/clients/karamiharjo.webp', active: false },
  { id: 'be-lemonade', name: 'Be Lemonade', logoUrl: '/media/clients/be-lemonade.webp', active: false },
  { id: 'ernoth-screenprinting', name: 'Ernoth Screenprinting', logoUrl: '/media/clients/ernoth-screenprinting.webp', active: false },
  { id: 'kampoeng-salaf', name: 'Kampoeng Salaf', logoUrl: '/media/clients/kampoeng-salaf.webp', active: false },
  { id: 'nazhif', name: 'Nazhif', logoUrl: '/media/clients/nazhif.webp', active: false },
  { id: 'miniatur-madinah', name: 'Miniatur Madinah Al-Amien', logoUrl: '/media/clients/miniatur-madinah.webp', active: false },
  { id: 'oh-my-chicken', name: 'OMC! Oh My Chicken!', logoUrl: '/media/clients/oh-my-chicken.webp', active: false },
]

export const HOME_DATA: HomeData = {
  hero: {
    code: 'DEXS / 001',
    tag: 'DIGITAL MARKETING, WEB & CREATIVE AGENCY',
    titlePrefix: 'Beyond traffic, we scale',
    titleEmphasis: 'leads & brand growth',
    description:
      'We help brands grow through strategy, creative content, high-converting websites, and data-driven advertising built for high-quality leads and sales',
    primaryCta: { label: 'Start a Project', to: '/contact' },
    secondaryCta: { label: 'Explore Our Services', to: '/services' },
    visualIndex: '01',
    captionLabel: 'INTEGRATED SYSTEM',
    captionItems: ['Strategy', 'Creative', 'Performance'],
    footnoteLeft: 'WEB DEVELOPMENT',
    footnoteRight: 'PERFORMANCE MARKETING',
  },
  intro: {
    index: '01 / APPROACH',
    title: 'The right strategy delivers cost efficiency and maximum results',
    text: 'Without a clear strategy, advertising costs rise while conversions lag. We combine strategy, creative content, web engineering, and data-driven ads into one integrated system that grows quality leads and sales',
  },
  pillars: HOME_PILLARS_DEFAULT,
  clientLogos: HOME_CLIENT_LOGOS_DEFAULT,
  testimonials: HOME_TESTIMONIALS_DEFAULT,
  briefSection: HOME_BRIEF_DEFAULT,
  approachHighlights: HOME_APPROACH_HIGHLIGHTS_DEFAULT,
  whatWeDo: {
    eyebrow: 'THE SOLUTION WE OFFER',
    title: 'Strategy, creative, and performance in one integrated system',
    panels: [
      {
        number: '01',
        eyebrow: 'WEB DEVELOPMENT',
        titleLines: ['Digital experiences', 'that convert'],
        description:
          'Conversion-focused websites built to strengthen brand positioning, clarify your offer, and capture qualified leads',
        linkLabel: 'Explore Web Development',
        to: '/services#web-development',
        variant: 'blue',
      },
      {
        number: '02',
        eyebrow: 'PERFORMANCE MARKETING',
        titleLines: ['Data-driven ads', 'built for sales'],
        description:
          'Targeted paid advertising across Meta Ads, Google Ads, and TikTok Ads engineered to capture demand, lower CPL, and scale measurable sales',
        linkLabel: 'Explore Performance Marketing',
        to: '/services#performance-marketing',
        variant: 'pale',
      },
    ],
  },
  selectedWork: HOME_SELECTED_WORK_DEFAULT,
  whyDexs: {
    eyebrow: 'WHY CHOOSE OUR SERVICES',
    titleLines: ['Transparent execution', 'Measurable, result-oriented growth'],
    principles: [
      {
        number: '01',
        title: 'Results-Oriented Focus',
        description:
          'Our focus goes beyond clicks—prioritizing high-quality leads, stronger closing rates, and lasting brand growth',
      },
      {
        number: '02',
        title: 'Data-Driven & Audience Precision',
        description:
          'Market insights paired with accurate conversion tracking, split testing, and bid optimization built for your target buyers',
      },
      {
        number: '03',
        title: 'Specialist Team & Clear Reporting',
        description:
          'Dedicated paid ads, analytics, and web specialists backed by transparent real-time reporting',
      },
    ],
  },
  processSteps: [
    { number: '01', title: 'Audit', description: 'Market, tracking & ad funnel evaluation' },
    { number: '02', title: 'Strategize', description: 'Audience targeting, campaign structure & KPI goals' },
    { number: '03', title: 'Launch & Test', description: 'Campaign setup, website launch & split testing' },
    { number: '04', title: 'Optimize & Report', description: 'Budget pacing, retargeting & clear evaluation' },
  ],
}

export const SERVICES_CONNECTED_GROWTH_DEFAULT: Record<'web' | 'marketing', ServiceConnectedGrowthBlock> = {
  web: {
    eyebrow: 'CONNECTED ARCHITECTURE',
    title: 'Every page engineered to convert',
    text: 'Research, visual clarity, and fast front-end engineering reinforce each other so visitors understand your brand positioning and convert into qualified leads',
    nodes: [
      { title: 'STRATEGY', subtitle: 'Clear buyer journeys' },
      { title: 'DESIGN & BUILD', subtitle: 'Fast, responsive interfaces' },
      { title: 'OWNERSHIP', subtitle: 'Easy admin dashboard control' },
    ],
  },
  marketing: {
    eyebrow: 'PAID ACQUISITION SYSTEM',
    title: 'Targeting, ad setup, and optimization working together',
    text: 'We focus purely on paid advertising—combining audience research, conversion tracking, and budget optimization to drive qualified leads and lower ad cost',
    nodes: [
      { title: 'AUDIENCE & TRACKING', subtitle: 'Market research & pixel/GA4 setup' },
      { title: 'AD EXECUTION', subtitle: 'Structured Meta & Google campaigns' },
      { title: 'OPTIMIZATION', subtitle: 'Lower CPL & measurable leads' },
    ],
  },
}

export const SERVICES_PROCESS_DEFAULT: Record<'web' | 'marketing', ServiceDeliveryStep[]> = {
  web: [
    {
      number: '01',
      title: 'Discovery & Structure',
      description: 'Align business goals, buyer needs, and page hierarchy before visual work starts',
      tags: ['Sitemap', 'Goal Alignment'],
    },
    {
      number: '02',
      title: 'UI & UX Design',
      description: 'Craft clean responsive layouts so visitors trust your offer on every device',
      tags: ['Wireframes', 'Visual System'],
    },
    {
      number: '03',
      title: 'Build & Launch',
      description: 'Fast engineering paired with intuitive admin dashboard updates and verified live QA',
      tags: ['Responsive Build', 'Live QA'],
    },
    {
      number: '04',
      title: 'Handover & Growth',
      description: 'Visual user manual and hosting handover so your team manages pages freely',
      tags: ['User Manual', 'Hosting Publish'],
    },
  ],
  marketing: [
    {
      number: '01',
      title: 'Ad Account & Tracking Audit',
      description: 'Audit historical ad spend, pixel/CAPI conversion events, and targeting leaks before scaling',
      tags: ['Ad Audit', 'Tracking Check'],
    },
    {
      number: '02',
      title: 'Audience & Offer Targeting',
      description: 'Structure campaign funnels, search intent keywords, and retargeting pools with clear KPI targets',
      tags: ['Audience Research', 'Campaign Structure'],
    },
    {
      number: '03',
      title: 'Campaign Launch & Split Testing',
      description: 'Launch structured Meta Ads, Google Ads, and TikTok Ads with controlled A/B testing across segments',
      tags: ['Ad Setup', 'Split Testing'],
    },
    {
      number: '04',
      title: 'Optimize & Report',
      description: 'Shift budget to top-converting ad sets, retarget warm audiences, reduce CPL, and deliver live reports',
      tags: ['Bid Optimization', 'Live Reporting'],
    },
  ],
}

export const SERVICES_PLAN_HIGHLIGHTS_DEFAULT: Record<'web' | 'marketing', ServicePlanHighlight[]> = {
  web: [
    { title: 'Modern Design', subtitle: 'Professional & responsive layout', icon: 'design' },
    { title: 'Custom Coded', subtitle: 'Clean, scalable code from LP to ERP', icon: 'shield' },
    { title: 'Optimal Performance', subtitle: 'Fast loading & SEO friendly', icon: 'speed' },
    { title: 'Support', subtitle: 'Ongoing technical support', icon: 'support' },
  ],
  marketing: [],
}

export const SERVICES_PLAN_DISCLAIMER_DEFAULT: Record<'web' | 'marketing', string> = {
  web: '',
  marketing: '',
}

const WEB_SHARED_FEATURES = [
  'Professional & Responsive Design',
  'Domain .com / .id (1 Year)',
  'Hosting (1 Year)',
  'SSL Certificate (HTTPS)',
  'Basic SEO (On-Page)',
  'WhatsApp Integration',
  'Contact Form',
  'Google Analytics Setup',
  'Website Management User Manual',
  '30-Day Support Warranty',
]

export const SERVICES_PLANS_DEFAULT: Record<'web' | 'marketing', ServicePlanItem[]> = {
  web: [
    {
      name: 'STELLAR',
      cadence: '3 PAGES',
      summary: 'Ideal for starter businesses',
      price: 'Rp 1.750.000',
      techBadge: 'Custom Coded',
      featuresHeading: 'INCLUDED',
      features: ['3 Pages (Home, About, Contact)', ...WEB_SHARED_FEATURES],
      to: '/contact?service=Web+Development',
    },
    {
      name: 'PLUS',
      highlightBadge: 'PAKET 2',
      cadence: '5 PAGES',
      summary: 'Ideal for growing businesses',
      price: 'Rp 2.750.000',
      techBadge: 'Custom Coded',
      featuresHeading: 'INCLUDED',
      features: ['5 Pages (Home, About, Service, Blog, Contact)', ...WEB_SHARED_FEATURES],
      to: '/contact?service=Web+Development',
      featured: true,
    },
    {
      name: 'BISNIS',
      cadence: '7 PAGES',
      summary: 'Ideal for professional businesses',
      price: 'Rp 3.750.000',
      techBadge: 'Custom Coded',
      featuresHeading: 'INCLUDED',
      features: [
        '7 Pages (Home, About, Service, Portfolio, Blog, Testimonials, Contact)',
        ...WEB_SHARED_FEATURES,
      ],
      to: '/contact?service=Web+Development',
    },
  ],
  marketing: [
    {
      name: 'Starter',
      cadence: 'For Growing Brands · Customizable',
      summary:
        'Built for businesses starting paid ads with verified tracking, structured audience targeting, and controlled initial ad spend',
      features: [
        'Market, competitor & tracking audit (Meta Pixel/GA4)',
        'Structured Meta Ads or Google Search setup',
        'Audience targeting & campaign structure setup',
        'Clear monthly Leads, CPL & CTR report',
      ],
      to: '/contact?service=Performance+Marketing',
    },
    {
      name: 'Growth',
      cadence: 'Most Popular · Scale Leads & Sales',
      summary:
        'Designed to scale high-quality leads and sales while cutting wasted ad spend through continuous bid and targeting optimization',
      features: [
        'Ad funnel & retargeting optimization',
        'Split testing across audiences & ad placements',
        'Campaign alignment with landing offer goals',
        '30–180 day KPI tracking & CPL reduction',
      ],
      to: '/contact?service=Performance+Marketing',
      featured: true,
    },
    {
      name: 'Scale',
      cadence: 'Multi-Channel Paid Growth',
      summary:
        'Full paid media management uniting Meta Ads, Google Ads, TikTok Ads, and continuous bid optimization—customizable to budget',
      features: [
        'Multi-channel paid ads management & optimization',
        'Dedicated Paid Ads Strategist & Performance Analyst',
        'Server-side tracking & real-time analytics monitoring',
        'Executive growth reviews & budget scaling',
      ],
      to: '/contact?service=Performance+Marketing',
    },
  ],
}

export const SERVICES_PORTFOLIO_PROOF_DEFAULT = {
  eyebrow: 'PORTFOLIO PROOF',
  title: 'Want to see these processes applied to real engagements?',
  ctaLabel: 'View Project',
}

export const SERVICES_OVERVIEW: ServicesOverviewData = {
  hero: {
    eyebrow: 'OUR SERVICES',
    title: 'Strategy, Websites & Paid Acquisition',
    text: 'Custom-coded websites from landing pages to ERP systems and paid advertising tailored to your business goals and budget',
  },
  offerings: [
    {
      number: '01',
      eyebrow: 'WEB DEVELOPMENT',
      title: 'Build the digital foundation your business deserves',
      description: 'We engineer custom-coded websites and web applications—from high-converting landing pages to full business systems like ERP—built for speed, clarity, and ownership',
      linkLabel: 'Explore Web Development',
      to: '/services#web-development',
      features: [
        'Digital strategy & planning',
        'UX and UI design',
        'Custom coded (Landing Pages to ERP systems)',
        'Admin Dashboard Integration',
        'Hosting setup & production publish',
        'Ongoing optimization',
      ],
    },
    {
      number: '02',
      eyebrow: 'PERFORMANCE MARKETING',
      title: 'Turn ad spend into qualified leads and sales',
      description: 'We manage data-driven paid advertising across Meta Ads, Google Ads, and TikTok Ads to increase sales, lower CPL, and grow brand reach',
      linkLabel: 'Explore Performance Marketing',
      to: '/services#performance-marketing',
      features: [
        'Market & audience targeting research',
        'Meta Pixel, CAPI & Google Analytics setup',
        'Meta Ads, Google Search & TikTok Ads setup',
        'Ad funnel & retargeting optimization',
        'CPL, CTR & budget pacing optimization',
        'Transparent real-time ad reporting',
      ],
    },
  ],
  connectedGrowth: {
    eyebrow: 'PAID ACQUISITION SYSTEM',
    title: 'Targeting, ad setup, and optimization working together',
    text: 'We focus purely on performance advertising—combining audience research, conversion tracking, and budget optimization to drive qualified leads and lower ad costs',
    nodes: [
      { title: 'AUDIENCE & TRACKING', subtitle: 'Market research & pixel/GA4 setup' },
      { title: 'AD EXECUTION', subtitle: 'Structured Meta & Google campaigns' },
      { title: 'OPTIMIZATION', subtitle: 'Lower CPL & measurable leads' },
    ],
  },
  connectedGrowthByCategory: SERVICES_CONNECTED_GROWTH_DEFAULT,
  processByCategory: SERVICES_PROCESS_DEFAULT,
  plansByCategory: SERVICES_PLANS_DEFAULT,
  planHighlightsByCategory: SERVICES_PLAN_HIGHLIGHTS_DEFAULT,
  planDisclaimerByCategory: SERVICES_PLAN_DISCLAIMER_DEFAULT,
  planShowPriceByCategory: { web: true, marketing: true },
  portfolioProof: SERVICES_PORTFOLIO_PROOF_DEFAULT,
  ctaTitle: "Let's design a smarter path to growth",
}
