import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Runewords } from './Runewords'
import { classesForVersion } from '../data/runes/classes'
import {
  LEVEL_BANDS,
  RUNEWORD_PAGE_SOURCES,
  matchesUsefulWindow,
  runewordsForVersion,
} from '../data/runes/runewords'
import { VERSION_IDS, versionLabel, type VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function visibleCardNames() {
  return screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent ?? '')
}

function expectCards(names: string[], present: boolean) {
  const shown = new Set(visibleCardNames())
  for (const name of names) {
    expect(shown.has(name), `${name} should ${present ? '' : 'not '}be shown`).toBe(present)
  }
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
  return screen.getByText(/Showing \d+ of \d+ runewords for /)
}

function viewButton(label: string) {
  return screen.getByRole('button', { name: new RegExp(`^${label} \\(`) })
}

function sortedNames(words: { name: string; level: number }[]) {
  return [...words]
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
    .map((word) => word.name)
}

describe('Runewords page', () => {
  it('shows view tabs with counts and no stage sections or mercenary note', () => {
    render(<Runewords version="d2r-rotw" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    const views = within(screen.getByRole('group', { name: 'Runeword views' }))
    expect(views.getByRole('button', { name: 'Most used (30)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(views.getByRole('button', { name: 'All runewords (44)' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByText('Sorted by required level.')).toBeInTheDocument()
    expect(countLine()).toHaveTextContent(
      'Showing 30 of 30 runewords for D2R · Reign of the Warlock in Most used.',
    )
    expect(countLine()).toHaveAttribute('aria-live', 'polite')
    expect(screen.queryByRole('heading', { level: 2, name: 'Early' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Mid' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Endgame' })).not.toBeInTheDocument()
    expect(document.querySelector('.runeword-stage')).toBeNull()
    expect(document.querySelector('.runeword-filters__note')).toBeNull()
    expect(screen.queryByText(/Act II is the Desert Mercenary from Lut Gholein/)).not.toBeInTheDocument()
  })

  it('uses the shortlist view by default and sorts both views by level then name', () => {
    const shortlistCounts: Record<VersionId, number> = {
      lod: 20,
      d2r: 27,
      'd2r-rotw': 30,
      pd2: 26,
    }
    const totals: Record<VersionId, number> = { lod: 24, d2r: 39, 'd2r-rotw': 44, pd2: 45 }

    for (const version of VERSION_IDS) {
      const { unmount } = render(<Runewords version={version} />)
      const all = runewordsForVersion(version)
      const shortlist = all.filter((word) => word.shortlist.includes(version))

      expect(viewButton('Most used')).toHaveTextContent(`Most used (${shortlist.length})`)
      expect(viewButton('All runewords')).toHaveTextContent(`All runewords (${all.length})`)
      expect(shortlist).toHaveLength(shortlistCounts[version])
      expect(all).toHaveLength(totals[version])
      expect(visibleCardNames(), `${version} Most used`).toEqual(sortedNames(shortlist))
      expect(countLine(), `${version} Most used count`).toHaveTextContent(
        `Showing ${shortlist.length} of ${shortlist.length} runewords for ${versionLabel(version)} in Most used.`,
      )

      fireEvent.click(viewButton('All runewords'))
      expect(viewButton('All runewords')).toHaveAttribute('aria-pressed', 'true')
      expect(viewButton('Most used')).toHaveAttribute('aria-pressed', 'false')
      expect(visibleCardNames(), `${version} All`).toEqual(sortedNames(all))
      expect(countLine(), `${version} All count`).toHaveTextContent(
        `Showing ${all.length} of ${all.length} runewords for ${versionLabel(version)} in All runewords.`,
      )
      const levels = visibleCardNames().map((name) => all.find((word) => word.name === name)!.level)
      expect(levels, `${version} level order`).toEqual([...levels].sort((a, b) => a - b))
      unmount()
    }
  })

  it('leaves the named entries out of Most used and shows them in All runewords', () => {
    const d2rRotw = render(<Runewords version="d2r-rotw" />)
    expectCards(['Authority', 'Coven', 'Void'], true)
    expectCards(['Plague', 'Ground', 'Hearth', 'Temper', 'Ritual', 'Vigilance'], false)
    fireEvent.click(viewButton('All runewords'))
    expectCards(
      ['Plague', 'Ground', 'Hearth', 'Temper', 'Ritual', 'Vigilance'],
      true,
    )
    d2rRotw.unmount()

    render(<Runewords version="pd2" />)
    expectCards(['Pattern', 'Deception', 'Finesse', 'Neophyte', 'Purity', 'Epiphany'], true)
    expectCards(
      [
        'Plague',
        'Ferocity',
        'Innocence',
        'Shattered Wall',
        'Loyalty',
        'Asylum',
        'Zenith',
        'Rampage',
        'Dominion',
      ],
      false,
    )
    fireEvent.click(viewButton('All runewords'))
    expectCards(
      [
        'Plague',
        'Ferocity',
        'Innocence',
        'Shattered Wall',
        'Loyalty',
        'Asylum',
        'Zenith',
        'Rampage',
        'Dominion',
      ],
      true,
    )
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
    expect(within(classSelect()).getByRole('option', { name: 'Warlock' })).toHaveValue('warlock')
  })

  it('filters cards to the selected class and mercenary within the active view', () => {
    const lod = render(<Runewords version="lod" />)
    expect(countLine()).toHaveTextContent('Showing 20 of 20 runewords for LoD in Most used.')

    fireEvent.change(classSelect(), { target: { value: 'sorceress' } })
    expectCards(
      [
        'Stealth',
        'Leaf',
        'Spirit',
        'Heart of the Oak (HotO)',
        'Call to Arms (CTA)',
        'Fortitude',
        'Chains of Honor',
        'Enigma',
      ],
      true,
    )
    expectCards(['Steel', 'Grief', 'Oath', 'Infinity'], false)
    const expectedSorceress = runewordsForVersion('lod').filter(
      (word) => word.shortlist.includes('lod') && word.classes.includes('sorceress'),
    ).length
    expect(countLine()).toHaveTextContent(
      `Showing ${expectedSorceress} of 20 runewords for LoD in Most used.`,
    )

    fireEvent.change(classSelect(), { target: { value: 'mercenary' } })
    expectCards(
      [
        'Stealth',
        'Steel',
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
    expectCards(['Enigma', 'Grief', 'Nadir', 'Leaf', 'Malice', 'Strength'], false)
    const expectedMercenary = runewordsForVersion('lod').filter(
      (word) => word.shortlist.includes('lod') && word.mercenaries.length > 0,
    ).length
    expect(visibleCardNames()).toHaveLength(expectedMercenary)
    expect(countLine()).toHaveTextContent(
      `Showing ${expectedMercenary} of 20 runewords for LoD in Most used.`,
    )
    lod.unmount()

    const rotw = render(<Runewords version="d2r-rotw" />)
    fireEvent.change(classSelect(), { target: { value: 'sorceress' } })
    expectCards(['Leaf', 'Spirit', 'Heart of the Oak (HotO)', 'Enigma'], true)
    expectCards(['Steel', 'Authority', 'Deception'], false)

    fireEvent.change(classSelect(), { target: { value: 'mercenary' } })
    expectCards(['Insight', 'Obedience', 'Treachery', 'Fortitude'], true)
    expectCards(['Enigma'], false)
    rotw.unmount()
  })

  it('filters Warlock cards against the active view and includes Ritual in All runewords', () => {
    render(<Runewords version="d2r-rotw" />)

    fireEvent.change(classSelect(), { target: { value: 'warlock' } })
    const all = runewordsForVersion('d2r-rotw')
    const shortlistWarlock = all.filter(
      (word) => word.shortlist.includes('d2r-rotw') && word.classes.includes('warlock'),
    )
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
        'Call to Arms (CTA)',
        'Fortitude',
        'Chains of Honor',
        'Flickering Flame',
        'Authority',
        'Coven',
        'Void',
      ],
      true,
    )
    expectCards(['Grief', 'Oath', 'Steel', 'Ritual', 'Vigilance', 'Obsession'], false)
    expect(visibleCardNames()).toHaveLength(shortlistWarlock.length)
    expect(countLine()).toHaveTextContent(
      `Showing ${shortlistWarlock.length} of 30 runewords for D2R · Reign of the Warlock in Most used.`,
    )

    fireEvent.click(viewButton('All runewords'))
    const allWarlock = all.filter((word) => word.classes.includes('warlock'))
    expectCards(['Ritual', 'Vigilance', 'Obsession'], true)
    expectCards(['Grief', 'Oath', 'Steel'], false)
    expect(visibleCardNames()).toHaveLength(allWarlock.length)
    expect(countLine()).toHaveTextContent(
      `Showing ${allWarlock.length} of ${all.length} runewords for D2R · Reign of the Warlock in All runewords.`,
    )
  })

  it('filters by the level bands and combines class and level filters', () => {
    render(<Runewords version="lod" />)

    fireEvent.change(levelSelect(), { target: { value: '61-80' } })
    expectCards(['Stealth', 'Steel', 'Nadir', 'Leaf'], false)
    expectCards(['Enigma', 'Grief', 'Fortitude'], true)
    let expected = runewordsForVersion('lod').filter(
      (word) => word.shortlist.includes('lod') && matchesUsefulWindow(word, 61, 80),
    ).length
    expect(countLine()).toHaveTextContent(
      `Showing ${expected} of 20 runewords for LoD in Most used.`,
    )

    fireEvent.change(levelSelect(), { target: { value: '1-24' } })
    expectCards(['Stealth', 'Steel', 'Leaf'], true)
    expectCards(['Enigma', 'Grief', 'Infinity', 'Nadir'], false)
    expected = runewordsForVersion('lod').filter(
      (word) => word.shortlist.includes('lod') && matchesUsefulWindow(word, 1, 24),
    ).length
    expect(countLine()).toHaveTextContent(
      `Showing ${expected} of 20 runewords for LoD in Most used.`,
    )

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
      ],
      true,
    )
    expectCards(['Stealth', 'Leaf', 'Grief', 'Infinity'], false)
    expected = runewordsForVersion('lod').filter(
      (word) =>
        word.shortlist.includes('lod') &&
        word.classes.includes('sorceress') &&
        matchesUsefulWindow(word, 61, 80),
    ).length
    expect(countLine()).toHaveTextContent(
      `Showing ${expected} of 20 runewords for LoD in Most used.`,
    )
  })

  it('shows a clear empty state inside aria-live and no cards when nothing matches', () => {
    render(<Runewords version="lod" />)

    const select = classSelect()
    const option = document.createElement('option')
    option.value = 'warlock'
    option.textContent = 'Warlock'
    select.appendChild(option)
    fireEvent.change(select, { target: { value: 'warlock' } })

    expect(countLine()).toHaveTextContent('Showing 0 of 20 runewords for LoD in Most used.')
    const empty = screen.getByText(/No runewords match these filters/)
    expect(empty).toBeInTheDocument()
    expect(empty).toHaveTextContent(/Try All classes or a wider level range/)
    expect(empty.closest('[aria-live="polite"]'), 'empty state live region').not.toBeNull()
    expect(visibleCardNames()).toHaveLength(0)
  })


})
