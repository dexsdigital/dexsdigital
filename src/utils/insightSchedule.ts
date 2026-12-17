const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const MONTH_NAME_TO_INDEX: Record<string, number> = {
  january: 0,
  januari: 0,
  jan: 0,
  february: 1,
  februari: 1,
  feb: 1,
  march: 2,
  maret: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  mei: 4,
  june: 5,
  juni: 5,
  jun: 5,
  july: 6,
  juli: 6,
  jul: 6,
  august: 7,
  agustus: 7,
  aug: 7,
  agu: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oktober: 9,
  oct: 9,
  okt: 9,
  november: 10,
  nov: 10,
  december: 11,
  desember: 11,
  dec: 11,
  des: 11,
}

function pad2(num: number): string {
  return String(num).padStart(2, '0')
}

export function getTodayIsoDate(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
}

export function getCurrentLocalTime(): string {
  const now = new Date()
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`
}

/** Formats YYYY-MM-DD into "06 May 2025" for consistent public rendering & i18n localization. */
export function formatIsoDateToDisplay(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) return isoDate
  const year = Number(match[1])
  const monthIdx = Number(match[2]) - 1
  const day = Number(match[3])
  const monthName = MONTH_NAMES_EN[monthIdx]
  if (!monthName || day < 1 || day > 31) return isoDate
  return `${pad2(day)} ${monthName} ${year}`
}

/** Parses display strings ("06 May 2025", "18 Des 2026") or ISO timestamps into YYYY-MM-DD. */
export function parsePublishedDateToIsoDate(value: string | null | undefined, fallbackIso?: string | null): string {
  const raw = (value ?? '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw
  }

  const dmY = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(raw)
  if (dmY) {
    const day = Number(dmY[1])
    const monthIdx = MONTH_NAME_TO_INDEX[dmY[2].toLowerCase()]
    const year = Number(dmY[3])
    if (monthIdx !== undefined && day >= 1 && day <= 31 && year >= 1990) {
      return `${year}-${pad2(monthIdx + 1)}-${pad2(day)}`
    }
  }

  if (raw) {
    const parsed = new Date(raw)
    if (!Number.isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}`
    }
  }

  if (fallbackIso) {
    const parsedFallback = new Date(fallbackIso)
    if (!Number.isNaN(parsedFallback.getTime())) {
      return `${parsedFallback.getFullYear()}-${pad2(parsedFallback.getMonth() + 1)}-${pad2(parsedFallback.getDate())}`
    }
  }

  return getTodayIsoDate()
}

export function splitIsoTimestampToLocalDateAndTime(
  isoTimestamp: string | null | undefined,
  fallbackPublishedDate?: string,
): { date: string; time: string } {
  if (isoTimestamp) {
    const dt = new Date(isoTimestamp)
    if (!Number.isNaN(dt.getTime())) {
      return {
        date: `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`,
        time: `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`,
      }
    }
  }
  return {
    date: parsePublishedDateToIsoDate(fallbackPublishedDate),
    time: '09:00',
  }
}

export function combineLocalDateAndTimeToIso(dateStr: string, timeStr: string): string | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (!dateMatch) return null
  const timeMatch = /^(\d{2}):(\d{2})/.exec(timeStr.trim() || '09:00')
  const year = Number(dateMatch[1])
  const monthIdx = Number(dateMatch[2]) - 1
  const day = Number(dateMatch[3])
  const hour = timeMatch ? Number(timeMatch[1]) : 9
  const minute = timeMatch ? Number(timeMatch[2]) : 0

  const dt = new Date(year, monthIdx, day, hour, minute, 0, 0)
  if (Number.isNaN(dt.getTime())) return null
  return dt.toISOString()
}

/** Checks whether an insight should be visible on public routes at the current time. */
export function isInsightLiveNow(
  status: string,
  scheduledAt?: string | null,
  nowMs = Date.now(),
): boolean {
  if (status === 'published') return true
  if (status === 'scheduled' && scheduledAt) {
    const ts = Date.parse(scheduledAt)
    return Number.isFinite(ts) && ts <= nowMs
  }
  return false
}

export function formatScheduledDateTimeLabel(iso: string | null | undefined): string {
  if (!iso) return ''
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return ''
  return dt.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
