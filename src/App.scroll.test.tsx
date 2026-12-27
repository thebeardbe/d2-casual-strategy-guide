import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { App } from './App'

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
  resetHash()
})

describe('App route scroll reset', () => {
  it('scrolls to the top of the window on initial render', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    loadAt('#/lod/runes')

    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('scrolls to the top when navigating to a new route', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    loadAt('#/lod')
    scrollTo.mockClear()

    const runesHeading = screen.getByRole('heading', { level: 2, name: 'Runes' })
    const link = runesHeading.closest('a')
    if (!link) throw new Error('No destination link wraps the Runes heading')
    fireEvent.click(link)

    expect(window.location.hash).toBe('#/lod/runes')
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('scrolls to the top on a hash change', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    loadAt('#/lod/runes')
    scrollTo.mockClear()

    act(() => {
      window.location.hash = '#/pd2/runewords'
      window.dispatchEvent(new Event('hashchange'))
    })

    expect(window.location.hash).toBe('#/pd2/runewords')
    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })
})
