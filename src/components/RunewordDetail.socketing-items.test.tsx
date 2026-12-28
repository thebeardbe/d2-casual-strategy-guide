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

describe('Runeword detail weapon and sword guides', () => {
  it('shows the reference Spirit sword and shield guidance with exact items, links and cube lines', () => {
    const { base, unmount } = renderBase('spirit')
    const items = guideItems(base)
    expect(items).toHaveLength(4)
    expect(items.map((item) => item.name)).toEqual([
      'Crystal Sword',
      'Broad Sword',
      'Monarch',
      'Paladin shield',
    ])

    expect(items[0]).toEqual({
      name: 'Crystal Sword',
      larzuk: 'item level 26–40 gives 4 sockets. Above 40 he gives 6, below 26 he gives 3.',
      find: 'drops from Normal onward; for a 4-socket one take one from Normal areas 26–40 (Act IV–V) or Nightmare areas 36–40 (Act I).',
      buy: 'no vendor sells socketed swords; this one is drop, Larzuk or cube only.',
      links: [
        { text: 'Show Normal areas 26–40', href: '#/lod/areas/normal/26-40' },
        { text: 'Show Nightmare areas 36–40', href: '#/lod/areas/nightmare/36-40' },
      ],
    })
    expect(items[1]).toEqual({
      name: 'Broad Sword',
      larzuk: 'item level 26 or higher gives 4 sockets; its maximum is 4, so he never gives more.',
      find: 'any area level 26 or higher (Normal Act IV–V, Nightmare or Hell).',
      buy: 'not sold socketed by any vendor.',
      links: [
        { text: 'Show Normal areas 26–43', href: '#/lod/areas/normal/26-43' },
        { text: 'Show Nightmare areas 36–68', href: '#/lod/areas/nightmare/36-68' },
        { text: 'Show Hell areas 67–87', href: '#/lod/areas/hell/67-87' },
      ],
    })
    expect(items[2]).toEqual({
      name: 'Monarch',
      larzuk: 'any white Monarch gets 4 sockets (it caps at 4).',
      find: 'Hell only, area level 72+; the Hell Cow Level (81) drops 4-socket Monarchs.',
      buy: 'not an option; a Monarch is a Hell-only base and no Normal vendor stocks it.',
      links: [{ text: 'Show Hell areas 72–87', href: '#/lod/areas/hell/72-87' }],
    })
    expect(items[3]).toEqual({
      name: 'Paladin shield',
      larzuk: 'any white Paladin shield with item level 26 or higher gives 4 sockets.',
      find: 'Paladin shields drop from Normal; elite bases such as Sacred Targe (character level 47) drop from area level 63+ (Nightmare 63–68 or Hell).',
      buy: 'Fara in Act II Normal can sell 2–3 socket shields, but never 4; a 4-socket Paladin shield has to drop or come from Larzuk on a white one from area 26+.',
      links: [
        { text: 'Show Nightmare areas 63–68', href: '#/lod/areas/nightmare/63-68' },
        { text: 'Show Hell areas 67–87', href: '#/lod/areas/hell/67-87' },
      ],
    })
    expect(items[0].buy).toContain('no vendor')
    expect(items[1].buy).toContain('any vendor')
    expect(items[2].buy).toContain('Hell-only')
    expect(items[3].buy).toContain('2–3 socket shields, but never 4')

    expect(items[0].larzuk).not.toContain('the area level')
    expect(items[0].larzuk).not.toContain('(')

    const hrefs = new Set(items.flatMap((item) => item.links.map((link) => link.href)))
    expect(hrefs).toEqual(
      new Set([
        '#/lod/areas/normal/26-40',
        '#/lod/areas/normal/26-43',
        '#/lod/areas/nightmare/36-40',
        '#/lod/areas/nightmare/36-68',
        '#/lod/areas/nightmare/63-68',
        '#/lod/areas/hell/67-87',
        '#/lod/areas/hell/72-87',
      ]),
    )
    expect(base).toHaveTextContent('What you need: 4 sockets in a sword or a shield.')
    expect(base).toHaveTextContent(
      'Paladin shields work from character level 25. A Monarch shield needs 156 Strength and character level 54.',
    )
    expect(base).not.toHaveTextContent('The shield version needs 156 Strength.')
    expect(base).not.toHaveTextContent('area level 54')
    expect(base).toHaveTextContent('Base: white normal or superior only, exactly 4 sockets.')
    expect(base).toHaveTextContent('Item level is the area level where the item dropped.')
    expect(
      (base.textContent ?? '').split('Item level is the area level where the item dropped.')
        .length - 1,
      'item level explanation appears once under Where to get it',
    ).toBe(1)
    expect(base.textContent ?? '').not.toContain('Item level =')
    expect(base.textContent ?? '').not.toContain('the area level where it dropped')

    const cube = cubeEntries(base)
    expect(cube.map((entry) => entry.recipe)).toEqual([
      'weapon + Ral + Amn + Perfect Amethyst',
      'shield + Tal + Amn + Perfect Ruby',
    ])
    expect(cube[0].notes).toHaveLength(2)
    expect(cube[0].notes.join(' ')).toContain('about 50% for 4')
    expect(cube[0].notes.join(' ')).toContain('a Crystal Sword from a level 70 area')
    expect(cube[0].notes.join(' ')).toContain('rolls up to 6, not 4')
    expect(cube[1].notes.join(' ')).toContain('about 50% for 4')
    unmount()
  })

  it('shows corrected Phase Blade guidance for Grief with Larzuk giving 6, not 5', () => {
    const { base, unmount } = renderBase('grief')
    expect(guideItems(base)).toEqual([
      {
        name: 'Phase Blade',
        larzuk:
          'a Phase Blade caps at 6 sockets, so he gives 6, not 5; the base only drops from area level 73+ (Hell).',
        find: 'Hell area level 73+; look for one that dropped with 5 sockets.',
        buy: 'not sold by Normal vendors; Hell-only base.',
        links: [{ text: 'Show Hell areas 73–87', href: '#/lod/areas/hell/73-87' }],
      },
      {
        name: 'Ettin Axe or Decapitator',
        larzuk:
          'Hell; Ettin Axe from area level 70+ and Decapitator from 73+; both cap at 5 sockets, so he gives 5. Berserker Axe and Champion Axe cap at 6 and would get 6.',
        find: 'Hell, area level 70+',
        buy: 'not sold by Normal vendors; Hell-only bases.',
        links: [{ text: 'Show Hell areas 70–87', href: '#/lod/areas/hell/70-87' }],
      },
    ])
    const text = guideList(base).textContent ?? ''
    expect(text).toContain('gives 6, not 5')
    expect(text).toContain('Ettin Axe from area level 70+')
    expect(text).toContain('Decapitator from 73+')
    expect(text).toContain('Berserker Axe and Champion Axe cap at 6')
    expect(text).not.toMatch(/5 sockets? from Larzuk/i)
    expect(text).not.toMatch(/Larzuk (?:gives|can give)(?: it| a Phase Blade)? 5 sockets/i)
    expect(text).not.toMatch(/gets 5 sockets/i)
    expect(base).toHaveTextContent('A Phase Blade gives the fastest base speed.')
    expect(base).not.toHaveTextContent('Crystal Sword')
    expect(base).not.toHaveTextContent('Broad Sword')
    const cube = cubeEntries(base)
    expect(cube[0].notes.join(' ')).toContain('about 33% for 5')
    expect(cube[0].notes.join(' ')).toContain('caps at 6 rolls up to 6, not 5')
    expect(cube[0].notes.join(' ')).toContain('Ettin Axe or Decapitator')
    expect(cube[0].notes.join(' ')).toContain('Berserker Axe or Champion Axe')
    unmount()
  })

  it('shows area level 85 six-socket sword guidance for Unbending Will and Breath of the Dying', () => {
    const cases = [
      { id: 'unbending-will', version: 'd2r' as const, name: 'Colossus Blade' },
      { id: 'breath-of-the-dying', version: 'lod' as const, name: 'Colossus Blade or Berserker Axe' },
    ]
    for (const { id, version, name } of cases) {
      const { base, unmount } = renderBase(id, version)
      const items = guideItems(base)
      expect(items, id).toHaveLength(1)
      expect(items[0], id).toEqual({
        name,
        larzuk: 'Hell, area level 85, gives 6; the Hell Cow Level (81) is too low.',
        find: 'Hell area level 85.',
        buy: 'not sold by Normal vendors; Hell-only bases.',
        links: [{ text: 'Show Hell areas 85', href: `#/${version}/areas/hell/85-85` }],
      })
      expect(items[0].larzuk, id).not.toMatch(/Cow Level[^.]*(?:drops|gives|get 6)/i)
      expect(items[0].find, id).not.toMatch(/Cow Level/i)
      expect(base, id).not.toHaveTextContent('area level 81')
      expect(base, id).not.toHaveTextContent('Crystal Sword')
      expect(base, id).not.toHaveTextContent('Broad Sword')
      const cube = cubeEntries(base)
      expect(cube[0].notes.join(' '), id).toContain('about 17% for 6')
      unmount()
    }
  })

  it('shows two-socket weapon guidance for Steel and Strength with 2-cap bases and no old low-level claim', () => {
    const expected = {
      name: 'Scimitar',
      larzuk:
        'a Scimitar caps at 2 sockets so he always gives 2; other 2-cap bases: Short Sword, Saber, Falchion, Hand Axe, Club or Mace; do not bring a Crystal Sword or an axe (Larzuk gives those 3–4).',
      find: 'drops from Normal Act I onward.',
      buy: 'Charsi in Act I Normal sells 2-socket Scimitars.',
      links: [{ text: 'Show Normal areas 1–43', href: '#/lod/areas/normal/1-43' }],
    }
    const capTwoBases = [
      'Short Sword',
      'Scimitar',
      'Saber',
      'Falchion',
      'Hand Axe',
      'Club',
      'Mace',
    ]
    for (const id of ['steel', 'strength']) {
      const { base, unmount } = renderBase(id)
      const items = guideItems(base)
      expect(items, id).toEqual([expected])
      const text = guideList(base).textContent ?? ''
      for (const item of capTwoBases) {
        expect(text, `${id} names ${item}`).toContain(item)
      }
      expect(text, id).toMatch(/caps at 2 sockets/i)
      expect(text, id).toMatch(
        /do not bring a Crystal Sword or an axe \(Larzuk gives those 3–4\)/,
      )
      expect(text, id).not.toMatch(/plain low-level sword or axe/i)
      expect(text, id).not.toMatch(/item level 25 or less/i)
      expect(text, id).not.toMatch(/let Larzuk socket/i)
      expect(base, id).not.toHaveTextContent('Broad Sword')
      const cube = cubeEntries(base)
      expect(cube[0].notes.join(' '), id).toContain(
        'a Scimitar or another 2-cap base rolls up to 2',
      )
      unmount()
    }
  })
})
