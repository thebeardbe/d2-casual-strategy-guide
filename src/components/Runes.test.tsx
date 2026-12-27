import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { Runes } from './Runes'
import { formatUpgradeRecipe, runes } from '../data/runes/runes'
import { runewordsUsingRune } from '../data/runes/runewords'
import {
  CUBE_RECIPE_SOURCE,
  MAXROLL_RUNES_SOURCE,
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
    render(<Runes version="lod" />)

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
    render(<Runes version="lod" />)

    for (const rune of runes) {
      const row = rowForRune(rune.name)
      expect(row, `${rune.name} weapon effect`).toHaveTextContent(rune.weapon)
      expect(row, `${rune.name} armor effect`).toHaveTextContent(rune.armor)
    }
  })

  it('shows the upgrade recipe to the next rune for every rune', () => {
    render(<Runes version="lod" />)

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
    render(<Runes version="lod" />)

    const zod = rowForRune('Zod')
    expect(zod).toHaveTextContent(/Final rune, no upgrade/i)
  })

  it('shows level requirements with only Hel having no requirement', () => {
    render(<Runes version="lod" />)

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
    render(<Runes version="lod" />)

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
    render(<Runes version="lod" />)

    const expected = runes
      .flatMap((rune) => (rune.wastefulUpgrade ? [rune.wastefulUpgrade] : []))
      .join(', ')
    expect(screen.getByText(/Upgrading these wastes value/)).toHaveTextContent(
      `Upgrading these wastes value: ${expected}.`,
    )
  })

  it('links the value advice to the diablo2.io rune upgrade recipe list', () => {
    render(<Runes version="lod" />)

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
    render(<Runes version="lod" />)

    const runeList = screen.getByRole('link', { name: RUNE_LIST_SOURCE.label })
    expect(runeList).toHaveAttribute('href', RUNE_LIST_SOURCE.url)
    expect(runeList.getAttribute('href')).toMatch(/^https?:\/\//)

    const cube = screen.getByRole('link', { name: CUBE_RECIPE_SOURCE.label })
    expect(cube).toHaveAttribute('href', CUBE_RECIPE_SOURCE.url)
    expect(cube.getAttribute('href')).toMatch(/^https?:\/\//)
  })

  it('emphasises runes used by curated runewords and leaves unused runes plain', () => {
    render(<Runes version="lod" />)

    for (const rune of runes) {
      const badge = rowForRune(rune.name).querySelector('.rune-badge')
      expect(badge, `${rune.name} badge`).not.toBeNull()
      const usedBy = runewordsUsingRune(rune.name)
      if (usedBy.length > 0) {
        expect(badge, `${rune.name} is used`).toHaveClass('rune-badge--used')
      } else {
        expect(badge, `${rune.name} is unused`).not.toHaveClass('rune-badge--used')
      }
    }

    for (const unused of ['Io', 'Gul', 'Sur', 'Cham']) {
      expect(rowForRune(unused).querySelector('.rune-badge'), `${unused} plain`).not.toHaveClass(
        'rune-badge--used',
      )
    }
    expect(rowForRune('Tal').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
  })

  it('explains bold versus plain runes in a legend', () => {
    render(<Runes version="lod" />)

    const legend = screen.getByText(/Bold runes are used by the runewords/)
    expect(legend).toHaveTextContent(/Plain runes are not used/)
    expect(legend).toHaveTextContent(/not used in these runewords yet/)
  })

  it('links each used rune to the runeword detail routes for the active version', () => {
    render(<Runes version="d2r-rotw" />)

    const tal = rowForRune('Tal')
    for (const word of runewordsUsingRune('Tal')) {
      const link = within(tal).getByRole('link', { name: word.name })
      expect(link, `${word.name} link`).toHaveAttribute(
        'href',
        `#/d2r-rotw/runewords/${word.id}`,
      )
    }
    expect(within(tal).getByRole('link', { name: 'Stealth' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/stealth',
    )

    for (const unused of ['Io', 'Gul', 'Sur', 'Cham']) {
      const row = rowForRune(unused)
      expect(row).toHaveTextContent('Not used by the runewords in this guide')
      expect(within(row).queryAllByRole('link'), `${unused} has no links`).toHaveLength(0)
    }
  })

  it('shows the find difficulty, source and detail for every rune', () => {
    render(<Runes version="lod" />)

    expect(rowForRune('El')).toHaveTextContent('Normal')
    expect(rowForRune('El')).toHaveTextContent('The Countess')
    expect(rowForRune('Zod')).toHaveTextContent('Hell')
    expect(rowForRune('Zod')).toHaveTextContent('Hell high-level areas')

    for (const rune of runes) {
      const row = rowForRune(rune.name)
      expect(row, `${rune.name} difficulty`).toHaveTextContent(rune.find.difficulty)
      expect(row, `${rune.name} source`).toHaveTextContent(rune.find.source)
      expect(row, `${rune.name} detail`).toHaveTextContent(rune.find.detail)
    }

    const nightmareDetail =
      'Nightmare difficulty: her regular rune drop covers El to Ko, and her special rune drop goes up to Io.'
    const hellDetail =
      'Hell difficulty: her regular rune drop covers El to Lo, and her special rune drop goes up to Ist.'
    expect(rowForRune('Ort')).toHaveTextContent(nightmareDetail)
    expect(rowForRune('Io')).toHaveTextContent(nightmareDetail)
    expect(rowForRune('Lum')).toHaveTextContent(hellDetail)
    expect(rowForRune('Ist')).toHaveTextContent(hellDetail)
  })

  it('shows the Low, Mid and High bracket label for every rune', () => {
    render(<Runes version="lod" />)

    const expected: Record<string, string> = { low: 'Low', mid: 'Mid', high: 'High' }
    expect(rowForRune('El').querySelectorAll('td')[2]).toHaveTextContent('Low')
    expect(rowForRune('Lem').querySelectorAll('td')[2]).toHaveTextContent('Mid')
    expect(rowForRune('Vex').querySelectorAll('td')[2]).toHaveTextContent('High')
    for (const rune of runes) {
      expect(
        rowForRune(rune.name).querySelectorAll('td')[2],
        `${rune.name} bracket`,
      ).toHaveTextContent(expected[rune.bracket])
    }
  })

  it('renders the where-runes-come-from note with the source link', () => {
    render(<Runes version="lod" />)

    const heading = screen.getByRole('heading', { level: 2, name: 'Where runes come from' })
    const section = heading.closest('section')
    expect(section).not.toBeNull()
    const note = section as HTMLElement
    expect(note).toHaveTextContent(/The Countess/)
    expect(note).toHaveTextContent(/Hellforge/)
    expect(note).toHaveTextContent(/high-level Hell areas/)
    expect(note).toHaveTextContent(
      'The Countess: Normal El to Ral; Nightmare regular El to Ko, special drop up to Io; Hell regular El to Lo, special drop up to Ist.',
    )

    const source = within(note).getByRole('link', { name: MAXROLL_RUNES_SOURCE.label })
    expect(source).toHaveAttribute('href', MAXROLL_RUNES_SOURCE.url)
    expect(source.getAttribute('href')).toMatch(/^https?:\/\//)
  })
})
