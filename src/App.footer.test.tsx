import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { App } from './App'
import { CHECKED_VERSIONS, formatLastUpdated } from './data/siteMeta'

const EXPECTED_FOOTER_TEXT =
  'Last updated 29 December 2026 · Checked against LoD 1.14d, D2R 3.3 (Reign of the Warlock, Season 16) and PD2 Season 14.'

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

function getFooter() {
  const footer = document.querySelector('footer.site-footer')
  if (!(footer instanceof HTMLElement)) throw new Error('No footer.site-footer rendered')
  return footer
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

const routes = [
  ['home', '#/', 'Diablo II Casual Strategy Guide'],
  ['destination menu', '#/lod', 'Diablo II: Lord of Destruction'],
  ['maps act chart', '#/pd2/act/1', 'Act I'],
  ['area detail', '#/lod/act/1/jail-2', 'Jail - Level 2'],
  ['guide', '#/d2r/guide', 'How to read a map'],
  ['areas by level', '#/d2r-rotw/areas', 'Areas by level'],
  ['runes', '#/lod/runes', 'Runes'],
  ['rune focus', '#/lod/runes/tal', 'Runes'],
  ['runewords', '#/pd2/runewords', 'Runewords'],
  ['runeword detail', '#/d2r-rotw/runewords/leaf', 'Leaf'],
] as const

describe('App site footer', () => {
  it('builds the expected footer text from the site metadata exports', () => {
    const pieces = CHECKED_VERSIONS.map(({ label, patch }) => `${label} ${patch}`)
    const list = `${pieces.slice(0, -1).join(', ')} and ${pieces[pieces.length - 1]}`
    expect(`Last updated ${formatLastUpdated()} · Checked against ${list}.`).toBe(
      EXPECTED_FOOTER_TEXT,
    )
  })

  for (const [label, hash, heading] of routes) {
    it(`renders the full footer on the ${label} route (${hash})`, () => {
      loadAt(hash)

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading)
      const footer = getFooter()
      expect(footer.tagName).toBe('FOOTER')
      expect(footer).toHaveClass('site-footer')
      expect(footer.textContent).toBe(EXPECTED_FOOTER_TEXT)
    })
  }

  it('places the footer after main inside the app wrapper', () => {
    loadAt('#/lod/act/1')

    const app = document.querySelector('.app')
    const main = document.querySelector('main')
    const footer = getFooter()
    expect(app).not.toBeNull()
    expect(main).not.toBeNull()
    expect(footer.parentElement).toBe(app)
    expect(main?.parentElement).toBe(app)
    expect(main?.nextElementSibling).toBe(footer)
    expect(footer.previousElementSibling).toBe(main)
  })

  it('keeps the same footer element and text while navigating between routes', async () => {
    loadAt('#/')
    const footer = getFooter()
    expect(footer.textContent).toBe(EXPECTED_FOOTER_TEXT)

    const visits = [
      ['#/lod/runes', 'Runes'],
      ['#/lod/runewords/leaf', 'Leaf'],
      ['#/lod/act/1/jail-2', 'Jail - Level 2'],
      ['#/lod/guide', 'How to read a map'],
      ['#/lod', 'Diablo II: Lord of Destruction'],
    ] as const

    for (const [hash, heading] of visits) {
      window.location.hash = hash
      fireEvent(window, new HashChangeEvent('hashchange'))

      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading)
      })
      const nextFooter = getFooter()
      expect(nextFooter, hash).toBe(footer)
      expect(nextFooter.textContent, hash).toBe(EXPECTED_FOOTER_TEXT)
    }
  })

  it('renders identical footer content on separate loads of every route', () => {
    const contents = new Set<string>()
    for (const [, hash] of routes) {
      const { unmount } = loadAt(hash)
      contents.add(getFooter().outerHTML)
      unmount()
      cleanup()
      resetHash()
    }

    expect(contents.size).toBe(1)
    expect([...contents][0]).toBe(
      `<footer class="site-footer">${EXPECTED_FOOTER_TEXT}</footer>`,
    )
  })
})
