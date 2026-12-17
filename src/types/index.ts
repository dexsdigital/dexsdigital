export type ProjectTone = 'visual-blue' | 'visual-cream' | 'visual-navy' | 'visual-violet'

export type ProjectMockupStyle =
  | 'none'
  | 'slate-macbook'
  | 'studio-glass'
  | 'volcanic-laptop'
  | 'neon-tablet'
  | 'graphite-laptop'

export type MockupFitMode = 'fill' | 'fit' | 'crop'

export type ProjectCategory = 'Web Development' | 'Performance Marketing'

export type ProjectStackKey =
  // Programming & Markup (12)
  | 'typescript'
  | 'javascript'
  | 'html5'
  | 'css3'
  | 'php'
  | 'python'
  | 'sql'
  | 'go'
  | 'rust'
  | 'java'
  | 'csharp'
  | 'sass'
  // Frameworks & Libraries (15)
  | 'react'
  | 'nextjs'
  | 'tailwindcss'
  | 'vite'
  | 'laravel'
  | 'wordpress'
  | 'prisma'
  | 'vuejs'
  | 'nuxtjs'
  | 'svelte'
  | 'astro'
  | 'express'
  | 'nestjs'
  | 'django'
  | 'shopify'
  // Backend, Database & Hosting (13)
  | 'nodejs'
  | 'supabase'
  | 'postgresql'
  | 'vercel'
  | 'git'
  | 'mysql'
  | 'mongodb'
  | 'redis'
  | 'firebase'
  | 'cloudflare'
  | 'docker'
  | 'aws'
  | 'netlify'
  // Design & Prototyping (8)
  | 'figma'
  | 'framer'
  | 'webflow'
  | 'sketch'
  | 'adobe-xd'
  | 'photoshop'
  | 'illustrator'
  | 'canva'
  // Paid Media Channels (7)
  | 'meta-ads'
  | 'google-ads'
  | 'tiktok-ads'
  | 'youtube-ads'
  | 'linkedin-ads'
  | 'pinterest-ads'
  | 'shopee-ads'
  // Analytics, Tracking & CRM (10)
  | 'ga4'
  | 'gtm'
  | 'looker-studio'
  | 'hubspot'
  | 'hotjar'
  | 'semrush'
  | 'ahrefs'
  | 'klaviyo'
  | 'mailchimp'
  | 'mixpanel'

export interface ProjectGalleryImage {
  url: string
  caption?: string
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode
  backdropText?: string
  backdropMetaLeft?: string
  backdropMetaRight?: string
}

export interface ProjectMetric {
  label: string
  value: string
  detail?: string
}

export type ContentBlock =
  | { id: string; type: 'lead'; text: string }
  | { id: string; type: 'heading'; level: 2 | 3; text: string }
  | { id: string; type: 'paragraph'; text: string }
  | { id: string; type: 'quote'; text: string }

export interface CaseStudySection {
  sectionKey: string
  sectionLabel: string
  heading: string
  shortSummary?: string | null
  text: string
  deliverables?: string[]
  images?: ProjectGalleryImage[]
  isNotice?: boolean
}

export interface Project {
  slug: string
  name: string
  industry: string
  category: ProjectCategory
  services: string
  overview: string
  tone: ProjectTone
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode | null
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
  coverImageUrl?: string | null
  scopeLabel?: string | null
  overviewTitle?: string | null
  overviewImageUrl?: string | null
  clientName?: string | null
  timeline?: string | null
  liveUrl?: string | null
  repoUrl?: string | null
  stackKeys: ProjectStackKey[]
  galleryImages: ProjectGalleryImage[]
  metrics: ProjectMetric[]
  isFictional: boolean
  isFeaturedHome?: boolean
}

export interface ProjectDetail extends Project {
  sections: CaseStudySection[]
  related: Project[]
}

export type InsightRobotsDirective =
  | 'index, follow'
  | 'noindex, follow'
  | 'index, nofollow'
  | 'noindex, nofollow'

