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

describe('App guide route', () => {
  it('shows the guide when the initial hash is #/guide', () => {
    loadAt('#/guide')

    expect(screen.getByRole('heading', { level: 1, name: 'How to read a map' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Act I map chart' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'LoD' })).toHaveAttribute('href', '#/')
  })

  it('shows the guide for a version-prefixed hash', () => {
    loadAt('#/pd2/guide')

    expect(screen.getByRole('heading', { level: 1, name: 'How to read a map' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'PD2' })).toBeInTheDocument()
  })

  it('switches to the guide when the header button is clicked', () => {
    loadAt('#/lod/act/1')

    fireEvent.click(screen.getByRole('button', { name: 'How to read a map' }))

    expect(window.location.hash).toBe('#/lod/guide')
    expect(screen.getByRole('heading', { level: 1, name: 'How to read a map' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Act I map chart' })).not.toBeInTheDocument()
  })

  it('returns to the chart from the guide with Escape', () => {
    loadAt('#/guide')

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(window.location.hash).toBe('#/lod/act/1')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('keeps the version when leaving the guide with Escape', () => {
    loadAt('#/pd2/guide')

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(window.location.hash).toBe('#/pd2/act/1')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('returns to the chart from the guide with the back button', () => {
    loadAt('#/guide')

    fireEvent.click(screen.getByRole('button', { name: 'Back to the chart' }))

    expect(window.location.hash).toBe('#/lod/act/1')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('keeps the version when leaving the guide with the back button', () => {
    loadAt('#/pd2/guide')

    fireEvent.click(screen.getByRole('button', { name: 'Back to the chart' }))

    expect(window.location.hash).toBe('#/pd2/act/1')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('links to the video moments that explain the hallway and the categories', () => {
    loadAt('#/guide')

    const hallway = screen.getByRole('link', { name: /2:27/ })
    expect(hallway).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=J1EFUYGk4CA&t=147s',
    )

    const categories = screen.getByRole('link', { name: /5:43/ })
    expect(categories).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=J1EFUYGk4CA&t=343s',
    )
  })
})
