import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { App } from './App'
import { availableActs } from './data/acts'
import { VERSION_STORAGE_KEY } from './lib/version'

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

describe('App Areas by level routes', () => {
  it('shows the unfiltered areas page from a versioned route and marks Maps active', () => {
    loadAt('#/d2r-rotw/areas')

    expect(screen.getByRole('heading', { level: 1, name: 'Areas by level' })).toBeInTheDocument()
    expect(screen.queryByText(/Act V areas are not in the map/)).not.toBeInTheDocument()
    expect(screen.getByRole('article')).not.toHaveTextContent(/codex/i)
    const totalAreas = availableActs.reduce((sum, act) => sum + act.areas.length, 0)
    expect(screen.getAllByRole('row')).toHaveLength(totalAreas + 1)
    const nav = sectionsNav()
    expect(within(nav).getByRole('link', { name: 'Maps' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Runes' })).not.toHaveAttribute('aria-current')
  })

  it('opens the areas page from the Areas by level control in the Maps header', () => {
    loadAt('#/lod/act/1')

    fireEvent.click(screen.getByRole('button', { name: 'Areas by level' }))

    expect(window.location.hash).toBe('#/lod/areas')
    expect(screen.getByRole('heading', { level: 1, name: 'Areas by level' })).toBeInTheDocument()
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('lod')
  })

  it('renders a filtered route and clicking an area navigates to its map area page', async () => {
    loadAt('#/lod/areas/normal/26-40')

    expect(screen.getByText(/Showing \d+ areas in Normal from area level 26 to 40\./)).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Outer Steppes' })
    expect(link).toHaveAttribute('href', '#/lod/act/4/outer-steppes')

    fireEvent.click(link)

    await waitFor(() => {
      expect(window.location.hash).toBe('#/lod/act/4/outer-steppes')
    })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Outer Steppes')
  })

  it('resolves a legacy areas link through the stored version', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    loadAt('#/areas/hell/54-99')

    expect(screen.getByRole('heading', { level: 1, name: 'Areas by level' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'PD2' })).toBeInTheDocument()
    expect(
      screen.getByText(/Showing \d+ areas in Hell from area level 54 to 99\./),
    ).toBeInTheDocument()
  })

  it('falls back to the unfiltered areas page for an invalid difficulty or range', () => {
    loadAt('#/lod/areas/bogus/40-26')

    expect(screen.getByRole('heading', { level: 1, name: 'Areas by level' })).toBeInTheDocument()
    expect(screen.getByText(/Showing all \d+ areas in Acts I to V\./)).toBeInTheDocument()
    expect(screen.getByLabelText('Difficulty')).toHaveValue('normal')
    expect(screen.getByLabelText('Minimum area level')).toHaveValue('1')
    expect(screen.getByLabelText('Maximum area level')).toHaveValue('99')
  })
})
