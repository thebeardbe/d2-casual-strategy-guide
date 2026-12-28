import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import type { VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

interface GuideItem {
  name: string
  larzuk?: string
  find?: string
  buy?: string
  links: { text: string; href: string | null }[]
}

function baseDetails() {
  const summary = [...document.querySelectorAll('details > summary')].find((element) =>
    (element.textContent ?? '').startsWith('Base:'),
  )
  const details = summary?.parentElement
  if (!details) throw new Error('No Base details section')
  return details as HTMLElement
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

function guideList(base: HTMLElement): HTMLElement {
  const heading = [...base.querySelectorAll('h3')].find(
    (element) => (element.textContent ?? '').trim() === 'Where to get it',
  )
  let list = heading?.nextElementSibling
  while (list && list.tagName !== 'UL') {
    list = list.nextElementSibling
  }
  if (!list) throw new Error('No Where to get it list')
  return list as HTMLElement
}

function guideItems(base: HTMLElement): GuideItem[] {
  return directChildren(guideList(base), 'LI').map((item) => {
    const name = directChild(item, 'STRONG')?.textContent?.trim() ?? ''
    const nested = directChild(item, 'UL')
    const subItems = nested ? directChildren(nested, 'LI') : []
    let larzuk: string | undefined
    let find: string | undefined
    let buy: string | undefined
    let links: GuideItem['links'] = []
    for (const subItem of subItems) {
      const label = directChild(subItem, 'STRONG')?.textContent ?? ''
      const clone = subItem.cloneNode(true) as HTMLElement
      clone.querySelector('strong')?.remove()
      clone.querySelectorAll('a').forEach((anchor) => anchor.remove())
      const text = (clone.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (label === 'Larzuk:') larzuk = text
      if (label === 'Find:') {
        find = text
        links = [...subItem.querySelectorAll('a')].map((anchor) => ({
          text: anchor.textContent ?? '',
          href: anchor.getAttribute('href'),
        }))
      }
      if (label === 'Buy:') buy = text
    }
    return { name, larzuk, find, buy, links }
  })
}

function cubeList(base: HTMLElement): HTMLElement {
  const heading = [...base.querySelectorAll('h3')].find((element) =>
    (element.textContent ?? '').trim().startsWith('Cube instead'),
  )
  const list = heading?.nextElementSibling
  if (!list || list.tagName !== 'UL') throw new Error('No Cube instead list')
  return list as HTMLElement
}

function cubeEntries(base: HTMLElement): { recipe: string; notes: string[] }[] {
  return directChildren(cubeList(base), 'LI').map((item) => {
    const nested = directChild(item, 'UL')
    if (nested) {
      const recipe = [...item.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? '')
        .join('')
        .trim()
      const notes = directChildren(nested, 'LI').map((note) => (note.textContent ?? '').trim())
      return { recipe, notes }
    }
    const text = (item.textContent ?? '').trim()
    const [recipe, ...rest] = text.split(' → ')
    return { recipe: recipe.trim(), notes: rest.length > 0 ? [rest.join(' → ').trim()] : [] }
  })
}

function renderBase(id: string, version: VersionId = 'lod') {
  const result = render(<RunewordDetail version={version} runewordId={id} />)
  return { ...result, base: baseDetails() }
}

describe('Runeword detail concrete socketing examples', () => {
  it('shows the reference Stealth guidance with exact sub-bullets, link, cube line and Base rule', () => {
    const { base, unmount } = renderBase('stealth')
    const items = guideItems(base)
    expect(items).toEqual([
      {
        name: 'Quilted Armor, Leather Armor, Hard Leather Armor or Studded Leather',
        larzuk: 'gives 2 sockets; these bases can have at most 2.',
        find: 'drop from Act I Normal onward; any item level works because the base caps at 2.',
        buy: 'Fara in Act II Normal can sell 2-socket armors.',
        links: [{ text: 'Show Normal areas 1–43', href: '#/lod/areas/normal/1-43' }],
      },
    ])
    const cube = cubeEntries(base)
    expect(cube).toHaveLength(1)
    expect(cube[0].recipe).toBe('armor + Tal + Thul + Perfect Topaz')
    expect(cube[0].notes.join(' ')).toContain('rolls up to 2')
    expect(base).toHaveTextContent('What you need: 2 sockets in body armor.')
    expect(base).toHaveTextContent('Base: white normal or superior only, exactly 2 sockets.')
    unmount()
  })

  it('warns on Smoke that Mage Plate, Dusk Shroud and Archon Plate cap higher than 2', () => {
    const { base, unmount } = renderBase('smoke')
    const items = guideItems(base)
    expect(items).toHaveLength(1)
    expect(items[0].name).toBe(
      'Quilted Armor, Leather Armor, Hard Leather Armor or Studded Leather',
    )
    expect(items[0].larzuk).toBe(
      'gives 2 sockets; these bases can have at most 2. Mage Plate, Dusk Shroud and Archon Plate cap at 3–4 and would get 3–4 from Larzuk, too many for a 2-socket word.',
    )
    expect(items[0].find).toBe(
      'drop from Act I Normal onward; any item level works because the base caps at 2.',
    )
    expect(items[0].buy).toBe('Fara in Act II Normal can sell 2-socket armors.')
    expect(items[0].links).toEqual([
      { text: 'Show Normal areas 1–43', href: '#/lod/areas/normal/1-43' },
    ])
    unmount()
  })

  it('shows two-socket staff guidance for Leaf and two-socket helm guidance for Lore and Nadir', () => {
    const leaf = renderBase('leaf')
    expect(guideItems(leaf.base)).toEqual([
      {
        name: 'Staff',
        larzuk: 'staves never get 2 sockets from Larzuk.',
        find: 'staves drop from Normal onward.',
        buy: 'Akara (Act I Normal) and Drognan (Act II Normal) sell 2-socket staves (a Sorceress wants +3 to Fire Ball).',
        links: [],
      },
    ])
    leaf.unmount()

    const expectedHelm = {
      name: 'Helm',
      larzuk: 'any white helm with item level 40 or less gets 2 sockets (Normal or early Nightmare).',
      find: 'drops from Normal onward.',
      buy: 'Fara in Act II Normal sells 2-socket helms.',
      links: [
        { text: 'Show Normal areas 1–43', href: '#/lod/areas/normal/1-43' },
        { text: 'Show Nightmare areas 36–40', href: '#/lod/areas/nightmare/36-40' },
      ],
    }
    for (const id of ['lore', 'nadir']) {
      const { base, unmount } = renderBase(id)
      expect(guideItems(base), id).toEqual([expectedHelm])
      unmount()
    }
  })

  it('shows three-socket Mage Plate armor guidance with Hell area links and caps', () => {
    const expected = {
      name: 'Mage Plate',
      larzuk:
        'Hell, area level 60+, caps at 3 so he always gives 3; Dusk Shroud and Archon Plate cap at 4 and would get 4, too many for this runeword.',
      find: 'drops from area level 60+ (Nightmare 60–68 and Hell).',
      buy: 'not sold by Normal vendors; find one or use the cube.',
    }
    const cases: { id: string; version: VersionId }[] = [
      { id: 'treachery', version: 'lod' },
      { id: 'duress', version: 'lod' },
      { id: 'enigma', version: 'lod' },
      { id: 'hustle', version: 'd2r' },
    ]
    for (const { id, version } of cases) {
      const { base, unmount } = renderBase(id, version)
      const items = guideItems(base).filter((item) => item.name === 'Mage Plate')
      expect(items, id).toHaveLength(1)
      expect(items[0], id).toEqual({
        ...expected,
        links: [
          { text: 'Show Nightmare areas 60–68', href: `#/${version}/areas/nightmare/60-68` },
          { text: 'Show Hell areas 67–87', href: `#/${version}/areas/hell/67-87` },
        ],
      })
      const cube = cubeEntries(base)
      expect(cube.map((entry) => entry.recipe), id).toContain('armor + Tal + Thul + Perfect Topaz')
      expect(
        cube.find((entry) => entry.recipe.startsWith('armor +'))?.notes.join(' '),
        id,
      ).toContain('a Mage Plate caps at 3 → rolls up to 3 (about 67% for 3)')
      expect(base, id).not.toHaveTextContent('Mage Plate elite')
      unmount()
    }
  })

  it('shows three-socket helm guidance for item level 41+ with Nightmare and Hell links', () => {
    const { base, unmount } = renderBase('wisdom', 'd2r')
    expect(guideItems(base)).toEqual([
      {
        name: 'Helm',
        larzuk: 'item level 41 or higher gives 3 sockets; below 41 he gives 2.',
        find: 'Nightmare 41–68 or Hell.',
        buy: 'Fara in Act II Normal sells only 2-socket helms; find one or use Larzuk on a 41+ white helm.',
        links: [
          { text: 'Show Nightmare areas 41–68', href: '#/d2r/areas/nightmare/41-68' },
          { text: 'Show Hell areas 67–87', href: '#/d2r/areas/hell/67-87' },
        ],
      },
    ])
    const cube = cubeEntries(base)
    expect(cube[0].notes.join(' ')).toContain(
      'a helm with item level 41 or higher caps at 3 → rolls up to 3 (about 67% for 3)',
    )
    unmount()
  })

  it('shows four-socket Dusk Shroud and Archon Plate guidance for Fortitude and Chains of Honor', () => {
    const expected = {
      name: 'Dusk Shroud or Archon Plate',
      larzuk: 'Hell; Dusk Shroud 65+, Archon Plate 84+; both get 4.',
      find: 'Dusk Shroud Hell 65+, Archon Plate Hell 84+ (the Hell Cow Level at 81 is too low for Archon Plate).',
      buy: 'not sold by Normal vendors; find one or use the cube.',
      links: [
        { text: 'Show Hell areas 67–87', href: '#/lod/areas/hell/67-87' },
        { text: 'Show Hell areas 84–87', href: '#/lod/areas/hell/84-87' },
      ],
    }
    for (const id of ['fortitude', 'chains-of-honor']) {
      const { base, unmount } = renderBase(id)
      const items = guideItems(base).filter((item) => item.name === expected.name)
      expect(items, id).toEqual([expected])
      const cube = cubeEntries(base)
      const armor = cube.find((entry) => entry.recipe.startsWith('armor +'))
      expect(armor?.notes.join(' '), id).toContain(
        'a Dusk Shroud or Archon Plate caps at 4 → rolls up to 4 (about 50% for 4)',
      )
      expect(base, id).not.toHaveTextContent('Show Nightmare areas level 65')
      expect(base, id).not.toHaveTextContent('Show Hell areas level 81–99')
      unmount()
    }
  })

  it('splits polearm guidance for Insight, Infinity and Obedience with corrected caps and links', () => {
    const insight = renderBase('insight')
    const insightItems = guideItems(insight.base)
    expect(insightItems).toHaveLength(4)
    expect(insightItems[0]).toEqual({
      name: 'Any 4-socket polearm (for the Act II mercenary)',
      larzuk:
        'a white polearm at item level 26–40 gets 4 from Larzuk; below 26 he gives 3, above 40 he gives 6.',
      find: 'Normal areas 26–40 (Act IV–V); the Normal Cow Level (area 28) drops 4-socket polearms.',
      buy: 'Fara in Act II Normal sells 2–3 socket polearms, not 4; a 4-socket one has to drop or come from Larzuk.',
      links: [{ text: 'Show Normal areas 26–40', href: '#/lod/areas/normal/26-40' }],
    })
    expect(insightItems[1]).toEqual({
      name: 'Colossus Voulge',
      larzuk:
        'Hell, area level 64+, caps at 4 so he always gives 4; Thresher and Cryptic Axe cap at 5 and Giant Thresher at 6, so those must drop with 4 sockets (Hell Cow Level, 81) or come from the cube.',
      find: 'Hell 64+.',
      buy: 'not sold by Normal vendors.',
      links: [{ text: 'Show Hell areas 67–87', href: '#/lod/areas/hell/67-87' }],
    })
    expect(insightItems[2]).toEqual({
      name: 'Bow',
      larzuk:
        'item level 26–40 gives 4 sockets (bows cap at 4 in that range; above 40 he gives 6, below 26 he gives 3).',
      find: 'Normal areas 26–40 or Nightmare areas 36–40',
      buy: 'no Normal vendor sells 4-socket bows; find one or use the cube.',
      links: [
        { text: 'Show Normal areas 26–40', href: '#/lod/areas/normal/26-40' },
        { text: 'Show Nightmare areas 36–40', href: '#/lod/areas/nightmare/36-40' },
      ],
    })
    expect(insightItems[3]).toEqual({
      name: 'Staff',
      larzuk:
        'staves cap at 5 sockets at item level 25 or less and 6 at item level 26+, so Larzuk never gives 4; find a 4-socket staff that dropped or use the cube (a 26+ staff rolls up to 6, not 4).',
      find: 'staves drop from Normal onward; a 4-socket one is a drop or cube result.',
      buy: 'no Normal vendor sells 4-socket staves.',
      links: [],
    })
    expect(insightItems.map((item) => item.name)).toEqual([
      'Any 4-socket polearm (for the Act II mercenary)',
      'Colossus Voulge',
      'Bow',
      'Staff',
    ])
    expect(insightItems[0].larzuk).toContain('below 26 he gives 3')
    expect(insightItems[0].larzuk).toContain('above 40 he gives 6')
    expect(insightItems[1].larzuk).toContain('Thresher and Cryptic Axe cap at 5')
    expect(insightItems[1].larzuk).toContain('Giant Thresher at 6')
    expect(insightItems[0].larzuk).not.toContain('Staves only reach 5')
    const insightCube = cubeEntries(insight.base)
    expect(insightCube[0].notes.join(' ')).toContain('polearm at item level 26–40')
    expect(insightCube[0].notes.join(' ')).toContain('staff rolls up to 5 sockets')
    expect(insightCube[0].notes.join(' ')).toContain('bow or crossbow at item level 26–40')
    insight.unmount()

    const infinity = renderBase('infinity')
    const infinityItems = guideItems(infinity.base)
    expect(infinityItems).toHaveLength(1)
    expect(infinityItems[0].name).toBe('Colossus Voulge')
    expect(infinityItems[0].larzuk).toContain('Thresher and Cryptic Axe cap at 5')
    expect(infinityItems[0].larzuk).toContain('Giant Thresher at 6')
    expect(infinityItems[0].links).toEqual([
      { text: 'Show Hell areas 67–87', href: '#/lod/areas/hell/67-87' },
    ])
    expect(infinity.base).not.toHaveTextContent('Infinity and Obedience')
    expect(infinity.base).not.toHaveTextContent('Infinity wants 4 sockets')
    infinity.unmount()

    const obedience = renderBase('obedience')
    const obedienceItems = guideItems(obedience.base)
    expect(obedienceItems).toHaveLength(1)
    expect(obedienceItems[0]).toEqual({
      name: 'Thresher',
      larzuk:
        'Hell area level 71+, caps at 5 so he always gives 5; Cryptic Axe also caps at 5 and Giant Thresher caps at 6, so those get more.',
      find: 'Hell area level 71+; the Hell Cow Level (81) drops 5-socket polearms.',
      buy: 'not sold by Normal vendors.',
      links: [{ text: 'Show Hell areas 71–87', href: '#/lod/areas/hell/71-87' }],
    })
    expect(obedienceItems[0].larzuk).toContain('Cryptic Axe also caps at 5')
    expect(obedienceItems[0].larzuk).toContain('Giant Thresher caps at 6')
    obedience.unmount()
  })

  it('shows generic polearm, spear and staff guidance for PD2 Rampage without Insight or Infinity text', () => {
    const { base, unmount } = renderBase('rampage', 'pd2')
    expect(guideItems(base)).toEqual([
      {
        name: 'Any 4-socket polearm, spear or staff',
        larzuk:
          'a white polearm at item level 26–40 gets 4 from Larzuk (below 26 he gives 3, above 40 he gives 6); Thresher, Cryptic Axe and Giant Thresher cap higher, so find a 4-socket one or use the cube.',
        find: 'Normal 26–40 or Nightmare 36–40 for a 4-socket polearm; a 4-socket spear or staff is a lucky drop.',
        buy: 'Fara in Act II Normal sells 2–3 socket polearms, never 4; a 4-socket one has to drop or come from Larzuk.',
        links: [
          { text: 'Show Normal areas 26–40', href: '#/pd2/areas/normal/26-40' },
          { text: 'Show Nightmare areas 36–40', href: '#/pd2/areas/nightmare/36-40' },
        ],
      },
    ])
    expect(base).not.toHaveTextContent(/Insight|Infinity/)
    unmount()
  })
})
