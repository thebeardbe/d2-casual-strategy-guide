import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Runewords } from './Runewords'
import { classesForVersion } from '../data/runes/classes'
import {
  LEVEL_BANDS,
  RUNEWORD_PAGE_SOURCES,
  RUNEWORD_STAGES,
  matchesUsefulWindow,
  runewords,
} from '../data/runes/runewords'
import type { VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function cardFor(name: string) {
  const heading = screen.getByRole('heading', { level: 3, name })
  const card = heading.closest('article')
  if (!card) throw new Error(`No card wraps the ${name} heading`)
  return card
}

function visibleCardNames() {
  return screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent ?? '')
}

function expectCards(names: string[], present: boolean) {
  const shown = new Set(visibleCardNames())
  for (const name of names) {
    expect(shown.has(name), `${name} should ${present ? '' : 'not '}be shown`).toBe(present)
  }
}

function cardClasses(name: string) {
  const line = cardFor(name).querySelector('.runeword-card__classes')
  if (!line) throw new Error(`No class line on the ${name} card`)
  return line as HTMLElement
}

function classSelect() {
  return screen.getByLabelText('Class') as HTMLSelectElement
}

function levelSelect() {
  return screen.getByLabelText('Character level') as HTMLSelectElement
}

function optionLabels(select: HTMLSelectElement) {
  return within(select)
    .getAllByRole('option')
    .map((option) => option.textContent ?? '')
}

function countLine() {
  return screen.getByText(/Showing \d+ of 24 runewords/)
}

