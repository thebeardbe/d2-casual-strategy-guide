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
  return [...element.children].filter((child) => child.tagName === tagName) as HTMLElement[]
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

describe('Runeword detail shield and off-hand guides', () => {
  it('gates Rhyme shield guidance by socket count with no Monarch line', () => {
    const { base, unmount } = renderBase('rhyme')
    expect(guideItems(base)).toEqual([
      {
        name: 'Bone Shield, Spiked Shield or Small Shield',
        larzuk: 'these bases cap at 2 so he always gives 2; other shields get 3–4.',
        find: 'drop from Normal Act I onward.',
        buy: 'Fara in Act II Normal can sell 2-socket shields.',
        links: [{ text: 'Show Normal areas 1–43', href: '#/lod/areas/normal/1-43' }],
      },
    ])
    const text = guideList(base).textContent ?? ''
    for (const shield of ['Bone Shield', 'Spiked Shield', 'Small Shield']) {
      expect(text).toContain(shield)
    }
    expect(text).toMatch(/these bases cap at 2/i)
    expect(base).not.toHaveTextContent('Monarch')
    expect(text).not.toMatch(/Targe/i)
    expect(text).not.toMatch(/low-level (?:white )?shield/i)
    expect(text).not.toMatch(/item level 25 or less/i)
    expect(text).not.toMatch(/let Larzuk socket a low-level/i)
    expect(cubeEntries(base)[0].notes.join(' ')).toContain(
      'a Bone, Spiked or Small Shield caps at 2',
    )
    unmount()
  })

  it('shows all four Vigilance guides instead of only Bone Shield', () => {
    const { base, unmount } = renderBase('vigilance', 'd2r-rotw')
    const items = guideItems(base)
    expect(items).toEqual([
      {
        name: 'Bone Shield, Spiked Shield or Small Shield',
        larzuk: 'these bases cap at 2 so he always gives 2; other shields get 3–4.',
        find: 'drop from Normal Act I onward.',
        buy: 'Fara in Act II Normal can sell 2-socket shields.',
        links: [
          { text: 'Show Normal areas 1–43', href: '#/d2r-rotw/areas/normal/1-43' },
        ],
      },
      {
        name: 'Voodoo Head (Necromancer shield)',
        larzuk: 'these bases cap at 2 sockets, so any white Voodoo Head gets 2.',
        find: 'drop from Normal onward',
        buy: 'no Normal vendor sells socketed Voodoo Heads; find one or use the cube.',
        links: [
          { text: 'Show Normal areas 1–43', href: '#/d2r-rotw/areas/normal/1-43' },
        ],
      },
      {
        name: 'Grimoire',
        larzuk: '2 sockets at item level 25 or less; at item level 26+ he can give 3.',
        find: 'a 2-socket drop or the cube is the reliable route.',
        buy: 'no Normal vendor sells socketed grimoires; find one or use the cube.',
        links: [],
      },
      {
        name: 'Paladin shield (auric)',
        larzuk:
          'Paladin shields cap at 3–4 sockets and never get 2 from Larzuk: find a 2-socket one that dropped or use the cube.',
        find: 'Paladin shields drop from Normal onward.',
        buy: 'Fara in Act II Normal can sell 2-socket shields.',
        links: [],
      },
    ])
    expect(items.map((item) => item.name)).not.toEqual([
      'Bone Shield, Spiked Shield or Small Shield',
    ])
    expect(items.map((item) => item.name)).toContain('Voodoo Head (Necromancer shield)')
    expect(items.map((item) => item.name)).toContain('Grimoire')
    expect(items.map((item) => item.name)).toContain('Paladin shield (auric)')
    expect(items[1].larzuk).toContain('cap at 2')
    expect(items[1].larzuk).toContain('any white Voodoo Head gets 2')
    expect(items[2].larzuk).toContain('item level 25 or less')
    expect(items[2].larzuk).toContain('item level 26+ he can give 3')
    expect(items[3].larzuk).toContain('never get 2 from Larzuk')
    expect(items[3].buy).toContain('Fara in Act II Normal can sell 2-socket shields')
    expect(base).not.toHaveTextContent('Monarch')
    const text = guideList(base).textContent ?? ''
    expect(text).not.toMatch(/Targe/i)

    const cube = cubeEntries(base)
    expect(cube.map((entry) => entry.recipe)).toEqual(['shield + Tal + Amn + Perfect Ruby'])
    const note = cube[0].notes.join(' ')
    expect(note).toContain('a Voodoo Head caps at 2 → rolls up to 2')
    expect(note).toContain('a Grimoire at item level 25 or less caps at 2')
    expect(note).toContain('a Bone, Spiked or Small Shield caps at 2')
    expect(note).toContain('Paladin shields and other shields cap at 3–4')
    unmount()
  })

  it("shows three-socket shield guidance for Ancient's Pledge with no Monarch item line", () => {
    const ancients = renderBase('ancients-pledge')
    expect(guideItems(ancients.base)).toEqual([
      {
        name: 'Kite Shield or Large Shield',
        larzuk: 'both cap at 3 so he gives 3.',
        find: 'drop from Normal Act I–II onward.',
        buy: 'Fara in Act II Normal can sell 3-socket shields.',
        links: [{ text: 'Show Normal areas 1–43', href: '#/lod/areas/normal/1-43' }],
      },
    ])
    expect(guideItems(ancients.base).map((item) => item.name)).not.toContain('Monarch')
    expect(guideList(ancients.base)).not.toHaveTextContent('Monarch')
    expect(cubeEntries(ancients.base)[0].notes.join(' ')).toContain(
      'a Kite Shield or Large Shield caps at 3',
    )
    expect(cubeEntries(ancients.base)[0].notes.join(' ')).toContain(
      'a Monarch or elite shield caps at 4 and can roll 4, too many',
    )
    ancients.unmount()
  })

  it('shows the corrected Paladin shield guidance for Shattered Wall with Nightmare 63–68 and Hell 67–87 links', () => {
    const { base, unmount } = renderBase('shattered-wall', 'pd2')
    expect(guideItems(base)).toEqual([
      {
        name: 'Paladin shield',
        larzuk: 'any white Paladin shield with item level 26 or higher gives 4 sockets.',
        find: 'Paladin shields drop from Normal; elite bases such as Sacred Targe (character level 47) drop from area level 63+ (Nightmare 63–68 or Hell).',
        buy: 'Fara in Act II Normal can sell 2–3 socket shields, but never 4; a 4-socket Paladin shield has to drop or come from Larzuk on a white one from area 26+.',
        links: [
          { text: 'Show Nightmare areas 63–68', href: '#/pd2/areas/nightmare/63-68' },
          { text: 'Show Hell areas 67–87', href: '#/pd2/areas/hell/67-87' },
        ],
      },
    ])
    expect(base).not.toHaveTextContent('Monarch')
    expect(cubeEntries(base)[0].notes.join(' ')).toContain(
      'a Paladin shield with item level 26 or higher caps at 4 → rolls up to 4 (about 50% for 4)',
    )
    unmount()
  })

  it('shows Mist bow caps for Matriarchal, Grand Matron and Hydra bows with links', () => {
    const { base, unmount } = renderBase('mist', 'd2r')
    expect(guideItems(base)).toEqual([
      {
        name: 'Matriarchal Bow or Grand Matron Bow',
        larzuk: 'both cap at 5 sockets so he gives 5; a Hydra Bow caps at 6 and would get 6.',
        find: 'Matriarchal Bow from area level 53+ (late Nightmare or Hell), Grand Matron Bow from 78+ (Hell).',
        buy: 'not sold by Normal vendors.',
        links: [
          { text: 'Show Nightmare areas 53–68', href: '#/d2r/areas/nightmare/53-68' },
          { text: 'Show Hell areas 67–87', href: '#/d2r/areas/hell/67-87' },
        ],
      },
    ])
    expect(guideList(base).textContent ?? '').toContain('a Hydra Bow caps at 6')
    unmount()
  })

  it('shows PD2 and Reign of the Warlock guidance across dagger, helm, armor, shield, two-hander and 2-socket bases', () => {
    const cases: {
      id: string
      version: VersionId
      name: string
      larzuk: string
      find: string
      buy: string
      links: { text: string; href: string }[]
      recipe: string
      cubeNote: string
    }[] = [
      {
        id: 'void',
        version: 'd2r-rotw',
        name: 'Dagger',
        larzuk:
          'item level 26 or higher gives 3 sockets; below 26 he gives 2; Blade, Cinquedeas, Fanged Knife and Legend Spike cap at 3.',
        find: 'Normal 26–40 or Nightmare 36–40.',
        buy: 'no Normal vendor sells 3-socket daggers; find one or use the cube.',
        links: [
          { text: 'Show Normal areas 26–40', href: '#/d2r-rotw/areas/normal/26-40' },
          { text: 'Show Nightmare areas 36–40', href: '#/d2r-rotw/areas/nightmare/36-40' },
        ],
        recipe: 'weapon + Ral + Amn + Perfect Amethyst',
        cubeNote: 'a dagger with item level 26 or higher caps at 3',
      },
      {
        id: 'coven',
        version: 'd2r-rotw',
        name: 'Helm',
        larzuk: 'item level 41 or higher gives 3 sockets; below 41 he gives 2.',
        find: 'Nightmare 41–68 or Hell.',
        buy: 'Fara in Act II Normal sells only 2-socket helms; find one or use Larzuk on a 41+ white helm.',
        links: [
          { text: 'Show Nightmare areas 41–68', href: '#/d2r-rotw/areas/nightmare/41-68' },
          { text: 'Show Hell areas 67–87', href: '#/d2r-rotw/areas/hell/67-87' },
        ],
        recipe: 'helm + Ral + Thul + Perfect Sapphire',
        cubeNote: 'a helm with item level 41 or higher caps at 3',
      },
      {
        id: 'authority',
        version: 'd2r-rotw',
        name: 'Mage Plate',
        larzuk:
          'Hell, area level 60+, caps at 3 so he always gives 3; Dusk Shroud and Archon Plate cap at 4 and would get 4, too many for this runeword.',
        find: 'drops from area level 60+ (Nightmare 60–68 and Hell).',
        buy: 'not sold by Normal vendors; find one or use the cube.',
        links: [
          { text: 'Show Nightmare areas 60–68', href: '#/d2r-rotw/areas/nightmare/60-68' },
          { text: 'Show Hell areas 67–87', href: '#/d2r-rotw/areas/hell/67-87' },
        ],
        recipe: 'armor + Tal + Thul + Perfect Topaz',
        cubeNote: 'a Mage Plate caps at 3',
      },
      {
        id: 'epiphany',
        version: 'pd2',
        name: 'Elite shield (for example Monarch)',
        larzuk:
          'non-Paladin shields reach 4 sockets from item level 41+ (Hell area level 67+), so a white Monarch (Hell 72+) or another elite shield gets 4',
        find: 'Hell areas level 67+; a Monarch drops from area level 72+',
        buy: 'not sold by Normal vendors; Hell-only bases',
        links: [{ text: 'Show Hell areas 67–87', href: '#/pd2/areas/hell/67-87' }],
        recipe: 'shield + Tal + Amn + Perfect Ruby',
        cubeNote: 'a 26+ Paladin shield or a Monarch caps at 4',
      },
      {
        id: 'asylum',
        version: 'pd2',
        name: 'Two-handed weapon',
        larzuk:
          'Colossus Blade, War Pike, Archon Staff and Giant Thresher cap at 6 and drop in Hell area level 85; he gives 6.',
        find: 'Hell 85.',
        buy: 'not sold by Normal vendors.',
        links: [{ text: 'Show Hell areas 85', href: '#/pd2/areas/hell/85-85' }],
        recipe: 'weapon + Ral + Amn + Perfect Amethyst',
        cubeNote: 'about 17% for 6',
      },
      {
        id: 'zenith',
        version: 'pd2',
        name: 'Weapon',
        larzuk:
          'bases that cap at 5 from Hell (Thresher, Cryptic Axe, Grand Matron Bow, area level 71+) get 5; bases capping at 6 get 6.',
        find: 'Hell 71+ or find a 5-socket drop.',
        buy: 'not sold by Normal vendors.',
        links: [{ text: 'Show Hell areas 71–87', href: '#/pd2/areas/hell/71-87' }],
        recipe: 'weapon + Ral + Amn + Perfect Amethyst',
        cubeNote: 'about 33% for 5',
      },
      {
        id: 'neophyte',
        version: 'pd2',
        name: 'Any 2-socket base (orbs, claws, scepters, clubs or staves)',
        larzuk:
          'only low-level orbs, claws and clubs (item level 25 or less) get 2 from Larzuk; scepters and staves cap higher.',
        find: 'a 2-socket drop from Normal or the cube.',
        buy: 'Akara in Act I Normal sells 2-socket staves and scepters; orbs, claws and clubs have to drop or come from the cube.',
        links: [],
        recipe: 'weapon + Ral + Amn + Perfect Amethyst',
        cubeNote: 'a low-level orb or claw',
      },
    ]

    for (const testCase of cases) {
      const { base, unmount } = renderBase(testCase.id, testCase.version)
      const items = guideItems(base)
      expect(items, testCase.id).toHaveLength(1)
      expect(items[0], testCase.id).toEqual({
        name: testCase.name,
        larzuk: testCase.larzuk,
        find: testCase.find,
        buy: testCase.buy,
        links: testCase.links,
      })
      const cube = cubeEntries(base)
      expect(cube.map((entry) => entry.recipe), testCase.id).toEqual([testCase.recipe])
      expect(cube[0].notes.join(' '), testCase.id).toContain(testCase.cubeNote)
      unmount()
    }

    const asylum = renderBase('asylum', 'pd2')
    expect(asylum.base.textContent ?? '').not.toMatch(/Berserker/i)
    asylum.unmount()

    const neophyte = renderBase('neophyte', 'pd2')
    const neophyteBuy = guideItems(neophyte.base)[0].buy ?? ''
    expect(neophyteBuy).toContain('Akara in Act I Normal sells 2-socket staves and scepters')
    expect(neophyteBuy).toContain('orbs, claws and clubs have to drop or come from the cube')
    expect(cubeEntries(neophyte.base)[0].notes.join(' ')).toContain('a Club caps at 2')
    neophyte.unmount()
  })
})
