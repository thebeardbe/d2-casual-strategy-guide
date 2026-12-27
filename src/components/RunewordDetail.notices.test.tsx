import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { findRunewordById } from '../data/runes/runewords'
import { PD2_WIKI_SOURCE } from '../data/runes/sources'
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

describe('Runeword detail stats, PD2 note and availability notices', () => {
  it('renders the PD2 extra note inside Stats only on pd2 with the PD2 wiki link', () => {
    const stealthNote = findRunewordById('stealth')!.pd2Note!
    const pd2 = render(<RunewordDetail version="pd2" runewordId="stealth" />)
    const stats = sectionFor('Stats')
    expect(within(stats).getByRole('heading', { level: 3, name: 'PD2 extra' })).toHaveClass(
      'runeword-detail__subheading',
    )
    expect(stats).toHaveTextContent(stealthNote)
    const wiki = within(stats).getByRole('link', { name: PD2_WIKI_SOURCE.label })
    expect(wiki).toHaveAttribute('href', PD2_WIKI_SOURCE.url)
    expect(document.querySelector('.pd2-note')).toBeNull()
    expect(screen.queryByRole('heading', { level: 2, name: 'Project Diablo II' })).not.toBeInTheDocument()
    pd2.unmount()

    for (const version of ['lod', 'd2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<RunewordDetail version={version} runewordId="stealth" />)
      expect(
        screen.queryByRole('heading', { level: 3, name: 'PD2 extra' }),
        `${version} Stealth note`,
      ).not.toBeInTheDocument()
      expect(document.querySelector('.pd2-note')).toBeNull()
      expect(document.querySelector('.runeword-detail__pd2')).toBeNull()
      unmount()
    }

    const pd2Wisdom = render(<RunewordDetail version="pd2" runewordId="wisdom" />)
    expect(sectionFor('Stats')).toHaveTextContent(findRunewordById('wisdom')!.pd2Note!)
    pd2Wisdom.unmount()

    const d2rWisdom = render(<RunewordDetail version="d2r" runewordId="wisdom" />)
    expect(screen.queryByRole('heading', { level: 3, name: 'PD2 extra' })).not.toBeInTheDocument()
    d2rWisdom.unmount()

    render(<RunewordDetail version="pd2" runewordId="steel" />)
    expect(screen.queryByRole('heading', { level: 3, name: 'PD2 extra' })).not.toBeInTheDocument()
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
