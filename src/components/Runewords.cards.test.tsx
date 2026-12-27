import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Runewords } from './Runewords'
import {
  CLASS_SHORT_LABELS,
  MERCENARY_SHORT_LABELS,
  classesForRuneword,
} from '../data/runes/classes'
import { findRuneByName } from '../data/runes/runes'
import { findRunewordById, runewordsForVersion } from '../data/runes/runewords'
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

function cardClassLine(name: string) {
  const line = cardFor(name).querySelector('.runeword-card__classes')
  if (!line) throw new Error(`No class line on the ${name} card`)
  return line as HTMLElement
}

function cardChips(name: string) {
  return [...cardClassLine(name).querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function countLine() {
  return screen.getByText(/Showing \d+ of \d+ runewords for /)
}

function viewButton(label: string) {
  return screen.getByRole('button', { name: new RegExp(`^${label} \\(`) })
}

function linksIn(container: Element) {
  return [...container.querySelectorAll('a')].map((anchor) => ({
    text: anchor.textContent ?? '',
    href: anchor.getAttribute('href'),
  }))
}

describe('Runewords page cards', () => {
  it('renders cards in the required order with rune badges, short base, advice, stats and use block', () => {
    render(<Runewords version="lod" />)
    fireEvent.click(viewButton('All runewords'))

    for (const word of runewordsForVersion('lod')) {
      const card = cardFor(word.name)
      const base = card.querySelector('.runeword-card__base')
      expect(base?.textContent?.trim(), `${word.name} short base only`).toBe(
        `${word.sockets}-socket ${word.base}`,
      )
      expect(card).toHaveTextContent(word.why)
      expect(card).toHaveTextContent(`level ${word.level}–${word.useful.untilLevel}: ${word.useful.untilLabel}`)
      for (const stat of word.stats) {
        expect(card, `${word.name} stat: ${stat}`).toHaveTextContent(stat)
      }
      expect(card.querySelector('.runeword-card__useful')).toBeNull()
      expect(card.querySelector('.runeword-card__more')).toHaveTextContent('More details')
    }

    const stealth = cardFor('Stealth')
    expect([...stealth.children].map((element) => element.className)).toEqual([
      'runeword-card__name',
      'runeword-card__runes',
      'runeword-card__base',
      'runeword-card__why',
      'runeword-card__stats',
      'runeword-card__use-block',
      'runeword-card__more',
    ])
    const useBlock = stealth.querySelector('.runeword-card__use-block') as HTMLElement
    expect([...useBlock.children].map((element) => element.className)).toEqual([
      'runeword-card__use',
      'runeword-card__level',
      'runeword-card__replaced',
      'runeword-card__classes',
    ])
    expect(stealth).toHaveTextContent('Tal → Eth')
    expect(stealth).toHaveTextContent('level 17–45: Nightmare')
    expect(stealth).toHaveTextContent('Replaced by: Treachery or Duress')
    expect(stealth).not.toHaveTextContent('Quilted Armor')
    expect(within(stealth).getByRole('link', { name: 'Stealth' })).toHaveAttribute(
      'href',
      '#/lod/runewords/stealth',
    )
  })

  it('shows representative classic cards including the endgame phrase', () => {
    render(<Runewords version="lod" />)

    const treachery = cardFor('Treachery')
    expect(treachery).toHaveTextContent('Shael → Thul → Lem')
    expect(treachery).toHaveTextContent('level 43–99: Endgame on the merc')

    const enigma = cardFor('Enigma')
    expect(enigma).toHaveTextContent('Jah → Ith → Ber')
    expect(enigma).toHaveTextContent('level 65–99: Endgame')
    expect(enigma).toHaveTextContent('+1 to Teleport')
    const enigmaUpgrade = enigma.querySelector('.runeword-card__replaced') as HTMLElement
    expect(enigmaUpgrade).toHaveTextContent('Stays useful into the endgame.')
    expect(enigmaUpgrade.textContent ?? '').not.toMatch(/\.\./)
    expect(enigmaUpgrade).not.toHaveTextContent(/Replaced by:/)
  })

  it('shows every class and mercenary chip abbreviation without truncation', () => {
    const stealth = findRunewordById('stealth')!
    render(<Runewords version="d2r-rotw" />)

    const line = cardClassLine('Stealth')
    expect(line.tagName).toBe('UL')
    expect(line.className).not.toMatch(/clamp|truncate|ellipsis/)
    expect(cardFor('Stealth').querySelector('[class*="clamp"]')).toBeNull()
    expect(cardChips('Stealth')).toEqual([
      'Ama',
      'Sin',
      'Barb',
      'Dru',
      'Necro',
      'Pala',
      'Sorc',
      'Lock',
      'Merc I',
      'Merc II',
      'Merc III',
      'Merc V',
    ])
    expect(cardChips('Stealth')).toEqual([
      ...classesForRuneword(stealth, 'd2r-rotw').map((classId) => CLASS_SHORT_LABELS[classId]),
      ...stealth.mercenaries.map((mercenaryId) => MERCENARY_SHORT_LABELS[mercenaryId]),
    ])
    expect(cardChips('Leaf')).toEqual(['Sin', 'Sorc', 'Lock'])
  })

  it('hides Warlock from card chips on LoD, D2R and PD2 even when tagged', () => {
    for (const version of ['lod', 'd2r', 'pd2'] as VersionId[]) {
      const { unmount } = render(<Runewords version={version} />)
      for (const name of ['Leaf', 'Stealth', 'Enigma']) {
        const chips = cardChips(name)
        expect(chips, `${version} ${name}`).not.toContain('Lock')
        expect(cardClassLine(name), `${version} ${name} line`).not.toHaveTextContent('Warlock')
      }
      expect(cardChips('Leaf'), `${version} Leaf chips`).toEqual(['Sin', 'Sorc'])
      unmount()
    }

    render(<Runewords version="d2r-rotw" />)
    expect(cardChips('Leaf')).toEqual(['Sin', 'Sorc', 'Lock'])
    expect(cardChips('Stealth')).toContain('Lock')
    expect(cardChips('Enigma')).toContain('Lock')
  })

  it('shows the right version entries and counts on LoD, d2r-rotw and PD2', () => {
    const lod = render(<Runewords version="lod" />)
    expect(countLine()).toHaveTextContent('Showing 20 of 20 runewords for LoD in Most used.')
    expect(visibleCardNames()).toHaveLength(20)
    for (const name of ['Pattern', 'Plague', 'Deception', 'Authority', 'Mosaic', 'Zenith']) {
      expect(visibleCardNames(), `LoD should hide ${name}`).not.toContain(name)
    }
    lod.unmount()

    const rotw = render(<Runewords version="d2r-rotw" />)
    expect(countLine()).toHaveTextContent(
      'Showing 30 of 30 runewords for D2R · Reign of the Warlock in Most used.',
    )
    expectCards(['Authority', 'Void', 'Pattern', 'Mosaic', 'Coven'], true)
    expectCards(['Deception', 'Zenith', 'Finesse', 'Ferocity'], false)
    expect(within(cardFor('Pattern')).getByRole('link', { name: 'Pattern' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/pattern',
    )
    rotw.unmount()

    const pd2 = render(<Runewords version="pd2" />)
    expect(countLine()).toHaveTextContent('Showing 26 of 26 runewords for PD2 in Most used.')
    expectCards(['Pattern', 'Deception', 'Finesse', 'Neophyte', 'Purity', 'Epiphany'], true)
    expectCards(['Zenith', 'Ferocity', 'Innocence', 'Plague'], false)
    expectCards(['Mosaic', 'Authority', 'Void', 'Metamorphosis', 'Cure'], false)
    const pattern = cardFor('Pattern')
    expect(pattern).toHaveTextContent('Tal → Ort → Tir')
    expect(pattern).toHaveTextContent('level 21–45: Nightmare')
    expect(within(pattern).getByRole('link', { name: 'Pattern' })).toHaveAttribute(
      'href',
      '#/pd2/runewords/pattern-pd2',
    )
    fireEvent.click(viewButton('All runewords'))
    expectCards(['Zenith', 'Ferocity', 'Innocence', 'Plague'], true)
    pd2.unmount()
  })

  it('shows PD2 Pattern replacement guidance without a linked Mosaic on the card', () => {
    const word = findRunewordById('pattern-pd2')!
    render(<Runewords version="pd2" />)

    const pattern = cardFor('Pattern')
    const replaced = pattern.querySelector('.runeword-card__replaced')
    expect(replaced).not.toBeNull()
    expect(replaced).toHaveTextContent(`Replaced by: ${word.useful.replacedBy}`)
    expect(replaced).not.toHaveTextContent(/Mosaic/i)
    expect(replaced?.querySelector('a[href="#/pd2/runewords/mosaic"]')).toBeNull()
    expect(within(pattern).queryByRole('link', { name: 'Mosaic' })).not.toBeInTheDocument()
  })

  it('links rune badges on cards to the rune focus route for the active version', () => {
    const lod = render(<Runewords version="lod" />)
    fireEvent.click(viewButton('All runewords'))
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
    fireEvent.click(viewButton('All runewords'))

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
            anchor.closest('.runeword-card__runes, .runeword-card__replaced'),
            `${word.name} inner link location`,
          ).not.toBeNull()
        }
      }
    }
  })

  it('linkifies runeword names in replaced-by guidance on cards', () => {
    render(<Runewords version="lod" />)
    fireEvent.click(viewButton('All runewords'))

    expect(linksIn(cardFor('Nadir').querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Lore', href: '#/lod/runewords/lore' },
    ])
    expect(linksIn(cardFor('Stealth').querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Treachery', href: '#/lod/runewords/treachery' },
      { text: 'Duress', href: '#/lod/runewords/duress' },
    ])
    expect(linksIn(cardFor('Insight').querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Infinity', href: '#/lod/runewords/infinity' },
    ])
    expect(linksIn(cardFor("Ancient's Pledge").querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Rhyme', href: '#/lod/runewords/rhyme' },
      { text: 'Spirit', href: '#/lod/runewords/spirit' },
    ])
    expect(linksIn(cardFor('Leaf').querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Spirit', href: '#/lod/runewords/spirit' },
      { text: 'Heart of the Oak', href: '#/lod/runewords/heart-of-the-oak' },
    ])
    const breath = findRunewordById('breath-of-the-dying')!
    expect(breath.name).toBe('Breath of the Dying (BotD)')
    expect(linksIn(cardFor('Oath').querySelector('.runeword-card__replaced')!)).toEqual([
      { text: 'Grief', href: '#/lod/runewords/grief' },
      { text: 'Breath of the Dying', href: '#/lod/runewords/breath-of-the-dying' },
    ])
  })

  it('shows PD2 stats in place of classic stats on cards only on pd2, with no PD2 note', () => {
    const pd2 = render(<Runewords version="pd2" />)
    fireEvent.click(viewButton('All runewords'))

    const stealth = findRunewordById('stealth')!
    const stealthCard = cardFor('Stealth')
    expect(
      [...stealthCard.querySelectorAll('.runeword-card__stats li')].map((item) => item.textContent),
    ).toEqual(stealth.pd2Stats)
    expect(stealthCard).toHaveTextContent('+10% Faster Run/Walk')
    expect(stealthCard).toHaveTextContent('+20% Faster Cast Rate')
    expect(stealthCard).toHaveTextContent('+20% Faster Hit Recovery')
    expect(stealthCard).not.toHaveTextContent('+25% Faster Run/Walk')
    expect(stealthCard).not.toHaveTextContent('+25% Faster Cast Rate')
    expect(stealthCard).not.toHaveTextContent('+25% Faster Hit Recovery')
    expect(stealthCard.querySelector('.runeword-card__pd2')).toBeNull()

    const steel = findRunewordById('steel')!
    const steelCard = cardFor('Steel')
    expect(
      [...steelCard.querySelectorAll('.runeword-card__stats li')].map((item) => item.textContent),
    ).toEqual(steel.stats)
    expect(steelCard.querySelector('.runeword-card__pd2')).toBeNull()

    const wisdom = findRunewordById('wisdom')!
    const wisdomCard = cardFor('Wisdom')
    expect(
      [...wisdomCard.querySelectorAll('.runeword-card__stats li')].map((item) => item.textContent),
    ).toEqual(wisdom.pd2Stats)
    expect(wisdomCard.querySelector('.runeword-card__pd2')).toBeNull()
    expect(document.querySelector('.runeword-card__pd2')).toBeNull()
    pd2.unmount()

    for (const version of ['lod', 'd2r', 'd2r-rotw'] as VersionId[]) {
      const { unmount } = render(<Runewords version={version} />)
      const stealthCard = cardFor('Stealth')
      expect(stealthCard, `${version} Stealth`).toHaveTextContent('+25% Faster Run/Walk')
      expect(stealthCard, `${version} Stealth`).not.toHaveTextContent('+10% Faster Run/Walk')
      expect(stealthCard.querySelector('.runeword-card__pd2'), `${version} Stealth`).toBeNull()
      if (version !== 'lod') {
        const classicWisdom = findRunewordById('wisdom')!
        const wisdomCard = cardFor('Wisdom')
        expect(
          [...wisdomCard.querySelectorAll('.runeword-card__stats li')].map(
            (item) => item.textContent,
          ),
          `${version} Wisdom`,
        ).toEqual(classicWisdom.stats)
        expect(wisdomCard.querySelector('.runeword-card__pd2'), `${version} Wisdom`).toBeNull()
      }
      expect(document.querySelector('.runeword-card__pd2'), `${version} no note`).toBeNull()
      unmount()
    }
  })

  it('shows level and replacement guidance on cards and links every card name to its detail route', () => {
    render(<Runewords version="d2r-rotw" />)
    fireEvent.click(viewButton('All runewords'))

    expect(cardFor('Insight')).toHaveTextContent('level 27–99: Endgame on the merc')
    expect(cardFor('Insight')).toHaveTextContent('Replaced by: Infinity on the mercenary')
    for (const word of runewordsForVersion('d2r-rotw')) {
      const heading = screen.getByRole('heading', { level: 3, name: word.name })
      const link = within(heading).getByRole('link', { name: word.name })
      expect(link, `${word.name} detail link`).toHaveAttribute(
        'href',
        `#/d2r-rotw/runewords/${word.id}`,
      )
    }
  })
})
