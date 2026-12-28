import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Builds } from './Builds'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Builds overview', () => {
  it('renders a single Builds heading and a build card with tags linking to the build route', () => {
    render(<Builds version="d2r-rotw" />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Character Planner' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Builds' })).not.toBeInTheDocument()
    expect(screen.getByText(/Pick a build and follow it level by level/)).toBeInTheDocument()
    expect(screen.getByText('Showing 1 of 1 builds for D2R · Reign of the Warlock.')).toBeInTheDocument()

    const cardLink = screen.getByRole('link', { name: 'Zealot Paladin' })
    expect(cardLink).toHaveAttribute('href', '#/d2r-rotw/builds/zealot-paladin-sc')
    const card = cardLink.closest('article')
    if (!card) throw new Error('Missing build card')
    expect(within(card).getByText('Paladin')).toBeInTheDocument()
    expect(within(card).getByText('Softcore')).toBeInTheDocument()
    for (const tag of [
      'Melee',
      'Physical damage',
      'Fast attacks',
      'Tanky',
      'Boss killer',
      'Easy to learn',
      'Gear dependent',
      'Solo friendly',
    ]) {
      expect(within(card).getByText(tag), `card tag ${tag}`).toBeInTheDocument()
    }
    expect(within(card).getByText('More details')).toBeInTheDocument()
  })

  it('uses the active version in build card links', () => {
    render(<Builds version="d2r" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toHaveAttribute(
      'href',
      '#/d2r/builds/zealot-paladin-sc',
    )
  })

  it('keeps the card for All and Softcore filters and shows a message for Hardcore', () => {
    render(<Builds version="d2r-rotw" />)

    const all = screen.getByRole('button', { name: 'All' })
    const softcore = screen.getByRole('button', { name: 'Softcore' })
    const hardcore = screen.getByRole('button', { name: 'Hardcore' })
    expect(all).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(softcore)
    expect(softcore).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByText(/Showing 1 of 1 builds/)).toBeInTheDocument()

    fireEvent.click(all)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()

    fireEvent.click(hardcore)
    expect(hardcore).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(screen.getByText('No builds match these filters.')).toBeInTheDocument()
    expect(screen.getByText(/Showing 0 of 1 builds/)).toBeInTheDocument()
  })

  it('omits the class filter while there is only one class', () => {
    render(<Builds version="d2r-rotw" />)

    expect(screen.getByRole('group', { name: 'Filter by mode' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Filter by class' })).not.toBeInTheDocument()
  })

  it('shows the empty state for versions without builds', () => {
    for (const [version, label] of [
      ['lod', 'LoD'],
      ['pd2', 'PD2'],
    ] as const) {
      const { unmount } = render(<Builds version={version} />)
      expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
      expect(screen.getByText(`No builds are available for ${label} yet.`)).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
      expect(
        screen.queryByRole('group', { name: 'Filter by mode' }),
      ).not.toBeInTheDocument()
      unmount()
    }
  })
})
