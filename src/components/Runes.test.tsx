import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { Runes } from './Runes'
import { formatUpgradeRecipe, runes } from '../data/runes/runes'
import {
  CUBE_RECIPE_SOURCE,
  RUNE_LIST_SOURCE,
  RUNE_UPGRADE_ADVICE_SOURCE,
} from '../data/runes/sources'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function bodyRows() {
  const table = screen.getByRole('table')
  return within(table).getAllByRole('row').slice(1)
}

function rowForRune(name: string) {
  const row = bodyRows().find((candidate) => candidate.querySelectorAll('td')[1]?.textContent === name)
  if (!row) throw new Error(`No table row for rune ${name}`)
  return row
}

describe('Runes page', () => {
  it('renders the Runes heading and all 33 runes in ladder order', () => {
    render(<Runes />)

    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
    const rows = bodyRows()
    expect(rows).toHaveLength(33)
    for (const [index, rune] of runes.entries()) {
      const cells = rows[index].querySelectorAll('td')
      expect(cells[0]).toHaveTextContent(String(rune.order))
      expect(cells[1]).toHaveTextContent(rune.name)
      expect(within(rows[index]).getByText(rune.name, { exact: true })).toBeInTheDocument()
    }
  })

  it('shows the in-weapon and in-armor effects for every rune', () => {
    render(<Runes />)

    for (const rune of runes) {
      const row = rowForRune(rune.name)
      expect(row, `${rune.name} weapon effect`).toHaveTextContent(rune.weapon)
      expect(row, `${rune.name} armor effect`).toHaveTextContent(rune.armor)
    }
  })

  it('shows the upgrade recipe to the next rune for every rune', () => {
    render(<Runes />)

    expect(rowForRune('El')).toHaveTextContent('3 × El → Eld')
    expect(rowForRune('Thul')).toHaveTextContent('3 × Thul + chipped topaz → Amn')
    expect(rowForRune('Pul')).toHaveTextContent('2 × Pul + flawed diamond → Um')
    for (const rune of runes) {
      expect(rowForRune(rune.name), `${rune.name} recipe`).toHaveTextContent(
        formatUpgradeRecipe(rune),
      )
    }
  })

  it('shows that Zod is final and has no upgrade', () => {
    render(<Runes />)

    const zod = rowForRune('Zod')
    expect(zod).toHaveTextContent(/Final rune, no upgrade/i)
  })

  it('shows level requirements with only Hel having no requirement', () => {
    render(<Runes />)

    expect(rowForRune('Hel')).toHaveTextContent('no level requirement')
    expect(rowForRune('El')).toHaveTextContent('Level 11')
    expect(rowForRune('Zod')).toHaveTextContent('Level 69')
    expect(screen.getAllByText('no level requirement')).toHaveLength(1)
    for (const rune of runes) {
      if (rune.levelRequirement === null) continue
      expect(rowForRune(rune.name), `${rune.name} level`).toHaveTextContent(
        `Level ${rune.levelRequirement}`,
      )
    }
  })

  it('warns against upgrading 2 Ist, 2 Lo, 2 Ber and 2 Jah', () => {
    render(<Runes />)

    expect(screen.getByRole('heading', { level: 2, name: 'Do not upgrade these' })).toBeInTheDocument()
    const note = screen.getByText(/Upgrading these wastes value/)
    expect(note).toHaveTextContent('2 × Ist → Gul')
    expect(note).toHaveTextContent('2 × Lo → Sur')
    expect(note).toHaveTextContent('2 × Ber → Jah')
    expect(note).toHaveTextContent('2 × Jah → Cham')
    expect(note).not.toHaveTextContent('2 × Gul')
    expect(note).not.toHaveTextContent('2 × Cham')
  })

  it('shows the wasteful-upgrade note derived from the rune data', () => {
    render(<Runes />)

    const expected = runes
      .flatMap((rune) => (rune.wastefulUpgrade ? [rune.wastefulUpgrade] : []))
      .join(', ')
    expect(screen.getByText(/Upgrading these wastes value/)).toHaveTextContent(
      `Upgrading these wastes value: ${expected}.`,
    )
  })

  it('links the value advice to the diablo2.io rune upgrade recipe list', () => {
    render(<Runes />)

    expect(RUNE_UPGRADE_ADVICE_SOURCE.label.trim()).not.toBe('')
    const advice = screen.getByRole('link', { name: 'diablo2.io' })
    expect(advice).toHaveAttribute('href', RUNE_UPGRADE_ADVICE_SOURCE.url)
    expect(advice).toHaveAttribute(
      'href',
      'https://diablo2.io/forums/diablo-2-a-list-of-all-runes-and-their-upgrade-recipes-t494625.html',
    )
    expect(advice.getAttribute('href')).toMatch(/^https:\/\//)
  })

  it('links to the diablo2.io rune list and the Maxroll cube recipes', () => {
    render(<Runes />)

    const runeList = screen.getByRole('link', { name: RUNE_LIST_SOURCE.label })
    expect(runeList).toHaveAttribute('href', RUNE_LIST_SOURCE.url)
    expect(runeList.getAttribute('href')).toMatch(/^https?:\/\//)

    const cube = screen.getByRole('link', { name: CUBE_RECIPE_SOURCE.label })
    expect(cube).toHaveAttribute('href', CUBE_RECIPE_SOURCE.url)
    expect(cube.getAttribute('href')).toMatch(/^https?:\/\//)
  })
})
