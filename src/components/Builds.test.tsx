import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Builds } from './Builds'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Builds overview', () => {
  it('renders the header and a build card linking to the versioned build route', () => {
    render(<Builds version="d2r-rotw" />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Character Planner' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Builds' })).toBeInTheDocument()
    expect(screen.getByText(/Showing 1 of 1 builds for/)).toBeInTheDocument()

    const cardLink = screen.getByRole('link', { name: 'Zealot Paladin' })
    expect(cardLink).toHaveAttribute('href', '#/d2r-rotw/builds/zealot-paladin-sc')
    const card = cardLink.closest('article')
    if (!card) throw new Error('Missing build card')
    expect(within(card).getByText('Paladin')).toBeInTheDocument()
    expect(within(card).getByText('Softcore')).toBeInTheDocument()
    expect(within(card).getByText('melee')).toBeInTheDocument()
  })

  it('uses the active version in build card links', () => {
    render(<Builds version="d2r" />)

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

    fireEvent.click(all)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()

    fireEvent.click(hardcore)
    expect(hardcore).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(screen.getByText('No builds match these filters.')).toBeInTheDocument()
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
      expect(screen.getByText(`No builds are available for ${label} yet.`)).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
      expect(
        screen.queryByRole('group', { name: 'Filter by mode' }),
      ).not.toBeInTheDocument()
      unmount()
    }
  })
})