describe('Runewords page', () => {
  it('renders the Runewords heading and the three stage sections with their counts', () => {
    render(<Runewords version="lod" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(24)
    for (const stage of RUNEWORD_STAGES) {
      const heading = screen.getByRole('heading', { level: 2, name: stage.label })
      const section = heading.closest('section')
      expect(section, `${stage.label} section`).not.toBeNull()
      expect(within(section as HTMLElement).getAllByRole('heading', { level: 3 })).toHaveLength(
        stage.runewords.length,
      )
    }
  })

  it('renders the rune order, base, socket count, level and stats on every card', () => {
    render(<Runewords version="lod" />)

    for (const word of runewords) {
      const card = cardFor(word.name)
      const text = (card.textContent ?? '').replace(/\s+/g, ' ')
      expect(text, `${word.name} rune order`).toContain(word.runes.join(' → '))
      expect(card, `${word.name} base and sockets`).toHaveTextContent(
        `${word.sockets}-socket ${word.base}`,
      )
      expect(card, `${word.name} level`).toHaveTextContent(`Required level ${word.level}`)
      for (const stat of word.stats) {
        expect(card, `${word.name} stat: ${stat}`).toHaveTextContent(stat)
      }
    }
  })

  it('shows a representative early, mid and endgame card with key stats', () => {
    render(<Runewords version="lod" />)

    expect(cardFor('Stealth')).toHaveTextContent('Tal → Eth')
    expect(cardFor('Stealth')).toHaveTextContent('Required level 17')
    expect(cardFor('Stealth')).toHaveTextContent('+25% Faster Cast Rate')

    expect(cardFor('Treachery')).toHaveTextContent('Shael → Thul → Lem')
    expect(cardFor('Treachery')).toHaveTextContent('Required level 43')

    expect(cardFor('Enigma')).toHaveTextContent('Jah → Ith → Ber')
    expect(cardFor('Enigma')).toHaveTextContent('Required level 65')
    expect(cardFor('Enigma')).toHaveTextContent('+1 to Teleport')
  })

  it('links to the runeword source pages', () => {
    render(<Runewords version="lod" />)

    for (const source of RUNEWORD_PAGE_SOURCES) {
      const link = screen.getByRole('link', { name: source.label })
      expect(link).toHaveAttribute('href', source.url)
      expect(source.url).toMatch(/^https?:\/\//)
    }
  })

  it('renders labelled Class and Character level selects with every level band', () => {
    render(<Runewords version="lod" />)

    expect(screen.getByLabelText('Class')).toBeInTheDocument()
    expect(screen.getByLabelText('Character level')).toBeInTheDocument()
    expect(optionLabels(levelSelect())).toEqual(LEVEL_BANDS.map((band) => band.label))
  })

  it('lists the classic classes and Mercenary but no Warlock for LoD, D2R and PD2', () => {
    for (const version of ['lod', 'd2r', 'pd2'] as VersionId[]) {
      const { unmount } = render(<Runewords version={version} />)
      const labels = optionLabels(classSelect())
      expect(labels, `${version} class options`).toContain('All classes')
      expect(labels, `${version} class options`).toContain('Mercenary')
      for (const classId of classesForVersion(version)) {
        expect(labels, `${version} includes ${classId}`).toContain(
          classId.charAt(0).toUpperCase() + classId.slice(1),
        )
      }
      expect(labels, `${version} has no Warlock`).not.toContain('Warlock')
      expect(labels, `${version} option count`).toHaveLength(9)
      unmount()
    }
  })

  it('includes Warlock in the class select for d2r-rotw', () => {
    render(<Runewords version="d2r-rotw" />)

    const labels = optionLabels(classSelect())
    expect(labels).toContain('Warlock')
    expect(labels).toContain('All classes')
    expect(labels).toContain('Mercenary')
    const warlockOption = within(classSelect()).getByRole('option', { name: 'Warlock' })
    expect(warlockOption).toHaveValue('warlock')
  })

  it('filters cards to the selected class', () => {
    render(<Runewords version="lod" />)
    expect(countLine()).toHaveTextContent('Showing 24 of 24 runewords')

    fireEvent.change(classSelect(), { target: { value: 'sorceress' } })

    expectCards(
      [
        'Stealth',
        'Leaf',
        'Spirit',
        'Insight',
        'Heart of the Oak (HotO)',
        'Call to Arms (CTA)',
        'Fortitude',
        'Chains of Honor',
        'Enigma',
      ],
      true,
    )
    expectCards(['Steel', 'Grief', 'Oath', 'Infinity'], false)
    const expected = runewords.filter((word) => word.classes.includes('sorceress')).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords`)
  })

  it('shows the mercenary picks when Mercenary is selected', () => {
    render(<Runewords version="lod" />)

    fireEvent.change(classSelect(), { target: { value: 'mercenary' } })

    expectCards(
      [
        'Stealth',
        'Steel',
        'Malice',
        'Strength',
        'Insight',
        'Smoke',
        'Treachery',
        'Duress',
        'Obedience',
        'Fortitude',
        'Chains of Honor',
        'Infinity',
      ],
      true,
    )
    expectCards(['Enigma', 'Grief', 'Nadir', 'Leaf'], false)
    expect(visibleCardNames()).toHaveLength(12)
  })

  it('shows Warlock-tagged cards when filtering by Warlock in d2r-rotw', () => {
    render(<Runewords version="d2r-rotw" />)

    fireEvent.change(classSelect(), { target: { value: 'warlock' } })

    expectCards(
      [
        'Stealth',
        'Leaf',
        'Spirit',
        'Heart of the Oak (HotO)',
        'Enigma',
        "Ancient's Pledge",
        'Lore',
        'Rhyme',
        'Insight',
        'Call to Arms (CTA)',
        'Fortitude',
        'Chains of Honor',
      ],
      true,
    )
    expectCards(['Grief', 'Oath', 'Steel'], false)
    expect(visibleCardNames()).toHaveLength(12)
    expect(countLine()).toHaveTextContent('Showing 12 of 24 runewords')
  })

  it('hides Warlock from card class lines on LoD, D2R and PD2 even when tagged', () => {
    for (const version of ['lod', 'd2r', 'pd2'] as VersionId[]) {
      const { unmount } = render(<Runewords version={version} />)
      for (const name of ['Leaf', 'Stealth', 'Enigma']) {
        const classes = cardClasses(name)
        expect(classes, `${version} ${name} card`).not.toHaveTextContent('Warlock')
      }
      expect(cardClasses('Leaf'), `${version} Leaf classes`).toHaveTextContent(
        'Assassin, Sorceress',
      )
      expect(cardClasses('Leaf'), `${version} Leaf has no Warlock`).not.toHaveTextContent(
        'Warlock',
      )
      unmount()
    }
  })

  it('shows Warlock on card class lines in d2r-rotw when the runeword is tagged', () => {
    render(<Runewords version="d2r-rotw" />)

    expect(cardClasses('Leaf')).toHaveTextContent('Assassin, Sorceress, Warlock')
    expect(cardClasses('Stealth')).toHaveTextContent('Warlock')
    expect(cardClasses('Enigma')).toHaveTextContent('Warlock')
  })

  it('filters by the 61-80 level band and drops expired early runewords', () => {
    render(<Runewords version="lod" />)

    fireEvent.change(levelSelect(), { target: { value: '61-80' } })

    expectCards(['Stealth', 'Steel', 'Nadir', 'Leaf'], false)
    expectCards(['Enigma', 'Grief', 'Fortitude'], true)
    const expected = runewords.filter((word) => matchesUsefulWindow(word, 61, 80)).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords`)
  })

  it('filters by the 1-24 level band and hides endgame runewords', () => {
    render(<Runewords version="lod" />)

    fireEvent.change(levelSelect(), { target: { value: '1-24' } })

    expectCards(['Stealth', 'Steel', 'Nadir', 'Leaf'], true)
    expectCards(['Enigma', 'Grief', 'Infinity'], false)
    const expected = runewords.filter((word) => matchesUsefulWindow(word, 1, 24)).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords`)
  })

  it('combines the class and level filters', () => {
    render(<Runewords version="lod" />)

    fireEvent.change(classSelect(), { target: { value: 'sorceress' } })
    fireEvent.change(levelSelect(), { target: { value: '61-80' } })

    expectCards(
      [
        'Enigma',
        'Fortitude',
        'Chains of Honor',
        'Heart of the Oak (HotO)',
        'Call to Arms (CTA)',
        'Spirit',
        'Insight',
      ],
      true,
    )
    expectCards(['Stealth', 'Leaf', 'Grief', 'Infinity'], false)
    const expected = runewords.filter(
      (word) => word.classes.includes('sorceress') && matchesUsefulWindow(word, 61, 80),
    ).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords`)
  })

  it('shows a clear empty state and no cards when nothing matches', () => {
    render(<Runewords version="lod" />)

    // No available class + level band combination is empty in the curated data, so
    // construct an unavailable class filter (Warlock is not selectable in LoD).
    const select = classSelect()
    const option = document.createElement('option')
    option.value = 'warlock'
    option.textContent = 'Warlock'
    select.appendChild(option)
    fireEvent.change(select, { target: { value: 'warlock' } })

    expect(countLine()).toHaveTextContent('Showing 0 of 24 runewords')
    const empty = screen.getByText(/No runewords match these filters/)
    expect(empty).toBeInTheDocument()
    expect(empty).toHaveTextContent(/Try All classes or a wider level range/)
    expect(empty.closest('[aria-live="polite"]'), 'empty state live region').not.toBeNull()
    expect(visibleCardNames()).toHaveLength(0)
  })

  it('shows useful-window guidance on cards and links every card name to its detail route', () => {
    render(<Runewords version="d2r-rotw" />)

    expect(cardFor('Insight')).toHaveTextContent('until you can make Infinity')
    expect(cardFor('Insight')).toHaveTextContent('until level 99')

    for (const word of runewords) {
      const heading = screen.getByRole('heading', { level: 3, name: word.name })
      const link = within(heading).getByRole('link', { name: word.name })
      expect(link, `${word.name} detail link`).toHaveAttribute(
        'href',
        `#/d2r-rotw/runewords/${word.id}`,
      )
    }
  })

  it('ends the useful-until guidance with one period with and without a replacement', () => {
    render(<Runewords version="lod" />)

    const stealthGuidance = cardFor('Stealth').querySelector('.runeword-card__useful')
    expect(stealthGuidance).not.toBeNull()
    expect(stealthGuidance).toHaveTextContent(
      'Useful from level 17 until level 45: Nightmare, or once you can make Treachery or Duress.',
    )
    expect(stealthGuidance?.textContent ?? '').not.toMatch(/\.\./)

    const enigmaGuidance = cardFor('Enigma').querySelector('.runeword-card__useful')
    expect(enigmaGuidance).not.toBeNull()
    expect(enigmaGuidance).toHaveTextContent(
      'Useful from level 65 until level 99: endgame.',
    )
    expect(enigmaGuidance?.textContent ?? '').not.toMatch(/\.\./)
  })

  it('explains the four mercenary types and their weapon bases', () => {
    render(<Runewords version="lod" />)

    const note = screen.getByText(/Act II is the Desert Mercenary from Lut Gholein/)
    expect(note).toHaveTextContent(/polearm or spear/)
    expect(note).toHaveTextContent(/Act I is the Rogue Scout \(bow\)/)
    expect(note).toHaveTextContent(/Act III the Iron Wolf \(sword and shield\)/)
    expect(note).toHaveTextContent(/Act V the Barbarian \(sword\)/)
  })
})
