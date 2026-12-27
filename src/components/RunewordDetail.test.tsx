import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from '../data/runes/classes'
import { BASE_GUIDE_SOURCES } from '../data/runes/baseGuide'
import { RUNEWORD_PAGE_SOURCES, findRunewordById } from '../data/runes/runewords'
import { PD2_WIKI_SOURCE } from '../data/runes/sources'
import { VERSION_LABELS } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function sectionFor(headingName: string) {
  const heading = screen.getByRole('heading', { level: 2, name: headingName })
  const section = heading.closest('section')
  if (!section) throw new Error(`No section wraps the ${headingName} heading`)
  return section
}

function classListItems(section: HTMLElement) {
  const h3 = section.querySelector('h3')
  const lists = [...section.querySelectorAll('ul')]
  const classList = lists.find(
    (list) =>
      !h3 ||
      (list.compareDocumentPosition(h3) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
  )
  return classList
    ? [...classList.querySelectorAll('li')].map((item) => item.textContent ?? '')
    : []
}

function mercListItems(section: HTMLElement) {
  const h3 = section.querySelector('h3')
  if (!h3) return []
  const list = h3.nextElementSibling
  if (!list || list.tagName !== 'UL') return []
  return [...list.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function linksIn(container: Element) {
  return [...container.querySelectorAll('a')].map((anchor) => ({
    text: anchor.textContent ?? '',
    href: anchor.getAttribute('href'),
  }))
}

describe('Runeword detail page', () => {
  it('renders the Leaf detail page with vendor, base, class list, useful window and sources', () => {
    const leaf = findRunewordById('leaf')!
    render(<RunewordDetail version="lod" runewordId="leaf" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Leaf' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/lod/runewords',
    )

    expect(screen.getByText('Drognan, Lut Gholein, Act II')).toBeInTheDocument()
    expect(screen.getByText('Normal')).toBeInTheDocument()
    expect(
      screen.getByText('a white 2-socket staff with +3 to Fire Ball'),
    ).toBeInTheDocument()

    const base = sectionFor('Base')
    expect(base).toHaveTextContent('2-socket staves')
    expect(base).toHaveTextContent(leaf.baseDetail)
    expect(base).toHaveTextContent(leaf.baseFind!)

    const usefulFor = sectionFor('Useful for')
    expect(classListItems(usefulFor)).toEqual(['Assassin', 'Sorceress'])
    expect(usefulFor).not.toHaveTextContent('Warlock')
    expect(mercListItems(usefulFor)).toEqual([])

    const stayingUseful = sectionFor('How long it stays useful')
    expect(stayingUseful).toHaveTextContent('Use: from level 19 to about level 45.')
    expect(stayingUseful).toHaveTextContent('Replaced by: Spirit or Heart of the Oak')

    expect(sectionFor('Stats')).toHaveTextContent('+3 to Fire Skills')
    expect(sectionFor('Why use it')).toHaveTextContent(/Buy a white 2-socket staff with \+3 to Fire Ball/)

    expect(
      screen.getByText('Builds that use this runeword: links coming in a later update.'),
    ).toBeInTheDocument()

    const sourcesFooter = screen
      .getByRole('heading', { level: 2, name: 'Sources' })
      .closest('footer')
    expect(sourcesFooter).not.toBeNull()
    for (const source of RUNEWORD_PAGE_SOURCES) {
      expect(
        within(sourcesFooter as HTMLElement).getByRole('link', { name: source.label }),
      ).toHaveAttribute('href', source.url)
    }
  })

  it('renders Stealth with short base, baseDetail and baseFind in the Base section', () => {
    const stealth = findRunewordById('stealth')!
    render(<RunewordDetail version="lod" runewordId="stealth" />)

    const base = sectionFor('Base')
    expect(base).toHaveTextContent('2-socket body armor')
    expect(base).toHaveTextContent('Quilted Armor')
    expect(base).toHaveTextContent('Studded Leather')
    expect(base).toHaveTextContent(stealth.baseFind!)
    expect(base).toHaveTextContent('Where to find it:')
  })

  it('shows the shared Getting the base box with socketing, cube recipes, removal note and sources', () => {
    render(<RunewordDetail version="lod" runewordId="stealth" />)

    const guide = screen.getByRole('heading', { level: 2, name: 'Getting the base' }).closest(
      'section',
    )
    expect(guide).not.toBeNull()
    const box = guide as HTMLElement
    expect(box).toHaveTextContent(/white or grey/i)
    expect(box).toHaveTextContent(/Larzuk's socket quest/)
    expect(box).toHaveTextContent('weapon + Ral + Amn + Perfect Amethyst')
    expect(box).toHaveTextContent('body armor + Tal + Thul + Perfect Topaz')
    expect(box).toHaveTextContent('helm + Ral + Thul + Perfect Sapphire')
    expect(box).toHaveTextContent('shield + Tal + Amn + Perfect Ruby')
    expect(box).toHaveTextContent('Hel rune + Scroll of Town Portal')

    for (const source of BASE_GUIDE_SOURCES) {
      const link = within(box).getByRole('link', { name: source.label })
      expect(link).toHaveAttribute('href', source.url)
    }
  })

  it('renders Useful for as class list items and On a mercenary with full labels', () => {
    const stealth = findRunewordById('stealth')!
    render(<RunewordDetail version="lod" runewordId="stealth" />)

    const usefulFor = sectionFor('Useful for')
    expect(usefulFor.querySelector('ul')).not.toBeNull()
    expect(classListItems(usefulFor)).toEqual(
      classesForRuneword(stealth, 'lod').map((classId) => CLASS_LABELS[classId]),
    )
    const mercHeading = within(usefulFor).getByRole('heading', {
      level: 3,
      name: 'On a mercenary',
    })
    expect(mercHeading).toBeInTheDocument()
    expect(mercListItems(usefulFor)).toEqual(
      stealth.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
    )
  })

  it('hides Warlock from Useful for on LoD, D2R and PD2 even when the runeword is tagged', () => {
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      for (const runewordId of ['leaf', 'stealth', 'enigma']) {
        const { unmount } = render(<RunewordDetail version={version} runewordId={runewordId} />)
        const usefulFor = sectionFor('Useful for')
        expect(classListItems(usefulFor), `${version} ${runewordId}`).not.toContain('Warlock')
        expect(usefulFor, `${version} ${runewordId}`).not.toHaveTextContent('Warlock')
        unmount()
      }
    }

    const { unmount } = render(<RunewordDetail version="lod" runewordId="leaf" />)
    expect(classListItems(sectionFor('Useful for'))).toEqual(['Assassin', 'Sorceress'])
    unmount()
  })

  it('shows Warlock in Useful for on d2r-rotw when the runeword is tagged', () => {
    for (const runewordId of ['leaf', 'stealth', 'enigma']) {
      const { unmount } = render(<RunewordDetail version="d2r-rotw" runewordId={runewordId} />)
      const usefulFor = sectionFor('Useful for')
      expect(classListItems(usefulFor), `d2r-rotw ${runewordId}`).toContain('Warlock')
      unmount()
    }

    const { unmount } = render(<RunewordDetail version="d2r-rotw" runewordId="leaf" />)
    expect(classListItems(sectionFor('Useful for'))).toEqual([
      'Assassin',
      'Sorceress',
      'Warlock',
    ])
    unmount()
  })

  it('shows the mercenary list and no class list for mercenary-only words', () => {
    for (const runewordId of ['obedience', 'infinity']) {
      const word = findRunewordById(runewordId)!
      const { unmount } = render(<RunewordDetail version="lod" runewordId={runewordId} />)
      const usefulFor = sectionFor('Useful for')
      expect(classListItems(usefulFor), `${runewordId} class list`).toEqual([])
      expect(usefulFor, `${runewordId} mercenary text`).toHaveTextContent('Mercenary item')
      expect(usefulFor, `${runewordId} old mercenary text`).not.toHaveTextContent(
        'Mercenary weapon',
      )
      expect(mercListItems(usefulFor), `${runewordId} merc list`).toEqual(
        word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
      )
      unmount()
    }
  })

  it('shows Insight as useful for casters and the Act II mercenary on LoD', () => {
    const word = findRunewordById('insight')!
    render(<RunewordDetail version="lod" runewordId="insight" />)
    const usefulFor = sectionFor('Useful for')
    expect(classListItems(usefulFor), 'Insight class list').toEqual([
      'Druid',
      'Necromancer',
      'Sorceress',
    ])
    expect(classListItems(usefulFor), 'Insight LoD Warlock').not.toContain('Warlock')
    expect(usefulFor, 'Insight mercenary fallback').not.toHaveTextContent('Mercenary item')
    expect(usefulFor, 'Insight old mercenary fallback').not.toHaveTextContent(
      'Mercenary weapon',
    )
    expect(mercListItems(usefulFor), 'Insight merc list').toEqual(
      word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
    )
    expect(mercListItems(usefulFor), 'Insight Act II merc').toEqual([
      'Act II: Desert Mercenary (polearm or spear)',
    ])
  })

  it('shows Insight as useful for casters including Warlock and the Act II mercenary on d2r-rotw', () => {
    const word = findRunewordById('insight')!
    render(<RunewordDetail version="d2r-rotw" runewordId="insight" />)
    const usefulFor = sectionFor('Useful for')
    expect(classListItems(usefulFor), 'Insight class list').toEqual([
      'Druid',
      'Necromancer',
      'Sorceress',
      'Warlock',
    ])
    expect(usefulFor, 'Insight mercenary fallback').not.toHaveTextContent('Mercenary item')
    expect(usefulFor, 'Insight old mercenary fallback').not.toHaveTextContent(
      'Mercenary weapon',
    )
    expect(mercListItems(usefulFor), 'Insight merc list').toEqual(
      word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
    )
    expect(mercListItems(usefulFor), 'Insight Act II merc').toEqual([
      'Act II: Desert Mercenary (polearm or spear)',
    ])
  })

  it('treats Obedience and Infinity as mercenary-only words on every version', () => {
    for (const runewordId of ['obedience', 'infinity']) {
      const word = findRunewordById(runewordId)!
      for (const version of ['lod', 'd2r', 'd2r-rotw', 'pd2'] as const) {
        const { unmount } = render(
          <RunewordDetail version={version} runewordId={runewordId} />,
        )
        const usefulFor = sectionFor('Useful for')
        expect(classListItems(usefulFor), `${version} ${runewordId} class list`).toEqual([])
        expect(usefulFor, `${version} ${runewordId} mercenary text`).toHaveTextContent(
          'Mercenary item',
        )
        expect(usefulFor, `${version} ${runewordId} old mercenary text`).not.toHaveTextContent(
          'Mercenary weapon',
        )
        expect(mercListItems(usefulFor), `${version} ${runewordId} merc list`).toEqual(
          word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
        )
        expect(mercListItems(usefulFor), `${version} ${runewordId} Act II merc`).toEqual([
          'Act II: Desert Mercenary (polearm or spear)',
        ])
        unmount()
      }
    }
  })

  it('ends the useful-until guidance with one period with and without a replacement', () => {
    const stealthRender = render(<RunewordDetail version="lod" runewordId="stealth" />)
    const stealthSection = sectionFor('How long it stays useful')
    expect(stealthSection.textContent ?? '').toContain(
      'Nightmare, or once you can make Treachery or Duress.',
    )
    expect(stealthSection.textContent ?? '').not.toMatch(/\.\./)
    expect(stealthSection).toHaveTextContent('Replaced by: Treachery or Duress')
    stealthRender.unmount()

    const enigmaRender = render(<RunewordDetail version="lod" runewordId="enigma" />)
    const enigmaSection = sectionFor('How long it stays useful')
    expect(enigmaSection.textContent ?? '').toContain('endgame.')
    expect(enigmaSection.textContent ?? '').not.toMatch(/\.\./)
    expect(enigmaSection).toHaveTextContent('It stays useful into the endgame.')
    enigmaRender.unmount()
  })

  it('shows the Insight replacement guidance and Act II mercenary label', () => {
    render(<RunewordDetail version="lod" runewordId="insight" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Insight' })).toBeInTheDocument()
    const usefulFor = sectionFor('Useful for')
    expect(within(usefulFor).getByRole('heading', { level: 3, name: 'On a mercenary' })).toBeInTheDocument()
    expect(mercListItems(usefulFor)).toEqual([
      'Act II: Desert Mercenary (polearm or spear)',
    ])
    expect(sectionFor('How long it stays useful')).toHaveTextContent(
      'Replaced by: Infinity on the mercenary',
    )
  })

  it('shows Enigma as useful into the endgame with no replacement or mercenary line', () => {
    render(<RunewordDetail version="lod" runewordId="enigma" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Enigma' })).toBeInTheDocument()
    expect(sectionFor('How long it stays useful')).toHaveTextContent(
      'It stays useful into the endgame.',
    )
    expect(screen.queryByText(/Replaced by:/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3, name: 'On a mercenary' })).not.toBeInTheDocument()
    expect(screen.queryByText('Where to buy')).not.toBeInTheDocument()
  })

  it('linkifies runeword names in useful-until and replaced-by guidance', () => {
    const cases: { id: string; expected: { text: string; href: string }[] }[] = [
      {
        id: 'nadir',
        expected: [{ text: 'Lore', href: '#/lod/runewords/lore' }],
      },
      {
        id: 'stealth',
        expected: [
          { text: 'Treachery', href: '#/lod/runewords/treachery' },
          { text: 'Duress', href: '#/lod/runewords/duress' },
        ],
      },
      {
        id: 'insight',
        expected: [{ text: 'Infinity', href: '#/lod/runewords/infinity' }],
      },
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
      const section = sectionFor('How long it stays useful')
      const links = linksIn(section)
      for (const entry of expected) {
        expect(links, `${id} link ${entry.text}`).toContainEqual(entry)
      }
      unmount()
    }

    const { unmount } = render(<RunewordDetail version="pd2" runewordId="stealth" />)
    const pd2Links = linksIn(sectionFor('How long it stays useful'))
    expect(pd2Links).toContainEqual({
      text: 'Treachery',
      href: '#/pd2/runewords/treachery',
    })
    expect(pd2Links).toContainEqual({ text: 'Duress', href: '#/pd2/runewords/duress' })
    unmount()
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

  it('shows the PD2 note box with the PD2 wiki link only when the version is pd2', () => {
    const stealthNote = findRunewordById('stealth')!.pd2Note!
    const pd2 = render(<RunewordDetail version="pd2" runewordId="stealth" />)
    const heading = screen.getByRole('heading', { level: 2, name: 'Project Diablo II' })
    const box = heading.closest('section')
    expect(box).not.toBeNull()
    expect(box).toHaveTextContent(stealthNote)
    const wiki = within(box as HTMLElement).getByRole('link', { name: PD2_WIKI_SOURCE.label })
    expect(wiki).toHaveAttribute('href', PD2_WIKI_SOURCE.url)
    pd2.unmount()

    for (const version of ['lod', 'd2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<RunewordDetail version={version} runewordId="stealth" />)
      expect(
        screen.queryByRole('heading', { level: 2, name: 'Project Diablo II' }),
        `${version} Stealth note`,
      ).not.toBeInTheDocument()
      expect(document.querySelector('.pd2-note')).toBeNull()
      unmount()
    }

    const pd2Wisdom = render(<RunewordDetail version="pd2" runewordId="wisdom" />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Project Diablo II' }).closest('section'),
    ).toHaveTextContent(findRunewordById('wisdom')!.pd2Note!)
    pd2Wisdom.unmount()

    const d2rWisdom = render(<RunewordDetail version="d2r" runewordId="wisdom" />)
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Project Diablo II' }),
    ).not.toBeInTheDocument()
    d2rWisdom.unmount()

    render(<RunewordDetail version="pd2" runewordId="steel" />)
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Project Diablo II' }),
    ).not.toBeInTheDocument()
  })

  it('shows a Works in line built from VERSION_LABELS', () => {
    const enigma = render(<RunewordDetail version="lod" runewordId="enigma" />)
    const enigmaWorksIn = screen.getByText(/Works in:/)
    expect(enigmaWorksIn).toHaveTextContent(
      `Works in: ${VERSION_LABELS.lod} · ${VERSION_LABELS.d2r} · Reign of the Warlock · ${VERSION_LABELS.pd2}`,
    )
    expect(enigmaWorksIn).toHaveTextContent('Works in: LoD · D2R · Reign of the Warlock · PD2')
    enigma.unmount()

    const authority = render(<RunewordDetail version="d2r-rotw" runewordId="authority" />)
    const authorityWorksIn = screen.getByText(/Works in:/)
    expect(authorityWorksIn).toHaveTextContent('Reign of the Warlock')
    expect(authorityWorksIn).not.toHaveTextContent('LoD')
    expect(authorityWorksIn).not.toHaveTextContent('PD2')
    authority.unmount()

    const pd2Pattern = render(<RunewordDetail version="pd2" runewordId="pattern-pd2" />)
    expect(screen.getByText(/Works in:/)).toHaveTextContent('Works in: PD2')
    pd2Pattern.unmount()

    render(<RunewordDetail version="d2r" runewordId="pattern" />)
    expect(screen.getByText(/Works in:/)).toHaveTextContent(
      'Works in: D2R · Reign of the Warlock',
    )
  })

  it('shows an unavailable notice at the top for a Reign of the Warlock-only runeword on LoD', () => {
    render(<RunewordDetail version="lod" runewordId="authority" />)

    const notice = screen.getByRole('note')
    expect(notice).toHaveClass('runeword-detail__notice')
    expect(notice).toHaveTextContent(
      `This runeword is not available in ${VERSION_LABELS.lod}. Works in: ${VERSION_LABELS['d2r-rotw']}.`,
    )
    expect(notice).toHaveTextContent('LoD')
    expect(notice).toHaveTextContent('Reign of the Warlock')

    const page = screen.getByRole('article')
    const heading = screen.getByRole('heading', { level: 1, name: 'Authority' })
    expect(heading).toBeInTheDocument()
    expect(notice.parentElement).toBe(page)
    expect(
      notice.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(screen.getByText('Mid')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/lod/runewords',
    )
  })

  it('shows an unavailable notice for the D2R-only Mosaic on PD2 and still renders the page', () => {
    render(<RunewordDetail version="pd2" runewordId="mosaic" />)

    const notice = screen.getByRole('note')
    expect(notice).toHaveClass('runeword-detail__notice')
    expect(notice).toHaveTextContent(
      `This runeword is not available in ${VERSION_LABELS.pd2}. Works in: ${VERSION_LABELS.d2r}, ${VERSION_LABELS['d2r-rotw']}.`,
    )
    expect(notice).toHaveTextContent('PD2')
    expect(notice).toHaveTextContent('D2R')
    expect(notice).toHaveTextContent('Reign of the Warlock')
    expect(screen.getByRole('heading', { level: 1, name: 'Mosaic' })).toBeInTheDocument()
    expect(screen.getByText('Endgame')).toBeInTheDocument()
  })

  it('does not show the unavailable notice when the runeword is available in the active version', () => {
    const cases = [
      { version: 'lod' as const, runewordId: 'stealth', name: 'Stealth' },
      { version: 'd2r-rotw' as const, runewordId: 'authority', name: 'Authority' },
      { version: 'd2r' as const, runewordId: 'mosaic', name: 'Mosaic' },
    ]
    for (const { version, runewordId, name } of cases) {
      const { unmount } = render(<RunewordDetail version={version} runewordId={runewordId} />)
      expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument()
      expect(screen.queryByRole('note'), `${version} ${runewordId}`).not.toBeInTheDocument()
      expect(
        document.querySelector('.runeword-detail__notice'),
        `${version} ${runewordId} notice class`,
      ).toBeNull()
      expect(screen.queryByText(/not available in/), `${version} ${runewordId}`).not.toBeInTheDocument()
      unmount()
    }
  })

  it('shows PD2 Pattern replacement guidance without a linkified Mosaic link on the detail page', () => {
    const word = findRunewordById('pattern-pd2')!
    render(<RunewordDetail version="pd2" runewordId="pattern-pd2" />)

    const section = sectionFor('How long it stays useful')
    expect(section).toHaveTextContent(`Replaced by: ${word.useful.replacedBy}`)
    expect(section).not.toHaveTextContent(/Mosaic/i)
    expect(section.querySelector('a[href="#/pd2/runewords/mosaic"]')).toBeNull()
    expect(within(section).queryByRole('link', { name: 'Mosaic' })).not.toBeInTheDocument()
  })

  it('renders a graceful fallback for an unknown runeword id', () => {
    render(<RunewordDetail version="pd2" runewordId="not-a-runeword" />)

    expect(screen.getByText('That runeword is not in this guide.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the runewords' })).toHaveAttribute(
      'href',
      '#/pd2/runewords',
    )
  })

  it('uses the active version in the back link', () => {
    render(<RunewordDetail version="d2r-rotw" runewordId="leaf" />)

    const back = screen.getByRole('link', { name: 'Back to the runewords' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/runewords')
    const heading = screen.getByRole('heading', { level: 1, name: 'Leaf' })
    expect(within(heading.closest('article') as HTMLElement).getByText('Early')).toBeInTheDocument()
  })
})
