import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { Runes } from './Runes'
import { formatUpgradeRecipe, runes } from '../data/runes/runes'
import { runewordsUsingRune } from '../data/runes/runewords'
import {
  CUBE_RECIPE_SOURCE,
  RUNE_LIST_SOURCE,
  RUNE_UPGRADE_ADVICE_SOURCE,
} from '../data/runes/sources'
import { VERSION_IDS } from '../lib/version'

let scrollIntoViewMock: ReturnType<typeof vi.fn>
let originalScrollIntoView: PropertyDescriptor | undefined

beforeEach(() => {
  originalScrollIntoView = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'scrollIntoView',
  )
  scrollIntoViewMock = vi.fn()
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value: scrollIntoViewMock,
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  if (originalScrollIntoView) {
    Object.defineProperty(Element.prototype, 'scrollIntoView', originalScrollIntoView)
  } else {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  }
})

function bodyRows() {
  const table = screen.getByRole('table')
  return within(table).getAllByRole('row').slice(1)
}

function rowForRune(name: string) {
  const row = bodyRows().find(
    (candidate) => candidate.querySelector('.rune-badge')?.textContent === name,
  )
  if (!row) throw new Error(`No table row for rune ${name}`)
  return row
}

function cellForRune(name: string, label: string) {
  const cell = rowForRune(name).querySelector(`td[data-label="${label}"]`)
  if (!cell) throw new Error(`No ${label} cell for rune ${name}`)
  return cell as HTMLElement
}

