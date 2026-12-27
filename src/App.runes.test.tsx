import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { App } from './App'
import { VERSION_STORAGE_KEY } from './lib/version'

let scrollIntoViewMock: ReturnType<typeof vi.fn>
let originalScrollIntoView: PropertyDescriptor | undefined

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

function bodyRows() {
  const table = screen.getByRole('table')
  return within(table).getAllByRole('row').slice(1)
}

beforeEach(() => {
  window.localStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  originalScrollIntoView = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'scrollIntoView',
  )
  scrollIntoViewMock = vi.fn()
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value: scrollIntoViewMock,
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
  resetHash()
  if (originalScrollIntoView) {
    Object.defineProperty(Element.prototype, 'scrollIntoView', originalScrollIntoView)
  } else {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  }
})

describe('App rune focus route', () => {
  it('renders the Runes page focused on a versioned rune route', () => {
    loadAt('#/lod/runes/tal')

    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
    expect(screen.getByText('Showing Tal')).toBeInTheDocument()
    const focused = document.querySelectorAll('.rune-row--focused')
    expect(focused).toHaveLength(1)
    expect(focused[0].textContent).toContain('Tal')
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: 'center' })
    expect(scrollIntoViewMock.mock.instances[0]).toBe(focused[0])
    expect(screen.getByRole('link', { name: 'LoD' })).toHaveAttribute('href', '#/')
  })

  it('falls back to the plain Runes page for an unknown rune id', () => {
    loadAt('#/lod/runes/not-a-rune')

    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
    expect(screen.queryByText(/Showing /)).not.toBeInTheDocument()
    expect(document.querySelector('.rune-row--focused')).toBeNull()
    expect(bodyRows()).toHaveLength(33)
    expect(scrollIntoViewMock).not.toHaveBeenCalled()
  })

  it('uses the stored version for a legacy rune focus link', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    loadAt('#/runes/tal')

    expect(screen.getByText('Showing Tal')).toBeInTheDocument()
    expect(rowForRune('Tal')).toHaveClass('rune-row--focused')
    expect(screen.getByRole('link', { name: 'PD2' })).toBeInTheDocument()
  })

  it('defaults a legacy rune focus link to LoD when no version is stored', () => {
    loadAt('#/runes/tal')

    expect(screen.getByText('Showing Tal')).toBeInTheDocument()
    expect(rowForRune('Tal')).toHaveClass('rune-row--focused')
    expect(screen.getByRole('link', { name: 'LoD' })).toBeInTheDocument()
  })

  it('returns from a focused rune route to the plain runes route with Escape', () => {
    loadAt('#/pd2/runes/tal')
    expect(screen.getByText('Showing Tal')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(window.location.hash).toBe('#/pd2/runes')
    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
    expect(screen.queryByText(/Showing /)).not.toBeInTheDocument()
    expect(document.querySelector('.rune-row--focused')).toBeNull()
  })

  it('ignores Escape with a modifier held on a focused rune route', () => {
    loadAt('#/lod/runes/tal')

    fireEvent.keyDown(window, { key: 'Escape', shiftKey: true })

    expect(window.location.hash).toBe('#/lod/runes/tal')
    expect(screen.getByText('Showing Tal')).toBeInTheDocument()
  })
})

function rowForRune(name: string) {
  const row = bodyRows().find(
    (candidate) => candidate.querySelector('.rune-badge')?.textContent === name,
  )
  if (!row) throw new Error(`No table row for rune ${name}`)
  return row
}
