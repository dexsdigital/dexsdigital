import { useState } from 'react'
import { HOME_CLIENT_LOGOS_DEFAULT } from '@/data/services'
import { useSectionInView } from '@/hooks/useSectionInView'
import { useLanguage } from '@/i18n'
import type { ClientLogoItem } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function HomeLogosGrid({ logos }: { logos?: ClientLogoItem[] }) {
  const { ref, inView } = useSectionInView<HTMLDivElement>({ threshold: 0.08 })
  const { lang } = useLanguage()
  const [showAllMobile, setShowAllMobile] = useState(false)

  const sourceList = Array.isArray(logos) ? logos : HOME_CLIENT_LOGOS_DEFAULT
  const validLogos = sourceList.filter((client) => client.logoUrl?.trim())
  const priorityLogos = validLogos.filter((client) => client.active)
  const regularLogos = validLogos.filter((client) => !client.active)
  const orderedLogos = [...priorityLogos, ...regularLogos]

  return (
    <div
      ref={ref}
      aria-label={lang === 'IN' ? 'Klien Kami' : 'Our Clients'}
      className="bg-white py-10 sm:py-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-14"
    >
      <div className="shell space-y-4 sm:space-y-5">
        {orderedLogos.length === 0 ? (
          <div className="mx-auto max-w-md rounded-none border border-line bg-ice/60 px-6 py-8 text-center">
            <p className="font-display text-xs font-bold tracking-[0.12em] text-navy uppercase">
              {lang === 'IN' ? 'Belum ada logo klien tersedia' : 'No client logos available'}
            </p>
          </div>
        ) : (
          <>
            {priorityLogos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {priorityLogos.map((client, index) => {
                  const delayMs = Math.min(360, index * 35)
                  return (
                    <div
                      key={client.id || `${client.logoUrl}-top-${index}`}
                      className={`dexs-logo-wave min-w-0 ${inView ? 'is-inview' : ''}`}
                      style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
                    >
                      <div className="flex h-20 w-full items-center justify-center rounded-none border-0 bg-white p-2.5 transition-[transform,background-color] duration-200 hover:-translate-y-1 hover:bg-ice/55 sm:h-28 sm:p-4 lg:h-30 lg:p-4">
                        <img
                          src={resolveMediaUrl(client.logoUrl)}
                          alt={client.name}
                          title={client.name}
                          className="max-h-13 w-auto max-w-full object-contain sm:max-h-18 lg:max-h-20"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {regularLogos.length > 0 && (
              <div className="space-y-3">
                <div
                  className={
                    showAllMobile
                      ? 'grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-6'
                      : 'hidden sm:grid sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-6'
                  }
                >
                  {regularLogos.map((client, index) => {
                    const delayMs = Math.min(480, 120 + (index % 6) * 30 + Math.floor(index / 6) * 35)
                    return (
                      <div
                        key={client.id || `${client.logoUrl}-reg-${index}`}
                        className={`dexs-logo-wave min-w-0 ${inView ? 'is-inview' : ''}`}
                        style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
                      >
                        <div className="flex h-14 w-full items-center justify-center rounded-none border-0 bg-white p-2 transition-[transform,background-color] duration-200 hover:-translate-y-1 hover:bg-ice/55 sm:h-22 sm:p-3 lg:h-24 lg:p-3.5">
                          <img
                            src={resolveMediaUrl(client.logoUrl)}
                            alt={client.name}
                            title={client.name}
                            className="max-h-9 w-auto max-w-full object-contain sm:max-h-15 lg:max-h-16"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="flex justify-center pt-1 sm:hidden">
                  <button
                    type="button"
                    aria-expanded={showAllMobile}
                    onClick={() => setShowAllMobile((prev) => !prev)}
                    className="inline-flex min-h-11 items-center justify-center rounded-none border-2 border-navy bg-white px-5 py-2 font-display text-xs font-bold tracking-[0.12em] text-navy uppercase transition-colors hover:border-blue hover:bg-blue hover:text-white"
                  >
                    {showAllMobile
                      ? lang === 'IN'
                        ? 'Sembunyikan Klien'
                        : 'Show Less'
                      : lang === 'IN'
                        ? 'Lihat Semua Klien'
                        : 'View All Clients'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
