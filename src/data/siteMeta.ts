export const LAST_UPDATED = '2026-12-27'

export type CheckedVersion = {
  label: string
  patch: string
}

export const CHECKED_VERSIONS: readonly CheckedVersion[] = [
  { label: 'LoD', patch: '1.14d' },
  { label: 'D2R', patch: '3.3 (Reign of the Warlock, Season 16)' },
  { label: 'PD2', patch: 'Season 14' },
]

const MONTH_NAMES = [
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
] as const

export function formatLastUpdated(isoDate: string = LAST_UPDATED): string {
  const [yearPart, monthPart, dayPart, ...rest] = isoDate.split('-')
  const year = Number(yearPart)
  const month = Number(monthPart)
  const day = Number(dayPart)
  const monthName = MONTH_NAMES[month - 1]

  if (
    rest.length > 0 ||
    !monthName ||
    !Number.isInteger(year) ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > 31
  ) {
    throw new Error(`Invalid ISO date: ${isoDate}`)
  }

  return `${day} ${monthName} ${year}`
}
