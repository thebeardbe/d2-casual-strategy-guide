import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Builds } from './Builds'
import { findBuildById } from '../data/builds'
import { versionLabel } from '../lib/version'

interface ExpectedBuild {
  id: string
  name: string
  classLabel: string
  modeLabel: 'Softcore' | 'Hardcore'
  tags: string[]
}

const EXPECTED_BUILDS: ExpectedBuild[] = [
  {
    id: 'javazon-sc',
    name: 'Lightning Fury Javazon',
    classLabel: 'Amazon',
    modeLabel: 'Softcore',
    tags: [
      'Lightning damage',
      'Ranged',
      'Javelins',
      'Pack clearer',
      'Boss killer',
      'Fast farmer',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'trapsin-sc',
    name: 'Trap Assassin',
    classLabel: 'Assassin',
    modeLabel: 'Softcore',
    tags: [
      'Traps',
      'Lightning damage',
      'Ranged',
      'Crowd control',
      'Softcore friendly',
      'Strong farmer',
      'Gear friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'trapsin-hc',
    name: 'Trap Assassin',
    classLabel: 'Assassin',
    modeLabel: 'Hardcore',
    tags: [
      'Traps',
      'Lightning damage',
      'Ranged',
      'Safe',
      'Crowd control',
      'Hardcore friendly',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'warcry-barbarian-sc',
    name: 'Warcry Singer Barbarian',
    classLabel: 'Barbarian',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Physical damage',
      'Area stun',
      'Crowd control',
      'Party buffs',
      'Cheap gear',
      'Softcore friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'wind-druid-sc',
    name: 'Wind Druid',
    classLabel: 'Druid',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Physical and cold damage',
      'Area damage',
      'Packs',
      'Safe with summons',
      'Easy to learn',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'summon-necromancer-sc',
    name: 'Summon Necromancer',
    classLabel: 'Necromancer',
    modeLabel: 'Softcore',
    tags: [
      'Summons',
      'Physical and fire damage',
      'Crowd control',
      'Safe starter',
      'Gear friendly',
      'Mercenary reliant',
      'Hell farmer',
      'Solo friendly',
    ],
  },
  {
    id: 'zealot-paladin-sc',
    name: 'Zealot Paladin',
    classLabel: 'Paladin',
    modeLabel: 'Softcore',
    tags: [
      'Melee',
      'Physical damage',
      'Fast attacks',
      'Tanky',
      'Boss killer',
      'Easy to learn',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'blizzard-sorceress-sc',
    name: 'Blizzard Sorceress',
    classLabel: 'Sorceress',
    modeLabel: 'Softcore',
    tags: [
      'Cold caster',
      'Blizzard',
      'Area damage',
      'Boss killer',
      'Gear friendly',
      'Magic find',
      'Softcore friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'abyss-warlock-sc',
    name: 'Abyss Warlock',
    classLabel: 'Warlock',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Magic damage',
      'Ranged',
      'Area damage',
      'Boss killer',
      'Crowd control',
      'Gear friendly',
      'Softcore friendly',
    ],
  },
]

const D2R_BUILDS = EXPECTED_BUILDS.filter((build) => build.id !== 'abyss-warlock-sc')

function buildsForTestVersion(version: 'd2r' | 'd2r-rotw'): ExpectedBuild[] {
  return version === 'd2r' ? D2R_BUILDS : EXPECTED_BUILDS
}

function buildCardLinks() {
  return screen.queryAllByRole('link').filter((link) => {
    const href = link.getAttribute('href') ?? ''
    return /^#\/(?:d2r|d2r-rotw)\/builds\/[a-z0-9-]+$/.test(href)
  })
}

function requireCardLink(version: 'd2r' | 'd2r-rotw', expected: ExpectedBuild) {
  const href = `#/${version}/builds/${expected.id}`
  const links = screen
    .getAllByRole('link', { name: expected.name })
    .filter((link) => link.getAttribute('href') === href)
  expect(links, `${version} ${expected.id} card link`).toHaveLength(1)
  return links[0]
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Builds overview', () => {
  it('renders a single Builds heading and all build cards with tags linking to their build routes', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<Builds version={version} />)
      const expectedBuilds = buildsForTestVersion(version)
      const count = expectedBuilds.length

      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      expect(screen.getByRole('heading', { level: 1, name: 'Builds' })).toBeInTheDocument()
      expect(
        screen.queryByRole('heading', { name: 'Character Planner' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { level: 2, name: 'Builds' })).not.toBeInTheDocument()
      expect(screen.getByText(/Pick a build and follow it level by level/)).toBeInTheDocument()
      expect(
        screen.getByText(`Showing ${count} of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(count)

      for (const expected of expectedBuilds) {
        const build = findBuildById(expected.id)
        if (!build) throw new Error(`Missing build ${expected.id}`)
        const cardLink = requireCardLink(version, expected)
        const card = cardLink.closest('article')
        if (!card) throw new Error(`Missing build card ${expected.name}`)
        expect(within(card).getByText(expected.classLabel)).toBeInTheDocument()
        expect(within(card).getByText(expected.modeLabel)).toBeInTheDocument()
        expect(build.playstyleTags, `${expected.id} tags`).toEqual(expected.tags)
        for (const tag of build.playstyleTags) {
          expect(within(card).getByText(tag), `${expected.name} tag ${tag}`).toBeInTheDocument()
        }
        expect(within(card).getByText('More details')).toBeInTheDocument()
      }

      if (version === 'd2r') {
        expect(
          document.querySelector('a[href="#/d2r/builds/abyss-warlock-sc"]'),
          'D2R excludes the Warlock build',
        ).toBeNull()
      } else {
        expect(
          document.querySelector('a[href="#/d2r-rotw/builds/abyss-warlock-sc"]'),
          'RotW includes the Warlock build',
        ).not.toBeNull()
      }

      unmount()
      cleanup()
    }
  })

  it('uses the active version in every build card link', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<Builds version={version} />)
      for (const expected of buildsForTestVersion(version)) {
        expect(requireCardLink(version, expected)).toHaveAttribute(
          'href',
          `#/${version}/builds/${expected.id}`,
        )
      }
      unmount()
      cleanup()
    }
  })

  it('filters All, Softcore and Hardcore builds correctly for both D2R versions', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<Builds version={version} />)
      const expectedBuilds = buildsForTestVersion(version)
      const count = expectedBuilds.length
      const softcoreIds = expectedBuilds
        .filter((build) => build.modeLabel === 'Softcore')
        .map((build) => build.id)

      const all = screen.getByRole('button', { name: 'All' })
      const softcore = screen.getByRole('button', { name: 'Softcore' })
      const hardcore = screen.getByRole('button', { name: 'Hardcore' })
      expect(all).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing ${count} of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(count)

      fireEvent.click(softcore)
      expect(softcore).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(
          `Showing ${softcoreIds.length} of ${count} builds for ${versionLabel(version)}.`,
        ),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(softcoreIds.length)
      for (const id of softcoreIds) {
        expect(
          document.querySelector(`a[href="#/${version}/builds/${id}"]`),
          `${version} softcore ${id}`,
        ).not.toBeNull()
      }
      expect(
        document.querySelector(`a[href="#/${version}/builds/trapsin-hc"]`),
        `${version} softcore excludes trapsin-hc`,
      ).toBeNull()

      fireEvent.click(hardcore)
      expect(hardcore).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing 1 of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(1)
      expect(
        document.querySelector(`a[href="#/${version}/builds/trapsin-hc"]`),
        `${version} hardcore trapsin-hc`,
      ).not.toBeNull()
      expect(
        screen.getAllByRole('link', { name: 'Trap Assassin' }),
        `${version} hardcore only lists one Trap Assassin`,
      ).toHaveLength(1)
      for (const id of softcoreIds) {
        expect(
          document.querySelector(`a[href="#/${version}/builds/${id}"]`),
          `${version} hardcore excludes ${id}`,
        ).toBeNull()
      }

      fireEvent.click(all)
      expect(all).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing ${count} of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(count)

      unmount()
      cleanup()
    }
  })

  it('shows the class filter for all eight classes and filters Assassin, Paladin and Warlock builds', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(<Builds version={version} />)
      const expectedBuilds = buildsForTestVersion(version)
      const count = expectedBuilds.length
      const expectedClasses =
        version === 'd2r-rotw'
          ? [
              'All classes',
              'Amazon',
              'Assassin',
              'Barbarian',
              'Druid',
              'Necromancer',
              'Paladin',
              'Sorceress',
              'Warlock',
            ]
          : [
              'All classes',
              'Amazon',
              'Assassin',
              'Barbarian',
              'Druid',
              'Necromancer',
              'Paladin',
              'Sorceress',
            ]

      const classFilter = screen.getByRole('group', { name: 'Filter by class' })
      expect(classFilter).toBeInTheDocument()
      expect(
        within(classFilter)
          .getAllByRole('button')
          .map((button) => button.textContent),
      ).toEqual(expectedClasses)
      const allClasses = within(classFilter).getByRole('button', { name: 'All classes' })
      const assassin = within(classFilter).getByRole('button', { name: 'Assassin' })
      const paladin = within(classFilter).getByRole('button', { name: 'Paladin' })
      expect(allClasses).toHaveAttribute('aria-pressed', 'true')

      fireEvent.click(assassin)
      expect(assassin).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing 2 of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(2)
      expect(
        document.querySelector(`a[href="#/${version}/builds/trapsin-sc"]`),
        `${version} softcore Assassin`,
      ).not.toBeNull()
      expect(
        document.querySelector(`a[href="#/${version}/builds/trapsin-hc"]`),
        `${version} hardcore Assassin`,
      ).not.toBeNull()
      expect(
        document.querySelector(`a[href="#/${version}/builds/zealot-paladin-sc"]`),
        `${version} Assassin filter excludes Paladin`,
      ).toBeNull()

      fireEvent.click(paladin)
      expect(paladin).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing 1 of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(1)
      expect(
        document.querySelector(`a[href="#/${version}/builds/zealot-paladin-sc"]`),
        `${version} Paladin build`,
      ).not.toBeNull()
      expect(
        document.querySelector(`a[href="#/${version}/builds/trapsin-sc"]`),
        `${version} Paladin filter excludes Assassin`,
      ).toBeNull()

      if (version === 'd2r-rotw') {
        const warlock = within(classFilter).getByRole('button', { name: 'Warlock' })
        fireEvent.click(warlock)
        expect(warlock).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText('Showing 1 of 9 builds for D2R · Reign of the Warlock.')).toBeInTheDocument()
        expect(buildCardLinks()).toHaveLength(1)
        expect(
          document.querySelector('a[href="#/d2r-rotw/builds/abyss-warlock-sc"]'),
          'Warlock build',
        ).not.toBeNull()
      } else {
        expect(
          within(classFilter).queryByRole('button', { name: 'Warlock' }),
          'D2R class filter excludes Warlock',
        ).not.toBeInTheDocument()
      }

      fireEvent.click(allClasses)
      expect(allClasses).toHaveAttribute('aria-pressed', 'true')
      expect(buildCardLinks()).toHaveLength(count)

      unmount()
      cleanup()
    }
  })

  it('shows the empty filtered state when mode and class filters do not overlap', () => {
    render(<Builds version="d2r-rotw" />)

    fireEvent.click(screen.getByRole('button', { name: 'Hardcore' }))
    fireEvent.click(screen.getByRole('button', { name: 'Paladin' }))

    expect(screen.getByText('No builds match these filters.')).toBeInTheDocument()
    expect(screen.getByText(/Showing 0 of 9 builds/)).toBeInTheDocument()
    expect(buildCardLinks()).toHaveLength(0)
    expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Trap Assassin' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Assassin' }))
    expect(screen.getByText(/Showing 1 of 9 builds/)).toBeInTheDocument()
    expect(buildCardLinks()).toHaveLength(1)
    expect(
      document.querySelector('a[href="#/d2r-rotw/builds/trapsin-hc"]'),
      'Hardcore Assassin build shown',
    ).not.toBeNull()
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