describe('Runes page', () => {
  it('renders the Runes heading, the new columns and all 33 runes in ladder order', () => {
    render(<Runes version="lod" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Runes' })).toBeInTheDocument()
    const headers = within(screen.getByRole('table'))
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent ?? '')
    expect(headers).toEqual([
      '#',
      'Rune',
      'Level',
      'Weapon',
      'Armor / Shield',
      'Farm from',
      'Used in',
    ])
    const rows = bodyRows()
    expect(rows).toHaveLength(33)
    for (const [index, rune] of runes.entries()) {
      const cells = rows[index].querySelectorAll('td')
      expect(cells[0]).toHaveTextContent(String(rune.order))
      expect(cells[1]).toHaveTextContent(rune.name)
      expect(within(rows[index]).getByText(rune.name, { exact: true })).toBeInTheDocument()
    }
  })

  it('renders weapon and armor effects as separate list items for every rune', () => {
    render(<Runes version="lod" />)

    for (const rune of runes) {
      const weaponCell = cellForRune(rune.name, 'Weapon')
      const armorCell = cellForRune(rune.name, 'Armor / Shield')
      expect(
        within(weaponCell).getAllByRole('listitem').map((item) => item.textContent),
        `${rune.name} weapon effects`,
      ).toEqual(rune.weapon)
      expect(
        within(armorCell).getAllByRole('listitem').map((item) => item.textContent),
        `${rune.name} armor effects`,
      ).toEqual(rune.armor)
    }

    expect(
      within(cellForRune('El', 'Weapon')).getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(['+50 Attack Rating', '+1 to Light Radius'])
    const talArmor = within(cellForRune('Tal', 'Armor / Shield')).getAllByRole('listitem')
    expect(talArmor.map((item) => item.textContent)).toEqual([
      '+30% Poison Resist (+35% on shields)',
    ])
  })

  it('shows the ingredient recipe under the rune name with no arrow or target', () => {
    render(<Runes version="lod" />)

    expect(cellForRune('El', 'Rune').querySelector('.rune-table__recipe')).toBeNull()
    expect(cellForRune('Eld', 'Rune').querySelector('.rune-table__recipe')).toHaveTextContent(
      '3 × El',
    )
    expect(cellForRune('Tir', 'Rune').querySelector('.rune-table__recipe')).toHaveTextContent(
      '3 × Eld',
    )
    expect(cellForRune('Amn', 'Rune').querySelector('.rune-table__recipe')).toHaveTextContent(
      '3 × Thul + chipped topaz',
    )
    expect(cellForRune('Thul', 'Rune').querySelector('.rune-table__recipe')).toHaveTextContent(
      '3 × Ort',
    )
    expect(cellForRune('Um', 'Rune').querySelector('.rune-table__recipe')).toHaveTextContent(
      '2 × Pul + flawed diamond',
    )
    expect(cellForRune('Zod', 'Rune').querySelector('.rune-table__recipe')).toHaveTextContent(
      '2 × Cham + flawless emerald',
    )
    for (const rune of runes) {
      const recipe = cellForRune(rune.name, 'Rune').querySelector('.rune-table__recipe')
      if (rune.name === 'El') {
        expect(recipe, 'El has no recipe line').toBeNull()
        continue
      }
      expect(recipe, `${rune.name} recipe`).toHaveTextContent(formatUpgradeRecipe(rune))
      expect(recipe?.textContent ?? '', `${rune.name} recipe has no arrow`).not.toContain('→')
    }
  })

  it('shows level requirements with only Hel having no requirement', () => {
    render(<Runes version="lod" />)

    expect(rowForRune('Hel')).toHaveTextContent('no level requirement')
    expect(rowForRune('El')).toHaveTextContent('Level 11')
    expect(rowForRune('Zod')).toHaveTextContent('Level 69')
    expect(screen.getAllByText('no level requirement')).toHaveLength(1)
    for (const rune of runes) {
      if (rune.levelRequirement === null) continue
      expect(rowForRune(rune.name), `${rune.name} level`).toHaveTextContent(
        `Level ${rune.levelRequirement}`,
      )
    }
  })

  it('shows Low, Mid and High bracket labels next to each rune name', () => {
    render(<Runes version="lod" />)

    const expected: Record<string, string> = { low: 'Low', mid: 'Mid', high: 'High' }
    expect(cellForRune('El', 'Rune').querySelector('.rune-bracket')).toHaveTextContent('Low')
    expect(cellForRune('Lem', 'Rune').querySelector('.rune-bracket')).toHaveTextContent('Mid')
    expect(cellForRune('Vex', 'Rune').querySelector('.rune-bracket')).toHaveTextContent('High')
    for (const rune of runes) {
      expect(
        cellForRune(rune.name, 'Rune').querySelector('.rune-bracket'),
        `${rune.name} bracket`,
      ).toHaveTextContent(expected[rune.bracket])
    }
  })

  it('warns against upgrading 2 Ist, 2 Lo, 2 Ber and 2 Jah as a trade-value list footnote', () => {
    render(<Runes version="lod" />)

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Do not upgrade these if you want to trade online',
    })
    const section = heading.closest('section') as HTMLElement
    expect(section).not.toBeNull()
    expect(within(section).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '2 × Ist → Gul',
      '2 × Lo → Sur',
      '2 × Ber → Jah',
      '2 × Jah → Cham',
    ])
    expect(section).toHaveTextContent(/worth more than the rune they cube into/i)
    expect(section).toHaveTextContent(/Cubing them loses value/i)
    expect(section).not.toHaveTextContent('Upgrading these wastes value:')
    expect(section).not.toHaveTextContent('2 × Ist → Gul, 2 × Lo → Sur')
    expect(section).not.toHaveTextContent('2 × Gul')
    expect(section).not.toHaveTextContent('2 × Cham')
  })

  it('derives the wasteful-upgrade list from the rune data', () => {
    render(<Runes version="lod" />)

    const expected = runes.flatMap((rune) =>
      rune.wastefulUpgrade ? [rune.wastefulUpgrade] : [],
    )
    const section = screen
      .getByRole('heading', {
        level: 2,
        name: 'Do not upgrade these if you want to trade online',
      })
      .closest('section') as HTMLElement
    expect(within(section).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      expected,
    )
  })

  it('links the value advice to the diablo2.io rune upgrade recipe list', () => {
    render(<Runes version="lod" />)

    expect(RUNE_UPGRADE_ADVICE_SOURCE.label.trim()).not.toBe('')
    const advice = screen.getByRole('link', { name: 'diablo2.io' })
    expect(advice).toHaveAttribute('href', RUNE_UPGRADE_ADVICE_SOURCE.url)
    expect(advice).toHaveAttribute(
      'href',
      'https://diablo2.io/forums/diablo-2-a-list-of-all-runes-and-their-upgrade-recipes-t494625.html',
    )
    expect(advice.getAttribute('href')).toMatch(/^https:\/\//)
  })

  it('links to the diablo2.io rune list and the Maxroll cube recipes', () => {
    render(<Runes version="lod" />)

    const runeList = screen.getByRole('link', { name: RUNE_LIST_SOURCE.label })
    expect(runeList).toHaveAttribute('href', RUNE_LIST_SOURCE.url)
    expect(runeList.getAttribute('href')).toMatch(/^https?:\/\//)

    const cube = screen.getByRole('link', { name: CUBE_RECIPE_SOURCE.label })
    expect(cube).toHaveAttribute('href', CUBE_RECIPE_SOURCE.url)
    expect(cube.getAttribute('href')).toMatch(/^https?:\/\//)
  })

  it('emphasises runes used by the active version runewords and leaves unused runes plain', () => {
    for (const version of VERSION_IDS) {
      const { unmount } = render(<Runes version={version} />)
      for (const rune of runes) {
        const badge = rowForRune(rune.name).querySelector('.rune-badge')
        expect(badge, `${version} ${rune.name} badge`).not.toBeNull()
        const usedBy = runewordsUsingRune(rune.name, version)
        if (usedBy.length > 0) {
          expect(badge, `${version} ${rune.name} is used`).toHaveClass('rune-badge--used')
        } else {
          expect(badge, `${version} ${rune.name} is unused`).not.toHaveClass(
            'rune-badge--used',
          )
        }
      }
      unmount()
    }

    const { unmount } = render(<Runes version="lod" />)
    for (const unused of ['Io', 'Gul', 'Sur', 'Cham']) {
      expect(rowForRune(unused).querySelector('.rune-badge'), `${unused} plain`).not.toHaveClass(
        'rune-badge--used',
      )
    }
    expect(rowForRune('Tal').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    unmount()

    const d2r = render(<Runes version="d2r" />)
    expect(rowForRune('Io').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    expect(rowForRune('Gul').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    expect(rowForRune('Cham').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    expect(rowForRune('Sur').querySelector('.rune-badge')).not.toHaveClass('rune-badge--used')
    d2r.unmount()

    const pd2 = render(<Runes version="pd2" />)
    expect(rowForRune('Io').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    expect(rowForRune('Gul').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    expect(rowForRune('Cham').querySelector('.rune-badge')).toHaveClass('rune-badge--used')
    expect(rowForRune('Sur').querySelector('.rune-badge')).not.toHaveClass('rune-badge--used')
    pd2.unmount()
  })

  it('explains bold versus plain runes in a legend for the active version', () => {
    for (const version of VERSION_IDS) {
      const { unmount } = render(<Runes version={version} />)
      const legend = screen.getByText(/Bold runes are used by the runewords/)
      expect(legend).toHaveTextContent(/Plain runes are not used by those runewords/)
      expect(legend).toHaveTextContent(/cubing them up is usually the better move/)
      expect(legend).toHaveTextContent(/for the active version/)
      unmount()
    }

    const { unmount } = render(<Runes version="lod" />)
    expect(screen.getByText(/Bold runes are used by the runewords/)).toHaveTextContent('(LoD)')
    unmount()
    render(<Runes version="pd2" />)
    expect(screen.getByText(/Bold runes are used by the runewords/)).toHaveTextContent('(PD2)')
  })

  it('renders Used in as a list of links or a plain no-use line', () => {
    render(<Runes version="d2r-rotw" />)

    const tal = cellForRune('Tal', 'Used in')
    const list = within(tal).getByRole('list')
    const expected = runewordsUsingRune('Tal', 'd2r-rotw')
    expect(within(list).getAllByRole('listitem')).toHaveLength(expected.length)
    for (const word of expected) {
      const item = within(list).getByRole('link', { name: word.name }).closest('li')
      expect(item, `${word.name} used-in item`).not.toBeNull()
      expect(within(list).getByRole('link', { name: word.name })).toHaveAttribute(
        'href',
        `#/d2r-rotw/runewords/${word.id}`,
      )
    }

    const sur = cellForRune('Sur', 'Used in')
    expect(within(sur).queryByRole('list')).not.toBeInTheDocument()
    expect(sur).toHaveTextContent('Not used by the runewords in this guide for this version')
    expect(within(sur).queryAllByRole('link')).toHaveLength(0)
  })

  it('uses only the active version runewords for the Used in column', () => {
    const lod = render(<Runes version="lod" />)
    const talLod = cellForRune('Tal', 'Used in')
    for (const name of ['Stealth', "Ancient's Pledge", 'Spirit', 'Insight']) {
      expect(within(talLod).getByRole('link', { name }), `lod Tal -> ${name}`).toHaveAttribute(
        'href',
        `#/lod/runewords/${runewordsUsingRune('Tal', 'lod').find((word) => word.name === name)?.id}`,
      )
    }
    expect(within(talLod).queryByRole('link', { name: 'Pattern' })).not.toBeInTheDocument()
    expect(cellForRune('Io', 'Used in')).toHaveTextContent(
      'Not used by the runewords in this guide',
    )
    lod.unmount()

    const d2r = render(<Runes version="d2r" />)
    expect(within(cellForRune('Tal', 'Used in')).getByRole('link', { name: 'Pattern' })).toHaveAttribute(
      'href',
      '#/d2r/runewords/pattern',
    )
    expect(cellForRune('Io', 'Used in')).toHaveTextContent('Unbending Will')
    d2r.unmount()

    const pd2 = render(<Runes version="pd2" />)
    const tl = within(cellForRune('Tal', 'Used in')).getByRole('link', { name: 'Pattern' })
    expect(tl).toHaveAttribute('href', '#/pd2/runewords/pattern-pd2')
    expect(document.querySelector('a[href="#/pd2/runewords/pattern"]')).toBeNull()
    const io = cellForRune('Io', 'Used in')
    expect(within(io).getByRole('link', { name: 'Unbending Will' })).toHaveAttribute(
      'href',
      '#/pd2/runewords/unbending-will',
    )
    expect(within(io).getByRole('link', { name: 'Obsession' })).toHaveAttribute(
      'href',
      '#/pd2/runewords/obsession',
    )
    pd2.unmount()
  })

  it('highlights the focused rune row, labels it and scrolls it into view', () => {
    render(<Runes version="lod" focusedRuneId="tal" />)

    expect(screen.getByText('Showing Tal')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Show all runes' })).toHaveAttribute(
      'href',
      '#/lod/runes',
    )
    expect(rowForRune('Tal')).toHaveClass('rune-row--focused')
    expect(rowForRune('Eth')).not.toHaveClass('rune-row--focused')
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: 'center' })
    expect(scrollIntoViewMock.mock.instances[0]).toBe(rowForRune('Tal'))
  })

  it('uses the active version in the focus link and prefix of the focused rune page', () => {
    render(<Runes version="pd2" focusedRuneId="tal" />)

    expect(screen.getByText('Showing Tal')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Show all runes' })).toHaveAttribute(
      'href',
      '#/pd2/runes',
    )
    expect(rowForRune('Tal')).toHaveClass('rune-row--focused')
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: 'center' })
  })

  it('renders the plain page and does not scroll for an unknown focused rune id', () => {
    render(<Runes version="lod" focusedRuneId="not-a-rune" />)

    expect(screen.queryByText(/Showing /)).not.toBeInTheDocument()
    expect(document.querySelector('.rune-row--focused')).toBeNull()
    expect(scrollIntoViewMock).not.toHaveBeenCalled()
  })
})
