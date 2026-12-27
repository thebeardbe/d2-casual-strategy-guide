import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { App } from './App'
import { versionLabel } from './lib/version'

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

function sectionsNav() {
  return screen.getByRole('navigation', { name: 'Guide sections' })
}

function detailsFor(prefix: string) {
  const summary = [...document.querySelectorAll('details > summary')].find((element) =>
    (element.textContent ?? '').startsWith(prefix),
  )
  const details = summary?.parentElement
  if (!details) throw new Error(`No details section starting with ${prefix}`)
  return details as HTMLElement
}

function listAfterHeading(container: HTMLElement, headingName: string) {
  const heading = within(container).getByRole('heading', { level: 3, name: headingName })
  const list = heading.nextElementSibling
  if (!list || list.tagName !== 'UL') return []
  return [...list.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

beforeEach(() => {
  window.localStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
  resetHash()
})

describe('App runeword detail route', () => {
  it('renders the Leaf detail page with vendor, classes and placeholder builds line', () => {
    loadAt('#/d2r-rotw/runewords/leaf')

    expect(screen.getByRole('heading', { level: 1, name: 'Leaf' })).toBeInTheDocument()
    expect(screen.getByText('Drognan, Lut Gholein, Act II')).toBeInTheDocument()
    expect(screen.getByText('Normal')).toBeInTheDocument()
    expect(screen.getByText('a white 2-socket staff with +3 to Fire Ball')).toBeInTheDocument()
    const usefulFor = detailsFor('Useful for:')
    expect(usefulFor.tagName).toBe('DETAILS')
    expect(listAfterHeading(usefulFor, 'Useful for')).toEqual([
      'Assassin',
      'Sorceress',
      'Warlock',
    ])
    expect(
      screen.getByText('Builds that use this runeword: links coming in a later update.'),
    ).toBeInTheDocument()
  })

  it('marks Runewords as the current section and shows the version pill on a detail page', () => {
    loadAt('#/d2r-rotw/runewords/leaf')

    const nav = sectionsNav()
    expect(within(nav).getByRole('link', { name: 'Runewords' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Runes' })).not.toHaveAttribute('aria-current')
    expect(within(nav).getByRole('link', { name: 'Maps' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('link', { name: versionLabel('d2r-rotw') })).toHaveAttribute(
      'href',
      '#/',
    )
  })

  it('returns to the runewords list when Escape is pressed on a detail page', () => {
    loadAt('#/lod/runewords/leaf')
    expect(screen.getByRole('heading', { level: 1, name: 'Leaf' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(window.location.hash).toBe('#/lod/runewords')
    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(24)
  })

  it('renders the runewords list for an unknown runeword id instead of crashing', () => {
    loadAt('#/lod/runewords/not-a-runeword')

    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(24)
    expect(screen.queryByText('That runeword is not in this guide.')).not.toBeInTheDocument()
  })

  it('shows an unavailable notice naming LoD and Reign of the Warlock on a RotW-only detail URL', () => {
    loadAt('#/lod/runewords/authority')

    const notice = screen.getByRole('note')
    expect(notice).toHaveClass('runeword-detail__notice')
    expect(notice).toHaveTextContent('This runeword is not available in LoD.')
    expect(notice).toHaveTextContent('Available in: D2R · Reign of the Warlock.')
    expect(notice).not.toHaveTextContent('Works in:')
    expect(screen.getByRole('heading', { level: 1, name: 'Authority' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/lod/runewords',
    )
  })

  it('shows an unavailable notice on the PD2 detail URL for the D2R-only Mosaic', () => {
    loadAt('#/pd2/runewords/mosaic')

    const notice = screen.getByRole('note')
    expect(notice).toHaveClass('runeword-detail__notice')
    expect(notice).toHaveTextContent('This runeword is not available in PD2.')
    expect(notice).toHaveTextContent('Available in: D2R, D2R · Reign of the Warlock.')
    expect(notice).not.toHaveTextContent('Works in:')
    expect(screen.getByRole('heading', { level: 1, name: 'Mosaic' })).toBeInTheDocument()
  })

  it('does not show the unavailable notice for an available runeword URL', () => {
    loadAt('#/lod/runewords/stealth')

    expect(screen.getByRole('heading', { level: 1, name: 'Stealth' })).toBeInTheDocument()
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    expect(document.querySelector('.runeword-detail__notice')).toBeNull()
    expect(screen.queryByText(/not available in/)).not.toBeInTheDocument()
  })

  it('returns to the runewords list via the back link', async () => {
    loadAt('#/pd2/runewords/leaf')
    const back = screen.getByRole('link', { name: 'Back to the runewords' })
    expect(back).toHaveAttribute('href', '#/pd2/runewords')

    fireEvent.click(back)

    await waitFor(() => {
      expect(window.location.hash).toBe('#/pd2/runewords')
    })
    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
  })

  it('ignores Escape with a modifier held on a detail page', () => {
    loadAt('#/lod/runewords/enigma')

    fireEvent.keyDown(window, { key: 'Escape', shiftKey: true })

    expect(window.location.hash).toBe('#/lod/runewords/enigma')
    expect(screen.getByRole('heading', { level: 1, name: 'Enigma' })).toBeInTheDocument()
  })
})
