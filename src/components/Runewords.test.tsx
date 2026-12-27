import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Runewords } from './Runewords'
import { classesForVersion } from '../data/runes/classes'
import { findRuneByName } from '../data/runes/runes'
import {
  LEVEL_BANDS,
  RUNEWORD_PAGE_SOURCES,
  RUNEWORD_STAGES,
  findRunewordById,
  matchesUsefulWindow,
  runewordsForVersion,
} from '../data/runes/runewords'
import { versionLabel, type VersionId } from '../lib/version'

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
  return screen.getByText(/Showing \d+ of \d+ runewords for /)
}

function linksIn(container: Element) {
  return [...container.querySelectorAll('a')].map((anchor) => ({
    text: anchor.textContent ?? '',
    href: anchor.getAttribute('href'),
  }))
}

describe('Runewords page', () => {
  it('renders the Runewords heading and the three stage sections with their version counts', () => {
    render(<Runewords version="lod" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(24)
    const lod = runewordsForVersion('lod')
    for (const stage of RUNEWORD_STAGES) {
      const heading = screen.getByRole('heading', { level: 2, name: stage.label })
      const section = heading.closest('section')
      expect(section, `${stage.label} section`).not.toBeNull()
      const expected = lod.filter((word) => word.stage === stage.id).length
      expect(within(section as HTMLElement).getAllByRole('heading', { level: 3 })).toHaveLength(
        expected,
      )
    }
  })

  it('renders the rune order, short base, level line and stats on every card', () => {
    render(<Runewords version="lod" />)

    for (const word of runewordsForVersion('lod')) {
      const card = cardFor(word.name)
      const text = (card.textContent ?? '').replace(/\s+/g, ' ')
      expect(text, `${word.name} rune order`).toContain(word.runes.join(' → '))
      expect(card, `${word.name} base and sockets`).toHaveTextContent(
        `${word.sockets}-socket ${word.base}`,
      )
      expect(card, `${word.name} level line`).toHaveTextContent(
        `level ${word.level}–${word.useful.untilLevel}: ${word.useful.untilLabel}`,
      )
      expect(card, `${word.name} why`).toHaveTextContent(word.why)
      for (const stat of word.stats) {
        expect(card, `${word.name} stat: ${stat}`).toHaveTextContent(stat)
      }
      expect(card, `${word.name} card omits baseDetail`).not.toHaveTextContent(word.baseDetail)
    }
  })

  it('shows a representative early, mid and endgame card with key stats', () => {
    render(<Runewords version="lod" />)

    const stealth = cardFor('Stealth')
    expect(stealth).toHaveTextContent('Tal → Eth')
    expect(stealth).toHaveTextContent('2-socket body armor')
    expect(stealth).toHaveTextContent('Use:')
    expect(stealth).toHaveTextContent('level 17–45: Nightmare')
    expect(stealth).toHaveTextContent('+25% Faster Cast Rate')
    expect(stealth).toHaveTextContent('More details')
    expect(stealth).not.toHaveTextContent('Quilted Armor')
    expect(within(stealth).getByRole('link', { name: 'Stealth' })).toHaveAttribute(
      'href',
      '#/lod/runewords/stealth',
    )

    const treachery = cardFor('Treachery')
    expect(treachery).toHaveTextContent('Shael → Thul → Lem')
    expect(treachery).toHaveTextContent('level 43–99: Endgame on the merc')

    const enigma = cardFor('Enigma')
    expect(enigma).toHaveTextContent('Jah → Ith → Ber')
    expect(enigma).toHaveTextContent('level 65–99: Endgame')
    expect(enigma).toHaveTextContent('+1 to Teleport')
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

  it('shows only the classic 24 on LoD with its version count line', () => {
    render(<Runewords version="lod" />)

    expect(countLine()).toHaveTextContent('Showing 24 of 24 runewords for LoD.')
    expect(visibleCardNames()).toHaveLength(24)
    for (const name of ['Pattern', 'Plague', 'Deception', 'Authority', 'Mosaic', 'Zenith']) {
      expect(visibleCardNames(), `LoD should hide ${name}`).not.toContain(name)
    }
  })

  it('shows D2R and RotW entries on d2r-rotw and hides PD2-only entries', () => {
    render(<Runewords version="d2r-rotw" />)

    const rotw = runewordsForVersion('d2r-rotw')
    expect(countLine()).toHaveTextContent(
      `Showing ${rotw.length} of ${rotw.length} runewords for ${versionLabel('d2r-rotw')}.`,
    )
    expectCards(['Authority', 'Void', 'Pattern', 'Mosaic', 'Coven'], true)
    expectCards(['Deception', 'Zenith', 'Finesse', 'Ferocity'], false)
    expect(within(cardFor('Pattern')).getByRole('link', { name: 'Pattern' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/pattern',
    )
  })

  it('shows Deception and the PD2 Pattern on pd2 and hides D2R-only entries', () => {
    render(<Runewords version="pd2" />)

    const pd2 = runewordsForVersion('pd2')
    expect(countLine()).toHaveTextContent(
      `Showing ${pd2.length} of ${pd2.length} runewords for PD2.`,
    )
    expectCards(['Deception', 'Zenith', 'Pattern'], true)
    expectCards(['Mosaic', 'Authority', 'Void', 'Metamorphosis', 'Cure'], false)

    const pattern = cardFor('Pattern')
    expect(pattern).toHaveTextContent('Tal → Ort → Tir')
    expect(pattern).toHaveTextContent('level 21–45: Nightmare')
    expect(within(pattern).getByRole('link', { name: 'Pattern' })).toHaveAttribute(
      'href',
      '#/pd2/runewords/pattern-pd2',
    )
  })

  it('shows PD2 Pattern replacement guidance without a linkified Mosaic link on the card', () => {
    const word = findRunewordById('pattern-pd2')!
    render(<Runewords version="pd2" />)

    const pattern = cardFor('Pattern')
    const replaced = pattern.querySelector('.runeword-card__replaced')
    expect(replaced).not.toBeNull()
    expect(replaced).toHaveTextContent(`Replaced by: ${word.useful.replacedBy}`)
    expect(replaced).not.toHaveTextContent(/Mosaic/i)
    expect(replaced?.querySelector('a[href="#/pd2/runewords/mosaic"]')).toBeNull()
    expect(within(pattern).queryByRole('link', { name: 'Mosaic' })).not.toBeInTheDocument()
    expect(pattern.querySelector('a[href="#/pd2/runewords/mosaic"]')).toBeNull()
  })

  it('links rune badges on cards to the rune focus route for the active version', () => {
    const lod = render(<Runewords version="lod" />)
    const stealth = cardFor('Stealth')
    expect(within(stealth).getByRole('link', { name: 'Tal' })).toHaveAttribute(
      'href',
      '#/lod/runes/tal',
    )
    expect(within(stealth).getByRole('link', { name: 'Eth' })).toHaveAttribute(
      'href',
      '#/lod/runes/eth',
    )
    for (const word of runewordsForVersion('lod')) {
      for (const runeName of word.runes) {
        const rune = findRuneByName(runeName)
        expect(rune, `${runeName} exists`).toBeDefined()
        const links = within(cardFor(word.name)).getAllByRole('link', { name: runeName })
        expect(links, `${word.name} ${runeName} badge count`).toHaveLength(
          word.runes.filter((name) => name === runeName).length,
        )
        for (const link of links) {
          expect(link, `${word.name} ${runeName} badge`).toHaveAttribute(
            'href',
            `#/lod/runes/${rune!.id}`,
          )
        }
      }
    }
    lod.unmount()

    render(<Runewords version="pd2" />)
    expect(within(cardFor('Stealth')).getByRole('link', { name: 'Tal' })).toHaveAttribute(
      'href',
      '#/pd2/runes/tal',
    )
  })

  it('uses a title link with no nested anchors anywhere in a card', () => {
    render(<Runewords version="d2r-rotw" />)

    expect(document.querySelectorAll('.runeword-card a a')).toHaveLength(0)
    for (const word of runewordsForVersion('d2r-rotw')) {
      const card = cardFor(word.name)
      const titleLink = card.querySelector('h3 a')
      expect(titleLink, `${word.name} title link`).not.toBeNull()
      expect(titleLink).toHaveAttribute('href', `#/d2r-rotw/runewords/${word.id}`)
      const anchors = [...card.querySelectorAll('a')]
      expect(anchors.length, `${word.name} has inner links`).toBeGreaterThan(1)
      for (const anchor of anchors) {
        expect(anchor.querySelector('a'), `${word.name} nested anchor`).toBeNull()
        if (anchor !== titleLink) {
          expect(
            anchor.closest(
              '.runeword-card__runes, .runeword-card__useful, .runeword-card__replaced',
            ),
            `${word.name} inner link location`,
          ).not.toBeNull()
        }
      }
    }
  })

  it('linkifies runeword names in useful-until and replaced-by guidance on cards', () => {
    render(<Runewords version="lod" />)

    const nadir = cardFor('Nadir')
    expect(linksIn(nadir.querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Lore', href: '#/lod/runewords/lore' },
    ])

    const stealth = cardFor('Stealth')
    expect(linksIn(stealth.querySelector('.runeword-card__useful')!)).toEqual([
      { text: 'Treachery', href: '#/lod/runewords/treachery' },
      { text: 'Duress', href: '#/lod/runewords/duress' },
    ])
    expect(linksIn(stealth.querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Treachery', href: '#/lod/runewords/treachery' },
      { text: 'Duress', href: '#/lod/runewords/duress' },
    ])

    const insight = cardFor('Insight')
    expect(linksIn(insight.querySelector('.runeword-card__useful')!)).toEqual([
      { text: 'Infinity', href: '#/lod/runewords/infinity' },
    ])
    expect(linksIn(insight.querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Infinity', href: '#/lod/runewords/infinity' },
    ])

    const ancients = cardFor("Ancient's Pledge")
    expect(linksIn(ancients.querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Rhyme', href: '#/lod/runewords/rhyme' },
      { text: 'Spirit', href: '#/lod/runewords/spirit' },
    ])

    const leaf = cardFor('Leaf')
    expect(linksIn(leaf.querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Spirit', href: '#/lod/runewords/spirit' },
      { text: 'Heart of the Oak', href: '#/lod/runewords/heart-of-the-oak' },
    ])

    const oath = cardFor('Oath')
    const breath = findRunewordById('breath-of-the-dying')!
    expect(breath.name).toBe('Breath of the Dying (BotD)')
    expect(linksIn(oath.querySelector('.runeword-card__useful')!)).toEqual([
      { text: 'Grief', href: '#/lod/runewords/grief' },
      { text: 'Breath of the Dying', href: '#/lod/runewords/breath-of-the-dying' },
    ])
    expect(linksIn(oath.querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Grief', href: '#/lod/runewords/grief' },
      { text: 'Breath of the Dying', href: '#/lod/runewords/breath-of-the-dying' },
    ])
  })

  it('shows the PD2 note on cards only on pd2', () => {
    const pd2 = render(<Runewords version="pd2" />)
    const stealthNote = findRunewordById('stealth')!.pd2Note!
    expect(cardFor('Stealth').querySelector('.runeword-card__pd2')).toHaveTextContent(
      stealthNote,
    )
    expect(cardFor('Steel').querySelector('.runeword-card__pd2')).toBeNull()
    const wisdomNote = findRunewordById('wisdom')!.pd2Note!
    expect(cardFor('Wisdom').querySelector('.runeword-card__pd2')).toHaveTextContent(wisdomNote)
    pd2.unmount()

    for (const version of ['lod', 'd2r', 'd2r-rotw'] as VersionId[]) {
      const { unmount } = render(<Runewords version={version} />)
      expect(cardFor('Stealth').querySelector('.runeword-card__pd2'), `${version} Stealth`).toBeNull()
      if (version !== 'lod') {
        expect(cardFor('Wisdom').querySelector('.runeword-card__pd2'), `${version} Wisdom`).toBeNull()
      }
      unmount()
    }
  })

  it('filters cards to the selected class', () => {
    render(<Runewords version="lod" />)
    expect(countLine()).toHaveTextContent('Showing 24 of 24 runewords for LoD.')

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
    const expected = runewordsForVersion('lod').filter((word) =>
      word.classes.includes('sorceress'),
    ).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords for LoD.`)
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
    const expected = runewordsForVersion('lod').filter((word) => word.mercenaries.length > 0)
    expect(visibleCardNames()).toHaveLength(expected.length)
    expect(countLine()).toHaveTextContent(`Showing ${expected.length} of 24 runewords for LoD.`)
  })

  it('filters Sorceress over the d2r-rotw version set', () => {
    render(<Runewords version="d2r-rotw" />)

    fireEvent.change(classSelect(), { target: { value: 'sorceress' } })

    expectCards(['Leaf', 'Spirit', 'Heart of the Oak (HotO)', 'Enigma'], true)
    expectCards(['Steel', 'Authority', 'Deception'], false)
  })

  it('filters Mercenary over the d2r-rotw version set', () => {
    render(<Runewords version="d2r-rotw" />)

    fireEvent.change(classSelect(), { target: { value: 'mercenary' } })

    expectCards(['Insight', 'Obedience', 'Treachery', 'Fortitude'], true)
    expectCards(['Enigma'], false)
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
        'Call to Arms (CTA)',
        'Fortitude',
        'Chains of Honor',
        'Flickering Flame',
        'Obsession',
        'Authority',
        'Coven',
        'Vigilance',
        'Ritual',
        'Void',
      ],
      true,
    )
    expectCards(['Grief', 'Oath', 'Steel'], false)
    const expected = runewordsForVersion('d2r-rotw').filter((word) =>
      word.classes.includes('warlock'),
    ).length
    expect(visibleCardNames()).toHaveLength(expected)
    expect(countLine()).toHaveTextContent(
      `Showing ${expected} of ${runewordsForVersion('d2r-rotw').length} runewords for D2R · Reign of the Warlock.`,
    )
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
    const expected = runewordsForVersion('lod').filter((word) =>
      matchesUsefulWindow(word, 61, 80),
    ).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords for LoD.`)
  })

  it('filters by the 1-24 level band and hides endgame runewords', () => {
    render(<Runewords version="lod" />)

    fireEvent.change(levelSelect(), { target: { value: '1-24' } })

    expectCards(['Stealth', 'Steel', 'Nadir', 'Leaf'], true)
    expectCards(['Enigma', 'Grief', 'Infinity'], false)
    const expected = runewordsForVersion('lod').filter((word) =>
      matchesUsefulWindow(word, 1, 24),
    ).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords for LoD.`)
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
      ],
      true,
    )
    expectCards(['Stealth', 'Leaf', 'Grief', 'Infinity'], false)
    const expected = runewordsForVersion('lod').filter(
      (word) => word.classes.includes('sorceress') && matchesUsefulWindow(word, 61, 80),
    ).length
    expect(countLine()).toHaveTextContent(`Showing ${expected} of 24 runewords for LoD.`)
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

    expect(countLine()).toHaveTextContent('Showing 0 of 24 runewords for LoD.')
    const empty = screen.getByText(/No runewords match these filters/)
    expect(empty).toBeInTheDocument()
    expect(empty).toHaveTextContent(/Try All classes or a wider level range/)
    expect(empty.closest('[aria-live="polite"]'), 'empty state live region').not.toBeNull()
    expect(visibleCardNames()).toHaveLength(0)
  })

  it('shows useful-window guidance on cards and links every card name to its detail route', () => {
    render(<Runewords version="d2r-rotw" />)

    expect(cardFor('Insight')).toHaveTextContent('until you can make Infinity')
    expect(cardFor('Insight')).toHaveTextContent('level 27–99: Endgame on the merc')

    for (const word of runewordsForVersion('d2r-rotw')) {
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
      'Nightmare, or once you can make Treachery or Duress.',
    )
    expect(stealthGuidance?.textContent ?? '').not.toMatch(/\.\./)

    const enigmaGuidance = cardFor('Enigma').querySelector('.runeword-card__useful')
    expect(enigmaGuidance).not.toBeNull()
    expect(enigmaGuidance).toHaveTextContent('endgame.')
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
