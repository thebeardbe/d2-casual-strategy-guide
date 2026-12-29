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
    id: 'charged-strike-javazon-sc',
    name: 'Charged Strike Javazon',
    classLabel: 'Amazon',
    modeLabel: 'Softcore',
    tags: [
      'Lightning damage',
      'Ranged',
      'Javelins',
      'Boss killer',
      'Pack clearer',
      'Ubers capable',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'elemental-bowazon-sc',
    name: 'Elemental Bowazon',
    classLabel: 'Amazon',
    modeLabel: 'Softcore',
    tags: [
      'Cold and fire bow damage',
      'Ranged',
      'Freezing Arrow',
      'Immolation Arrow',
      'Bow skills',
      'Attack speed',
      'Pierce',
      'Mana hungry',
      'Glass cannon',
      'Cheap runewords',
      'Solo friendly',
    ],
  },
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
    id: 'bowazon-sc',
    name: 'Physical Bowazon',
    classLabel: 'Amazon',
    modeLabel: 'Softcore',
    tags: [
      'Physical bow damage',
      'Ranged',
      'Strafe',
      'Guided Arrow',
      'Attack rating hungry',
      'Glass cannon',
      'Runeword friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'blade-assassin-sc',
    name: 'Blade Assassin',
    classLabel: 'Assassin',
    modeLabel: 'Softcore',
    tags: [
      'Blade skills',
      'Physical damage',
      'Melee and ranged',
      'Death Sentry',
      'Crowd control',
      'Softcore friendly',
      'Gear friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'kicksin-assassin-sc',
    name: 'Kicksin Assassin',
    classLabel: 'Assassin',
    modeLabel: 'Softcore',
    tags: [
      'Kicks',
      'Physical damage',
      'Melee',
      'Crushing Blow',
      'Crowd control',
      'Softcore friendly',
      'Boss killer',
      'Solo friendly',
    ],
  },
  {
    id: 'martial-arts-assassin-sc',
    name: 'Martial Arts Assassin',
    classLabel: 'Assassin',
    modeLabel: 'Softcore',
    tags: [
      'Martial Arts',
      'Elemental damage',
      'Melee',
      'Charge up combos',
      'Crowd control',
      'Softcore friendly',
      'Claw user',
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
    id: 'frenzy-barbarian-sc',
    name: 'Frenzy Barbarian',
    classLabel: 'Barbarian',
    modeLabel: 'Softcore',
    tags: [
      'Melee',
      'Physical damage',
      'Dual wield',
      'Frenzy stacks',
      'Weapon dependent',
      'Party buffs',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'throw-barbarian-sc',
    name: 'Throw Barbarian',
    classLabel: 'Barbarian',
    modeLabel: 'Softcore',
    tags: [
      'Ranged',
      'Physical damage',
      'Double Throw',
      'Weapon dependent',
      'Party buffs',
      'Gear dependent',
      'Solo friendly',
      'Boss killer',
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
    id: 'whirlwind-barbarian-sc',
    name: 'Whirlwind Barbarian',
    classLabel: 'Barbarian',
    modeLabel: 'Softcore',
    tags: [
      'Melee',
      'Physical damage',
      'Spin to win',
      'Weapon dependent',
      'Party buffs',
      'Crowd control',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'fire-druid-sc',
    name: 'Fire Druid',
    classLabel: 'Druid',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Fire damage',
      'Area damage',
      'Packs',
      'Summons',
      'No respec needed',
      'Gear dependent',
      'Solo friendly',
    ],
  },
  {
    id: 'fury-druid-sc',
    name: 'Fury Druid',
    classLabel: 'Druid',
    modeLabel: 'Softcore',
    tags: [
      'Melee',
      'Shapeshifting',
      'Physical damage',
      'Two handed weapons',
      'Crushing blow',
      'No respec needed',
      'Gear friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'summon-druid-sc',
    name: 'Summon Druid',
    classLabel: 'Druid',
    modeLabel: 'Softcore',
    tags: [
      'Summons',
      'Physical damage',
      'Pet army',
      'Crowd control',
      'Beginner friendly',
      'Gear friendly',
      'Hell farmer',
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
    id: 'bone-necromancer-sc',
    name: 'Bone Necromancer',
    classLabel: 'Necromancer',
    modeLabel: 'Softcore',
    tags: [
      'Bone caster',
      'Magic damage',
      'Corpse Explosion',
      'Bone Prison control',
      'One-point curses',
      'Gear dependent',
      'Hell farmer',
      'Softcore friendly',
    ],
  },
  {
    id: 'mage-summon-necromancer-sc',
    name: 'Mage Summon Necromancer',
    classLabel: 'Necromancer',
    modeLabel: 'Softcore',
    tags: [
      'Summons',
      'Elemental damage',
      'Ranged army',
      'Lower Resist',
      'No respec needed',
      'Gear friendly',
      'Mercenary reliant',
      'Solo friendly',
    ],
  },
  {
    id: 'poison-nova-necromancer-sc',
    name: 'Poison Nova Necromancer',
    classLabel: 'Necromancer',
    modeLabel: 'Softcore',
    tags: [
      'Poison caster',
      'Area damage',
      'Corpse Explosion',
      'Curses',
      'Summons as utility',
      'Gear dependent',
      'Slower bosses',
      'Hell farmer',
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
    id: 'fist-of-heavens-paladin-sc',
    name: 'Fist of Heavens Paladin',
    classLabel: 'Paladin',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Lightning damage',
      'Area clear',
      'Undead and demon killer',
      'Tanky',
      'Solo friendly',
      'Gear friendly',
      'Strong farmer',
      'Easy to learn',
    ],
  },
  {
    id: 'hammerdin-paladin-sc',
    name: 'Hammerdin Paladin',
    classLabel: 'Paladin',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Magic damage',
      'Area damage',
      'Tanky',
      'Solo friendly',
      'Easy to learn',
      'Gear friendly',
      'Strong farmer',
      'Boss killer',
    ],
  },
  {
    id: 'smiter-paladin-sc',
    name: 'Smiter Paladin',
    classLabel: 'Paladin',
    modeLabel: 'Softcore',
    tags: [
      'Melee',
      'Physical damage',
      'Single target',
      'Boss killer',
      'Uber killer',
      'Tanky',
      'Solo friendly',
      'Gear friendly',
      'Easy to learn',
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
    id: 'lightning-sorceress-sc',
    name: 'Lightning Sorceress',
    classLabel: 'Sorceress',
    modeLabel: 'Softcore',
    tags: [
      'Lightning caster',
      'Ranged',
      'High damage',
      'Teleport mobility',
      'Static Field',
      'Boss killer',
      'Gear friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'meteorb-sorceress-sc',
    name: 'Meteorb Sorceress',
    classLabel: 'Sorceress',
    modeLabel: 'Softcore',
    tags: [
      'Two-element caster',
      'Frozen Orb',
      'Meteor',
      'Area damage',
      'Teleport mobility',
      'Magic find',
      'Gear friendly',
      'Solo friendly',
    ],
  },
  {
    id: 'nova-sorceress-sc',
    name: 'Nova Sorceress',
    classLabel: 'Sorceress',
    modeLabel: 'Softcore',
    tags: [
      'Lightning caster',
      'Close-range area damage',
      'Teleport mobility',
      'Static Field',
      'Energy Shield endgame',
      'Boss killer',
      'Gear friendly',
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
  {
    id: 'blood-boil-warlock-sc',
    name: 'Blood Boil Warlock',
    classLabel: 'Warlock',
    modeLabel: 'Softcore',
    tags: [
      'Caster',
      'Summoner hybrid',
      'Fire damage',
      'Physical damage',
      'Area damage',
      'Ranged',
      'Demon army',
      'Gear friendly',
      'Softcore friendly',
    ],
  },
  {
    id: 'echoing-strike-warlock-sc',
    name: 'Echoing Strike Warlock',
    classLabel: 'Warlock',
    modeLabel: 'Softcore',
    tags: [
      'Melee hybrid',
      'Physical damage',
      'Magic damage',
      'Faster Cast Rate',
      'Ethereal weapons',
      'Life leech',
      'Demon tank',
      'Gear friendly',
      'Softcore friendly',
    ],
  },
  {
    id: 'summoner-warlock-sc',
    name: 'Summoner Warlock',
    classLabel: 'Warlock',
    modeLabel: 'Softcore',
    tags: [
      'Summoner',
      'Physical damage',
      'Demons',
      'Minion army',
      'Fire splash',
      'Boss killer',
      'Gear friendly',
      'Softcore friendly',
    ],
  },
]

const WARLOCK_BUILD_IDS = new Set([
  'abyss-warlock-sc',
  'blood-boil-warlock-sc',
  'echoing-strike-warlock-sc',
  'summoner-warlock-sc',
])
const D2R_BUILDS = EXPECTED_BUILDS.filter((build) => !WARLOCK_BUILD_IDS.has(build.id))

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

      for (const id of WARLOCK_BUILD_IDS) {
        if (version === 'd2r') {
          expect(
            document.querySelector(`a[href="#/d2r/builds/${id}"]`),
            `D2R excludes ${id}`,
          ).toBeNull()
        } else {
          expect(
            document.querySelector(`a[href="#/d2r-rotw/builds/${id}"]`),
            `RotW includes ${id}`,
          ).not.toBeNull()
        }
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

      expect(count, `${version} total builds`).toBe(version === 'd2r' ? 29 : 33)
      expect(softcoreIds, `${version} softcore builds`).toHaveLength(version === 'd2r' ? 28 : 32)
      expect(expectedBuilds.filter((build) => build.modeLabel === 'Hardcore')).toHaveLength(1)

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

  it('shows the class filter for all eight classes with per-class counts and filters every class', () => {
    const expectedClassCounts: Record<string, number> = {
      Amazon: 4,
      Assassin: 5,
      Barbarian: 4,
      Druid: 4,
      Necromancer: 4,
      Paladin: 4,
      Sorceress: 4,
      Warlock: 4,
    }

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
      expect(allClasses).toHaveAttribute('aria-pressed', 'true')

      for (const classLabel of expectedClasses.slice(1)) {
        const classBuilds = expectedBuilds.filter((build) => build.classLabel === classLabel)
        expect(classBuilds, `${version} ${classLabel} builds`).toHaveLength(
          expectedClassCounts[classLabel],
        )
        const chip = within(classFilter).getByRole('button', { name: classLabel })
        fireEvent.click(chip)
        expect(chip, `${version} ${classLabel} chip`).toHaveAttribute('aria-pressed', 'true')
        expect(
          screen.getByText(
            `Showing ${expectedClassCounts[classLabel]} of ${count} builds for ${versionLabel(version)}.`,
          ),
          `${version} ${classLabel} filtered count`,
        ).toBeInTheDocument()
        expect(buildCardLinks()).toHaveLength(expectedClassCounts[classLabel])
        for (const build of classBuilds) {
          expect(
            document.querySelector(`a[href="#/${version}/builds/${build.id}"]`),
            `${version} ${classLabel} includes ${build.id}`,
          ).not.toBeNull()
        }
        for (const build of expectedBuilds.filter((entry) => entry.classLabel !== classLabel)) {
          expect(
            document.querySelector(`a[href="#/${version}/builds/${build.id}"]`),
            `${version} ${classLabel} excludes ${build.id}`,
          ).toBeNull()
        }
      }

      const assassin = within(classFilter).getByRole('button', { name: 'Assassin' })
      fireEvent.click(assassin)
      expect(assassin).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing 5 of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(5)
      for (const id of [
        'blade-assassin-sc',
        'kicksin-assassin-sc',
        'martial-arts-assassin-sc',
        'trapsin-sc',
        'trapsin-hc',
      ]) {
        expect(
          document.querySelector(`a[href="#/${version}/builds/${id}"]`),
          `${version} Assassin includes ${id}`,
        ).not.toBeNull()
      }
      expect(
        document.querySelector(`a[href="#/${version}/builds/zealot-paladin-sc"]`),
        `${version} Assassin filter excludes Paladin`,
      ).toBeNull()

      const paladin = within(classFilter).getByRole('button', { name: 'Paladin' })
      fireEvent.click(paladin)
      expect(paladin).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByText(`Showing 4 of ${count} builds for ${versionLabel(version)}.`),
      ).toBeInTheDocument()
      expect(buildCardLinks()).toHaveLength(4)
      for (const id of [
        'fist-of-heavens-paladin-sc',
        'hammerdin-paladin-sc',
        'smiter-paladin-sc',
        'zealot-paladin-sc',
      ]) {
        expect(
          document.querySelector(`a[href="#/${version}/builds/${id}"]`),
          `${version} Paladin includes ${id}`,
        ).not.toBeNull()
      }
      expect(
        document.querySelector(`a[href="#/${version}/builds/trapsin-sc"]`),
        `${version} Paladin filter excludes Assassin`,
      ).toBeNull()

      if (version === 'd2r-rotw') {
        const warlock = within(classFilter).getByRole('button', { name: 'Warlock' })
        fireEvent.click(warlock)
        expect(warlock).toHaveAttribute('aria-pressed', 'true')
        expect(
          screen.getByText('Showing 4 of 33 builds for D2R · Reign of the Warlock.'),
        ).toBeInTheDocument()
        expect(buildCardLinks()).toHaveLength(4)
        for (const id of [
          'abyss-warlock-sc',
          'blood-boil-warlock-sc',
          'echoing-strike-warlock-sc',
          'summoner-warlock-sc',
        ]) {
          expect(
            document.querySelector(`a[href="#/d2r-rotw/builds/${id}"]`),
            `RotW Warlock includes ${id}`,
          ).not.toBeNull()
        }
      } else {
        expect(
          within(classFilter).queryByRole('button', { name: 'Warlock' }),
          'D2R class filter excludes Warlock',
        ).not.toBeInTheDocument()
        for (const id of [
          'abyss-warlock-sc',
          'blood-boil-warlock-sc',
          'echoing-strike-warlock-sc',
          'summoner-warlock-sc',
        ]) {
          expect(
            document.querySelector(`a[href="#/d2r/builds/${id}"]`),
            `D2R excludes ${id}`,
          ).toBeNull()
        }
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
    expect(screen.getByText(/Showing 0 of 33 builds/)).toBeInTheDocument()
    expect(buildCardLinks()).toHaveLength(0)
    expect(screen.queryByRole('link', { name: 'Zealot Paladin' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Trap Assassin' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Assassin' }))
    expect(screen.getByText(/Showing 1 of 33 builds/)).toBeInTheDocument()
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
