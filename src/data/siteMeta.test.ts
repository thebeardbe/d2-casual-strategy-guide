import { describe, expect, it } from 'vitest'
import { CHECKED_VERSIONS, LAST_UPDATED, formatLastUpdated } from './siteMeta'

describe('site metadata', () => {
  it('exports the last-updated date as an ISO YYYY-MM-DD string', () => {
    expect(LAST_UPDATED).toBe('2026-12-27')
    expect(LAST_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('lists the checked game versions and patches', () => {
    expect(CHECKED_VERSIONS).toEqual([
      { label: 'LoD', patch: '1.14d' },
      { label: 'D2R', patch: '3.3 (Reign of the Warlock, Season 16)' },
      { label: 'PD2', patch: 'Season 14' },
    ])
  })

  it('builds the checked-version pieces and footer sentence from the data', () => {
    const pieces = CHECKED_VERSIONS.map(({ label, patch }) => `${label} ${patch}`)
    expect(pieces).toEqual([
      'LoD 1.14d',
      'D2R 3.3 (Reign of the Warlock, Season 16)',
      'PD2 Season 14',
    ])

    const joined =
      pieces.length <= 1
        ? pieces.join('')
        : `${pieces.slice(0, -1).join(', ')} and ${pieces[pieces.length - 1]}`
    expect(`Last updated ${formatLastUpdated()} · Checked against ${joined}.`).toBe(
      'Last updated 27 December 2026 · Checked against LoD 1.14d, D2R 3.3 (Reign of the Warlock, Season 16) and PD2 Season 14.',
    )
  })

  it('formats the default last-updated date deterministically', () => {
    expect(formatLastUpdated()).toBe('27 December 2026')
    expect(formatLastUpdated()).toBe(formatLastUpdated(LAST_UPDATED))
  })

  it('formats a single-digit day without a leading zero', () => {
    expect(formatLastUpdated('2026-01-05')).toBe('5 January 2026')
    expect(formatLastUpdated('2024-02-09')).toBe('9 February 2024')
  })

  it('uses fixed English month names rather than a locale-dependent formatter', () => {
    const months = [
      ['2026-01-01', '1 January 2026'],
      ['2026-02-02', '2 February 2026'],
      ['2026-03-03', '3 March 2026'],
      ['2026-04-04', '4 April 2026'],
      ['2026-05-05', '5 May 2026'],
      ['2026-06-06', '6 June 2026'],
      ['2026-07-07', '7 July 2026'],
      ['2026-08-08', '8 August 2026'],
      ['2026-09-09', '9 September 2026'],
      ['2026-10-10', '10 October 2026'],
      ['2026-11-11', '11 November 2026'],
      ['2026-12-12', '12 December 2026'],
    ] as const

    for (const [iso, expected] of months) {
      expect(formatLastUpdated(iso), iso).toBe(expected)
    }
  })

  it('is stable when locale-aware date APIs are unavailable', () => {
    const originalDateTimeFormat = Intl.DateTimeFormat
    const originalToLocaleDateString = Date.prototype.toLocaleDateString
    Intl.DateTimeFormat = function () {
      throw new Error('locale formatter should not be used')
    } as unknown as typeof Intl.DateTimeFormat
    Date.prototype.toLocaleDateString = function () {
      throw new Error('locale formatter should not be used')
    }
    try {
      expect(formatLastUpdated('2026-12-27')).toBe('27 December 2026')
      expect(formatLastUpdated('2026-01-05')).toBe('5 January 2026')
    } finally {
      Intl.DateTimeFormat = originalDateTimeFormat
      Date.prototype.toLocaleDateString = originalToLocaleDateString
    }
  })

  it('rejects malformed dates', () => {
    expect(() => formatLastUpdated('not-a-date')).toThrow()
    expect(() => formatLastUpdated('2026-12')).toThrow()
    expect(() => formatLastUpdated('2026-12-27-extra')).toThrow()
    expect(() => formatLastUpdated('2026-00-10')).toThrow()
    expect(() => formatLastUpdated('2026-13-10')).toThrow()
    expect(() => formatLastUpdated('2026-12-00')).toThrow()
    expect(() => formatLastUpdated('2026-12-32')).toThrow()
  })
})
