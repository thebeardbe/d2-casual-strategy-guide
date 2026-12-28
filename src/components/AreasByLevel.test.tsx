import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { AreasByLevel } from './AreasByLevel'
import { availableActs, ROMAN_NUMERALS } from '../data/acts'
import type { AreaLevelFilter } from '../lib/route'
import type { VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

interface FlatArea {
  area: (typeof availableActs)[number]['areas'][number]
  actNumber: number
}

function allAreas(): FlatArea[] {
  return availableActs.flatMap((act) =>
    act.areas.map((area) => ({ area, actNumber: act.number })),
  )
}

function matchingAreas(filter: AreaLevelFilter): FlatArea[] {
  return allAreas().filter(({ area }) =>
    (area.areaLevels ?? []).some((entry) => {
      const level = entry[filter.difficulty]
      return level >= filter.min && level <= filter.max
    }),
  )
}

function bodyRows() {
  const table = screen.getByRole('table')
  return within(table).getAllByRole('row').slice(1)
}

function areaNamesInTable() {
  return bodyRows().map(
    (row) => row.querySelector('td[data-label="Area"]')?.textContent ?? '',
  )
}

function renderPage(version: VersionId = 'lod', filter?: AreaLevelFilter, onNavigate = vi.fn()) {
  render(<AreasByLevel version={version} filter={filter} onNavigate={onNavigate} />)
  return onNavigate
}

describe('Areas by level page', () => {
  it('renders the heading, filters and every built area in Acts I to V with all difficulty columns', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Areas by level' })).toBeInTheDocument()
    expect(screen.getByLabelText('Difficulty')).toHaveValue('normal')
    expect(screen.getByLabelText('Minimum area level')).toHaveValue('1')
    expect(screen.getByLabelText('Maximum area level')).toHaveValue('99')
    expect(screen.queryByText(/Act V areas are not in the map/)).not.toBeInTheDocument()
    expect(screen.getByRole('article')).not.toHaveTextContent(/codex/i)

    const table = screen.getByRole('table')
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Area', 'Act', 'Normal', 'Nightmare', 'Hell'])

    const rows = bodyRows()
    expect(rows).toHaveLength(allAreas().length)
    expect(screen.getByText(`Showing all ${allAreas().length} areas in Acts I to V.`)).toHaveAttribute(
      'aria-live',
      'polite',
    )

    const byId = new Map(allAreas().map((entry) => [entry.area.id, entry]))
    for (const { area, actNumber } of allAreas()) {
      const link = screen.getByRole('link', { name: area.name })
      expect(link, `${area.id} link`).toHaveAttribute(
        'href',
        `#/lod/act/${actNumber}/${area.id}`,
      )
      const row = link.closest('tr') as HTMLElement
      expect(row).toHaveTextContent(`Act ${ROMAN_NUMERALS[actNumber - 1]}`)
    }

    const town = screen.getByRole('link', { name: 'Town: Rogue Encampment' }).closest('tr') as HTMLElement
    expect(town).toHaveTextContent('No monsters')
    expect(byId.get('rogue-encampment')?.area.areaLevels).toBeUndefined()
  })

  it('filters a normal 26-40 range to matching areas and excludes early Act I and towns', () => {
    const filter: AreaLevelFilter = { difficulty: 'normal', min: 26, max: 40 }
    renderPage('lod', filter)

    const expected = matchingAreas(filter)
    expect(areaNamesInTable()).toHaveLength(expected.length)
    expect(screen.getByText(
      `Showing ${expected.length} areas in Normal from area level 26 to 40.`,
    )).toBeInTheDocument()
    expect(
      within(screen.getByRole('table'))
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Area', 'Act', 'Normal level'])

    const shown = new Set(areaNamesInTable())
    for (const name of [
      'Outer Steppes',
      'Plains of Despair',
      'City of the Damned',
      'River of Flame - Start',
      'River of Flame - End',
      'Chaos Sanctuary',
    ]) {
      expect(shown.has(name), `Normal 26-40 includes ${name}`).toBe(true)
    }
    for (const name of [
      'Town: Rogue Encampment',
      'Blood Moor',
      'Cold Plains',
      'Cathedral',
      'Jail - Level 2',
    ]) {
      expect(shown.has(name), `Normal 26-40 excludes ${name}`).toBe(false)
    }
    expect(shown.has('Secret Cow Level'), 'Cow Level sits at Normal 28').toBe(true)
    for (const name of [
      'Arreat Plateau',
      'Crystalline Passage',
      "Ancient's Way",
      'Arreat Summit',
      'Worldstone Keep - Level 1',
      'Worldstone Keep - Level 2',
    ]) {
      expect(shown.has(name), `Normal 26-40 includes Act V ${name}`).toBe(true)
    }
    expect(shown.has('Worldstone Keep - Level 3'), 'Worldstone Keep L3 is Normal 42').toBe(false)

    const chaos = matchingAreas(filter).find((entry) => entry.area.name === 'Chaos Sanctuary')
    expect(chaos).toBeDefined()
  })

  it('excludes every area without areaLevels from filtered results', () => {
    const filter: AreaLevelFilter = { difficulty: 'normal', min: 1, max: 99 }
    renderPage('lod', filter)

    const withLevels = allAreas().filter(({ area }) => (area.areaLevels ?? []).length > 0)
    expect(areaNamesInTable()).toHaveLength(withLevels.length)
    expect(bodyRows()).toHaveLength(withLevels.length)

    const shown = new Set(areaNamesInTable())
    const towns = allAreas().filter(({ area }) => (area.areaLevels ?? []).length === 0)
    expect(towns.length, 'built acts include towns without levels').toBeGreaterThan(0)
    for (const { area } of towns) {
      expect(shown.has(area.name), `${area.name} is excluded from filtered results`).toBe(false)
    }
  })

  it('shows the empty state inside aria-live when no area matches the range', () => {
    renderPage('pd2', { difficulty: 'hell', min: 99, max: 99 })

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 0 areas in Hell from area level 99 to 99.')).toBeInTheDocument()
    const empty = screen.getByText(/No areas match that level range/)
    expect(empty).toBeInTheDocument()
    expect(empty.closest('[aria-live="polite"]')).not.toBeNull()
  })

  it('navigates to a filtered route when the difficulty or level controls change', () => {
    const onNavigate = renderPage()
    fireEvent.change(screen.getByLabelText('Difficulty'), { target: { value: 'hell' } })
    expect(onNavigate).toHaveBeenLastCalledWith({
      kind: 'areas',
      version: 'lod',
      filter: { difficulty: 'hell', min: 1, max: 99 },
    })

    cleanup()
    renderPage('lod', { difficulty: 'hell', min: 1, max: 99 }, onNavigate)
    fireEvent.change(screen.getByLabelText('Minimum area level'), { target: { value: '26' } })
    expect(onNavigate).toHaveBeenLastCalledWith({
      kind: 'areas',
      version: 'lod',
      filter: { difficulty: 'hell', min: 26, max: 99 },
    })
  })

  it('keeps the active filter values and normalises an inverted min/max from a filtered route', () => {
    const onNavigate = renderPage('d2r', { difficulty: 'nightmare', min: 26, max: 40 })
    expect(screen.getByLabelText('Difficulty')).toHaveValue('nightmare')
    expect(screen.getByLabelText('Minimum area level')).toHaveValue('26')
    expect(screen.getByLabelText('Maximum area level')).toHaveValue('40')

    fireEvent.change(screen.getByLabelText('Maximum area level'), { target: { value: '20' } })
    expect(onNavigate).toHaveBeenLastCalledWith({
      kind: 'areas',
      version: 'd2r',
      filter: { difficulty: 'nightmare', min: 20, max: 20 },
    })

    fireEvent.change(screen.getByLabelText('Minimum area level'), { target: { value: '30' } })
    expect(onNavigate).toHaveBeenLastCalledWith({
      kind: 'areas',
      version: 'd2r',
      filter: { difficulty: 'nightmare', min: 30, max: 40 },
    })
  })

  it('links filtered area rows with the chosen version in the map route', () => {
    renderPage('pd2', { difficulty: 'normal', min: 26, max: 40 })
    const link = screen.getByRole('link', { name: 'Outer Steppes' })
    expect(link).toHaveAttribute('href', '#/pd2/act/4/outer-steppes')
  })

  it('shows Act V area levels in the unfiltered table and links to Act V map entries', () => {
    renderPage()
    const bloody = screen.getByRole('link', { name: 'Bloody Foothills' })
    expect(bloody).toHaveAttribute('href', '#/lod/act/5/bloody-foothills')
    expect(bloody.closest('tr')).toHaveTextContent('24')
    const chamber = screen.getByRole('link', { name: 'Worldstone Chamber' })
    expect(chamber).toHaveAttribute('href', '#/lod/act/5/worldstone-chamber')
    const chamberRow = chamber.closest('tr') as HTMLElement
    expect(chamberRow).toHaveTextContent('Act V')
    expect(chamberRow).toHaveTextContent('43')
    expect(chamberRow).toHaveTextContent('66')
    expect(chamberRow).toHaveTextContent('85')
  })

  it('includes Act V areas in the Hell 67-87 range and matches the derived area list', () => {
    const filter: AreaLevelFilter = { difficulty: 'hell', min: 67, max: 87 }
    renderPage('lod', filter)

    const expected = matchingAreas(filter)
    expect(areaNamesInTable()).toHaveLength(expected.length)
    expect(screen.getByText(`Showing ${expected.length} areas in Hell from area level 67 to 87.`)).toBeInTheDocument()

    const shown = new Set(areaNamesInTable())
    for (const name of [
      'Bloody Foothills',
      'Abaddon',
      'Pit of Acheron',
      'Infernal Pit',
      'Icy Cellar',
      'Arreat Summit',
      'Worldstone Keep - Level 1',
      'Throne of Destruction',
      'Worldstone Chamber',
    ]) {
      expect(shown.has(name), `Hell 67-87 includes Act V ${name}`).toBe(true)
    }
    expect(shown.has('Frozen River'), 'Frozen River is Hell 83 and included').toBe(true)
    expect(shown.has('Blood Moor'), 'Blood Moor is Hell 67 and sits on the lower boundary').toBe(true)
    expect(shown.has('Nihlathak\'s Temple'), 'Nihlathak Temple is Hell 83 and included').toBe(true)
    expect(shown.has('Town: Rogue Encampment'), 'towns have no Hell level').toBe(false)
  })

  it('excludes Act V towns and Uber areas without area levels from filtered results', () => {
    const filter: AreaLevelFilter = { difficulty: 'hell', min: 1, max: 99 }
    renderPage('lod', filter)
    const shown = new Set(areaNamesInTable())
    for (const name of [
      'Town: Harrogath',
      'Ubers: Forgotten Sands',
      "Ubers: Matron's Den",
      'Ubers: Furnace of Pain',
      'Ubers: Tristram',
    ]) {
      expect(shown.has(name), `${name} has no area levels`).toBe(false)
    }
    const withLevels = allAreas().filter(({ area }) => (area.areaLevels ?? []).length > 0)
    expect(bodyRows()).toHaveLength(withLevels.length)
    expect(screen.getByText(`Showing ${withLevels.length} areas in Hell from area level 1 to 99.`)).toBeInTheDocument()
  })
})
