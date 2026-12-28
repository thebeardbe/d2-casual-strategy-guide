import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from '../data/runes/classes'
import { RUNEWORD_PAGE_SOURCES, findRunewordById } from '../data/runes/runewords'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function detailsFor(prefix: string) {
  const summary = [...document.querySelectorAll('details > summary')].find((element) =>
    (element.textContent ?? '').startsWith(prefix),
  )
  const details = summary?.parentElement
  if (!details) throw new Error(`No details section starting with ${prefix}`)
  return details as HTMLDetailsElement
}

function usefulDetails() {
  return detailsFor('Useful for:')
}

function baseDetails() {
  return detailsFor('Base:')
}

function sectionFor(headingName: string) {
  const heading = screen.getByRole('heading', { level: 2, name: headingName })
  const section = heading.closest('section')
  if (!section) throw new Error(`No section wraps the ${headingName} heading`)
  return section as HTMLElement
}

function listAfterHeading(container: HTMLElement, headingName: string) {
  const heading = within(container).queryByRole('heading', { level: 3, name: headingName })
  if (!heading) return []
  const next = heading.nextElementSibling
  if (!next || next.tagName !== 'UL') return []
  return [...next.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function linksIn(container: Element) {
  return [...container.querySelectorAll('a')].map((anchor) => ({
    text: anchor.textContent ?? '',
    href: anchor.getAttribute('href'),
  }))
}

function expectBefore(first: Node, second: Node, label: string) {
  expect(
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING),
    label,
  ).toBe(true)
}

describe('Runeword detail page', () => {
  it('renders Leaf in the new order with why, collapsible useful, stats, base, placeholder and sources', () => {
    const leaf = findRunewordById('leaf')!
    render(<RunewordDetail version="lod" runewordId="leaf" />)
    const article = screen.getByRole('article')

    const back = screen.getByRole('link', { name: 'Back to the runewords' })
    expect(back).toHaveAttribute('href', '#/lod/runewords')
    const heading = screen.getByRole('heading', { level: 1, name: 'Leaf' })
    const runes = article.querySelector('.runeword-detail__runes') as HTMLElement
    const why = sectionFor('Why use it')
    const useful = usefulDetails()
    const stats = sectionFor('Stats')
    const base = baseDetails()
    const placeholder = article.querySelector('.runeword-detail__placeholder') as HTMLElement
    const sources = screen
      .getByRole('heading', { level: 2, name: 'Sources' })
      .closest('footer') as HTMLElement

    expect(useful.tagName).toBe('DETAILS')
    expect(useful.open).toBe(false)
    expect(base.tagName).toBe('DETAILS')
    expect(base.open).toBe(false)
    expectBefore(back, heading, 'back before h1')
    expectBefore(heading, runes, 'h1 before runes')
    expectBefore(runes, why, 'runes before why')
    expectBefore(why, useful, 'why before useful')
    expectBefore(useful, stats, 'useful before stats')
    expectBefore(stats, base, 'stats before base')
    expectBefore(base, placeholder, 'base before placeholder')
    expectBefore(base, sources, 'base before sources')

    expect(why).toHaveTextContent(leaf.why)
    expect(why.querySelector('h2')).toHaveClass('runeword-detail__heading')
    expect(stats.querySelector('h2')).toHaveClass('runeword-detail__heading')
    const usefulSummary = useful.querySelector('summary')
    expect(usefulSummary).toHaveTextContent('Useful for: level 19–45')
    expect(usefulSummary).toHaveTextContent('Nightmare')
    expect(
      within(useful).getByRole('heading', { level: 3, name: 'Useful for' }),
    ).toHaveClass('runeword-detail__subheading')

    expect(useful).toHaveTextContent('Use from level 19 to about level 45.')
    expect(useful).toHaveTextContent('Nightmare, or once you have a Spirit sword.')
    expect(useful).toHaveTextContent('Replaced by: Spirit or Heart of the Oak')
    expect(listAfterHeading(useful, 'Useful for')).toEqual(['Assassin', 'Sorceress'])
    expect(useful).not.toHaveTextContent('Warlock')
    expect(listAfterHeading(useful, 'On a mercenary')).toEqual([])

    expect(stats).toHaveTextContent('+3 to Fire Skills')
    expect(base).toHaveTextContent('Base: 2-socket staves')
    expect(base).toHaveTextContent('What you need: 2 sockets in staves.')
    expect(base).toHaveTextContent(leaf.baseNote!)
    expect(base).toHaveTextContent(
      'Akara (Act I Normal) and Drognan (Act II Normal) sell 2-socket staves',
    )
    const whereHeading = [...base.querySelectorAll('h3')].find(
      (heading) => heading.textContent?.trim() === 'Where to get it',
    )
    expect(whereHeading).toHaveClass('runeword-detail__subheading')
    const itemLevelLine = whereHeading?.nextElementSibling as HTMLElement
    expect(itemLevelLine).toHaveTextContent(
      'Item level is the area level where the item dropped.',
    )
    const guideList = itemLevelLine?.nextElementSibling as HTMLElement
    expect(guideList.tagName).toBe('UL')
    expect(guideList).toHaveTextContent('Staff')
    expect(guideList).toHaveTextContent('Larzuk:')
    expect(guideList).toHaveTextContent('Find:')
    expect(guideList).toHaveTextContent('Buy:')
    const cubeHeading = [...base.querySelectorAll('h3')].find((heading) =>
      heading.textContent?.startsWith('Cube instead'),
    )
    expect(cubeHeading).toHaveTextContent('Cube instead (white normal weapon, not Superior):')
    expect(cubeHeading?.nextElementSibling).toHaveTextContent(
      'weapon + Ral + Amn + Perfect Amethyst',
    )
    expect(base).toHaveTextContent('Base: white normal or superior only, exactly 2 sockets.')
    expect(base).not.toHaveTextContent('What to get and where')
    expect(base).not.toHaveTextContent('Sockets: the rules')
    expect(base).not.toHaveTextContent(/codex/i)

    expect(screen.getByText('Builds that use this runeword: links coming in a later update.')).toBeInTheDocument()
    for (const source of RUNEWORD_PAGE_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.label })).toHaveAttribute(
        'href',
        source.url,
      )
    }

    expect(screen.queryByText(/Works in:/)).not.toBeInTheDocument()
    expect(document.querySelector('.runeword-detail__works-in')).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Getting the base' })).not.toBeInTheDocument()
    expect(document.querySelector('.base-guide')).toBeNull()
  })

  it('renders Useful for as full class labels and On a mercenary with full labels', () => {
    const stealth = findRunewordById('stealth')!
    render(<RunewordDetail version="lod" runewordId="stealth" />)
    const useful = usefulDetails()

    expect(listAfterHeading(useful, 'Useful for')).toEqual(
      classesForRuneword(stealth, 'lod').map((classId) => CLASS_LABELS[classId]),
    )
    expect(
      within(useful).getByRole('heading', { level: 3, name: 'On a mercenary' }),
    ).toHaveClass('runeword-detail__subheading')
    expect(listAfterHeading(useful, 'On a mercenary')).toEqual(
      stealth.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
    )
  })

  it('hides Warlock from Useful for on LoD, D2R and PD2 even when tagged', () => {
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      for (const runewordId of ['leaf', 'stealth', 'enigma']) {
        const { unmount } = render(<RunewordDetail version={version} runewordId={runewordId} />)
        const useful = usefulDetails()
        expect(listAfterHeading(useful, 'Useful for'), `${version} ${runewordId}`).not.toContain(
          'Warlock',
        )
        expect(useful, `${version} ${runewordId}`).not.toHaveTextContent('Warlock')
        unmount()
      }
    }
    const { unmount } = render(<RunewordDetail version="lod" runewordId="leaf" />)
    expect(listAfterHeading(usefulDetails(), 'Useful for')).toEqual(['Assassin', 'Sorceress'])
    unmount()
  })

  it('shows Warlock in Useful for on d2r-rotw when the runeword is tagged', () => {
    for (const runewordId of ['leaf', 'stealth', 'enigma']) {
      const { unmount } = render(<RunewordDetail version="d2r-rotw" runewordId={runewordId} />)
      expect(listAfterHeading(usefulDetails(), 'Useful for'), runewordId).toContain('Warlock')
      unmount()
    }
    render(<RunewordDetail version="d2r-rotw" runewordId="leaf" />)
    expect(listAfterHeading(usefulDetails(), 'Useful for')).toEqual([
      'Assassin',
      'Sorceress',
      'Warlock',
    ])
  })

  it('describes Stealth as early armor for almost any build, not only casters', () => {
    const stealth = findRunewordById('stealth')!
    expect(stealth.why).toMatch(/Almost every build/i)
    expect(stealth.why).toMatch(/run speed, cast rate, hit recovery, stamina and mana regen/i)
    expect(stealth.why).not.toMatch(/for casters/i)
    render(<RunewordDetail version="lod" runewordId="stealth" />)
    expect(sectionFor('Why use it')).toHaveTextContent(stealth.why)
  })

  it('shows Mercenary item and the mercenary list without a class list for mercenary-only words', () => {
    for (const runewordId of ['obedience', 'infinity']) {
      const word = findRunewordById(runewordId)!
      for (const version of ['lod', 'd2r', 'd2r-rotw', 'pd2'] as const) {
        const { unmount } = render(
          <RunewordDetail version={version} runewordId={runewordId} />,
        )
        const useful = usefulDetails()
        expect(listAfterHeading(useful, 'Useful for'), `${version} ${runewordId}`).toEqual([])
        expect(useful, `${version} ${runewordId}`).toHaveTextContent('Mercenary item')
        expect(useful, `${version} ${runewordId}`).not.toHaveTextContent('Mercenary weapon')
        expect(listAfterHeading(useful, 'On a mercenary'), `${version} ${runewordId}`).toEqual(
          word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
        )
        expect(listAfterHeading(useful, 'On a mercenary'), `${version} ${runewordId} Act II`).toEqual([
          'Act II: Desert Mercenary (polearm or spear)',
        ])
        unmount()
      }
    }
  })

  it('shows Insight as useful for casters and the Act II mercenary with version-gated Warlock', () => {
    const word = findRunewordById('insight')!
    const lod = render(<RunewordDetail version="lod" runewordId="insight" />)
    let useful = usefulDetails()
    expect(listAfterHeading(useful, 'Useful for')).toEqual([
      'Druid',
      'Necromancer',
      'Sorceress',
    ])
    expect(useful).not.toHaveTextContent('Warlock')
    expect(useful).not.toHaveTextContent('Mercenary item')
    expect(listAfterHeading(useful, 'On a mercenary')).toEqual(
      word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
    )
    expect(useful).toHaveTextContent('Replaced by: Infinity on the mercenary')
    lod.unmount()

    render(<RunewordDetail version="d2r-rotw" runewordId="insight" />)
    useful = usefulDetails()
    expect(listAfterHeading(useful, 'Useful for')).toEqual([
      'Druid',
      'Necromancer',
      'Sorceress',
      'Warlock',
    ])
    expect(listAfterHeading(useful, 'On a mercenary')).toEqual([
      'Act II: Desert Mercenary (polearm or spear)',
    ])
  })

  it('uses one trailing period for until guidance and the endgame phrase without a replacement', () => {
    const stealth = render(<RunewordDetail version="lod" runewordId="stealth" />)
    const stealthUseful = usefulDetails()
    expect(stealthUseful).toHaveTextContent(
      'Nightmare, or once you can make Treachery or Duress.',
    )
    expect(stealthUseful.textContent ?? '').not.toMatch(/\.\./)
    expect(stealthUseful).toHaveTextContent('Replaced by: Treachery or Duress')
    stealth.unmount()

    render(<RunewordDetail version="lod" runewordId="enigma" />)
    const enigmaUseful = usefulDetails()
    expect(enigmaUseful).toHaveTextContent('Stays useful into the endgame.')
    expect(enigmaUseful).not.toHaveTextContent('It stays useful into the endgame.')
    expect(enigmaUseful.textContent ?? '').not.toMatch(/\.\./)
    expect(enigmaUseful).not.toHaveTextContent(/Replaced by:/)
    expect(
      within(enigmaUseful).queryByRole('heading', { level: 3, name: 'On a mercenary' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Where to buy')).not.toBeInTheDocument()
  })

  it('linkifies runeword names in until and replaced-by guidance for the active version', () => {
    const cases: { id: string; expected: { text: string; href: string }[] }[] = [
      { id: 'nadir', expected: [{ text: 'Lore', href: '#/lod/runewords/lore' }] },
      {
        id: 'stealth',
        expected: [
          { text: 'Treachery', href: '#/lod/runewords/treachery' },
          { text: 'Duress', href: '#/lod/runewords/duress' },
        ],
      },
      { id: 'insight', expected: [{ text: 'Infinity', href: '#/lod/runewords/infinity' }] },
      {
        id: 'ancients-pledge',
        expected: [
          { text: 'Rhyme', href: '#/lod/runewords/rhyme' },
          { text: 'Spirit', href: '#/lod/runewords/spirit' },
        ],
      },
      {
        id: 'leaf',
        expected: [
          { text: 'Spirit', href: '#/lod/runewords/spirit' },
          { text: 'Heart of the Oak', href: '#/lod/runewords/heart-of-the-oak' },
        ],
      },
      {
        id: 'oath',
        expected: [
          { text: 'Grief', href: '#/lod/runewords/grief' },
          { text: 'Breath of the Dying', href: '#/lod/runewords/breath-of-the-dying' },
        ],
      },
    ]

    for (const { id, expected } of cases) {
      const { unmount } = render(<RunewordDetail version="lod" runewordId={id} />)
      const useful = usefulDetails()
      const links = linksIn(useful)
      for (const entry of expected) {
        expect(links, `${id} link ${entry.text}`).toContainEqual(entry)
      }
      unmount()
    }

    const { unmount } = render(<RunewordDetail version="pd2" runewordId="stealth" />)
    const pd2Links = linksIn(usefulDetails())
    expect(pd2Links).toContainEqual({ text: 'Treachery', href: '#/pd2/runewords/treachery' })
    expect(pd2Links).toContainEqual({ text: 'Duress', href: '#/pd2/runewords/duress' })
    unmount()
  })

  it('shows PD2 Pattern replacement guidance without a linked Mosaic on the detail page', () => {
    const word = findRunewordById('pattern-pd2')!
    render(<RunewordDetail version="pd2" runewordId="pattern-pd2" />)

    const useful = usefulDetails()
    expect(useful).toHaveTextContent(`Replaced by: ${word.useful.replacedBy}`)
    expect(useful).not.toHaveTextContent(/Mosaic/i)
    expect(useful.querySelector('a[href="#/pd2/runewords/mosaic"]')).toBeNull()
    expect(within(useful).queryByRole('link', { name: 'Mosaic' })).not.toBeInTheDocument()
  })

  it('links rune badges on the detail page to the rune focus route for the active version', () => {
    const lod = render(<RunewordDetail version="lod" runewordId="stealth" />)
    expect(screen.getByRole('link', { name: 'Tal' })).toHaveAttribute('href', '#/lod/runes/tal')
    expect(screen.getByRole('link', { name: 'Eth' })).toHaveAttribute('href', '#/lod/runes/eth')
    lod.unmount()

    render(<RunewordDetail version="pd2" runewordId="stealth" />)
    expect(screen.getByRole('link', { name: 'Tal' })).toHaveAttribute('href', '#/pd2/runes/tal')
    expect(screen.getByRole('link', { name: 'Eth' })).toHaveAttribute('href', '#/pd2/runes/eth')
  })

  it('renders a graceful fallback for an unknown runeword id', () => {
    render(<RunewordDetail version="pd2" runewordId="not-a-runeword" />)

    expect(screen.getByText('That runeword is not in this guide.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/pd2/runewords',
    )
  })

  it('uses the active version in the back link and shows the stage meta line', () => {
    render(<RunewordDetail version="d2r-rotw" runewordId="leaf" />)

    const back = screen.getByRole('link', { name: 'Back to the runewords' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/runewords')
    const heading = screen.getByRole('heading', { level: 1, name: 'Leaf' })
    expect(within(heading.closest('article') as HTMLElement).getByText('Early')).toBeInTheDocument()
  })
})
