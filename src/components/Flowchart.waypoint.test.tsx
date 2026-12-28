import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Flowchart } from './Flowchart'
import { App } from '../App'
import { act1 } from '../data/act1'
import { act5 } from '../data/act5'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function nodeByName(name: string) {
  return screen.getByRole('button', { name: new RegExp(escapeRegExp(name)) })
}

function resetHash() {
  window.history.replaceState(null, '', '/')
}

function loadAppAt(hash: string) {
  window.location.hash = hash
  return render(<App />)
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Flowchart waypoint markers', () => {
  it('renders the waypoint badge exactly on the areas that have a waypoint', () => {
    render(<Flowchart act={act1} onSelect={() => {}} />)

    for (const area of act1.areas) {
      const node = nodeByName(area.name)
      const badge = node.querySelector('.node__waypoint')
      if (area.waypoint) {
        expect(badge, `${area.id} shows a waypoint badge`).not.toBeNull()
        expect(badge!.querySelector('.node__waypoint-glyph')).toHaveTextContent('W')
      } else {
        expect(badge, `${area.id} has no waypoint badge`).toBeNull()
      }
    }
  })

  it('renders the waypoint badge on Rogue Encampment and not on Blood Moor', () => {
    render(<Flowchart act={act1} onSelect={() => {}} />)

    expect(nodeByName('Town: Rogue Encampment').querySelector('.node__waypoint')).not.toBeNull()
    expect(nodeByName('Blood Moor').querySelector('.node__waypoint')).toBeNull()
  })

  it('includes "waypoint" in the accessible name only for waypoint areas', () => {
    render(<Flowchart act={act1} onSelect={() => {}} />)

    for (const area of act1.areas) {
      const node = nodeByName(area.name)
      if (area.waypoint) {
        expect(node.getAttribute('aria-label'), `${area.id} aria-label`).toContain('waypoint')
      } else {
        expect(node.getAttribute('aria-label'), `${area.id} aria-label`).not.toContain('waypoint')
      }
    }
  })

  it('shows the Waypoint legend entry with its title and badge swatch in full mode', () => {
    const { container } = render(<Flowchart act={act1} onSelect={() => {}} />)

    const legend = container.querySelector('.legend')
    expect(legend).not.toBeNull()

    const item = screen.getByTitle('Waypoint (checkpoint)')
    expect(legend!.contains(item)).toBe(true)
    expect(item).toHaveClass('legend__item--waypoint')
    expect(item).toHaveTextContent('Waypoint')

    const swatch = item.querySelector('.legend__waypoint')
    expect(swatch).not.toBeNull()
    expect(swatch).toHaveTextContent('W')
    expect(swatch).toHaveAttribute('aria-hidden', 'true')
  })

  it('omits the legend but keeps the node badges in the compact detail chart', () => {
    const { container } = render(
      <Flowchart act={act1} selectedId="jail-2" onSelect={() => {}} compact />,
    )

    expect(container.querySelector('.legend')).toBeNull()
    expect(screen.queryByTitle('Waypoint (checkpoint)')).toBeNull()
    expect(container.querySelector('.legend__waypoint')).toBeNull()

    // The compact chart still marks which nodes have waypoints.
    expect(nodeByName('Jail - Level 1').querySelector('.node__waypoint')).not.toBeNull()
    expect(nodeByName('Blood Moor').querySelector('.node__waypoint')).toBeNull()
  })
})

describe('Flowchart waypoint markers when switching acts', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    window.localStorage.clear()
    resetHash()
  })

  it('renders the Act V waypoints and not Nihlathak\'s Temple after switching from Act I', () => {
    loadAppAt('#/lod/act/1')
    expect(screen.getByRole('group', { name: 'Act I map chart' })).toBeInTheDocument()

    const nav = screen.getByRole('navigation', { name: 'Acts' })
    fireEvent.click(within(nav).getByRole('button', { name: 'Act V' }))

    expect(screen.getByRole('group', { name: 'Act V map chart' })).toBeInTheDocument()

    for (const area of act5.areas) {
      const badge = nodeByName(area.name).querySelector('.node__waypoint')
      if (area.waypoint) {
        expect(badge, `${area.id} shows a waypoint badge in Act V`).not.toBeNull()
      } else {
        expect(badge, `${area.id} has no waypoint badge in Act V`).toBeNull()
      }
    }

    expect(nodeByName('Town: Harrogath').querySelector('.node__waypoint')).not.toBeNull()
    expect(nodeByName('Halls of Pain').querySelector('.node__waypoint')).not.toBeNull()
    expect(nodeByName('Worldstone Keep - Level 2').querySelector('.node__waypoint')).not.toBeNull()
    expect(nodeByName("Nihlathak's Temple").querySelector('.node__waypoint')).toBeNull()
    expect(nodeByName('Halls of Vaught').querySelector('.node__waypoint')).toBeNull()
  })
})
