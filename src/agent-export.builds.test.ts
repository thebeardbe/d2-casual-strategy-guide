import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import type {
  BuildEndgamePage,
  BuildLevelPage,
  BuildSource,
} from './data/builds/types'
import { LAST_UPDATED } from './data/siteMeta'
import { routeToHash } from './lib/route'
import {
  VERSION_IDS,
  VERSION_LABELS,
  type VersionId,
} from './lib/version'

const SITE_URL = 'https://diablo2.strategy-guide.net'
const ALL_BUILD_IDS = [
  'charged-strike-javazon-sc',
  'elemental-bowazon-sc',
  'javazon-sc',
  'bowazon-sc',
  'blade-assassin-sc',
  'kicksin-assassin-sc',
  'martial-arts-assassin-sc',
  'trapsin-sc',
  'trapsin-hc',
  'frenzy-barbarian-sc',
  'throw-barbarian-sc',
  'warcry-barbarian-sc',
  'whirlwind-barbarian-sc',
  'fire-druid-sc',
  'fury-druid-sc',
  'summon-druid-sc',
  'wind-druid-sc',
  'bone-necromancer-sc',
  'mage-summon-necromancer-sc',
  'poison-nova-necromancer-sc',
  'summon-necromancer-sc',
  'fist-of-heavens-paladin-sc',
  'hammerdin-paladin-sc',
  'smiter-paladin-sc',
  'zealot-paladin-sc',
  'blizzard-sorceress-sc',
  'lightning-sorceress-sc',
  'meteorb-sorceress-sc',
  'nova-sorceress-sc',
  'abyss-warlock-sc',
  'blood-boil-warlock-sc',
  'echoing-strike-warlock-sc',
  'summoner-warlock-sc',
]
const D2R_EXCLUDED_BUILD_IDS = new Set([
  'abyss-warlock-sc',
  'blood-boil-warlock-sc',
  'echoing-strike-warlock-sc',
  'summoner-warlock-sc',
])
const EXPECTED_BUILD_IDS: Record<VersionId, string[]> = {
  lod: [],
  d2r: ALL_BUILD_IDS.filter((id) => !D2R_EXCLUDED_BUILD_IDS.has(id)),
  'd2r-rotw': [...ALL_BUILD_IDS],
  pd2: [],
}
const EXPECTED_BUILD_COUNTS: Record<VersionId, number> = {
  lod: EXPECTED_BUILD_IDS.lod.length,
  d2r: EXPECTED_BUILD_IDS.d2r.length,
  'd2r-rotw': EXPECTED_BUILD_IDS['d2r-rotw'].length,
  pd2: EXPECTED_BUILD_IDS.pd2.length,
}
const GUIDE_FIELDS = ['gearGuide', 'gearPriorities', 'scepters', 'scepterSources', 'statRationale'] as const

interface ExportedBuild {
  id: string
  name: string
  classId: string
  mode: string
  versions: VersionId[]
  summary: string
  playstyleTags: string[]
  howToUse: string[]
  overview: BuildLevelPage['overview']
  phases: BuildLevelPage['phase'][]
  gearGuide: BuildLevelPage['gearGuide']
  gearPriorities: BuildLevelPage['gearPriorities']
  scepters: BuildLevelPage['scepters']
  scepterSources: BuildLevelPage['scepterSources']
  statRationale: BuildLevelPage['statRationale']
  lastLevel: number
  url: string
  sources: BuildSource[]
  levels: Array<BuildLevelPage & { url: string }>
  endgame: BuildEndgamePage & { url: string }
}

interface ExportedBuildsFile {
  version: VersionId
  versionLabel: string
  lastUpdated: string
  builds: ExportedBuild[]
}

const files = exportData()

function parseFile<T>(path: string): T {
  const raw = files[path]
  if (raw === undefined) throw new Error(`Missing exported file: ${path}`)
  return JSON.parse(raw) as T
}

