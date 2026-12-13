import { type FormEvent, useState } from 'react'
import { useLoaderData, useRouteLoaderData } from 'react-router'
import { ABOUT_DATA, ABOUT_TEAM_DEFAULT } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import { SITE_SETTINGS } from '@/data/site'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeAboutData, localizeSiteSettings, useLanguage } from '@/i18n'
import { submitLead } from '@/services/leadsService'
import type { AboutData, SiteSettings } from '@/types'
import {
  normalizeAboutCapabilities,
  normalizeAboutPhilosophy,
  normalizeAboutTeamMembers,
} from '@/utils/contentNormalization'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '@/utils/whatsapp'
import { CtaSection } from '@/components/ui/CtaSection'
import { EditorialLabelStack } from '@/components/ui/EditorialLabelStack'
import { SubpageHero } from '@/components/ui/SubpageHero'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AboutPage() {
  const { lang, t } = useLanguage()
  usePageMeta(t.meta.about.title, t.meta.about.description)
  useAutoIntroScroll('about-mvp')
  const rawData = useLoaderData() as AboutData
  const data = localizeAboutData(rawData, lang)
  const rawSettings = (useRouteLoaderData('root') as SiteSettings | undefined) ?? SITE_SETTINGS
  const siteSettings = localizeSiteSettings(rawSettings, lang)
  const whatsappUrl = buildWhatsAppUrl(siteSettings.whatsappNumber, siteSettings.whatsappMessage)
  const whatsappDisplay = formatWhatsAppDisplay(siteSettings.whatsappNumber)
  const capHeading = data.capabilitiesHeading?.title
    ? data.capabilitiesHeading
    : { eyebrow: t.about.capabilitiesKicker, title: lang === 'IN' ? 'Dari strategi hingga eksekusi' : 'Strategy through execution' }
  const customShowcaseUrl = data.showcaseImageUrl?.trim() ? resolveMediaUrl(data.showcaseImageUrl) : null
  const aboutOpts = { aboutManaged: Boolean(data.aboutManaged) }
  const capabilities = normalizeAboutCapabilities(data.capabilities, ABOUT_DATA.capabilities, aboutOpts)
  const philosophy = normalizeAboutPhilosophy(data.philosophy, ABOUT_DATA.philosophy, aboutOpts)
  const teamMembers = normalizeAboutTeamMembers(data.teamMembers, ABOUT_TEAM_DEFAULT, aboutOpts)

  const [service, setService] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState<'validation' | 'submit' | null>(null)
  const [successName, setSuccessName] = useState<string | null>(null)

  const formError =
    errorKey === 'validation' ? t.about.errorValidation : errorKey === 'submit' ? t.about.errorSubmit : null
  const formSuccess = successName
    ? `${t.about.successPrefix} ${successName}. ${t.about.successBodyPrefix} ${siteSettings.responseTimeText.toLowerCase()}`
    : null

  async function handleQuickInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorKey(null)
    setSuccessName(null)

    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanDetails = details.trim()

    if (!cleanName || !cleanEmail || !EMAIL_RE.test(cleanEmail) || !service) {
      setErrorKey('validation')
      return
    }

    setSubmitting(true)
    try {
      await submitLead({
        name: cleanName,
        email: cleanEmail,
        phone: phone.trim() || undefined,
        company: company.trim() || 'Direct About Inquiry',
        service,
        details: cleanDetails || 'Requested direct consultation from About page.',
      })
      setSuccessName(cleanName)
      setService('')
      setName('')
      setPhone('')
      setCompany('')
      setEmail('')
      setDetails('')
    } catch {
      setErrorKey('submit')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SubpageHero
        pattern="about"
        backgroundImageUrl="/media/studio/studio-workspace.webp"
        eyebrow={data.hero.eyebrow || 'ABOUT DEXS DIGITAL'}
        title={data.hero.title}
        text={data.hero.text}
        showBottomNotch={false}
      />

      <section
        id="about-mvp"
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col"
      >
        <div className="bg-white py-14 sm:py-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-20">
          <div className="shell">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <span className="mb-3 inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.14em] text-white uppercase">
                  {data.whoWeAre.eyebrow}
                </span>
                <h2 className="font-display text-[clamp(28px,3.4vw,44px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-navy uppercase">
                  {data.whoWeAre.title}
                </h2>
              </div>

              <div className="space-y-6 lg:col-span-7">
                <p className="text-base leading-relaxed text-slate sm:text-lg">{data.whoWeAre.text}</p>
                <div className="rounded-none border-2 border-navy border-l-4 border-l-blue bg-ice p-6 shadow-[5px_5px_0_0_#111827]">
                  <span className="inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[10px] font-extrabold tracking-[0.14em] text-white uppercase">
                    {data.mission.eyebrow}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-navy">{data.mission.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{data.mission.text}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {customShowcaseUrl && (
        <section
          aria-label="Studio Showcase"
          className="scroll-mt-20 border-y-4 border-blue bg-navy lg:flex lg:min-h-[calc(100svh-80px)] lg:items-center"
        >
          <div className="aspect-[16/9] w-full overflow-hidden rounded-none bg-navy sm:aspect-[21/9] lg:aspect-auto lg:h-[calc(100svh-88px)]">
            <img
              src={customShowcaseUrl}
              alt={data.showcaseImageAlt?.trim() || 'Dexs Digital creative studio workspace'}
              className="h-full w-full object-cover object-center"
              loading="eager"
            />
          </div>
        </section>
      )}

      <section className="border-t border-line bg-ice/45 py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16">
        <div className="shell">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialLabelStack
                kicker={t.about.philosophyKicker}
                headline={philosophy.eyebrow}
                subBadge={philosophy.title}
                sticky
              />
            </div>

            <div className="space-y-12 lg:col-span-7">
              <div className="space-y-3" role="list" aria-label={philosophy.eyebrow}>
                {philosophy.items.map((item) => (
                  <div
                    key={item.number}
                    role="listitem"
                    className="flex items-start gap-4 rounded-none border-2 border-navy bg-white p-5 shadow-[4px_4px_0_0_#111827]"
                  >
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-blue font-display text-xs font-extrabold text-white select-none">
                      {item.number}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-display text-lg font-bold text-navy sm:text-xl">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm leading-relaxed text-slate">{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {capabilities.length > 0 && (
              <div>
                <p className="font-display text-xs font-bold tracking-[0.16em] text-blue uppercase">
                  {capHeading.eyebrow}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:text-3xl">
                  {capHeading.title}
                </h3>

                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {capabilities.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-center gap-3 rounded-none border-2 border-navy bg-white px-5 py-4 font-display text-sm font-bold text-navy uppercase shadow-[4px_4px_0_0_#111827]"
                    >
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-blue select-none" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {teamMembers.length > 0 && (
      <section aria-label={t.about.teamHeadline} className="border-t border-line bg-white py-14 lg:min-h-[calc(100svh-80px)] lg:py-20">
        <div className="shell">
          <div className="mb-10">
            <EditorialLabelStack
              kicker={t.about.teamKicker}
              headline={t.about.teamHeadline}
              subBadge={t.about.teamSubBadge}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {teamMembers.map((member, idx) => (
              <article
                key={`${member.name}-${idx}`}
                className="flex flex-col rounded-none border-2 border-navy bg-white shadow-[6px_6px_0_0_#111827]"
              >
                <div className="aspect-[5/6] w-full overflow-hidden rounded-none border-b-2 border-navy bg-ice px-3 pt-4">
                  <img
                    src={resolveMediaUrl(member.imageUrl)}
                    alt={`${member.name} — ${member.role}`}
                    className="h-full w-full object-contain object-bottom"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-base font-extrabold text-navy">{member.name}</h3>
                  <p className="mt-1 text-sm text-slate">{member.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      <section
        aria-label={t.about.directSubBadge}
        className="scroll-mt-20 border-t-4 border-blue bg-ice py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-20"
      >
        <div className="shell">
          <div className="mb-10">
            <EditorialLabelStack
              kicker={t.about.directKicker}
              headline={t.about.directHeadline}
              subBadge={t.about.directSubBadge}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="select-text rounded-none border-2 border-navy bg-white p-6 shadow-[5px_5px_0_0_#111827] transition hover:border-blue"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-none bg-navy text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="16" x="2" y="4" rx="1" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">{t.about.emailLabel}</span>
              <p className="mt-1.5 font-display text-base font-bold text-blue break-all">{siteSettings.contactEmail}</p>
            </a>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="select-text rounded-none border-2 border-navy bg-white p-6 shadow-[5px_5px_0_0_#111827] transition hover:border-blue"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-none bg-blue text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Zm-8.46 18.32h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
                  </svg>
                </div>
                <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">{t.about.whatsappLabel}</span>
                <p className="mt-1.5 font-display text-base font-bold text-navy">
                  {t.about.whatsappChatPrefix} {whatsappDisplay ? `(${whatsappDisplay})` : ''}
                </p>
              </a>
            ) : (
              <div className="rounded-none border-2 border-navy bg-white p-6 shadow-[5px_5px_0_0_#111827]">
                <div className="flex h-11 w-11 items-center justify-center rounded-none bg-blue text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Z" />
                  </svg>
                </div>
                <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">{t.about.whatsappLabel}</span>
                <p className="mt-1.5 text-sm text-slate">{t.about.whatsappFallback}</p>
              </div>
            )}

            <div className="rounded-none border-2 border-navy bg-white p-6 shadow-[5px_5px_0_0_#111827]">
              <div className="flex h-11 w-11 items-center justify-center rounded-none bg-navy text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">
                {t.about.responseTimeLabel}
              </span>
              <p className="mt-1.5 font-display text-base font-bold text-navy">{siteSettings.responseTimeText}</p>
            </div>
          </div>

          <form
            id="about-contact-form"
            onSubmit={handleQuickInquiry}
            noValidate
            className="mt-10 rounded-none border-2 border-navy bg-white p-6 shadow-[8px_8px_0_0_#111827] sm:p-10"
          >
            <div className="mb-8 flex flex-col gap-2 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.14em] text-white uppercase">
                  {t.about.quickBriefBadge}
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:text-3xl">
                  {t.about.quickBriefHeading}
                </h3>
              </div>
              <p className="text-xs font-medium tracking-[0.06em] text-slate uppercase">
                {t.about.replyGuaranteePrefix} {siteSettings.responseTimeText}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
              <div>
                <label htmlFor="about-service" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  {t.about.serviceRequired}
                </label>
                <select
                  id="about-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  required
                  className="mt-2 w-full rounded-none border border-navy/25 bg-ice/40 px-4 py-3 text-sm text-navy focus:border-blue focus:bg-white focus:outline-none"
                >
                  <option value="">{t.about.servicePlaceholder}</option>
                  {CONTACT_DATA.serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {t.contact.serviceOptionLabels[opt] ?? opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="about-name" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  {t.about.nameLabel}
                </label>
                <input
                  id="about-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.about.namePlaceholder}
                  required
                  className="mt-2 w-full rounded-none border border-navy/25 bg-ice/40 px-4 py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="about-phone" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  {t.about.phoneLabel}
                </label>
                <input
                  id="about-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.contact.placeholderPhone}
                  className="mt-2 w-full rounded-none border border-navy/25 bg-ice/40 px-4 py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="about-company" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  {t.about.companyLabel}
                </label>
                <input
                  id="about-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={t.about.companyPlaceholder}
                  className="mt-2 w-full rounded-none border border-navy/25 bg-ice/40 px-4 py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="about-email" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  {t.about.emailFieldLabel}
                </label>
                <input
                  id="about-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="mt-2 w-full rounded-none border border-navy/25 bg-ice/40 px-4 py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="about-details" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  {t.about.scopeLabel}
                </label>
                <textarea
                  id="about-details"
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={t.about.scopePlaceholder}
                  className="mt-2 w-full rounded-none border border-navy/25 bg-ice/40 p-4 text-sm text-navy placeholder:text-slate focus:border-blue focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 items-center justify-center rounded-none bg-blue px-8 py-4 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-navy disabled:opacity-60"
              >
                {submitting ? t.about.submitSending : t.about.submitIdle}
              </button>
            </div>

            {formError && (
              <p role="alert" className="mt-4 border-l-4 border-danger bg-ice px-4 py-3 text-xs font-medium text-danger">
                {formError}
              </p>
            )}

            {formSuccess && (
              <p role="status" className="mt-4 border-l-4 border-blue bg-ice px-4 py-3 text-xs font-medium text-navy">
                {formSuccess}
              </p>
            )}
          </form>
        </div>
      </section>

      <CtaSection title={t.about.ctaTitle} />
    </>
  )
}
