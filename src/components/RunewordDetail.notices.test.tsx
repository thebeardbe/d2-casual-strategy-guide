import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { findRunewordById } from '../data/runes/runewords'
import { VERSION_LABELS } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function sectionFor(headingName: string) {
  const heading = screen.getByRole('heading', { level: 2, name: headingName })
  const section = heading.closest('section')
  if (!section) throw new Error(`No section wraps the ${headingName} heading`)
  return section as HTMLElement
}

function expectBefore(first: Node, second: Node, label: string) {
  expect(
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING),
    label,
  ).toBe(true)
}

describe('Runeword detail stats, PD2 stats replacement and availability notices', () => {
  it('replaces classic stats with pd2Stats on pd2 and leaves unchanged runewords alone', () => {
    const stealth = findRunewordById('stealth')!
    expect(stealth.pd2Stats).toBeDefined()
    const pd2 = render(<RunewordDetail version="pd2" runewordId="stealth" />)
    const stats = sectionFor('Stats')
    expect(within(stats).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      stealth.pd2Stats,
    )
    expect(stats).toHaveTextContent('+10% Faster Run/Walk')
    expect(stats).toHaveTextContent('+20% Faster Cast Rate')
    expect(stats).toHaveTextContent('+20% Faster Hit Recovery')
    expect(stats).not.toHaveTextContent('+25% Faster Run/Walk')
    expect(stats).not.toHaveTextContent('+25% Faster Cast Rate')
    expect(stats).not.toHaveTextContent('+25% Faster Hit Recovery')
    expect(
      screen.queryByRole('heading', { level: 3, name: 'PD2 extra' }),
    ).not.toBeInTheDocument()
    expect(document.querySelector('.pd2-note')).toBeNull()
    expect(document.querySelector('.runeword-detail__pd2')).toBeNull()
    pd2.unmount()

    const pd2Steel = render(<RunewordDetail version="pd2" runewordId="steel" />)
    expect(
      within(sectionFor('Stats'))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(findRunewordById('steel')!.stats)
    expect(findRunewordById('steel')!.pd2Stats).toBeUndefined()
    pd2Steel.unmount()

    const pd2Ancients = render(<RunewordDetail version="pd2" runewordId="ancients-pledge" />)
    expect(
      within(sectionFor('Stats'))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(findRunewordById('ancients-pledge')!.stats)
    expect(findRunewordById('ancients-pledge')!.pd2Stats).toBeUndefined()
    pd2Ancients.unmount()

    const pd2Pattern = render(<RunewordDetail version="pd2" runewordId="pattern-pd2" />)
    expect(
      within(sectionFor('Stats'))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(findRunewordById('pattern-pd2')!.stats)
    pd2Pattern.unmount()

    const pd2Wisdom = render(<RunewordDetail version="pd2" runewordId="wisdom" />)
    expect(
      within(sectionFor('Stats'))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(findRunewordById('wisdom')!.pd2Stats)
    pd2Wisdom.unmount()
  })

  it('never renders a PD2 extra heading or PD2 note on any version', () => {
    for (const version of ['lod', 'd2r', 'd2r-rotw', 'pd2'] as const) {
      for (const runewordId of ['stealth', 'steel', 'wisdom']) {
        const { unmount } = render(<RunewordDetail version={version} runewordId={runewordId} />)
        expect(
          screen.queryByRole('heading', { level: 3, name: 'PD2 extra' }),
          `${version} ${runewordId} PD2 extra`,
        ).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 2, name: 'Project Diablo II' })).not.toBeInTheDocument()
        expect(document.querySelector('.pd2-note')).toBeNull()
        expect(document.querySelector('.runeword-detail__pd2')).toBeNull()
        unmount()
      }
    }

    const { unmount } = render(<RunewordDetail version="lod" runewordId="stealth" />)
    const classicStats = sectionFor('Stats')
    expect(classicStats).toHaveTextContent('+25% Faster Run/Walk')
    expect(classicStats).not.toHaveTextContent('+10% Faster Run/Walk')
    unmount()

    render(<RunewordDetail version="d2r" runewordId="stealth" />)
    const d2rStats = sectionFor('Stats')
    expect(d2rStats).toHaveTextContent('+25% Faster Run/Walk')
    expect(d2rStats).not.toHaveTextContent('+10% Faster Run/Walk')
  })

  it('shows the unavailable notice with Available in only when the word is not in the active version', () => {
    render(<RunewordDetail version="lod" runewordId="authority" />)
    const notice = screen.getByRole('note')
    expect(notice).toHaveClass('runeword-detail__notice')
    expect(notice).toHaveTextContent(
      `This runeword is not available in ${VERSION_LABELS.lod}. Available in: ${VERSION_LABELS['d2r-rotw']}.`,
    )
    expect(notice).not.toHaveTextContent('Works in:')
    expect(notice).toHaveTextContent('LoD')
    expect(notice).toHaveTextContent('Reign of the Warlock')
    const page = screen.getByRole('article')
    const heading = screen.getByRole('heading', { level: 1, name: 'Authority' })
    expect(notice.parentElement).toBe(page)
    expectBefore(notice, heading, 'notice follows before heading')
    expect(screen.getByText('Mid')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/lod/runewords',
    )
    cleanup()

    render(<RunewordDetail version="pd2" runewordId="mosaic" />)
    const mosaicNotice = screen.getByRole('note')
    expect(mosaicNotice).toHaveTextContent(
      `This runeword is not available in ${VERSION_LABELS.pd2}. Available in: ${VERSION_LABELS.d2r}, ${VERSION_LABELS['d2r-rotw']}.`,
    )
    expect(mosaicNotice).not.toHaveTextContent('Works in:')
    expect(screen.getByRole('heading', { level: 1, name: 'Mosaic' })).toBeInTheDocument()
    expect(screen.getByText('Endgame')).toBeInTheDocument()
    cleanup()

    const availableCases = [
      { version: 'lod' as const, runewordId: 'stealth', name: 'Stealth' },
      { version: 'd2r-rotw' as const, runewordId: 'authority', name: 'Authority' },
      { version: 'd2r' as const, runewordId: 'mosaic', name: 'Mosaic' },
    ]
    for (const { version, runewordId, name } of availableCases) {
      const { unmount } = render(<RunewordDetail version={version} runewordId={runewordId} />)
      expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument()
      expect(screen.queryByRole('note'), `${version} ${runewordId}`).not.toBeInTheDocument()
      expect(document.querySelector('.runeword-detail__notice')).toBeNull()
      expect(screen.queryByText(/not available in/)).not.toBeInTheDocument()
      expect(screen.queryByText(/Works in:/)).not.toBeInTheDocument()
      expect(document.querySelector('.runeword-detail__works-in')).toBeNull()
      unmount()
    }
  })
})