export type InsightSchemaType = 'Article' | 'FAQ' | 'Article+FAQ'

export interface InsightFaqItem {
  question: string
  answer: string
}

export interface InsightSeoConfig {
  tone?: ProjectTone
  focusKeyword?: string
  relatedKeywords?: string[]
  seoTitle?: string
  metaDescription?: string
  coverImageAlt?: string
  ogTitle?: string
  ogDescription?: string
  ogImageUrl?: string | null
  canonicalUrl?: string
  robots?: InsightRobotsDirective
  schemaType?: InsightSchemaType
  faqItems?: InsightFaqItem[]
}

export interface InsightArticle {
  slug: string
  category: string
  date: string
  title: string
  excerpt: string
  tone?: ProjectTone
  coverImageUrl?: string | null
  authorName?: string
  authorRole?: string
  readTime?: string
  scheduledAt?: string | null
  seo?: InsightSeoConfig
}

export interface InsightDetail extends InsightArticle {
  contentHtml?: string
  bodyBlocks: ContentBlock[]
  related: InsightArticle[]
}

export interface NavItem {
  label: string
  to: string
}

export interface SocialLink {
  label: string
  href: string
}

export interface SiteSettings {
  siteName: string
  tagline: string
  officeAddress?: string
  footerCopyrightTagline?: string
  headerCtaLabel?: string
  contactEmail: string
  leadNotifyEmail?: string
  whatsappNumber?: string
  whatsappMessage?: string
  responseTimeText: string
  copyrightStartYear: number
  workDisclaimer?: string
  robotsIndex?: boolean
  navLinks: NavItem[]
  footerServices: NavItem[]
  footerCompany: NavItem[]
  socialLinks: SocialLink[]
  legalLinks: SocialLink[]
}

export interface ServiceOffering {
  number: string
  eyebrow: string
  title: string
  description: string
  linkLabel: string
  to: string
  features: string[]
}

export interface ProcessStep {
  number: string
  title: string
  description: string
}

export interface PrincipleItem {
  number: string
  title: string
  description?: string
}

export interface HomePillarItem {
  id: string
  tabLabel: string
  title: string
  description: string
  to: string
  ctaLabel: string
}

export interface HomeTestimonialItem {
  eyebrow: string
  heading: string
  quote: string
  author: string
  role: string
  imageUrl?: string | null
}

export interface HomeBriefSectionCopy {
  eyebrow: string
  heading: string
  boxTitle: string
  boxBody: string
  highlightText: string
  emailPlaceholder: string
  buttonLabel: string
}

export interface ClientLogoItem {
  id: string
  name: string
  logoUrl: string
  active: boolean
  framed?: boolean
}

export interface HomeData {
  hero: {
    code: string
    tag: string
    titlePrefix: string
    titleEmphasis: string
    description: string
    primaryCta: NavItem
    secondaryCta: NavItem
    visualIndex: string
    captionLabel: string
    captionItems: string[]
    footnoteLeft: string
    footnoteRight: string
    scrollNote?: string
  }
  intro: {
    index: string
    title: string
    text: string
  }
  pillars?: HomePillarItem[]
  clientLogos?: ClientLogoItem[]
  testimonials?: HomeTestimonialItem[]
  briefSection?: HomeBriefSectionCopy
  approachHighlights?: Array<{ title: string; description: string }>
  whatWeDo: {
    eyebrow: string
    title: string
    panels: Array<{
      number: string
      eyebrow: string
      titleLines: [string, string]
      description: string
      linkLabel: string
      to: string
      variant: 'blue' | 'pale'
    }>
  }
  selectedWork?: {
    eyebrow: string
    title: string
    subtitle?: string
    ctaLabel?: string
  }
  bottomCta?: {
    badge: string
    prompt: string
    buttonLabel: string
  }
  whyDexs: {
    eyebrow: string
    titleLines: [string, string]
    principles: PrincipleItem[]
  }
  processSteps: ProcessStep[]
}

