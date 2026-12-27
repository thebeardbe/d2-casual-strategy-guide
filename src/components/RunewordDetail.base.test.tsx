import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import {
  SOCKET_GUIDE_SOURCES,
  SOCKET_RULES,
} from '../data/runes/socketGuide'
import { findRunewordById, runewords } from '../data/runes/runewords'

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
  return details as HTMLElement
}

function baseExamplesItems(base: HTMLElement) {
  const list = base.querySelector('.runeword-detail__details-body > ul')
  if (!list || list.tagName !== 'UL') return []
  return [...list.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function headingIn(base: HTMLElement, name: string) {
  const heading = [...base.querySelectorAll('h3')].find(
    (element) => (element.textContent ?? '').trim() === name,
  )
  if (!heading) throw new Error(`No heading ${name} in Base`)
  return heading
}

function listAfterHeading(base: HTMLElement, name: string) {
  const next = headingIn(base, name).nextElementSibling
  if (!next || next.tagName !== 'UL') return []
  return [...next.children].filter((child) => child.tagName === 'LI') as HTMLElement[]
}

function socketingExampleDetails(base: HTMLElement) {
  return listAfterHeading(base, 'What to get and where').map((item) => ({
    text: [...item.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? '')
      .join('')
      .trim(),
    links: [...item.querySelectorAll('a')].map((anchor) => ({
      text: anchor.textContent ?? '',
      href: anchor.getAttribute('href'),
    })),
  }))
}

function socketingExamples(base: HTMLElement) {
  return socketingExampleDetails(base).map((example) => example.text)
}

function cubeRecipeItems(base: HTMLElement) {
  const list = base.querySelector(
    '.runeword-detail__list--nested',
  ) as HTMLElement | null
  if (!list) throw new Error('No nested cube recipe list')
  return [...list.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function larzukRuleCount(base: HTMLElement) {
  return (base.textContent ?? '').split(SOCKET_RULES.larzuk).length - 1
}

function expectBefore(first: Node, second: Node, label: string) {
  expect(
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING),
    label,
  ).toBe(true)
}

describe('Runeword detail Base section', () => {
  it('renders Stealth base as a collapsible with short base, example list and rules in order', () => {
    const stealth = findRunewordById('stealth')!
    render(<RunewordDetail version="lod" runewordId="stealth" />)

    const base = baseDetails()
    expect(base.tagName).toBe('DETAILS')
    expect(base.open).toBe(false)
    expect(base.querySelector('summary')).toHaveTextContent('Base: 2-socket body armor')
    expect(base.querySelector('.runeword-detail__base-short')).toHaveTextContent(
      '2-socket body armor',
    )
    expect(baseExamplesItems(base)).toEqual([
      'Quilted Armor',
      'Leather Armor',
      'Hard Leather Armor',
      'Studded Leather',
    ])
    expect(base.querySelector('.runeword-detail__find')).toBeNull()
    expect(base).not.toHaveTextContent('Where to get it:')
    expect(base.querySelector('.runeword-vendor')).toBeNull()
    expect(stealth.baseNote).toBeUndefined()

    const shortBase = base.querySelector('.runeword-detail__base-short')!
    const examplesList = base.querySelector('.runeword-detail__details-body > ul')!
    const whatHeading = headingIn(base, 'What to get and where')
    const rulesHeading = headingIn(base, 'Sockets: the rules')
    const sources = base.querySelector('.runeword-detail__source')!
    expectBefore(shortBase, examplesList, 'short base before example list')
    expectBefore(examplesList, whatHeading, 'example list before what to get')
    expectBefore(whatHeading, rulesHeading, 'what to get before socket rules')
    expectBefore(rulesHeading, sources, 'socket rules before sources')
  })

  it("renders Leaf's base note, example list and vendor box inside Base in the specified order", () => {
    const leaf = findRunewordById('leaf')!
    render(<RunewordDetail version="lod" runewordId="leaf" />)

    const base = baseDetails()
    expect(base.querySelector('summary')).toHaveTextContent('Base: 2-socket staves')
    expect(baseExamplesItems(base)).toEqual(leaf.baseExamples)
    expect(base).toHaveTextContent(leaf.baseNote!)
    expect(base.querySelector('.runeword-detail__find')).toBeNull()
    const vendor = base.querySelector('.runeword-vendor') as HTMLElement
    expect(vendor).not.toBeNull()
    expect(vendor).toHaveTextContent('Drognan, Lut Gholein, Act II')
    expect(vendor).toHaveTextContent('a white 2-socket staff with +3 to Fire Ball')
    expect(within(vendor).getByText('Where to buy')).toBeInTheDocument()
    expect(within(vendor).getByText('What to buy')).toBeInTheDocument()
    expect(within(vendor).getByText('Difficulty')).toBeInTheDocument()
    expect(vendor).toHaveTextContent('Normal')

    const shortBase = base.querySelector('.runeword-detail__base-short')!
    const examplesList = base.querySelector('.runeword-detail__details-body > ul')!
    const baseNote = [...base.querySelectorAll('.runeword-detail__text')].find(
      (element) => element.textContent === leaf.baseNote,
    )!
    const whatHeading = headingIn(base, 'What to get and where')
    const rulesHeading = headingIn(base, 'Sockets: the rules')
    expectBefore(shortBase, examplesList, 'short base before example list')
    expectBefore(examplesList, baseNote, 'example list before base note')
    expectBefore(baseNote, vendor, 'base note before vendor box')
    expectBefore(vendor, whatHeading, 'vendor box before what to get')
    expectBefore(whatHeading, rulesHeading, 'what to get before socket rules')
  })

  it('shows Sockets: the rules with item level, Larzuk, filtered recipes and sources', () => {
    render(<RunewordDetail version="lod" runewordId="stealth" />)
    const base = baseDetails()

    const rulesHeading = within(base).getByRole('heading', {
      level: 3,
      name: 'Sockets: the rules',
    })
    expect(rulesHeading).toHaveClass('runeword-detail__subheading')
    const rulesList = rulesHeading.nextElementSibling as HTMLElement
    expect(rulesList.tagName).toBe('UL')

    expect(rulesList).toHaveTextContent(SOCKET_RULES.itemLevel)
    expect(rulesList).toHaveTextContent(
      'Item level = the area level where it dropped (normal monsters; champions and uniques add a little).',
    )
    expect(rulesList).toHaveTextContent(SOCKET_RULES.larzuk)
    expect(rulesList).toHaveTextContent('Larzuk (Act V, Siege on Harrogath, one reward per difficulty)')
    expect(rulesList).toHaveTextContent("item level 1–25 / 26–40 / 41+")
    expect(rulesList).toHaveTextContent("capped by the item's own limit")
    expect(rulesList).toHaveTextContent(SOCKET_RULES.cubeIntro)
    expect(rulesList).toHaveTextContent('Cube (unsocketed normal white base, NOT Superior):')
    expect(rulesList).toHaveTextContent(SOCKET_RULES.cubeNote)
    expect(rulesList).toHaveTextContent('50% for 4-socket items, 33% for 5, 17% for 6')
    expect(rulesList).toHaveTextContent(SOCKET_RULES.onlyWhiteOrGrey)
    expect(rulesList).toHaveTextContent(
      'Only normal (white) or superior bases work for runewords.',
    )
    expect(rulesList).toHaveTextContent(
      'Low-quality, Magic, Rare, Set and Unique bases never do, and the socket count must match exactly.',
    )

    expect(cubeRecipeItems(base)).toEqual(['armor + Tal + Thul + Perfect Topaz'])
    expect(rulesList).not.toHaveTextContent('normal weapon + Ral + Amn + Perfect Amethyst')
    expect(rulesList).not.toHaveTextContent('normal body armor + Tal + Thul + Perfect Topaz')
    expect(rulesList).not.toHaveTextContent('normal helm + Ral + Thul + Perfect Sapphire')
    expect(rulesList).not.toHaveTextContent('normal shield + Tal + Amn + Perfect Ruby')

    expect(base).not.toHaveTextContent(/Hel rune \+ Scroll of Town Portal/i)
    expect(base).not.toHaveTextContent(/To remove runes/i)
    expect(base).not.toHaveTextContent(/destroys the socketed runes and gems/i)
    expect(larzukRuleCount(base)).toBe(1)

    for (const source of SOCKET_GUIDE_SOURCES) {
      expect(within(base).getByRole('link', { name: source.label })).toHaveAttribute(
        'href',
        source.url,
      )
    }
    expect(within(base).getByRole('link', { name: 'diablo2.io runewords cheat sheet' })).toBeInTheDocument()
    expect(within(base).getByRole('link', { name: 'diablo2.io Spirit sword tips' })).toBeInTheDocument()
    expect(within(base).getByRole('link', { name: 'Maxroll Horadric Cube recipes' })).toBeInTheDocument()
  })

  it('filters cube recipes to only the item kinds the runeword can use', () => {
    const weapon = 'weapon + Ral + Amn + Perfect Amethyst'
    const helm = 'helm + Ral + Thul + Perfect Sapphire'
    const armor = 'armor + Tal + Thul + Perfect Topaz'
    const shield = 'shield + Tal + Amn + Perfect Ruby'
    const cases: {
      id: string
      version: 'lod' | 'd2r' | 'pd2'
      expected: string[]
      absent: string[]
    }[] = [
      {
        id: 'spirit',
        version: 'lod',
        expected: [weapon, shield],
        absent: [helm, armor],
      },
      {
        id: 'fortitude',
        version: 'lod',
        expected: [weapon, armor],
        absent: [helm, shield],
      },
      {
        id: 'hustle',
        version: 'd2r',
        expected: [weapon, armor],
        absent: [helm, shield],
      },
      { id: 'leaf', version: 'lod', expected: [weapon], absent: [helm, armor, shield] },
      { id: 'lore', version: 'lod', expected: [helm], absent: [weapon, armor, shield] },
      { id: 'nadir', version: 'lod', expected: [helm], absent: [weapon, armor, shield] },
      { id: 'stealth', version: 'lod', expected: [armor], absent: [weapon, helm, shield] },
      { id: 'enigma', version: 'lod', expected: [armor], absent: [weapon, helm, shield] },
      { id: 'rhyme', version: 'lod', expected: [shield], absent: [weapon, helm, armor] },
      {
        id: 'ancients-pledge',
        version: 'lod',
        expected: [shield],
        absent: [weapon, helm, armor],
      },
      {
        id: 'shattered-wall',
        version: 'pd2',
        expected: [shield],
        absent: [weapon, helm, armor],
      },
    ]

    for (const { id, version, expected, absent } of cases) {
      const { unmount } = render(<RunewordDetail version={version} runewordId={id} />)
      const base = baseDetails()
      const recipes = cubeRecipeItems(base)
      expect(recipes, `${id} cube recipes`).toEqual(expected)
      const recipeList = base.querySelector('.runeword-detail__list--nested')!
      for (const item of absent) {
        expect(recipeList, `${id} omits ${item}`).not.toHaveTextContent(item)
      }
      unmount()
    }
  })

  it('shows one shared Larzuk rule and never duplicates it as an example on any runeword', () => {
    for (const word of runewords) {
      const { unmount } = render(
        <RunewordDetail version={word.versions[0]} runewordId={word.id} />,
      )
      const base = baseDetails()
      expect(larzukRuleCount(base), `${word.name} shared Larzuk rule count`).toBe(1)
      expect(socketingExamples(base), `${word.name} socketing examples`).not.toContain(
        SOCKET_RULES.larzuk,
      )
      for (const item of listAfterHeading(base, 'What to get and where')) {
        expect(item.textContent, `${word.name} example item`).not.toBe(SOCKET_RULES.larzuk)
      }
      unmount()
    }
  })

  it('keeps the generic fallback wording on heart-of-the-oak but shows the shared rules once', () => {
    render(<RunewordDetail version="lod" runewordId="heart-of-the-oak" />)
    const base = baseDetails()
    expect(larzukRuleCount(base)).toBe(1)
    expect(headingIn(base, 'What to get and where')).toBeInTheDocument()
    expect(headingIn(base, 'Sockets: the rules')).toBeInTheDocument()
    expect(base).not.toHaveTextContent(/To remove runes/i)
  })
})
