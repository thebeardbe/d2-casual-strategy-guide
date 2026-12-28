import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { App } from './App'
import { availableActs, ROMAN_NUMERALS } from './data/acts'
import { VERSION_STORAGE_KEY } from './lib/version'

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

describe('App Maps', () => {
  it('renders the five act tabs with only the built acts enabled', () => {
    loadAt('#/lod/act/1')

    const tabs = within(actNav()).getAllByRole('button')
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'Act I',
      'Act II',
      'Act III',
      'Act IV',
      'Act V',
    ])
    // Derive the split from the data rather than naming the built acts here:
    // each tab is enabled exactly when its act is in availableActs, so adding
    // an act does not require editing this test.
    const built = new Set(availableActs.map((act) => act.number))
    expect(built.size, 'availableActs lists no act twice').toBe(availableActs.length)
    for (const [index, roman] of ROMAN_NUMERALS.entries()) {
      const enabled = built.has(index + 1)
      const tab = within(actNav()).getByRole('button', { name: `Act ${roman}` })
      if (enabled) {
        expect(tab, `Act ${roman} is built, so its tab must be enabled`).toBeEnabled()
      } else {
        expect(tab, `Act ${roman} is not built, so its tab must be disabled`).toBeDisabled()
      }
    }
  })

  it('shows the Act II chart when the Act II tab is clicked', () => {
    loadAt('#/lod/act/1')

    fireEvent.click(within(actNav()).getByRole('button', { name: 'Act II' }))

    expect(window.location.hash).toBe('#/lod/act/2')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act II')
    expect(screen.getByRole('group', { name: 'Act II map chart' })).toBeInTheDocument()
    expect(within(actNav()).getByRole('button', { name: 'Act II' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(actNav()).getByRole('button', { name: 'Act I' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('shows the Act III chart when the Act III tab is clicked', () => {
    loadAt('#/lod/act/1')

    fireEvent.click(within(actNav()).getByRole('button', { name: 'Act III' }))

    expect(window.location.hash).toBe('#/lod/act/3')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act III')
    expect(screen.getByRole('group', { name: 'Act III map chart' })).toBeInTheDocument()
    expect(within(actNav()).getByRole('button', { name: 'Act III' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(actNav()).getByRole('button', { name: 'Act I' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('shows the Act V chart when the Act V tab is clicked', () => {
    loadAt('#/lod/act/1')

    fireEvent.click(within(actNav()).getByRole('button', { name: 'Act V' }))

    expect(window.location.hash).toBe('#/lod/act/5')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act V')
    expect(screen.getByRole('group', { name: 'Act V map chart' })).toBeInTheDocument()
    expect(within(actNav()).getByRole('button', { name: 'Act V' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(actNav()).getByRole('button', { name: 'Act I' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('marks Act I as the current page', () => {
    loadAt('#/lod/act/1')

    expect(within(actNav()).getByRole('button', { name: 'Act I' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(actNav()).getByRole('button', { name: 'Act II' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('shows the Act I chart by default on a Maps route', () => {
    loadAt('#/lod/act/1')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  for (const [actNumber, roman] of [
    [1, 'I'],
    [2, 'II'],
    [3, 'III'],
    [4, 'IV'],
    [5, 'V'],
  ] as const) {
    it(`opens the Act ${roman} chart for the valid act ${actNumber} link`, () => {
      loadAt(`#/lod/act/${actNumber}`)

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(`Act ${roman}`)
      expect(screen.getByRole('group', { name: `Act ${roman} map chart` })).toBeInTheDocument()
    })
  }

  it('opens the Act I chart for the legacy #/act/1 link', () => {
    loadAt('#/act/1')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('opens the Act V chart for a legacy #/act/5 link', () => {
    loadAt('#/act/5')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act V')
    expect(screen.getByRole('group', { name: 'Act V map chart' })).toBeInTheDocument()
  })

  it('lands on the LoD destination menu for an unbuilt act link and normalises the hash', () => {
    loadAt('#/lod/act/6')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Lord of Destruction' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Act I map chart' })).not.toBeInTheDocument()
    expect(window.location.hash).toBe('#/lod')
  })

  it('lands on the D2R destination menu for an out-of-range act link and normalises the hash', () => {
    loadAt('#/d2r/act/99')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Resurrected' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Act I map chart' })).not.toBeInTheDocument()
    expect(window.location.hash).toBe('#/d2r')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
  })

  it('lands on the default destination menu for a legacy unbuilt act link and normalises the hash', () => {
    loadAt('#/act/6')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II: Lord of Destruction' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Act I map chart' })).not.toBeInTheDocument()
    expect(window.location.hash).toBe('#/lod')
  })

  it('normalises a legacy unbuilt act link to the stored version menu', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    loadAt('#/act/6')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Project Diablo II' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Act I map chart' })).not.toBeInTheDocument()
    expect(window.location.hash).toBe('#/pd2')
  })

  it('opens the area from the hash on first render', () => {
    loadAt('#/lod/act/1/jail-2')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Jail - Level 2')
    expect(screen.getByText(/^Type: /)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close and return to the chart' })).toBeInTheDocument()
  })

  it('falls back to the default chart for an unknown area id', () => {
    loadAt('#/lod/act/1/not-an-area')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('navigates to an area when its node is clicked', () => {
    loadAt('#/lod/act/1')

    fireEvent.click(screen.getByRole('button', { name: /^Cathedral/ }))

    expect(window.location.hash).toBe('#/lod/act/1/cathedral')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cathedral')
  })

  it('returns to the chart with Escape', () => {
    loadAt('#/lod/act/1/jail-2')

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(window.location.hash).toBe('#/lod/act/1')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Act I')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()
  })

  it('steps to the next area with the arrow keys', () => {
    loadAt('#/lod/act/1/jail-2')

    fireEvent.keyDown(window, { key: 'ArrowRight' })

    expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent('Jail - Level 2')
    expect(window.location.hash.startsWith('#/lod/act/1/')).toBe(true)
  })

  it('steps exactly one area forward with ArrowRight', () => {
    loadAt('#/lod/act/1/jail-2')

    fireEvent.keyDown(window, { key: 'ArrowRight' })

    expect(window.location.hash).toBe('#/lod/act/1/jail-3')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Jail - Level 3')
  })

  it('steps exactly one area back with ArrowLeft', () => {
    loadAt('#/lod/act/1/jail-2')

    fireEvent.keyDown(window, { key: 'ArrowLeft' })

    expect(window.location.hash).toBe('#/lod/act/1/jail-1')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Jail - Level 1')
  })
})