export interface ServiceDeliveryStep {
  number: string
  title: string
  description: string
  tags: string[]
  showcaseHeadline?: string
  showcaseDetail?: string
  imageUrl?: string | null
  gradientClass?: string
}

export interface ServicePlanItem {
  name: string
  cadence: string
  summary: string
  price?: string
  showPrice?: boolean
  highlightBadge?: string
  techBadge?: string
  featuresHeading?: string
  features: string[]
  to: string
  featured?: boolean
}

export interface ServicePlanHighlight {
  title: string
  subtitle: string
  icon?: string
}

export interface ServiceConnectedGrowthBlock {
  eyebrow: string
  title: string
  text: string
  nodes: Array<{ title: string; subtitle: string }>
}

export interface ServicesOverviewData {
  hero: { eyebrow: string; title: string; text: string }
  offerings: ServiceOffering[]
  connectedGrowth: ServiceConnectedGrowthBlock
  connectedGrowthByCategory?: Record<'web' | 'marketing', ServiceConnectedGrowthBlock>
  processByCategory?: Record<'web' | 'marketing', ServiceDeliveryStep[]>
  plansByCategory?: Record<'web' | 'marketing', ServicePlanItem[]>
  planHighlightsByCategory?: Record<'web' | 'marketing', ServicePlanHighlight[]>
  planDisclaimerByCategory?: Record<'web' | 'marketing', string>
  planShowPriceByCategory?: Record<'web' | 'marketing', boolean>
  packagesManaged?: boolean
  contentManaged?: boolean
  portfolioProof?: { eyebrow: string; title: string; ctaLabel: string }
  showcaseImageUrl?: string | null
  showcaseCaption?: string
  ctaTitle: string
}

export interface AboutTeamMember {
  name: string
  role: string
  imageUrl: string
}

export interface AboutData {
  hero: { eyebrow: string; title: string; text: string }
  whoWeAre: { eyebrow: string; title: string; text: string }
  mission: { eyebrow: string; title: string; text: string }
  showcaseImageUrl?: string | null
  showcaseImageAlt?: string
  philosophy: { eyebrow: string; title: string; items: PrincipleItem[] }
  capabilitiesHeading?: { eyebrow: string; title: string }
  capabilities: string[]
  teamMembers?: AboutTeamMember[]
  aboutManaged?: boolean
}

export interface ContactData {
  hero: { eyebrow: string; title: string; text: string }
  side: {
    heading: string
    description: string
    inquiriesLabel: string
    email: string
    responseLabel: string
    responseTime: string
  }
  serviceOptions: string[]
  budgetRanges: string[]
}

export interface LeadSubmissionPayload {
  name: string
  email: string
  phone?: string
  company: string
  website?: string
  service: string
  budget?: string
  details: string
}

export type LeadFieldName = keyof LeadSubmissionPayload
export type LeadFormErrors = Partial<Record<LeadFieldName, string>>

