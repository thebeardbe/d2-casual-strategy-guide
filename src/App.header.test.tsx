import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { App } from './App'
import { versionLabel } from './lib/version'

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

function actNav() {
  return screen.getByRole('navigation', { name: 'Acts' })
}

function sectionsNav() {
  return screen.getByRole('navigation', { name: 'Guide sections' })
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

describe('App header', () => {
  it('shows the version pill and section navigation on non-home routes', () => {
    loadAt('#/d2r-rotw/runes')

    const pill = screen.getByRole('link', { name: versionLabel('d2r-rotw') })
    expect(pill).toHaveAttribute('href', '#/')
    const nav = sectionsNav()
    expect(within(nav).getByRole('link', { name: 'Maps' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/act/1',
    )
    expect(within(nav).getByRole('link', { name: 'Runes' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Runewords' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('shows act tabs and the guide button inside Maps', () => {
    loadAt('#/lod/act/1')

    expect(actNav()).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'How to read a map' })).toBeInTheDocument()
    expect(within(actNav()).getAllByRole('button')).toHaveLength(5)
  })

  it('hides act tabs and the guide button on Runes and Runewords', () => {
    loadAt('#/lod/runes')

    expect(screen.queryByRole('navigation', { name: 'Acts' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'How to read a map' })).not.toBeInTheDocument()
    expect(within(sectionsNav()).getByRole('link', { name: 'Runes' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('marks Runewords as the current section', () => {
    loadAt('#/pd2/runewords')

    expect(within(sectionsNav()).getByRole('link', { name: 'Runewords' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(sectionsNav()).getByRole('link', { name: 'Maps' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('navigates between Maps, Runes and Runewords from the header', () => {
    loadAt('#/lod/act/1')
    const nav = sectionsNav()

    fireEvent.click(within(nav).getByRole('link', { name: 'Runes' }))
    expect(window.location.hash).toBe('#/lod/runes')
    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()

    fireEvent.click(within(nav).getByRole('link', { name: 'Runewords' }))
    expect(window.location.hash).toBe('#/lod/runewords')
    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()

    fireEvent.click(within(nav).getByRole('link', { name: 'Maps' }))
    expect(window.location.hash).toBe('#/lod/act/1')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
  })

  it('shows the guide title as the brand and keeps the subtitle', () => {
    loadAt('#/lod/runes')

    expect(
      screen.getByRole('link', { name: 'Diablo II Casual Strategy Guide' }),
    ).toHaveAttribute('href', '#/')
    expect(screen.getByText('for LoD, PD2 and D2R')).toBeInTheDocument()
  })

  it('returns home when the brand is clicked', () => {
    loadAt('#/pd2/runes')

    fireEvent.click(screen.getByRole('link', { name: 'Diablo II Casual Strategy Guide' }))

    expect(window.location.hash).toBe('#/')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II Casual Strategy Guide' }),
    ).toBeInTheDocument()
  })

  it('returns home when the version pill is clicked', () => {
    loadAt('#/pd2/runes')

    fireEvent.click(screen.getByRole('link', { name: versionLabel('pd2') }))

    expect(window.location.hash).toBe('#/')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II Casual Strategy Guide' }),
    ).toBeInTheDocument()
  })
})

describe('WithNoFiller layout credit', () => {
  for (const hash of ['#/lod/act/1', '#/lod/act/1/jail-2', '#/lod/guide']) {
    it(`shows the layout credit on Maps destination route ${hash}`, () => {
      loadAt(hash)

      expect(screen.getByText(/Layout data from/)).toBeInTheDocument()
      const credit = screen.getByRole('link', { name: 'WithNoFiller' })
      expect(credit).toHaveAttribute('href', 'https://www.youtube.com/watch?v=J1EFUYGk4CA')
    })
  }

  for (const hash of ['#/', '#/lod', '#/lod/runes', '#/pd2/runewords']) {
    it(`omits the layout credit on route ${hash}`, () => {
      loadAt(hash)

      expect(screen.queryByText(/Layout data from/)).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'WithNoFiller' })).not.toBeInTheDocument()
    })
  }
})
