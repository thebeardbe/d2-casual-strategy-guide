import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { itemGuidesFor } from '../data/runes/socketGuide'
import { runewords } from '../data/runes/runewords'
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

function renderBase(id: string, version: VersionId = 'lod') {
  const result = render(<RunewordDetail version={version} runewordId={id} />)
  return { ...result, base: baseDetails() }
}

describe('Runeword detail Base guide content', () => {
  it('renders the mapped guide items with Larzuk, Find and Buy sub-bullets on every runeword', () => {
    for (const word of runewords) {
      const { base, unmount } = renderBase(word.id, word.versions[0])
      const guides = itemGuidesFor(word)
      const items = listItemsAfterHeading(base, 'Where to get it')
      expect(items, `${word.name} guide items`).toHaveLength(guides.length)
      expect(
        items.map((item) => directChild(item, 'STRONG')?.textContent),
        `${word.name} guide names`,
      ).toEqual(guides.map((guide) => guide.name))
      for (const item of items) {
        const nested = directChild(item, 'UL')
        expect(nested, `${word.name} nested guide list`).toBeDefined()
        const subItems = directChildren(nested!, 'LI')
        expect(
          subItems.map((subItem) => directChild(subItem, 'STRONG')?.textContent),
          `${word.name} guide sub-bullets`,
        ).toEqual(['Larzuk:', 'Find:', 'Buy:'])
        for (const subItem of subItems) {
          const clone = subItem.cloneNode(true) as HTMLElement
          clone.querySelector('strong')?.remove()
          clone.querySelectorAll('a').forEach((anchor) => anchor.remove())
          expect(
            (clone.textContent ?? '').trim(),
            `${word.name} sub-bullet text`,
          ).not.toBe('')
        }
      }
      unmount()
    }
  })

  it('shows the item level explanation once under Where to get it on every runeword', () => {
    const lineText = 'Item level is the area level where the item dropped.'
    for (const word of runewords) {
      const { base, unmount } = renderBase(word.id, word.versions[0])
      const line = itemLevelLine(base)
      expect(line, `${word.name} item level line`).toHaveTextContent(lineText)
      expect(
        (base.textContent ?? '').split(lineText).length - 1,
        `${word.name} item level line count`,
      ).toBe(1)
      expect(base.textContent ?? '', `${word.name} old parenthetical`).not.toContain(
        'the area level where it dropped',
      )
      unmount()
    }
  })

  it('does not use sword or axe cube examples for staff, mace/staff and polearm runewords', () => {
    const cases: { id: string; forbidden: RegExp[] }[] = [
      { id: 'leaf', forbidden: [/Scimitar/i, /Crystal Sword/i, /\baxe\b/i] },
      {
        id: 'heart-of-the-oak',
        forbidden: [/Crystal Sword/i, /Broad Sword/i, /Balrog Blade/i],
      },
      {
        id: 'insight',
        forbidden: [/Crystal Sword/i, /Broad Sword/i, /Balrog Blade/i],
      },
    ]
    for (const { id, forbidden } of cases) {
      const { base, unmount } = renderBase(id)
      const cubeText = cubeList(base).textContent ?? ''
      for (const pattern of forbidden) {
        expect(cubeText, `${id} cube note matches ${pattern}`).not.toMatch(pattern)
      }
      unmount()
    }
  })

  it('renders no generic Socket rules block and no codex wording on any runeword detail', () => {
    for (const word of runewords) {
      const { base, unmount } = renderBase(word.id, word.versions[0])
      const article = document.querySelector('article') as HTMLElement
      expect(article, `${word.name} old rules heading`).not.toHaveTextContent('Sockets: the rules')
      expect(article, `${word.name} codex wording`).not.toHaveTextContent(/codex/i)
      expect(base, `${word.name} rune removal`).not.toHaveTextContent(/To remove runes/i)
      expect(base, `${word.name} Hel rune recipe`).not.toHaveTextContent(
        /Hel rune \+ Scroll of Town Portal/i,
      )
      unmount()
    }
  })
})
