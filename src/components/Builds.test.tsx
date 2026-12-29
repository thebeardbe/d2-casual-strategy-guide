import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Builds } from './Builds'
import { findBuildById } from '../data/builds'
import { versionLabel } from '../lib/version'

const EXPECTED_TAGS: Record<string, string[]> = {
  'zealot-paladin-sc': [
    'Melee',
    'Physical damage',
    'Fast attacks',
    'Tanky',
    'Boss killer',
    'Easy to learn',
    'Gear dependent',
    'Solo friendly',
  ],
  'trapsin-hc': [
    'Traps',
    'Lightning damage',
    'Ranged',
    'Safe',
    'Crowd control',
    'Hardcore friendly',
    'Gear dependent',
    'Solo friendly',
  ],
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Builds overview', () => {
  it('renders a single Builds heading and both build cards with tags linking to their build routes', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<Builds version={version} />)

      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
      expect(
        screen.queryByRole('heading', { name: 'Character Planner' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { level: 2, name: 'Builds' })).not.toBeInTheDocument()
      expect(screen.getByText(/Pick a build and follow it level by level/)).toBeInTheDocument()
      expect(
        screen.getByText(`Showing 2 of 2 builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()

      const cards: Array<{
        id: string
        name: string
        classLabel: string
        modeLabel: string
      }> = [
        {
          id: 'zealot-paladin-sc',
          name: 'Zealot Paladin',
          classLabel: 'Paladin',
          modeLabel: 'Softcore',
        },
        {
          id: 'trapsin-hc',
          name: 'Trap Assassin',
          classLabel: 'Assassin',
          modeLabel: 'Hardcore',
        },
      ]
      for (const expected of cards) {
        const build = findBuildById(expected.id)
        if (!build) throw new Error(`Missing build ${expected.id}`)
        const cardLink = screen.getByRole('link', { name: expected.name })
        expect(cardLink).toHaveAttribute(
          'href',
          `#/${version}/builds/${expected.id}`,
        )
        const card = cardLink.closest('article')
        if (!card) throw new Error(`Missing build card ${expected.name}`)
        expect(within(card).getByText(expected.classLabel)).toBeInTheDocument()
        expect(within(card).getByText(expected.modeLabel)).toBeInTheDocument()
        expect(build.playstyleTags).toEqual(EXPECTED_TAGS[expected.id])
        for (const tag of build.playstyleTags) {
          expect(within(card).getByText(tag), `${expected.name} tag ${tag}`).toBeInTheDocument()
        }
        expect(within(card).getByText('More details')).toBeInTheDocument()
      }

      unmount()
      cleanup()
    }
  })

  it('uses the active version in both build card links for D2R', () => {
    render(<Builds version="d2r" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toHaveAttribute(
      'href',
      '#/d2r/builds/zealot-paladin-sc',
    )
    expect(screen.getByRole('link', { name: 'Trap Assassin' })).toHaveAttribute(
      'href',
      '#/d2r/builds/trapsin-hc',
    )
  })

  it('filters All, Softcore and Hardcore builds correctly', () => {
    render(<Builds version="d2r-rotw" />)

    const all = screen.getByRole('button', { name: 'All' })
    const softcore = screen.getByRole('button', { name: 'Softcore' })
    const hardcore = screen.getByRole('button', { name: 'Hardcore' })
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText('Showing 2 of 2 builds for D2R · Reign of the Warlock.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trap Assassin' })).toBeInTheDocument()

    fireEvent.click(softcore)
    expect(softcore).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Trap Assassin' })).not.toBeInTheDocument()
    expect(screen.getByText(/Showing 1 of 2 builds/)).toBeInTheDocument()

    fireEvent.click(hardcore)
    expect(hardcore).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Trap Assassin' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(screen.getByText(/Showing 1 of 2 builds/)).toBeInTheDocument()

    fireEvent.click(all)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trap Assassin' })).toBeInTheDocument()
  })

  it('shows the class filter for two classes and filters Paladin and Assassin builds', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<Builds version={version} />)

      const classFilter = screen.getByRole('group', { name: 'Filter by class' })
      expect(classFilter).toBeInTheDocument()
      const allClasses = within(classFilter).getByRole('button', { name: 'All classes' })
      const paladin = within(classFilter).getByRole('button', { name: 'Paladin' })
      const assassin = within(classFilter).getByRole('button', { name: 'Assassin' })
      expect(allClasses).toHaveAttribute('aria-pressed', 'true')

      fireEvent.click(assassin)
      expect(assassin).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByRole('link', { name: 'Trap Assassin' })).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
      expect(
        screen.getByText(`Showing 1 of 2 builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()

      fireEvent.click(paladin)
      expect(paladin).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Trap Assassin' })).not.toBeInTheDocument()
      expect(
        screen.getByText(`Showing 1 of 2 builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()

      fireEvent.click(allClasses)
      expect(allClasses).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByRole('link', { name: 'Zealot Paladin' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Trap Assassin' })).toBeInTheDocument()

      unmount()
      cleanup()
    }
  })

  it('shows the empty filtered state when mode and class filters do not overlap', () => {
    render(<Builds version="d2r-rotw" />)

    fireEvent.click(screen.getByRole('button', { name: 'Softcore' }))
    fireEvent.click(screen.getByRole('button', { name: 'Assassin' }))

    expect(screen.getByText('No builds match these filters.')).toBeInTheDocument()
    expect(screen.getByText(/Showing 0 of 2 builds/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Trap Assassin' })).not.toBeInTheDocument()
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
      expect(screen.queryByRole('link', { name: 'Trap Assassin' })).not.toBeInTheDocument()
      expect(
        screen.queryByRole('group', { name: 'Filter by mode' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('group', { name: 'Filter by class' }),
      ).not.toBeInTheDocument()
      unmount()
    }
  })
})
