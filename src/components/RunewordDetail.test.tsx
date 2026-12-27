import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { RUNEWORD_PAGE_SOURCES } from '../data/runes/runewords'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function sectionFor(headingName: string) {
  const heading = screen.getByRole('heading', { level: 2, name: headingName })
  const section = heading.closest('section')
  if (!section) throw new Error(`No section wraps the ${headingName} heading`)
  return section
}

describe('Runeword detail page', () => {
  it('renders the Leaf detail page with vendor, stats, classes, useful window and sources', () => {
    render(<RunewordDetail version="lod" runewordId="leaf" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Leaf' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/lod/runewords',
    )

    expect(screen.getByText('Drognan, Lut Gholein, Act II')).toBeInTheDocument()
    expect(screen.getByText('Normal')).toBeInTheDocument()
    expect(
      screen.getByText('a white 2-socket staff with +3 to Fire Ball'),
    ).toBeInTheDocument()

    const usefulFor = sectionFor('Useful for')
    expect(usefulFor).toHaveTextContent('Assassin, Sorceress')
    expect(usefulFor).not.toHaveTextContent('Warlock')

    const stayingUseful = sectionFor('How long it stays useful')
    expect(stayingUseful).toHaveTextContent('From level 19 to about level 45.')
    expect(stayingUseful).toHaveTextContent('Replaced by: Spirit or Heart of the Oak')

    expect(sectionFor('Stats')).toHaveTextContent('+3 to Fire Skills')
    expect(sectionFor('Why use it')).toHaveTextContent(/Buy a white 2-socket staff with \+3 to Fire Ball/)

    expect(
      screen.getByText('Builds that use this runeword: links coming in a later update.'),
    ).toBeInTheDocument()

    for (const source of RUNEWORD_PAGE_SOURCES) {
      expect(screen.getByRole('link', { name: source.label })).toHaveAttribute('href', source.url)
    }
  })

  it('hides Warlock from Useful for on LoD, D2R and PD2 even when the runeword is tagged', () => {
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      for (const runewordId of ['leaf', 'stealth', 'enigma']) {
        const { unmount } = render(<RunewordDetail version={version} runewordId={runewordId} />)
        const usefulFor = sectionFor('Useful for')
        expect(usefulFor, `${version} ${runewordId}`).not.toHaveTextContent('Warlock')
        unmount()
      }
    }

    const { unmount } = render(<RunewordDetail version="lod" runewordId="leaf" />)
    expect(sectionFor('Useful for')).toHaveTextContent('Assassin, Sorceress')
    unmount()
  })

  it('shows Warlock in Useful for on d2r-rotw when the runeword is tagged', () => {
    for (const runewordId of ['leaf', 'stealth', 'enigma']) {
      const { unmount } = render(<RunewordDetail version="d2r-rotw" runewordId={runewordId} />)
      const usefulFor = sectionFor('Useful for')
      expect(usefulFor, `d2r-rotw ${runewordId}`).toHaveTextContent('Warlock')
      unmount()
    }

    const { unmount } = render(<RunewordDetail version="d2r-rotw" runewordId="leaf" />)
    expect(sectionFor('Useful for')).toHaveTextContent('Assassin, Sorceress, Warlock')
    unmount()
  })

  it('ends the useful-until guidance with one period with and without a replacement', () => {
    const stealthRender = render(<RunewordDetail version="lod" runewordId="stealth" />)
    const stealthGuidance = screen.getByText(
      'Nightmare, or once you can make Treachery or Duress.',
    )
    expect(stealthGuidance).toBeInTheDocument()
    expect(stealthGuidance.textContent ?? '').not.toMatch(/\.\./)
    expect(sectionFor('How long it stays useful')).toHaveTextContent(
      'Replaced by: Treachery or Duress',
    )
    stealthRender.unmount()

    const enigmaRender = render(<RunewordDetail version="lod" runewordId="enigma" />)
    const enigmaGuidance = screen.getByText('endgame.')
    expect(enigmaGuidance).toBeInTheDocument()
    expect(enigmaGuidance.textContent ?? '').not.toMatch(/\.\./)
    expect(sectionFor('How long it stays useful')).toHaveTextContent(
      'It stays useful into the endgame.',
    )
    enigmaRender.unmount()
  })

  it('shows the Insight replacement guidance and Act II mercenary label', () => {
    render(<RunewordDetail version="lod" runewordId="insight" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Insight' })).toBeInTheDocument()
    expect(sectionFor('How long it stays useful')).toHaveTextContent(
      'Replaced by: Infinity on the mercenary',
    )
    expect(screen.getByText(/On a mercenary:/)).toHaveTextContent(
      'On a mercenary: Act II: Desert Mercenary (polearm or spear)',
    )
  })

  it('shows Enigma as useful into the endgame with no replacement or mercenary line', () => {
    render(<RunewordDetail version="lod" runewordId="enigma" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Enigma' })).toBeInTheDocument()
    expect(sectionFor('How long it stays useful')).toHaveTextContent(
      'It stays useful into the endgame.',
    )
    expect(screen.queryByText(/Replaced by:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/On a mercenary:/)).not.toBeInTheDocument()
    expect(screen.queryByText('Where to buy')).not.toBeInTheDocument()
  })

  it('renders a graceful fallback for an unknown runeword id', () => {
    render(<RunewordDetail version="pd2" runewordId="not-a-runeword" />)

    expect(screen.getByText('That runeword is not in this guide.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/pd2/runewords',
    )
  })

  it('uses the active version in the back link', () => {
    render(<RunewordDetail version="d2r-rotw" runewordId="leaf" />)

    const back = screen.getByRole('link', { name: 'Back to the runewords' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/runewords')
    const heading = screen.getByRole('heading', { level: 1, name: 'Leaf' })
    expect(within(heading.closest('article') as HTMLElement).getByText('Early')).toBeInTheDocument()
  })
})
