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

function socketingExampleDetails(base: HTMLElement) {
  const recipeHeading = [...base.querySelectorAll('p')].find((element) =>
    (element.textContent ?? '').startsWith('Horadric Cube socket recipes:'),
  )
  const list = recipeHeading?.previousElementSibling
  if (!list || list.tagName !== 'UL') return []
  return [...list.querySelectorAll('li')].map((item) => ({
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

  it('shows Socketing it with Larzuk rules, item level explanation, cube recipes, no removal note and sources', () => {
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
    expect(base).toHaveTextContent(SOCKET_RULES.itemLevel)
    expect(base).toHaveTextContent("An item's item level is the area level where it dropped")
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
    expect(base).not.toHaveTextContent(/Hel rune \+ Scroll of Town Portal/i)
    expect(base).not.toHaveTextContent(/To remove runes/i)
    expect(base).not.toHaveTextContent(/destroys the socketed runes and gems/i)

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

  it('shows concrete base-kind examples for armor, staves and helms with area links', () => {
    const stealth = render(<RunewordDetail version="lod" runewordId="stealth" />)
    const stealthBase = baseDetails()
    expect(socketingExamples(stealthBase)).toEqual([
      'Fara (Act II Normal) sells 2–3 socket armors. Elite armors (Mage Plate, Dusk Shroud, Archon Plate) mostly come from Hell and the Hell Cow Level.',
    ])
    expect(stealthBase).toHaveTextContent('Fara (Act II Normal) sells 2–3 socket armors')
    expect(socketingExampleDetails(stealthBase)[0].links).toEqual([
      { text: 'Show Hell areas level 81–99', href: '#/lod/areas/hell/81-99' },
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

  it('splits polearm socketing guidance by word: Insight normal bases, Infinity Hell elite, Obedience five sockets', () => {
    const insight = render(<RunewordDetail version="lod" runewordId="insight" />)
    const insightBase = baseDetails()
    const insightDetails = socketingExampleDetails(insightBase)
    const insightPolearm = insightDetails.find((example) =>
      example.text.startsWith('Insight:'),
    )!
    expect(insightPolearm).toBeDefined()
    expect(insightDetails.some((example) => example.text.includes('4-socket staff'))).toBe(true)
    expect(insightPolearm.text).toContain(
      'Insight: 4-socket polearms drop in the Normal Cow Level (areas level 26 to 40 in Normal)',
    )
    expect(insightPolearm.text).toContain(
      'white or grey normal and exceptional polearms can be socketed to 4 by Larzuk',
    )
    expect(insightPolearm.links).toEqual([
      { text: 'Show Normal areas level 26–40', href: '#/lod/areas/normal/26-40' },
    ])
    insight.unmount()

    const infinity = render(<RunewordDetail version="lod" runewordId="infinity" />)
    const infinityBase = baseDetails()
    const infinityDetails = socketingExampleDetails(infinityBase)
    expect(infinityDetails).toHaveLength(1)
    expect(infinityDetails[0].text).toContain(
      'Infinity: elite polearms should drop with 4 sockets in Hell',
    )
    expect(infinityDetails[0].text).toContain('Larzuk gives them 5 or 6')
    expect(infinityDetails[0].links).toEqual([
      { text: 'Show Hell areas level 81–99', href: '#/lod/areas/hell/81-99' },
    ])
    expect(infinityBase).not.toHaveTextContent('Infinity and Obedience')
    infinity.unmount()

    render(<RunewordDetail version="lod" runewordId="obedience" />)
    const obedienceBase = baseDetails()
    const obedienceExamples = socketingExamples(obedienceBase)
    expect(obedienceExamples).toEqual([
      'Obedience wants 5 sockets and Larzuk can give a white Thresher 5, or find a 5-socket polearm in Nightmare or Hell.',
    ])
    expect(obedienceBase).toHaveTextContent('Larzuk can give a white Thresher 5')
    expect(obedienceExamples[0]).not.toContain('Infinity wants 4 sockets')
    expect(obedienceBase).not.toHaveTextContent(
      'elite polearms for Infinity and Obedience should drop with 4 sockets in Hell, especially the Hell Cow Level',
    )
  })

  it('shows the generic polearm and staff examples for PD2 Rampage without Insight or Infinity socketing text', () => {
    render(<RunewordDetail version="pd2" runewordId="rampage" />)
    const base = baseDetails()
    const details = socketingExampleDetails(base)
    expect(details.map((example) => example.text)).toEqual([
      'A 4-socket polearm or spear: 4-socket bases drop in the Normal Cow Level and Hell; elite ones from Hell are best found already socketed.',
      'A 4-socket staff from Normal or Nightmare will do, or let Larzuk socket a white or grey staff you find.',
    ])
    expect(details.map((example) => example.links)).toEqual([[], []])
    for (const example of details) {
      expect(example.text, example.text).not.toMatch(/Insight|Infinity/)
    }
    expect(base).not.toHaveTextContent(/Insight|Infinity/)
  })

  it('shows the four-socket Spirit sword guidance with the linked Normal page wording and a Monarch Hell link', () => {
    render(<RunewordDetail version="lod" runewordId="spirit" />)
    const spiritBase = baseDetails()
    const details = socketingExampleDetails(spiritBase)
    const examples = details.map((example) => example.text).join('\n')
    expect(examples).toContain(
      'Crystal Sword with item level 26 to 40 gives 4 sockets from Larzuk: in Normal that is areas level 26 to 40 such as Act IV from the City of the Damned and the Normal Cow Level. Act V Normal and Nightmare Act I up to the Barracks also fall in that item level range. Above item level 40 it gets 6 sockets, below 26 it gets 3.',
    )
    expect(examples).not.toContain(
      'Crystal Sword: a white Crystal Sword with item level 26 to 40 gets 4 sockets from Larzuk (areas level 26 to 40 in Normal, such as Act IV from the City of the Damned, Act V, the Normal Cow Level, and Nightmare Act I up to the Barracks).',
    )
    expect(examples).toContain(
      'Broad Sword: needs item level 26 or higher to get 4 sockets from Larzuk, and it never gets more than 4.',
    )
    expect(examples).toContain(
      'A white Monarch from Hell (areas level 54+) gets 4 sockets from Larzuk, or find a 4-socket Monarch in the Hell Cow Level.',
    )
    const crystal = details.find((example) => example.text.startsWith('Crystal Sword'))!
    expect(crystal.text).toContain('Act IV from the City of the Damned and the Normal Cow Level')
    expect(crystal.text).toContain('Act V Normal and Nightmare Act I up to the Barracks')
    expect(crystal.links).toEqual([
      { text: 'Show Normal areas level 26–40', href: '#/lod/areas/normal/26-40' },
    ])
    const broad = details.find((example) => example.text.startsWith('Broad Sword:'))!
    expect(broad.links).toEqual([])
    expect(broad.text).not.toContain('Show Normal')
    const normalLinkedSwordLines = details.filter(
      (example) =>
        /^(?:Crystal Sword|Broad Sword)/.test(example.text) &&
        example.links.some((link) => link.href?.includes('/areas/normal/26-40')),
    )
    expect(normalLinkedSwordLines).toEqual([crystal])
    const monarch = details.find((example) => example.text.includes('Monarch'))!
    expect(monarch.links).toEqual([
      { text: 'Show Hell areas level 54–99', href: '#/lod/areas/hell/54-99' },
    ])
    expect(spiritBase).toHaveTextContent('The shield version needs 156 Strength.')
  })

  it('shows the corrected Phase Blade guidance for Grief without claiming Larzuk gives 5 sockets', () => {
    render(<RunewordDetail version="lod" runewordId="grief" />)
    const base = baseDetails()
    const details = socketingExampleDetails(base)
    expect(details).toHaveLength(1)
    expect(details[0].text).toContain(
      'A white Phase Blade from Hell (areas level 73+) gets 6 sockets from Larzuk',
    )
    expect(details[0].text).toContain(
      "so for Grief's 5 sockets find one that already dropped with 5, or try the cube recipe",
    )
    expect(details[0].text).toContain('it rolls a random count up to the maximum')
    expect(details[0].text).not.toMatch(/5 sockets? from Larzuk/i)
    expect(details[0].text).not.toMatch(/Larzuk (?:gives|can give)(?: it| a Phase Blade)? 5 sockets/i)
    expect(details[0].text).not.toMatch(/gets 5 sockets/i)
    expect(details[0].links).toEqual([
      { text: 'Show Hell areas level 73–99', href: '#/lod/areas/hell/73-99' },
    ])
    expect(details[0].text).not.toContain('Crystal Sword')
    expect(details[0].text).not.toContain('Broad Sword')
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
      const details = socketingExampleDetails(base)
      expect(details, id).toHaveLength(1)
      expect(details[0].text, id).toContain(
        'Colossus Blade or Berserker Axe from Hell (areas level 81+, the Hell Cow Level is best) gets 6 sockets from Larzuk',
      )
      expect(details[0].links, id).toEqual([
        { text: 'Show Hell areas level 81–99', href: `#/${version}/areas/hell/81-99` },
      ])
      expect(details[0].text, id).not.toContain('Crystal Sword')
      expect(details[0].text, id).not.toContain('Broad Sword')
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

  it('shows the Paladin shield line for Shattered Wall with a Hell link and without the Monarch line', () => {
    render(<RunewordDetail version="pd2" runewordId="shattered-wall" />)
    const base = baseDetails()
    const details = socketingExampleDetails(base)
    expect(details.map((example) => example.text)).toEqual([
      'A white elite Paladin shield from Hell (areas level 54+) gets 4 sockets from Larzuk, or find a 4-socket one.',
    ])
    expect(details[0].links).toEqual([
      { text: 'Show Hell areas level 54–99', href: '#/pd2/areas/hell/54-99' },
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
