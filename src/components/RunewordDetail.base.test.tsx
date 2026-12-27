import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, within } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import {
  SOCKET_CUBE_RECIPES,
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

function socketingRecipeList(base: HTMLElement) {
  const list = [...base.querySelectorAll('ul')].find((candidate) =>
    (candidate.textContent ?? '').includes('normal weapon + Ral + Amn + Perfect Amethyst'),
  )
  if (!list) throw new Error('No socketing cube recipe list')
  return list
}

function socketingExamples(base: HTMLElement) {
  const recipeHeading = [...base.querySelectorAll('p')].find((element) =>
    (element.textContent ?? '').startsWith('Horadric Cube socket recipes:'),
  )
  const list = recipeHeading?.previousElementSibling
  if (!list || list.tagName !== 'UL') return []
  return [...list.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function larzukRuleCount(base: HTMLElement) {
  return (base.textContent ?? '').split(SOCKET_RULES.larzuk).length - 1
}

describe('Runeword detail Base section', () => {
  it('renders Stealth base as a collapsible with short base, example list and baseFind', () => {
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
    expect(base.querySelector('.runeword-detail__find')).toHaveTextContent(stealth.baseFind!)
    expect(base.querySelector('.runeword-detail__find-label')).toHaveTextContent(
      'Where to get it:',
    )
    expect(stealth.baseNote).toBeUndefined()
  })

  it("renders Leaf's base note, example list and vendor box inside Base", () => {
    render(<RunewordDetail version="lod" runewordId="leaf" />)

    const base = baseDetails()
    expect(base.querySelector('summary')).toHaveTextContent('Base: 2-socket staves')
    expect(baseExamplesItems(base)).toEqual(findRunewordById('leaf')!.baseExamples)
    expect(base).toHaveTextContent('For a Sorceress, any staff with +3 to Fire Ball.')
    expect(base).toHaveTextContent('Drognan, Lut Gholein, Act II')
    expect(base).toHaveTextContent('Normal')
    expect(base).toHaveTextContent('a white 2-socket staff with +3 to Fire Ball')
    const vendor = base.querySelector('.runeword-vendor') as HTMLElement
    expect(vendor).not.toBeNull()
    expect(within(vendor).getByText('Where to buy')).toBeInTheDocument()
    expect(within(vendor).getByText('What to buy')).toBeInTheDocument()
    expect(within(vendor).getByText('Difficulty')).toBeInTheDocument()
  })

  it('shows Socketing it with Larzuk rules, cube recipes, caveat, removal note and sources', () => {
    render(<RunewordDetail version="lod" runewordId="stealth" />)
    const base = baseDetails()

    const socketingHeading = within(base).getByRole('heading', {
      level: 3,
      name: 'Socketing it',
    })
    expect(socketingHeading).toHaveClass('runeword-detail__subheading')
    expect(base).toHaveTextContent(
      'Only white or grey normal or superior bases work. Magic, Rare, Set and Unique items cannot become runewords.',
    )
    expect(base).toHaveTextContent(
      "Larzuk's quest (Act V, Siege on Harrogath) gives the maximum sockets for a white or grey item",
    )
    expect(base).toHaveTextContent("depends on the item's hidden item level (later acts give more)")
    expect(base).toHaveTextContent('Fara (Act II Normal) sells 2–3 socket armors')

    const recipes = socketingRecipeList(base)
    expect([...recipes.querySelectorAll('li')].map((item) => item.textContent)).toEqual(
      SOCKET_CUBE_RECIPES,
    )
    for (const recipe of [
      'normal weapon + Ral + Amn + Perfect Amethyst',
      'normal body armor + Tal + Thul + Perfect Topaz',
      'normal helm + Ral + Thul + Perfect Sapphire',
      'normal shield + Tal + Amn + Perfect Ruby',
    ]) {
      expect(recipes).toHaveTextContent(recipe)
    }
    expect(base).toHaveTextContent(
      'The cube rolls a random socket count up to the maximum (roughly 50% chance at the maximum for a 4-socket item).',
    )
    expect(base).toHaveTextContent(
      'To remove runes, use a Hel rune + Scroll of Town Portal. This destroys the socketed runes and gems.',
    )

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

  it('shows concrete base-kind Larzuk examples for armor, staves and helms', () => {
    const stealth = render(<RunewordDetail version="lod" runewordId="stealth" />)
    expect(socketingExamples(baseDetails())).toEqual([
      'Fara (Act II Normal) sells 2–3 socket armors; elite armors (Mage Plate, Dusk Shroud, Archon Plate) mostly come from Hell and the Hell Cow Level.',
    ])
    stealth.unmount()

    const leaf = render(<RunewordDetail version="lod" runewordId="leaf" />)
    expect(socketingExamples(baseDetails())).toEqual([
      'Buy a 2-socket staff from Akara (Act I) or Drognan (Act II) in Normal.',
    ])
    leaf.unmount()

    render(<RunewordDetail version="lod" runewordId="lore" />)
    const loreBase = baseDetails()
    expect(socketingExamples(loreBase)).toEqual(['Fara (Act II Normal) sells 2-socket helms.'])
    expect(loreBase).toHaveTextContent('A Barbarian helm or Druid pelt with +skills is ideal.')
  })

  it('splits polearm socketing guidance between Infinity with four sockets and Obedience with five', () => {
    const insight = render(<RunewordDetail version="lod" runewordId="insight" />)
    const insightExamples = socketingExamples(baseDetails())
    expect(insightExamples).toHaveLength(1)
    expect(insightExamples[0]).toContain(
      '4-socket polearm for Insight is easy to get in the Normal Cow Level',
    )
    expect(insightExamples[0]).toContain('Infinity wants 4 sockets from a Hell elite polearm')
    expect(insightExamples[0]).toContain('Larzuk gives it 5 or 6')
    expect(insightExamples[0]).not.toContain('Infinity and Obedience should drop')
    insight.unmount()

    const infinity = render(<RunewordDetail version="lod" runewordId="infinity" />)
    const infinityBase = baseDetails()
    const infinityExamples = socketingExamples(infinityBase)
    expect(infinityExamples).toHaveLength(1)
    expect(infinityExamples[0]).toContain('Infinity wants 4 sockets from a Hell elite polearm')
    expect(infinityExamples[0]).toContain('Larzuk gives it 5 or 6')
    expect(infinityBase).not.toHaveTextContent('Infinity and Obedience')
    infinity.unmount()

    render(<RunewordDetail version="lod" runewordId="obedience" />)
    const obedienceBase = baseDetails()
    const obedienceExamples = socketingExamples(obedienceBase)
    expect(obedienceExamples).toEqual([
      'Obedience wants 5 sockets and Larzuk can give a white Thresher 5.',
    ])
    expect(obedienceExamples[0]).not.toContain('Infinity wants 4 sockets')
    expect(obedienceBase).not.toHaveTextContent(
      'elite polearms for Infinity and Obedience should drop with 4 sockets in Hell, especially the Hell Cow Level',
    )
  })

  it('shows the four-socket Spirit sword guidance and the Monarch shield line', () => {
    render(<RunewordDetail version="lod" runewordId="spirit" />)
    const spiritBase = baseDetails()
    const examples = socketingExamples(spiritBase).join('\n')
    expect(examples).toContain(
      'Crystal Sword from Act IV or V Normal, the Normal Cow Level, or Act I Nightmare up to the Barracks gets 4 sockets from Larzuk; one from later Nightmare or Hell gets 6.',
    )
    expect(examples).toContain(
      'Broad Sword gets 4 sockets from any base above item level 25 and can never roll more.',
    )
    expect(examples).toContain(
      'Monarch only drops from Hell and later Nightmare and always gets 4 sockets from Larzuk; 4-socket Monarchs also drop in the Hell Cow Level.',
    )
    expect(spiritBase).toHaveTextContent('The shield version needs 156 Strength.')
  })

  it('shows the five-socket Phase Blade guidance for Grief without the four-socket sword text', () => {
    render(<RunewordDetail version="lod" runewordId="grief" />)
    const base = baseDetails()
    const examples = socketingExamples(base)
    expect(examples).toHaveLength(1)
    expect(examples[0]).toContain(
      'Phase Blade: a white Phase Blade from Hell gets 5 sockets from Larzuk',
    )
    expect(examples[0]).not.toContain('Crystal Sword')
    expect(examples[0]).not.toContain('Broad Sword')
    expect(base).not.toHaveTextContent('Crystal Sword')
    expect(base).not.toHaveTextContent('Broad Sword')
  })

  it('shows six-socket sword guidance for Unbending Will and Breath of the Dying without the four-socket text', () => {
    const cases = [
      { id: 'unbending-will', version: 'd2r' as const },
      { id: 'breath-of-the-dying', version: 'lod' as const },
    ]
    for (const { id, version } of cases) {
      const { unmount } = render(<RunewordDetail version={version} runewordId={id} />)
      const base = baseDetails()
      const examples = socketingExamples(base)
      expect(examples, id).toHaveLength(1)
      expect(examples[0], id).toContain(
        'Six-socket weapons such as a Colossus Blade or Berserker Axe',
      )
      expect(examples[0], id).toContain('Larzuk gives a white one 6 sockets.')
      expect(examples[0], id).not.toContain('Crystal Sword')
      expect(examples[0], id).not.toContain('Broad Sword')
      expect(base, id).not.toHaveTextContent('Crystal Sword')
      expect(base, id).not.toHaveTextContent('Broad Sword')
      unmount()
    }
  })

  it('shows the two-socket weapon guidance for Steel and Strength without the four-socket text', () => {
    for (const id of ['steel', 'strength']) {
      const { unmount } = render(<RunewordDetail version="lod" runewordId={id} />)
      const base = baseDetails()
      const examples = socketingExamples(base)
      expect(examples, id).toEqual([
        'Any 2-socket sword, axe or mace: buy a 2-socket Scimitar from Charsi in Act I Normal, or use Larzuk on a plain low-level base.',
      ])
      expect(base, id).not.toHaveTextContent('Crystal Sword')
      expect(base, id).not.toHaveTextContent('Broad Sword')
      unmount()
    }
  })

  it('gates shield socketing by socket count so Rhyme, Ancient\'s Pledge and Vigilance have no Monarch line', () => {
    const rhyme = render(<RunewordDetail version="lod" runewordId="rhyme" />)
    expect(socketingExamples(baseDetails())).toEqual([
      'Buy a 2-socket shield from Fara in Act II Normal.',
    ])
    expect(baseDetails()).not.toHaveTextContent('Monarch')
    rhyme.unmount()

    const ancients = render(<RunewordDetail version="lod" runewordId="ancients-pledge" />)
    expect(socketingExamples(baseDetails())).toEqual([
      'Buy a 3-socket shield from Fara in Act II Normal.',
    ])
    expect(baseDetails()).not.toHaveTextContent('Monarch')
    ancients.unmount()

    render(<RunewordDetail version="d2r-rotw" runewordId="vigilance" />)
    expect(socketingExamples(baseDetails())).toEqual([
      'Buy a 2-socket shield from Fara in Act II Normal.',
    ])
    expect(baseDetails()).not.toHaveTextContent('Monarch')
  })

  it('shows the Paladin shield line for Shattered Wall without the Monarch line', () => {
    render(<RunewordDetail version="pd2" runewordId="shattered-wall" />)
    const base = baseDetails()
    expect(socketingExamples(base)).toEqual([
      'A white elite Paladin shield from Hell gets 4 sockets from Larzuk, or find a 4-socket one.',
    ])
    expect(base).not.toHaveTextContent('Monarch')
  })

  it('shows no extra example list and one shared Larzuk rule for a generic fallback word', () => {
    render(<RunewordDetail version="lod" runewordId="heart-of-the-oak" />)
    const base = baseDetails()
    expect(socketingExamples(base)).toEqual([])
    expect(base).toHaveTextContent(SOCKET_RULES.larzuk)
    expect(larzukRuleCount(base)).toBe(1)
  })

  it('never duplicates the shared Larzuk sentence on any concrete example word', () => {
    for (const word of runewords) {
      const { unmount } = render(
        <RunewordDetail version={word.versions[0]} runewordId={word.id} />,
      )
      const base = baseDetails()
      expect(larzukRuleCount(base), `${word.name} shared Larzuk rule count`).toBe(1)
      expect(socketingExamples(base), `${word.name} socketing examples`).not.toContain(
        SOCKET_RULES.larzuk,
      )
      for (const item of base.querySelectorAll('li')) {
        expect(item.textContent, `${word.name} list item`).not.toBe(SOCKET_RULES.larzuk)
      }
      unmount()
    }
  })
})
