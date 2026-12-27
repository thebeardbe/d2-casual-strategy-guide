import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { Runes } from './Runes'
import { runes } from '../data/runes/runes'
import { GAME_DATA_SOURCE, MAXROLL_RUNES_SOURCE } from '../data/runes/sources'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function bodyRows() {
  const table = screen.getByRole('table')
  return within(table).getAllByRole('row').slice(1)
}

function cellForRune(name: string, label: string) {
  const row = bodyRows().find(
    (candidate) => candidate.querySelector('.rune-badge')?.textContent === name,
  )
  const cell = row?.querySelector(`td[data-label="${label}"]`)
  if (!cell) throw new Error(`No ${label} cell for rune ${name}`)
  return cell as HTMLElement
}

describe('Runes page farm column and footnotes', () => {
  it('shows Found from and Best farm for every rune with the startsAt values', () => {
    render(<Runes version="lod" />)

    for (const rune of runes) {
      const farm = cellForRune(rune.name, 'Farm from')
      expect(
        farm.querySelector('.rune-table__starts'),
        `${rune.name} Found from`,
      ).toHaveTextContent(`Found from: ${rune.find.startsAt}`)
      expect(
        farm.querySelector('.rune-table__best'),
        `${rune.name} Best farm`,
      ).toHaveTextContent(
        `Best farm: ${rune.find.difficulty} ${rune.find.source}. ${rune.find.detail}`,
      )
    }

    expect(cellForRune('El', 'Farm from')).toHaveTextContent('Found from: Normal Act II')
    expect(cellForRune('Shael', 'Farm from')).toHaveTextContent('Found from: Normal Act V')
    expect(cellForRune('Hel', 'Farm from')).toHaveTextContent('Found from: Nightmare Act I')
    expect(cellForRune('Zod', 'Farm from')).toHaveTextContent('Found from: Hell Act V')
    expect(cellForRune('El', 'Farm from')).toHaveTextContent('The Countess (Act I)')
    expect(cellForRune('Zod', 'Farm from')).toHaveTextContent('Hell high-level areas')

    const nightmareDetail =
      'Nightmare difficulty: her regular rune drop covers El to Ko, and her special rune drop goes up to Io.'
    const hellDetail =
      'Hell difficulty: her regular rune drop covers El to Lo, and her special rune drop goes up to Ist.'
    expect(cellForRune('Ort', 'Farm from')).toHaveTextContent(nightmareDetail)
    expect(cellForRune('Io', 'Farm from')).toHaveTextContent(nightmareDetail)
    expect(cellForRune('Lum', 'Farm from')).toHaveTextContent(hellDetail)
    expect(cellForRune('Ist', 'Farm from')).toHaveTextContent(hellDetail)
  })

  it('shows the Countess early-drop note only for Tal and Ral', () => {
    render(<Runes version="lod" />)
    const note = 'The Countess in Act I Normal drops Tal and Ral too.'

    for (const name of ['Tal', 'Ral']) {
      const noteElement = cellForRune(name, 'Farm from').querySelector(
        '.rune-table__starts-note',
      )
      expect(noteElement, `${name} startsNote`).toHaveTextContent(note)
    }
    for (const rune of runes) {
      if (rune.name === 'Tal' || rune.name === 'Ral') continue
      expect(
        cellForRune(rune.name, 'Farm from').querySelector('.rune-table__starts-note'),
        `${rune.name} has no startsNote`,
      ).toBeNull()
    }
  })

  it('places both footnotes after the table and before the sources', () => {
    render(<Runes version="lod" />)

    const table = screen.getByRole('table')
    const doNot = screen
      .getByRole('heading', { level: 2, name: 'Do not upgrade these' })
      .closest('section') as HTMLElement
    const where = screen
      .getByRole('heading', { level: 2, name: 'Where runes come from' })
      .closest('section') as HTMLElement
    const sources = screen
      .getByRole('heading', { level: 2, name: 'Sources' })
      .closest('footer') as HTMLElement
    expect(doNot).not.toBeNull()
    expect(where).not.toBeNull()
    expect(sources).not.toBeNull()
    expect(table.compareDocumentPosition(doNot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(doNot.compareDocumentPosition(where) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(where.compareDocumentPosition(sources) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('renders the where-runes-come-from footnote with game data, drop rules, quest note and sources', () => {
    render(<Runes version="lod" />)

    const heading = screen.getByRole('heading', { level: 2, name: 'Where runes come from' })
    const note = heading.closest('section') as HTMLElement
    expect(note).not.toBeNull()
    expect(note).toHaveTextContent(/The Countess/)
    expect(note).toHaveTextContent(/Hellforge/)
    expect(note).toHaveTextContent(/high-level Hell areas/)
    expect(note).toHaveTextContent('as the game data shows')
    expect(note).toHaveTextContent(
      'Normal monsters start dropping runes from Act II Normal and each act and difficulty opens the next pair',
    )
    expect(note).toHaveTextContent(
      'quests also hand out fixed runes (e.g. Tal, Ort and Ral from the Act V quest in Normal)',
    )
    expect(note).toHaveTextContent(
      'The Countess: Normal El to Ral; Nightmare regular El to Ko, special drop up to Io; Hell regular El to Lo, special drop up to Ist.',
    )

    const maxroll = within(note).getByRole('link', { name: MAXROLL_RUNES_SOURCE.label })
    expect(maxroll).toHaveAttribute('href', MAXROLL_RUNES_SOURCE.url)
    expect(maxroll.getAttribute('href')).toMatch(/^https?:\/\//)

    const gameData = within(note).getByRole('link', { name: GAME_DATA_SOURCE.label })
    expect(gameData).toHaveAttribute('href', GAME_DATA_SOURCE.url)
    expect(gameData.getAttribute('href')).toContain('github.com/blizzhackers/d2data')
  })
})