export interface LeadSubmissionResponse {
  ok: true
  id: string
  submittedAt: string
  mode: 'supabase' | 'prototype'
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'archived'
export type PublishStatus = 'draft' | 'published' | 'archived'
export type InsightPublishStatus = 'draft' | 'published' | 'scheduled' | 'archived'
export interface WorkPageData {
  hero: { eyebrow: string; title: string; text: string }
  ctaTitle: string
}

export interface InsightsPageData {
  hero: { eyebrow: string; title: string; text: string }
  ctaTitle: string
}

export type PageContentSlug = 'home' | 'services' | 'about' | 'contact' | 'work' | 'insights'

export type AdminPermission =
  | 'overview'
  | 'leads'
  | 'projects'
  | 'services'
  | 'insights'
  | 'pages'
  | 'media'
  | 'settings'
  | 'users'

export type AdminRolePreset = 'super_admin' | 'writer_leads' | 'leads_only' | 'custom'

export interface AdminSession {
  userId: string
  email: string
  fullName: string
  jobTitle: string
  role: string
  isActive: boolean
  permissions: AdminPermission[]
}

export interface AdminManagedUser extends AdminSession {
  birthDate: string | null
  lastSignInAt: string | null
  createdAt: string | null
  updatedAt: string | null
}

export type LeadSource = 'contact' | 'newsletter'

export interface AdminLead {
  id: string
  name: string
  email: string
  phone: string | null
  company: string
  website: string | null
  service: string
  budget: string | null
  details: string
  leadSource: LeadSource
  unsubscribedAt: string | null
  status: LeadStatus
  adminNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminCaseStudySectionInput {
  id?: string
  sectionKey: string
  sectionLabel: string
  heading: string
  shortSummary?: string | null
  text: string
  deliverables?: string[]
  images?: ProjectGalleryImage[]
  isNotice: boolean
}

export interface AdminProject {
  id: string
  slug: string
  name: string
  industry: string
  category: ProjectCategory
  services: string
  overview: string
  tone: ProjectTone
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode | null
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
  coverImageUrl: string | null
  scopeLabel?: string | null
  overviewTitle?: string | null
  overviewImageUrl?: string | null
  clientName?: string | null
  timeline?: string | null
  liveUrl?: string | null
  repoUrl?: string | null
  stackKeys: ProjectStackKey[]
  galleryImages: ProjectGalleryImage[]
  metrics: ProjectMetric[]
  isFictional: boolean
  isFeaturedHome: boolean
  status: PublishStatus
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface AdminProjectInput {
  id?: string
  slug: string
  name: string
  industry: string
  category: ProjectCategory
  services: string
  overview: string
  tone: ProjectTone
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode | null
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
  coverImageUrl: string | null
  scopeLabel?: string | null
  overviewTitle?: string | null
  overviewImageUrl?: string | null
  clientName?: string | null
  timeline?: string | null
  liveUrl?: string | null
  repoUrl?: string | null
  stackKeys: ProjectStackKey[]
  galleryImages: ProjectGalleryImage[]
  metrics: ProjectMetric[]
  isFictional: boolean
  isFeaturedHome: boolean
  status: PublishStatus
  sortOrder: number
}

export interface AdminInsight {
  id: string
  slug: string
  category: string
  publishedDate: string
  scheduledAt?: string | null
  title: string
  excerpt: string
  tone?: ProjectTone
  coverImageUrl: string | null
  authorName: string
  authorRole: string
  readTime: string
  contentHtml: string
  bodyBlocks: ContentBlock[]
  seo?: InsightSeoConfig
  newsletterSentAt: string | null
  status: InsightPublishStatus
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface AdminInsightInput {
  id?: string
  slug: string
  category: string
  publishedDate: string
  scheduledAt?: string | null
  title: string
  excerpt: string
  tone?: ProjectTone
  coverImageUrl: string | null
  authorName?: string
  authorRole?: string
  readTime?: string
  contentHtml: string
  bodyBlocks: ContentBlock[]
  seo?: InsightSeoConfig
  status: InsightPublishStatus
  sortOrder: number
}

export interface AdminPageContentRecord {
  slug: PageContentSlug
  data: Record<string, unknown>
  updatedAt: string
}

export type AdminMediaFolder = 'projects' | 'insights' | 'pages'

export interface AdminMediaItem {
  name: string
  path: string
  folder: AdminMediaFolder
  publicUrl: string
  sizeBytes: number
  createdAt: string
}

export interface AdminHeaderNotificationData {
  newCount: number
  recentLeads: AdminLead[]
}

export interface AdminOverviewStats {
  totalLeads: number
  newLeads: number
  publishedProjects: number
  draftProjects: number
  publishedInsights: number
  draftInsights: number
  recentLeads: AdminLead[]
  leadPipeline: Record<LeadStatus, number>
  draftItems: Array<{ type: 'project' | 'insight'; id: string; title: string; updatedAt: string }>
}
