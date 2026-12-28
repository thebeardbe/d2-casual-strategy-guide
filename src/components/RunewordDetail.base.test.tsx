import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { SOCKET_GUIDE_SOURCES } from '../data/runes/socketGuide'
import { findRunewordById } from '../data/runes/runewords'
import type { VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function baseDetails() {
  const summary = [...document.querySelectorAll('details > summary')].find((element) =>
    (element.textContent ?? '').startsWith('Base:'),
  )
  const details = summary?.parentElement
  if (!details) throw new Error('No Base details section')
  return details as HTMLDetailsElement
}

function directChild(element: Element, tagName: string): HTMLElement | undefined {
  return [...element.children].find((child) => child.tagName === tagName) as
    | HTMLElement
    | undefined
}

function directChildren(element: Element, tagName: string): HTMLElement[] {
  return [...element.children].filter(
    (child) => child.tagName === tagName,
  ) as HTMLElement[]
}

function headingIn(base: HTMLElement, name: string): HTMLElement {
  const heading = [...base.querySelectorAll('h3')].find(
    (element) => (element.textContent ?? '').trim() === name,
  )
  if (!heading) throw new Error(`No heading ${name} in Base`)
  return heading as HTMLElement
}

function headingStartingWith(base: HTMLElement, prefix: string): HTMLElement {
  const heading = [...base.querySelectorAll('h3')].find((element) =>
    (element.textContent ?? '').trim().startsWith(prefix),
  )
  if (!heading) throw new Error(`No heading starting with ${prefix} in Base`)
  return heading as HTMLElement
}

function itemLevelLine(base: HTMLElement): HTMLElement {
  const line = headingIn(base, 'Where to get it').nextElementSibling
  if (!line || line.tagName !== 'P') throw new Error('No item level explanation line')
  return line as HTMLElement
}

function listAfterHeading(base: HTMLElement, name: string): HTMLElement {
  let sibling = headingIn(base, name).nextElementSibling
  while (sibling && sibling.tagName !== 'UL') {
    sibling = sibling.nextElementSibling
  }
  if (!sibling) throw new Error(`No list after ${name}`)
  return sibling as HTMLElement
}

function listItemsAfterHeading(base: HTMLElement, name: string): HTMLElement[] {
  return directChildren(listAfterHeading(base, name), 'LI')
}

function cubeList(base: HTMLElement): HTMLElement {
  const list = headingStartingWith(base, 'Cube instead').nextElementSibling
  if (!list || list.tagName !== 'UL') throw new Error('No Cube instead list')
  return list as HTMLElement
}

function cubeRecipeNames(base: HTMLElement): string[] {
  return directChildren(cubeList(base), 'LI').map((item) => {
    const clone = item.cloneNode(true) as HTMLElement
    clone.querySelectorAll('ul').forEach((nested) => nested.remove())
    return (clone.textContent ?? '').split('→')[0].trim()
  })
}

function baseRuleLine(base: HTMLElement): HTMLElement {
  const lines = [...base.querySelectorAll('.runeword-detail__base-short')]
  const line = lines.at(-1)
  if (!line) throw new Error('No Base rule line')
  return line as HTMLElement
}

function expectBefore(first: Node, second: Node, label: string) {
  expect(
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING),
    label,
  ).toBe(true)
}

function renderBase(id: string, version: VersionId = 'lod') {
  const result = render(<RunewordDetail version={version} runewordId={id} />)
  return { ...result, base: baseDetails() }
}

