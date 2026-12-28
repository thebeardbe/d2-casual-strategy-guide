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

describe('App build routes and header', () => {
  it('renders a build URL and marks the Builds header link as current', () => {
    loadAt('#/d2r-rotw/builds/zealot-paladin-sc')

    expect(screen.getByRole('heading', { level: 1, name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    const nav = sectionsNav()
    const buildsLink = within(nav).getByRole('link', { name: 'Builds' })
    expect(buildsLink).toHaveAttribute('aria-current', 'page')
    expect(buildsLink).toHaveAttribute('href', '#/d2r-rotw/builds')
    expect(within(nav).getByRole('link', { name: 'Maps' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('renders the builds list and shows the Builds link for D2R versions only', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = loadAt(`#/${version}/builds`)
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
      expect(
        screen.queryByRole('heading', { name: 'Character Planner' }),
      ).not.toBeInTheDocument()
      const nav = sectionsNav()
      const buildsLink = within(nav).getByRole('link', { name: 'Builds' })
      expect(buildsLink, `${version} Builds link`).toHaveAttribute(
        'href',
        `#/${version}/builds`,
      )
      expect(buildsLink).toHaveAttribute('aria-current', 'page')
      expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toHaveAttribute(
        'href',
        `#/${version}/builds/zealot-paladin-sc`,
      )
      unmount()
      cleanup()
      resetHash()
    }

    for (const hash of ['#/lod/runes', '#/pd2/runewords']) {
      const { unmount } = loadAt(hash)
      expect(
        within(sectionsNav()).queryByRole('link', { name: 'Builds' }),
        `${hash} has no Builds link`,
      ).not.toBeInTheDocument()
      unmount()
      cleanup()
      resetHash()
    }
  })

  it('opens the Character Planner from the D2R destination menu card', () => {
    loadAt('#/d2r')

    const cardHeading = screen.getByRole('heading', { level: 2, name: 'Character Planner' })
    const card = cardHeading.closest('a')
    expect(card).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(card as HTMLElement)

    expect(window.location.hash).toBe('#/d2r/builds')
    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Character Planner' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toHaveAttribute(
      'href',
      '#/d2r/builds/zealot-paladin-sc',
    )
  })

  it('does not show the Character Planner card on LoD or PD2 menus', () => {
    for (const [version, label] of [
      ['lod', 'LoD'],
      ['pd2', 'PD2'],
    ] as const) {
      const { unmount } = loadAt(`#/${version}`)
      expect(
        screen.queryByRole('heading', { level: 2, name: 'Character Planner' }),
        `${label} menu has no Character Planner card`,
      ).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: versionLabel(version) })).toBeInTheDocument()
      unmount()
      cleanup()
      resetHash()
    }
  })

  it('falls back to the builds list empty state for a LoD direct build URL', () => {
    loadAt('#/lod/builds/zealot-paladin-sc')

    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(screen.getByText('No builds are available for LoD yet.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(
      within(sectionsNav()).queryByRole('link', { name: 'Builds' }),
    ).not.toBeInTheDocument()
  })

  it('falls back to the builds list for an unknown build id URL', () => {
    loadAt('#/d2r/builds/not-a-build')

    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toHaveAttribute(
      'href',
      '#/d2r/builds/zealot-paladin-sc',
    )
  })

  it('returns to the builds list when Escape is pressed on a build page', () => {
    loadAt('#/d2r-rotw/builds/zealot-paladin-sc/13')
    expect(screen.getByRole('heading', { level: 2, name: 'Level 13' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(window.location.hash).toBe('#/d2r-rotw/builds')
    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
  })

  it('ignores Escape on a build page while a modifier key is held', () => {
    loadAt('#/d2r-rotw/builds/zealot-paladin-sc/13')

    fireEvent.keyDown(window, { key: 'Escape', shiftKey: true })

    expect(window.location.hash).toBe('#/d2r-rotw/builds/zealot-paladin-sc/13')
    expect(screen.getByRole('heading', { level: 2, name: 'Level 13' })).toBeInTheDocument()
  })
})
