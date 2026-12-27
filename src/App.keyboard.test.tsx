import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
  resetHash()
})

describe('App modifier keys', () => {
  const modifiers = [
    ['altKey', 'Alt'],
    ['ctrlKey', 'Ctrl'],
    ['metaKey', 'Meta'],
    ['shiftKey', 'Shift'],
  ] as const

  for (const [modifier, label] of modifiers) {
    for (const key of ['ArrowLeft', 'ArrowRight'] as const) {
      it(`ignores ${key} while ${label} is held`, () => {
        loadAt('#/lod/act/1/jail-2')

        fireEvent.keyDown(window, { key, [modifier]: true })

        expect(window.location.hash).toBe('#/lod/act/1/jail-2')
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Jail - Level 2')
      })
    }
  }

  it('ignores Escape while a modifier is held', () => {
    loadAt('#/lod/act/1/jail-2')

    fireEvent.keyDown(window, { key: 'Escape', shiftKey: true })

    expect(window.location.hash).toBe('#/lod/act/1/jail-2')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Jail - Level 2')
  })
})