describe('Runeword detail Base section', () => {
  it('renders Stealth base as a collapsible with requirement, guide, cube, rule and sources in order', () => {
    const stealth = findRunewordById('stealth')!
    const { base, unmount } = renderBase('stealth')

    expect(base.tagName).toBe('DETAILS')
    expect(base.open).toBe(false)
    expect(base.querySelector('summary')).toHaveTextContent('Base: 2-socket body armor')
    expect(stealth.baseNote).toBeUndefined()
    expect(base.querySelector('.runeword-vendor')).toBeNull()

    const lines = [...base.querySelectorAll('.runeword-detail__base-short')]
    expect(lines).toHaveLength(2)
    expect(lines[0]).toHaveTextContent('What you need: 2 sockets in body armor.')
    expect(lines[1]).toHaveTextContent('Base: white normal or superior only, exactly 2 sockets.')
    expect(baseRuleLine(base)).toBe(lines[1])

    const whereHeading = headingIn(base, 'Where to get it')
    const itemLevel = itemLevelLine(base)
    const guideList = listAfterHeading(base, 'Where to get it')
    const guideItems = listItemsAfterHeading(base, 'Where to get it')
    expect(itemLevel).toHaveTextContent('Item level is the area level where the item dropped.')
    expect(guideItems).toHaveLength(1)
    expect(directChild(guideItems[0], 'STRONG')).toHaveTextContent(
      'Quilted Armor, Leather Armor, Hard Leather Armor or Studded Leather',
    )
    const subItems = directChildren(directChild(guideItems[0], 'UL')!, 'LI')
    expect(subItems.map((item) => directChild(item, 'STRONG')?.textContent)).toEqual([
      'Larzuk:',
      'Find:',
      'Buy:',
    ])
    expect(subItems[0]).toHaveTextContent(
      'Larzuk: gives 2 sockets; these bases can have at most 2.',
    )
    expect(subItems[1]).toHaveTextContent(
      'Find: drop from Act I Normal onward; any item level works because the base caps at 2.',
    )
    expect(within(subItems[1]).getByRole('link', { name: 'Show Normal areas 1–43' })).toHaveAttribute(
      'href',
      '#/lod/areas/normal/1-43',
    )
    expect(subItems[2]).toHaveTextContent('Buy: Fara in Act II Normal can sell 2-socket armors.')

    const cubeHeading = headingStartingWith(base, 'Cube instead')
    expect(cubeHeading).toHaveTextContent('Cube instead (white normal armor, not Superior):')
    const cube = cubeList(base)
    expect(cube).toHaveTextContent('armor + Tal + Thul + Perfect Topaz')
    expect(cube).toHaveTextContent('rolls up to 2')
    expect(cubeRecipeNames(base)).toEqual(['armor + Tal + Thul + Perfect Topaz'])

    const sources = base.querySelector('.runeword-detail__source') as HTMLElement
    expectBefore(lines[0], whereHeading, 'requirement before Where to get it')
    expectBefore(whereHeading, itemLevel, 'Where heading before item level line')
    expectBefore(itemLevel, guideList, 'item level line before guide list')
    expectBefore(guideList, cubeHeading, 'guide list before cube heading')
    expectBefore(cubeHeading, cube, 'cube heading before cube list')
    expectBefore(cube, lines[1], 'cube list before Base rule')
    expectBefore(lines[1], sources, 'Base rule before sources')

    for (const source of SOCKET_GUIDE_SOURCES) {
      expect(within(base).getByRole('link', { name: source.label })).toHaveAttribute(
        'href',
        source.url,
      )
    }
    expect(within(base).getByRole('link', { name: 'diablo2.io runewords cheat sheet' })).toBeInTheDocument()
    expect(within(base).getByRole('link', { name: 'diablo2.io Spirit sword tips' })).toBeInTheDocument()
    expect(within(base).getByRole('link', { name: 'Maxroll Horadric Cube recipes' })).toBeInTheDocument()
    expect(base).not.toHaveTextContent('Where to get it:')
    expect(base).not.toHaveTextContent('What to get and where')
    expect(base).not.toHaveTextContent('Sockets: the rules')
    expect(base).not.toHaveTextContent(/codex/i)
    unmount()
  })

  it("renders Leaf's base note, vendor box, guide, cube and Base rule in the specified order", () => {
    const leaf = findRunewordById('leaf')!
    const { base, unmount } = renderBase('leaf')

    expect(base.querySelector('summary')).toHaveTextContent('Base: 2-socket staves')
    expect(base).toHaveTextContent('What you need: 2 sockets in staves.')
    expect(base).toHaveTextContent(leaf.baseNote!)
    expect(base).toHaveTextContent('For a Sorceress, any staff with +3 to Fire Ball.')

    const vendor = base.querySelector('.runeword-vendor') as HTMLElement
    expect(vendor).not.toBeNull()
    expect(vendor).toHaveTextContent('Drognan, Lut Gholein, Act II')
    expect(vendor).toHaveTextContent('a white 2-socket staff with +3 to Fire Ball')
    expect(within(vendor).getByText('Where to buy')).toBeInTheDocument()
    expect(within(vendor).getByText('What to buy')).toBeInTheDocument()
    expect(within(vendor).getByText('Difficulty')).toBeInTheDocument()
    expect(vendor).toHaveTextContent('Normal')

    const requirement = base.querySelector('.runeword-detail__base-short') as HTMLElement
    const baseNote = [...base.querySelectorAll('.runeword-detail__text')].find(
      (element) => element.textContent === leaf.baseNote,
    ) as HTMLElement
    expect(baseNote).toBeDefined()
    const whereHeading = headingIn(base, 'Where to get it')
    const itemLevel = itemLevelLine(base)
    const guideList = listAfterHeading(base, 'Where to get it')
    const guideItems = listItemsAfterHeading(base, 'Where to get it')
    expect(guideItems).toHaveLength(1)
    expect(directChild(guideItems[0], 'STRONG')).toHaveTextContent('Staff')
    expect(guideList).toHaveTextContent('Larzuk:')
    expect(guideList).toHaveTextContent('Find:')
    expect(guideList).toHaveTextContent('Buy:')
    expect(guideList).toHaveTextContent(
      'Akara (Act I Normal) and Drognan (Act II Normal) sell 2-socket staves',
    )
    const cubeHeading = headingStartingWith(base, 'Cube instead')
    expect(cubeHeading).toHaveTextContent('Cube instead (white normal weapon, not Superior):')
    const cube = cubeList(base)
    expect(cube).toHaveTextContent('weapon + Ral + Amn + Perfect Amethyst')
    const rule = baseRuleLine(base)
    expect(rule).toHaveTextContent('Base: white normal or superior only, exactly 2 sockets.')

    expectBefore(requirement, baseNote, 'requirement before base note')
    expectBefore(baseNote, vendor, 'base note before vendor box')
    expectBefore(vendor, whereHeading, 'vendor box before Where to get it')
    expectBefore(whereHeading, itemLevel, 'Where heading before item level line')
    expectBefore(itemLevel, guideList, 'item level line before guide list')
    expectBefore(guideList, cubeHeading, 'guide list before cube heading')
    expectBefore(cubeHeading, cube, 'cube heading before cube list')
    expectBefore(cube, rule, 'cube list before Base rule')
    expect(base).not.toHaveTextContent('Sockets: the rules')
    unmount()
  })

  it('filters Cube instead recipes to only the item kinds each runeword can use', () => {
    const weapon = 'weapon + Ral + Amn + Perfect Amethyst'
    const helm = 'helm + Ral + Thul + Perfect Sapphire'
    const armor = 'armor + Tal + Thul + Perfect Topaz'
    const shield = 'shield + Tal + Amn + Perfect Ruby'
    const cases: {
      id: string
      version: VersionId
      expected: string[]
      absent: string[]
      heading: string
    }[] = [
      {
        id: 'spirit',
        version: 'lod',
        expected: [weapon, shield],
        absent: [helm, armor],
        heading: 'Cube instead (white normal base, not Superior):',
      },
      {
        id: 'fortitude',
        version: 'lod',
        expected: [armor, weapon],
        absent: [helm, shield],
        heading: 'Cube instead (white normal base, not Superior):',
      },
      {
        id: 'hustle',
        version: 'd2r',
        expected: [weapon, armor],
        absent: [helm, shield],
        heading: 'Cube instead (white normal base, not Superior):',
      },
      {
        id: 'leaf',
        version: 'lod',
        expected: [weapon],
        absent: [helm, armor, shield],
        heading: 'Cube instead (white normal weapon, not Superior):',
      },
      {
        id: 'lore',
        version: 'lod',
        expected: [helm],
        absent: [weapon, armor, shield],
        heading: 'Cube instead (white normal helm, not Superior):',
      },
      {
        id: 'nadir',
        version: 'lod',
        expected: [helm],
        absent: [weapon, armor, shield],
        heading: 'Cube instead (white normal helm, not Superior):',
      },
      {
        id: 'stealth',
        version: 'lod',
        expected: [armor],
        absent: [weapon, helm, shield],
        heading: 'Cube instead (white normal armor, not Superior):',
      },
      {
        id: 'enigma',
        version: 'lod',
        expected: [armor],
        absent: [weapon, helm, shield],
        heading: 'Cube instead (white normal armor, not Superior):',
      },
      {
        id: 'rhyme',
        version: 'lod',
        expected: [shield],
        absent: [weapon, helm, armor],
        heading: 'Cube instead (white normal shield, not Superior):',
      },
      {
        id: 'ancients-pledge',
        version: 'lod',
        expected: [shield],
        absent: [weapon, helm, armor],
        heading: 'Cube instead (white normal shield, not Superior):',
      },
      {
        id: 'shattered-wall',
        version: 'pd2',
        expected: [shield],
        absent: [weapon, helm, armor],
        heading: 'Cube instead (white normal shield, not Superior):',
      },
    ]

    for (const { id, version, expected, absent, heading } of cases) {
      const { base, unmount } = renderBase(id, version)
      expect(cubeRecipeNames(base), `${id} cube recipes`).toEqual(expected)
      expect(headingStartingWith(base, 'Cube instead'), `${id} cube heading`).toHaveTextContent(
        heading,
      )
      const cube = cubeList(base)
      for (const recipe of absent) {
        expect(cube, `${id} omits ${recipe}`).not.toHaveTextContent(recipe)
      }
      unmount()
    }
  })
})
