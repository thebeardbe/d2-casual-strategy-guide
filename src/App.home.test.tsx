import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { App } from './App'
import indexHtml from '../index.html?raw'
import { VERSION_STORAGE_KEY, versionLabel } from './lib/version'

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

function destinationLink(title: 'Maps' | 'Runes' | 'Runewords') {
  const heading = screen.getByRole('heading', { level: 2, name: title })
  const link = heading.closest('a')
  if (!link) throw new Error(`No destination link wraps the ${title} heading`)
  return link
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

describe('App home and versions', () => {
  it('renders the version selection home at #/', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II Casual Strategy Guide' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Guide sections' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Acts' })).not.toBeInTheDocument()
    expect(screen.getByText('for LoD, PD2 and D2R')).toBeInTheDocument()
    expect(window.location.hash).toBe('')
  })

  it('uses the guide title as the document title', () => {
    expect(indexHtml).toMatch(/<title>Diablo II Casual Strategy Guide<\/title>/)
  })

  it('stores the chosen LoD version and opens its destination menu', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /^LoD/ }))

    expect(window.location.hash).toBe('#/lod')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('lod')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Lord of Destruction' }),
    ).toBeInTheDocument()
  })

  it('chooses d2r-rotw by default when the D2R card is picked', () => {
    render(<App />)

    const toggle = screen.getByRole('checkbox', { name: 'Reign of the Warlock' })
    expect(toggle).toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: /^D2R/ }))

    expect(window.location.hash).toBe('#/d2r-rotw')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Diablo II: Resurrected (Reign of the Warlock)',
      }),
    ).toBeInTheDocument()
  })

  it('chooses d2r when the Reign of the Warlock toggle is unchecked', () => {
    render(<App />)

    const toggle = screen.getByRole('checkbox', { name: 'Reign of the Warlock' })
    fireEvent.click(toggle)
    expect(toggle).not.toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: /^D2R/ }))

    expect(window.location.hash).toBe('#/d2r')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Resurrected' }),
    ).toBeInTheDocument()
  })

  it('stores the chosen PD2 version and opens its destination menu', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /^PD2/ }))

    expect(window.location.hash).toBe('#/pd2')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('pd2')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Project Diablo II' }),
    ).toBeInTheDocument()
  })

  it('links Maps, Runes and Runewords from the destination menu', () => {
    loadAt('#/pd2')

    expect(destinationLink('Maps')).toHaveAttribute('href', '#/pd2/act/1')
    expect(destinationLink('Runes')).toHaveAttribute('href', '#/pd2/runes')
    expect(destinationLink('Runewords')).toHaveAttribute('href', '#/pd2/runewords')
  })

  it('opens the Act I chart from the Maps destination', () => {
    loadAt('#/pd2')

    fireEvent.click(destinationLink('Maps'))

    expect(window.location.hash).toBe('#/pd2/act/1')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('opens the Runes page from the destination menu', () => {
    loadAt('#/lod')

    fireEvent.click(destinationLink('Runes'))

    expect(window.location.hash).toBe('#/lod/runes')
    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
  })

  it('opens the Runewords page from the destination menu', () => {
    loadAt('#/d2r')

    fireEvent.click(destinationLink('Runewords'))

    expect(window.location.hash).toBe('#/d2r/runewords')
    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
  })

  it('updates the stored version when opening a version-prefixed link', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'lod')
    loadAt('#/d2r-rotw/runes')

    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: versionLabel('d2r-rotw') })).toBeInTheDocument()
  })

  it('resolves legacy act links to the stored version', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    loadAt('#/act/1/jail-2')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Jail - Level 2')
    expect(screen.getByRole('link', { name: 'PD2' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(window.location.hash).toBe('#/pd2/act/1')
  })

  it('falls back to the stored version menu for an unknown version', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    expect(() => loadAt('#/not-a-version')).not.toThrow()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Project Diablo II' }),
    ).toBeInTheDocument()
  })

  it('falls back to the version menu for an unknown path inside a version', () => {
    expect(() => loadAt('#/lod/not-a-page')).not.toThrow()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Lord of Destruction' }),
    ).toBeInTheDocument()
  })

  it('never uses the phrase "not covered" on home, menu, runes or runewords pages', () => {
    const hashes = [
      '#/',
      '#/lod',
      '#/d2r',
      '#/d2r-rotw',
      '#/pd2',
      '#/lod/runes',
      '#/pd2/runes',
      '#/lod/runewords',
      '#/pd2/runewords',
    ]
    for (const hash of hashes) {
      const { unmount } = loadAt(hash)
      expect(document.body.textContent ?? '', hash).not.toMatch(/not covered/i)
      unmount()
      cleanup()
      resetHash()
    }
  })

  it('warns and still renders when localStorage throws', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    expect(() => loadAt('#/unknown')).not.toThrow()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Lord of Destruction' }),
    ).toBeInTheDocument()
    expect(warn).toHaveBeenCalled()
  })
})
