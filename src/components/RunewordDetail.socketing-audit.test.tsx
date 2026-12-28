import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { runewords } from '../data/runes/runewords'
import { cubeGuidesFor, itemGuidesFor, itemKindsFor } from '../data/runes/socketGuide'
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

function renderBase(id: string, version: VersionId = 'lod') {
  const result = render(<RunewordDetail version={version} runewordId={id} />)
  return { ...result, base: baseDetails() }
}

describe('Runeword detail newly mapped base guides', () => {
  it('adds the Heart of the Oak staff guide alongside Flail with no Larzuk 4-socket route', () => {
    const { base, unmount } = renderBase('heart-of-the-oak')
    const items = guideItems(base)
    expect(items.map((item) => item.name)).toEqual(['Flail', 'Any staff'])
    expect(items[0].larzuk).toBe(
      'item level 26–40 gives 4 sockets; above 40 he gives 5, below 26 he gives 3.',
    )
    expect(items[1]).toEqual({
      name: 'Any staff',
      larzuk:
        'staves cap at 5 sockets (item level 25 or less) or 6 (item level 26+), so Larzuk never gives 4; find a 4-socket staff that dropped or use the cube (a 26+ staff rolls up to 6, not 4).',
      find: 'staves drop from Normal onward; 4-socket ones are drops or cube results.',
      buy: 'no Normal vendor sells 4-socket staves; the Flail above is the usual base.',
      links: [],
    })
    expect(items[1].larzuk).toContain('Larzuk never gives 4')
    const cubeText = cubeList(base).textContent ?? ''
    expect(cubeText).toContain('Flail')
    expect(cubeText).toContain('a staff rolls up to 5 sockets at item level 25 or less')
    unmount()
  })

  it('adds the Oath Small Crescent, Feral Axe and Legendary Mallet guide alongside Balrog Blade', () => {
    const { base, unmount } = renderBase('oath')
    const items = guideItems(base)
    expect(items.map((item) => item.name)).toEqual([
      'Balrog Blade',
      'Small Crescent, Feral Axe or Legendary Mallet',
    ])
    expect(items[1]).toEqual({
      name: 'Small Crescent, Feral Axe or Legendary Mallet',
      larzuk:
        'all three cap at 4 sockets, so he gives 4. Small Crescent drops from area level 61+, Feral Axe from 57+ and Legendary Mallet from 82+. Other elite axes and maces cap at 5–6 and would get 5–6.',
      find: 'Hell; Small Crescent 61+, Feral Axe 57+, Legendary Mallet 82+ (Nightmare areas 57–64 and Hell)',
      buy: 'not sold by Normal vendors; find one or use the cube.',
      links: [
        { text: 'Show Nightmare areas 57–64', href: '#/lod/areas/nightmare/57-64' },
        { text: 'Show Hell areas 67–85', href: '#/lod/areas/hell/67-85' },
      ],
    })
    expect(items[1].larzuk).toContain('all three cap at 4 sockets')
    expect(items[1].larzuk).toContain('Small Crescent drops from area level 61+')
    expect(items[1].larzuk).toContain('Feral Axe from 57+')
    expect(items[1].larzuk).toContain('Legendary Mallet from 82+')
    expect(cubeList(base).textContent ?? '').toContain('a Small Crescent or Feral Axe caps at 4')
    unmount()
  })
})

describe('Runeword detail concrete socketing audit', () => {
  it('clips every area link to the map spans and never labels out-of-span levels or codex wording', () => {
    const spans = {
      normal: { min: 1, max: 28 },
      nightmare: { min: 36, max: 64 },
      hell: { min: 67, max: 85 },
    } as const
    const seen = new Set<string>()
    for (const word of runewords) {
      const version = word.versions[0]
      const { base, unmount } = renderBase(word.id, version)
      const links = guideItems(base).flatMap((item) => item.links)
      for (const link of links) {
        const label = link.text ?? ''
        const href = link.href ?? ''
        seen.add(label)
        const match = /^Show (Normal|Nightmare|Hell) areas (\d+)(?:–(\d+))?$/.exec(label)
        expect(match, `${word.name} link label "${label}"`).not.toBeNull()
        const difficulty = match![1].toLowerCase() as keyof typeof spans
        const min = Number(match![2])
        const max = match![3] ? Number(match![3]) : min
        const span = spans[difficulty]
        expect(min, `${word.name} ${label} min >= span min`).toBeGreaterThanOrEqual(span.min)
        expect(max, `${word.name} ${label} max <= span max`).toBeLessThanOrEqual(span.max)
        expect(min, `${word.name} ${label} min <= max`).toBeLessThanOrEqual(max)
        expect(href, `${word.name} link href`).toBe(
          `#/${version}/areas/${difficulty}/${min}-${max}`,
        )
      }
      expect(base.textContent ?? '').not.toMatch(/codex/i)
      unmount()
    }
    expect(seen.size, 'at least one area link rendered').toBeGreaterThan(0)
    for (const label of seen) {
      expect(label, 'area link label does not say level').not.toMatch(/\blevel\b/i)
    }
    for (const oldLabel of [
      'Show Hell areas level 60–99',
      'Show Hell areas level 63–99',
      'Show Hell areas level 64–99',
      'Show Hell areas level 72–99',
      'Show Hell areas level 73–99',
      'Show Hell areas level 85–99',
      'Show Normal areas level 26–40',
      'Show Nightmare areas level 26–40',
    ]) {
      expect(seen.has(oldLabel), `no stale label ${oldLabel}`).toBe(false)
    }
  })

  it('falls back to the weapon recipe for an unknown or other base', () => {
    expect(itemKindsFor('no-such-word', 'quivers')).toEqual(['weapon'])
    expect(itemKindsFor('no-such-word', '')).toEqual(['weapon'])
    expect(
      cubeGuidesFor({ id: 'no-such-word', base: 'quivers', sockets: 2 }).map(
        (line) => line.recipe,
      ),
    ).toEqual(['weapon + Ral + Amn + Perfect Amethyst'])
    const [guide] = itemGuidesFor({ id: 'no-such-word', base: 'quivers', sockets: 2 })
    expect(guide.name).toBe('Any weapon')
    expect(guide.find).toContain('exactly 2 sockets')
    expect(guide.buy).toBe('check vendor stock or find one')
  })

  it('contains none of the old incorrect socketing claims on any runeword', () => {
    for (const word of runewords) {
      const { base, unmount } = renderBase(word.id, word.versions[0])
      const text = base.textContent ?? ''
      expect(text, `${word.name} Hel + Town Portal`).not.toMatch(
        /Hel rune \+ Scroll of Town Portal/i,
      )
      expect(text, `${word.name} rune removal`).not.toMatch(/To remove runes/i)
      expect(text, `${word.name} Mage Plate elite`).not.toMatch(/Mage Plate elite/i)
      expect(text, `${word.name} Monarch 54+`).not.toMatch(/Monarch[^.]*area level 54/i)
      unmount()
    }
  })

  it('never tells players to socket a white or grey base you find', () => {
    const offenders: string[] = []
    for (const word of runewords) {
      const { base, unmount } = renderBase(word.id, word.versions[0])
      if (/white or grey base you find/i.test(base.textContent ?? '')) {
        offenders.push(word.name)
      }
      unmount()
    }
    expect(offenders).toEqual([])
  })
})
