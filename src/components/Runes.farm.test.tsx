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
  it('shows Found from and the source-only Best farm for every rune', () => {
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
      ).toHaveTextContent(`Best farm: ${rune.find.source}`)
    }

    expect(cellForRune('El', 'Farm from')).toHaveTextContent('Found from: Normal Act I')
    expect(cellForRune('Ral', 'Farm from')).toHaveTextContent('Found from: Normal Act I')
    expect(cellForRune('Ort', 'Farm from')).toHaveTextContent('Found from: Normal Act IV')
    expect(cellForRune('Sol', 'Farm from')).toHaveTextContent('Found from: Normal Act IV')
    expect(cellForRune('Shael', 'Farm from')).toHaveTextContent('Found from: Normal Act V')
    expect(cellForRune('Dol', 'Farm from')).toHaveTextContent('Found from: Normal Act V')
    expect(cellForRune('Hel', 'Farm from')).toHaveTextContent('Found from: Nightmare Act I')
    expect(cellForRune('Io', 'Farm from')).toHaveTextContent('Found from: Nightmare Act I')
    expect(cellForRune('Zod', 'Farm from')).toHaveTextContent('Found from: Hell Act V')
    expect(cellForRune('El', 'Farm from')).toHaveTextContent('The Countess (Act I)')
    expect(cellForRune('Gul', 'Farm from')).toHaveTextContent(
      'The Countess (very rare) or the Hellforge',
    )
    expect(cellForRune('Zod', 'Farm from')).toHaveTextContent('Hell high-level areas')
  })

  it('has no old per-rune Countess regular or special drop sentences in the table', () => {
    render(<Runes version="lod" />)
    const table = screen.getByRole('table')

    expect(table).not.toHaveTextContent(/regular rune drop/i)
    expect(table).not.toHaveTextContent(/special rune drop/i)
    expect(table).not.toHaveTextContent(/Nightmare difficulty:/)
    expect(document.querySelector('.rune-table__starts-note')).toBeNull()
    for (const rune of runes) {
      expect('startsNote' in rune.find, `${rune.name} startsNote`).toBe(false)
      expect('detail' in rune.find, `${rune.name} detail`).toBe(false)
    }
  })

  it('places both footnotes after the table and before the sources', () => {
    render(<Runes version="lod" />)

    const table = screen.getByRole('table')
    const doNot = screen
      .getByRole('heading', {
        level: 2,
        name: 'Do not upgrade these if you want to trade online',
      })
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

  it('renders the where-runes-come-from footnote as a bulleted list with corrected drop rules and sources', () => {
    render(<Runes version="lod" />)

    const heading = screen.getByRole('heading', { level: 2, name: 'Where runes come from' })
    const note = heading.closest('section') as HTMLElement
    expect(note).not.toBeNull()

    const items = within(note)
      .getAllByRole('listitem')
      .map((item) => item.textContent ?? '')
    expect(items.length, 'bulleted drop-rule list').toBeGreaterThanOrEqual(5)
    const text = items.join('\n')
    expect(text).toMatch(/start dropping runes in Act I Normal/i)
    expect(text).toMatch(/Normal tops out at Dol/i)
    expect(text).toMatch(/Nightmare at Ist/i)
    expect(text).toMatch(/Hell goes up to Zod/i)
    expect(text).toMatch(/The Countess/i)
    expect(text).toMatch(/El to Ral in Normal/i)
    expect(text).toMatch(/El to Ko regular and up to Io special on Nightmare/i)
    expect(text).toMatch(/El to Lo regular and up to Ist special on Hell/i)
    expect(text).toMatch(/Hellforge/i)
    expect(text).toMatch(/El to Amn on Normal/i)
    expect(text).toMatch(/Sol to Um on Nightmare/i)
    expect(text).toMatch(/Hel to Gul on Hell/i)
    expect(text).toMatch(/high-level Hell areas/i)
    expect(text).toMatch(/Lower Kurast/i)
    expect(text).toMatch(/Travincal/i)
    expect(text).toMatch(/Arcane Sanctuary and Chaos Sanctuary/i)
    expect(text).toMatch(/Quests hand out fixed runes/i)
    expect(text).toMatch(/Tal, Ort and Ral from the Act V quest in Normal/i)
    expect(note).not.toHaveTextContent(/from Act II Normal/i)
    expect(note).not.toHaveTextContent(/as the game data shows/i)

    const maxroll = within(note).getByRole('link', { name: MAXROLL_RUNES_SOURCE.label })
    expect(maxroll).toHaveAttribute('href', MAXROLL_RUNES_SOURCE.url)
    expect(maxroll.getAttribute('href')).toMatch(/^https?:\/\//)

    const gameData = within(note).getByRole('link', { name: GAME_DATA_SOURCE.label })
    expect(gameData).toHaveAttribute('href', GAME_DATA_SOURCE.url)
    expect(gameData.getAttribute('href')).toContain('github.com/blizzhackers/d2data')
  })
})