function expectValidSources(sources: { label: string; url: string }[], context: string): void {
  expect(sources.length, `${context} sources`).toBeGreaterThan(0)
  for (const source of sources) {
    expect(source.label.trim(), `${context} source label`).not.toBe('')
    expect(source.url, `${context} source url`).toMatch(/^https?:\/\//)
    expect(() => new URL(source.url), `${context} source url parses`).not.toThrow()
  }
}

describe.each(VERSION_IDS)('agent export builds for %s', (version) => {
  const path = `data/${version}/builds.json`
  const data = parseFile<ExportedBuildsFile>(path)
  const raw = files[path] ?? ''

  it('has the expected build count and file metadata', () => {
    expect(data.version).toBe(version)
    expect(data.versionLabel).toBe(VERSION_LABELS[version])
    expect(data.lastUpdated).toBe(LAST_UPDATED)
    expect(Array.isArray(data.builds)).toBe(true)
    expect(data.builds).toHaveLength(EXPECTED_BUILD_COUNTS[version])
  })

  it('serializes builds.json compactly on a single trailing-newline-terminated line', () => {
    expect(raw.endsWith('\n'), `${version} builds.json trailing newline`).toBe(true)
    expect(raw.split('\n'), `${version} builds.json line count`).toHaveLength(2)
    expect(raw.slice(0, -1), `${version} builds.json single line`).not.toContain('\n')
    expect(raw, `${version} builds.json has no extra whitespace`).toBe(
      `${JSON.stringify(data)}\n`,
    )
  })

  it('serializes each shared guide field exactly once at the build root', () => {
    const expectedCount = EXPECTED_BUILD_COUNTS[version]
    for (const field of GUIDE_FIELDS) {
      const keyMatches = raw.match(new RegExp(`"${field}":`, 'g')) ?? []
      expect(
        keyMatches.length,
        `${version} builds.json ${field} key count`,
      ).toBe(expectedCount)
    }
    for (const build of data.builds) {
      for (const field of GUIDE_FIELDS) {
        expect(build, `${version} build ${build.id} has ${field}`).toHaveProperty(field)
      }
      expect(
        build.statRationale,
        `${version} ${build.id} root statRationale`,
      ).toHaveLength(4)
      const gearGuide = build.gearGuide
      expect(gearGuide.title.trim(), `${version} ${build.id} gearGuide title`).not.toBe('')
      expect(gearGuide.hint.trim(), `${version} ${build.id} gearGuide hint`).not.toBe('')
      expect(gearGuide.intro.trim(), `${version} ${build.id} gearGuide intro`).not.toBe('')
      expect(gearGuide.priorities.length, `${version} ${build.id} gearGuide priorities`).toBeGreaterThan(0)
      expect(gearGuide.keepTitle.trim(), `${version} ${build.id} gearGuide keepTitle`).not.toBe('')
      expect(gearGuide.keepIntro.trim(), `${version} ${build.id} gearGuide keepIntro`).not.toBe('')
      expect(gearGuide.keep.length, `${version} ${build.id} gearGuide keep`).toBeGreaterThan(0)
      expect(gearGuide.keepSources.length, `${version} ${build.id} gearGuide keepSources`).toBeGreaterThan(0)
      for (const page of build.levels) {
        for (const field of GUIDE_FIELDS) {
          expect(page, `${version} level ${page.level} omits ${field}`).not.toHaveProperty(field)
        }
      }
      for (const field of GUIDE_FIELDS) {
        expect(build.endgame, `${version} endgame omits ${field}`).not.toHaveProperty(field)
      }
    }
  })

  it('keeps builds.json within the 40-120 MB raw sanity bounds', () => {
    const byteLength = new TextEncoder().encode(raw).length
    expect(byteLength, `${version} builds.json raw bytes upper bound`).toBeLessThan(120_000_000)
    if (EXPECTED_BUILD_COUNTS[version] > 0) {
      expect(byteLength, `${version} builds.json raw bytes lower bound`).toBeGreaterThan(40_000_000)
    }
  })

  if (EXPECTED_BUILD_COUNTS[version] > 0) {
    it('exports every version build with root metadata, 75 level pages and unique urls', () => {
      expect(data.builds.map((entry) => entry.id)).toEqual(EXPECTED_BUILD_IDS[version])
      for (const build of data.builds) {
        const context = `${version} ${build.id}`
        expect(build.id.trim(), `${context} id`).not.toBe('')
        expect(build.name.trim(), `${context} name`).not.toBe('')
        expect(build.classId.trim(), `${context} classId`).not.toBe('')
        expect(['softcore', 'hardcore'], `${context} mode`).toContain(build.mode)
        expect(build.versions, `${context} versions`).toContain(version)
        expect(build.lastLevel, `${context} lastLevel`).toBe(75)
        expect(build.summary.trim(), `${context} summary`).not.toBe('')
        expect(build.url).toBe(`${SITE_URL}/#/${version}/builds/${build.id}`)
        expect(new URL(build.url).hash).toBe(
          routeToHash({ kind: 'build', version, buildId: build.id }),
        )
        expectValidSources(build.sources, context)
        expect(build.levels, `${context} level pages`).toHaveLength(build.lastLevel)
        const seenUrls = new Set<string>()
        for (const page of build.levels) {
          const pageContext = `${context} level ${page.level}`
          expect(page.buildId, pageContext).toBe(build.id)
          expect(page.buildName, pageContext).toBe(build.name)
          expect(page.url).toBe(
            `${SITE_URL}/#/${version}/builds/${build.id}/${page.level}`,
          )
          expect(new URL(page.url).hash).toBe(
            routeToHash({
              kind: 'build',
              version,
              buildId: build.id,
              level: page.level,
            }),
          )
          expect(seenUrls.has(page.url), `${pageContext} unique url`).toBe(false)
          seenUrls.add(page.url)
        }
        expect(build.endgame.url).toBe(
          `${SITE_URL}/#/${version}/builds/${build.id}/endgame`,
        )
        expect(new URL(build.endgame.url).hash).toBe(
          routeToHash({ kind: 'build', version, buildId: build.id, level: 'endgame' }),
        )
        expect(seenUrls.has(build.endgame.url), `${context} endgame unique url`).toBe(false)
        expect(build.endgame.buildId, `${context} endgame buildId`).toBe(build.id)
        expect(build.endgame.buildName, `${context} endgame buildName`).toBe(build.name)
      }
    })

    it('exports the zealot build metadata, level pages and endgame url', () => {
      expect(data.builds).toHaveLength(EXPECTED_BUILD_COUNTS[version])
      expect(data.builds.map((entry) => entry.id)).toEqual(EXPECTED_BUILD_IDS[version])
      const build = data.builds.find((entry) => entry.id === 'zealot-paladin-sc')
      if (!build) throw new Error('Missing zealot-paladin-sc export')
      expect(build.id).toBe('zealot-paladin-sc')
      expect(build.name).toBe('Zealot Paladin')
      expect(build.classId).toBe('paladin')
      expect(build.mode).toBe('softcore')
      expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
      expect(build.lastLevel).toBe(75)
      expect(build.url).toBe(
        `${SITE_URL}/#/${version}/builds/${build.id}`,
      )
      expect(new URL(build.url).hash).toBe(
        routeToHash({ kind: 'build', version, buildId: build.id }),
      )
      expectValidSources(build.sources, `${version} build`)

      expect(build).not.toHaveProperty('questPointScope')
      expect(raw).not.toContain('questPointScope')
      expect(build.levels).toHaveLength(75)
      const seenUrls = new Set<string>()
      for (let level = 1; level <= 75; level += 1) {
        const page = build.levels[level - 1]
        expect(page.level, `${version} level ${level}`).toBe(level)
        expect(page.buildId).toBe(build.id)
        expect(page.buildName).toBe(build.name)
        expect(page, `${version} level ${level} questPointScope`).not.toHaveProperty(
          'questPointScope',
        )
        expect(
          Array.isArray(page.statRequirementReminder),
          `${version} level ${level} statRequirementReminder array`,
        ).toBe(true)
        expect(
          page.statRequirementReminder.length,
          `${version} level ${level} statRequirementReminder length`,
        ).toBeGreaterThan(0)
        for (const line of page.statRequirementReminder) {
          expect(typeof line, `${version} level ${level} statRequirementReminder line type`).toBe(
            'string',
          )
          expect(line.trim(), `${version} level ${level} statRequirementReminder line`).not.toBe(
            '',
          )
        }
        expect(
          page.statRequirementReminder.some((line) => /25 Strength/.test(line)),
          `${version} level ${level} 25 Strength fact`,
        ).toBe(true)
        expect(
          page.statRequirementReminder.some((line) =>
            /Phase Blade: 25 Strength and 136 Dexterity, level 54/.test(line),
          ),
          `${version} level ${level} Phase Blade fact`,
        ).toBe(true)
        expect(page.url, `${version} level ${level} url`).toBe(
          `${SITE_URL}/#/${version}/builds/${build.id}/${level}`,
        )
        expect(new URL(page.url).hash).toBe(
          routeToHash({ kind: 'build', version, buildId: build.id, level }),
        )
        expect(seenUrls.has(page.url)).toBe(false)
        seenUrls.add(page.url)
        expectValidSources(page.sources, `${version} level ${level}`)
      }

      expect(build.endgame.url).toBe(
        `${SITE_URL}/#/${version}/builds/${build.id}/endgame`,
      )
      expect(new URL(build.endgame.url).hash).toBe(
        routeToHash({ kind: 'build', version, buildId: build.id, level: 'endgame' }),
      )
      expect(seenUrls.has(build.endgame.url)).toBe(false)
      expect(build.endgame.buildId).toBe(build.id)
      expect(build.endgame.buildName).toBe(build.name)
      expect(build.endgame).not.toHaveProperty('questPointScope')
      expect(build.endgame).toHaveProperty('howToUse')
      expect(build.endgame.howToUse).toEqual(build.howToUse)
      expect(build.endgame.howToUse).toHaveLength(5)
      for (const line of build.endgame.howToUse) {
        expect(line.trim(), `${version} endgame howToUse line`).not.toBe('')
        expect(line.length, `${version} endgame howToUse line length`).toBeLessThanOrEqual(200)
      }
      expect(
        build.endgame.howToUse.filter((line) =>
          /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./.test(
            line,
          ),
        ),
        `${version} endgame quest point scope line`,
      ).toHaveLength(1)
      expect(build.endgame.endgame.summary.trim()).not.toBe('')
      expectValidSources(build.endgame.sources, `${version} endgame`)
    })

    it('exports the trapsin-hc build metadata, level pages and endgame url', () => {
      const trapsin = data.builds.find((entry) => entry.id === 'trapsin-hc')
      if (!trapsin) throw new Error('Missing trapsin-hc export')
      expect(trapsin.name).toBe('Trap Assassin')
      expect(trapsin.classId).toBe('assassin')
      expect(trapsin.mode).toBe('hardcore')
      expect(trapsin.versions).toEqual(['d2r', 'd2r-rotw'])
      expect(trapsin.lastLevel).toBe(75)
      expect(trapsin.url).toBe(`${SITE_URL}/#/${version}/builds/trapsin-hc`)
      expect(new URL(trapsin.url).hash).toBe(
        routeToHash({ kind: 'build', version, buildId: 'trapsin-hc' }),
      )
      expectValidSources(trapsin.sources, `${version} trapsin-hc`)
      expect(trapsin).not.toHaveProperty('questPointScope')
      expect(trapsin.howToUse).toHaveLength(5)
      for (const line of trapsin.howToUse) {
        expect(line.trim(), `${version} trapsin-hc howToUse line`).not.toBe('')
        expect(line.length, `${version} trapsin-hc howToUse line length`).toBeLessThanOrEqual(200)
      }
      expect(trapsin.levels).toHaveLength(75)
      const seenUrls = new Set<string>()
      for (let level = 1; level <= 75; level += 1) {
        const page = trapsin.levels[level - 1]
        expect(page.level, `${version} trapsin-hc level ${level}`).toBe(level)
        expect(page.buildId).toBe('trapsin-hc')
        expect(page.buildName).toBe('Trap Assassin')
        expect(page.url).toBe(`${SITE_URL}/#/${version}/builds/trapsin-hc/${level}`)
        expect(new URL(page.url).hash).toBe(
          routeToHash({ kind: 'build', version, buildId: 'trapsin-hc', level }),
        )
        expect(seenUrls.has(page.url)).toBe(false)
        seenUrls.add(page.url)
        expectValidSources(page.sources, `${version} trapsin-hc level ${level}`)
        expect(page.statRequirementReminder.length).toBeGreaterThan(0)
        expect(page.statRequirementReminder.join('\n')).toMatch(/Assassin base stats/)
        expect(page.actions.length).toBeGreaterThan(0)
        expect(page).not.toHaveProperty('gearGuide')
        expect(page).not.toHaveProperty('gearPriorities')
        expect(page).not.toHaveProperty('scepters')
        expect(page).not.toHaveProperty('scepterSources')
        expect(page).not.toHaveProperty('statRationale')
      }
      expect(trapsin.endgame.url).toBe(
        `${SITE_URL}/#/${version}/builds/trapsin-hc/endgame`,
      )
      expect(new URL(trapsin.endgame.url).hash).toBe(
        routeToHash({ kind: 'build', version, buildId: 'trapsin-hc', level: 'endgame' }),
      )
      expect(seenUrls.has(trapsin.endgame.url)).toBe(false)
      expect(trapsin.endgame).not.toHaveProperty('questPointScope')
      expect(trapsin.endgame.howToUse).toEqual(trapsin.howToUse)
      expect(trapsin.endgame.endgame.summary.trim()).not.toBe('')
      expectValidSources(trapsin.endgame.sources, `${version} trapsin-hc endgame`)
      expect(trapsin.gearGuide.keepTitle).toBe('Which claws and gear to keep')
    })

    it('exports phases, actions, guide fields, character stats and resolved gear metadata', () => {
      const build = data.builds.find((entry) => entry.id === 'zealot-paladin-sc')
      if (!build) throw new Error('Missing zealot-paladin-sc export')
      expect(Object.keys(build)).toEqual(
        expect.arrayContaining([
          'howToUse',
          'overview',
          'phases',
          'gearPriorities',
          'scepters',
          'scepterSources',
          'statRationale',
        ]),
      )
      expect(build.howToUse).toHaveLength(5)
      for (const line of build.howToUse) {
        expect(line.trim(), `${version} howToUse line`).not.toBe('')
        expect(line.length, `${version} howToUse line length`).toBeLessThanOrEqual(200)
      }
      const questScopeLines = build.howToUse.filter((line) =>
        /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./.test(
          line,
        ),
      )
      expect(questScopeLines, `${version} quest point scope line`).toHaveLength(1)
      expect(raw, `${version} old quest point scope wording`).not.toMatch(
        /Level pages assign only the four Normal-difficulty quest skill points/,
      )
      expect(build.overview.why.trim(), `${version} overview why`).not.toBe('')
      expect(build.overview.strengths.length, `${version} overview strengths`).toBeGreaterThan(0)
      expect(build.overview.goodToKnow.length, `${version} overview goodToKnow`).toBeGreaterThan(0)
      expectValidSources(build.overview.sources, `${version} overview`)

      expect(build.phases.length, `${version} phases`).toBeGreaterThan(0)
      expect(build.phases[0].fromLevel).toBe(1)
      expect(build.phases[build.phases.length - 1].toLevel).toBe(75)
      for (let index = 0; index < build.phases.length; index += 1) {
        const phase = build.phases[index]
        expect(phase.title.trim(), `${version} phase ${phase.id} title`).not.toBe('')
        expect(phase.play.length, `${version} phase ${phase.id} play`).toBeGreaterThan(0)
        expect(phase.wear.length, `${version} phase ${phase.id} wear`).toBeGreaterThan(0)
        expect(phase.lookFor.length, `${version} phase ${phase.id} lookFor`).toBeGreaterThan(0)
        expectValidSources(phase.sources, `${version} phase ${phase.id}`)
        if (index > 0) expect(phase.fromLevel).toBe(build.phases[index - 1].toLevel + 1)
      }

      expect(build.gearPriorities.length, `${version} gearPriorities`).toBeGreaterThan(0)
      for (const priority of build.gearPriorities) {
        expect(priority.name.trim(), `${version} priority name`).not.toBe('')
        expect(priority.why.trim(), `${version} ${priority.name} why`).not.toBe('')
        expectValidSources(priority.sources, `${version} gear priority ${priority.name}`)
      }
      expect(build.scepters.length, `${version} scepters`).toBeGreaterThan(0)
      for (const line of build.scepters) {
        expect(line.trim(), `${version} scepter line`).not.toBe('')
      }
      expectValidSources(build.scepterSources, `${version} scepter sources`)

      const paladinBase = { strength: 25, dexterity: 20, vitality: 25, energy: 15 }
      for (const page of build.levels) {
        expect(Object.keys(page)).toEqual(
          expect.arrayContaining([
            'phase',
            'actions',
            'howToUse',
            'overview',
            'baseStats',
            'characterStats',
            'currentGear',
            'nextGear',
          ]),
        )
        for (const field of GUIDE_FIELDS) {
          expect(
            page,
            `${version} level ${page.level} must omit ${field}`,
          ).not.toHaveProperty(field)
        }
        expect(page.phase, `${version} level ${page.level} phase`).toBeDefined()
        expect(page.phase.title.trim(), `${version} level ${page.level} phase title`).not.toBe('')
        expect(page.phase.fromLevel, `${version} level ${page.level} phase from`).toBeLessThanOrEqual(
          page.level,
        )
        expect(page.phase.toLevel, `${version} level ${page.level} phase to`).toBeGreaterThanOrEqual(
          page.level,
        )
        expect(page.actions.length, `${version} level ${page.level} actions`).toBeGreaterThan(0)
        for (const action of page.actions) {
          expect(action.trim(), `${version} level ${page.level} action`).not.toBe('')
        }
        expect(page.howToUse, `${version} level ${page.level} howToUse`).toEqual(build.howToUse)
        expect(page.overview.why.trim(), `${version} level ${page.level} overview`).not.toBe('')
        expectValidSources(page.overview.sources, `${version} level ${page.level} overview`)
        expect(page.baseStats, `${version} level ${page.level} baseStats`).toEqual(paladinBase)
        expect(page.characterStats, `${version} level ${page.level} characterStats`).toEqual({
          strength: page.baseStats.strength + page.statTotals.strength,
          dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
          vitality: page.baseStats.vitality + page.statTotals.vitality,
          energy: page.baseStats.energy + page.statTotals.energy,
        })

        for (const item of page.currentGear) {
          expect(item.level, `${version} level ${page.level} current ${item.item}`).toBeLessThanOrEqual(
            page.level,
          )
          expect(item.requirement.trim(), `${version} level ${page.level} ${item.item} req`).not.toBe('')
          expect(item.statCheck?.trim(), `${version} level ${page.level} ${item.item} statCheck`).not.toBe('')
        }
        for (const item of page.nextGear) {
          expect(item.level, `${version} level ${page.level} next ${item.item}`).toBeGreaterThan(
            page.level,
          )
          expect(item.statCheck?.trim(), `${version} level ${page.level} ${item.item} statCheck`).not.toBe('')
        }
        for (const item of page.gear) {
          expect(item.requirement, `${version} level ${page.level} ${item.item} req`).toMatch(/\d/)
          expect(item.requirement, `${version} level ${page.level} ${item.item} placeholder`).not.toMatch(
            /check the item tooltip/i,
          )
          expect(item.statCheck?.trim(), `${version} level ${page.level} ${item.item} statCheck`).not.toBe('')
        }
      }

      for (const field of GUIDE_FIELDS) {
        expect(build.endgame, `${version} endgame must omit ${field}`).not.toHaveProperty(field)
      }

      const gameEndgame = build.endgame.endgame
      const endgameOptions = [
        ...gameEndgame.gear,
        ...gameEndgame.mercenary.gear,
      ].flatMap((slot) => slot.options)
      expect(endgameOptions.length, `${version} endgame options`).toBeGreaterThan(0)
      for (const option of endgameOptions) {
        expect(option.requirement.trim(), `${version} endgame ${option.item} req`).not.toBe('')
        expect(option.requirement, `${version} endgame ${option.item} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
      }
      const grief = gameEndgame.gear
        .find((slot) => slot.slot === 'weapon')
        ?.options.find((option) => option.item === 'Grief')
      expect(grief?.requirement, `${version} endgame Grief requirement`).toBe(
        '25 Str / 136 Dex / level 54',
      )
      expect(grief?.requiredStrength, `${version} endgame Grief Strength`).toBe(25)
      expect(grief?.requiredDexterity, `${version} endgame Grief Dexterity`).toBe(136)
    })

    it('exports trapsin-hc phases, actions, Assassin character stats and claw requirements', () => {
      const build = data.builds.find((entry) => entry.id === 'trapsin-hc')
      if (!build) throw new Error('Missing trapsin-hc export')
      expect(build.howToUse).toHaveLength(5)
      expect(build.gearPriorities.length).toBeGreaterThan(0)
      expect(build.gearGuide.keepTitle).toBe('Which claws and gear to keep')
      expect(build.gearGuide.keep.length).toBeGreaterThan(0)
      expect(build.gearGuide.priorities.length).toBeGreaterThan(0)
      expect(build.gearGuide.keepSources.length).toBeGreaterThan(0)
      expect(build.phases.length).toBeGreaterThan(0)
      expect(build.phases[0].fromLevel).toBe(1)
      expect(build.phases[build.phases.length - 1].toLevel).toBe(75)
      for (let index = 0; index < build.phases.length; index += 1) {
        const phase = build.phases[index]
        expect(phase.title.trim(), `${version} trapsin phase ${phase.id} title`).not.toBe('')
        expect(phase.play.length, `${version} trapsin phase ${phase.id} play`).toBeGreaterThan(0)
        expect(phase.wear.length, `${version} trapsin phase ${phase.id} wear`).toBeGreaterThan(0)
        expect(phase.lookFor.length, `${version} trapsin phase ${phase.id} lookFor`).toBeGreaterThan(0)
        expectValidSources(phase.sources, `${version} trapsin phase ${phase.id}`)
        if (index > 0) expect(phase.fromLevel).toBe(build.phases[index - 1].toLevel + 1)
      }

      const assassinBase = { strength: 20, dexterity: 20, vitality: 20, energy: 25 }
      for (const page of build.levels) {
        for (const field of GUIDE_FIELDS) {
          expect(page, `${version} trapsin level ${page.level} omits ${field}`).not.toHaveProperty(field)
        }
        expect(page.baseStats, `${version} trapsin level ${page.level} baseStats`).toEqual(
          assassinBase,
        )
        expect(page.characterStats, `${version} trapsin level ${page.level} characterStats`).toEqual({
          strength: page.baseStats.strength + page.statTotals.strength,
          dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
          vitality: page.baseStats.vitality + page.statTotals.vitality,
          energy: page.baseStats.energy + page.statTotals.energy,
        })
        for (const item of page.gear) {
          expect(item.requirement.trim(), `${version} trapsin level ${page.level} ${item.item} req`).not.toBe('')
          expect(item.requirement, `${version} trapsin level ${page.level} ${item.item} placeholder`).not.toMatch(/check the item tooltip/i)
          expect(item.statCheck?.trim(), `${version} trapsin level ${page.level} ${item.item} statCheck`).not.toBe('')
        }
      }
      for (const field of GUIDE_FIELDS) {
        expect(build.endgame, `${version} trapsin endgame omits ${field}`).not.toHaveProperty(field)
      }
      const options = [
        ...build.endgame.endgame.gear,
        ...build.endgame.endgame.mercenary.gear,
      ].flatMap((slot) => slot.options)
      expect(options.length).toBeGreaterThan(0)
      for (const option of options) {
        expect(option.requirement.trim(), `${version} trapsin ${option.item} req`).not.toBe('')
        expect(option.requirement, `${version} trapsin ${option.item} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
      }
      const greaterTalons = build.endgame.endgame.gear
        .find((slot) => slot.slot === 'weapon')
        ?.options.find((option) => option.item === 'Cunning Greater Talons of Quickness')
      expect(greaterTalons?.requirement).toBe('79 Str / 79 Dex / level 37')
      expect(greaterTalons?.requiredStrength).toBe(79)
      expect(greaterTalons?.requiredDexterity).toBe(79)
      expect(build.levels[37].respec?.totalPoints).toBe(41)
      expect(build.levels[37].statPoints.respecTotal).toBe(190)
      expect(build.levels[37].statTotals).toEqual({
        strength: 28,
        dexterity: 0,
        vitality: 162,
        energy: 0,
      })
      expect(build.levels[74].statTotals).toEqual({
        strength: 28,
        dexterity: 0,
        vitality: 347,
        energy: 0,
      })
      expect(build.levels[74].characterStats).toEqual({
        strength: 48,
        dexterity: 20,
        vitality: 367,
        energy: 25,
      })
    })
  }
})
