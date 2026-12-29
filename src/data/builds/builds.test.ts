import { describe, expect, it } from 'vitest'
import {
  BUILDS,
  buildsForVersion,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
} from './index'
import type { CharacterBuild } from './types'
import { runewordsForVersion } from '../runes/runewords'

const EXPECTED_BUILD_IDS = [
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
] as const

const D2R_EXCLUDED_BUILD_IDS = [
  'abyss-warlock-sc',
  'blood-boil-warlock-sc',
  'echoing-strike-warlock-sc',
  'summoner-warlock-sc',
] as const
const D2R_BUILD_IDS = EXPECTED_BUILD_IDS.filter(
  (id) => !(D2R_EXCLUDED_BUILD_IDS as readonly string[]).includes(id),
)

const EXPECTED_BUILD_METADATA = [
  {
    id: 'charged-strike-javazon-sc',
    name: 'Charged Strike Javazon',
    classId: 'amazon',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'elemental-bowazon-sc',
    name: 'Elemental Bowazon',
    classId: 'amazon',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'javazon-sc',
    name: 'Lightning Fury Javazon',
    classId: 'amazon',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'bowazon-sc',
    name: 'Physical Bowazon',
    classId: 'amazon',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'blade-assassin-sc',
    name: 'Blade Assassin',
    classId: 'assassin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'kicksin-assassin-sc',
    name: 'Kicksin Assassin',
    classId: 'assassin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'martial-arts-assassin-sc',
    name: 'Martial Arts Assassin',
    classId: 'assassin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'trapsin-sc',
    name: 'Trap Assassin',
    classId: 'assassin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'trapsin-hc',
    name: 'Trap Assassin',
    classId: 'assassin',
    mode: 'hardcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'frenzy-barbarian-sc',
    name: 'Frenzy Barbarian',
    classId: 'barbarian',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'throw-barbarian-sc',
    name: 'Throw Barbarian',
    classId: 'barbarian',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'warcry-barbarian-sc',
    name: 'Warcry Singer Barbarian',
    classId: 'barbarian',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'whirlwind-barbarian-sc',
    name: 'Whirlwind Barbarian',
    classId: 'barbarian',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'fire-druid-sc',
    name: 'Fire Druid',
    classId: 'druid',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'fury-druid-sc',
    name: 'Fury Druid',
    classId: 'druid',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'summon-druid-sc',
    name: 'Summon Druid',
    classId: 'druid',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'wind-druid-sc',
    name: 'Wind Druid',
    classId: 'druid',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'bone-necromancer-sc',
    name: 'Bone Necromancer',
    classId: 'necromancer',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'mage-summon-necromancer-sc',
    name: 'Mage Summon Necromancer',
    classId: 'necromancer',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'poison-nova-necromancer-sc',
    name: 'Poison Nova Necromancer',
    classId: 'necromancer',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'summon-necromancer-sc',
    name: 'Summon Necromancer',
    classId: 'necromancer',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'fist-of-heavens-paladin-sc',
    name: 'Fist of Heavens Paladin',
    classId: 'paladin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'hammerdin-paladin-sc',
    name: 'Hammerdin Paladin',
    classId: 'paladin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'smiter-paladin-sc',
    name: 'Smiter Paladin',
    classId: 'paladin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'zealot-paladin-sc',
    name: 'Zealot Paladin',
    classId: 'paladin',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'blizzard-sorceress-sc',
    name: 'Blizzard Sorceress',
    classId: 'sorceress',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'lightning-sorceress-sc',
    name: 'Lightning Sorceress',
    classId: 'sorceress',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'meteorb-sorceress-sc',
    name: 'Meteorb Sorceress',
    classId: 'sorceress',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'nova-sorceress-sc',
    name: 'Nova Sorceress',
    classId: 'sorceress',
    mode: 'softcore',
    versions: ['d2r', 'd2r-rotw'],
  },
  {
    id: 'abyss-warlock-sc',
    name: 'Abyss Warlock',
    classId: 'warlock',
    mode: 'softcore',
    versions: ['d2r-rotw'],
  },
  {
    id: 'blood-boil-warlock-sc',
    name: 'Blood Boil Warlock',
    classId: 'warlock',
    mode: 'softcore',
    versions: ['d2r-rotw'],
  },
  {
    id: 'echoing-strike-warlock-sc',
    name: 'Echoing Strike Warlock',
    classId: 'warlock',
    mode: 'softcore',
    versions: ['d2r-rotw'],
  },
  {
    id: 'summoner-warlock-sc',
    name: 'Summoner Warlock',
    classId: 'warlock',
    mode: 'softcore',
    versions: ['d2r-rotw'],
  },
] as const

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
  }
  return []
}

function gearRunewordIds(build: CharacterBuild): string[] {
  const ids: string[] = []
  for (const milestone of build.milestones.gear) {
    if (milestone.runewordId) ids.push(milestone.runewordId)
  }
  for (const slot of build.endgame.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  for (const slot of build.endgame.mercenary.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  return ids
}

describe('build data catalog', () => {
  it('contains the zealot-paladin-sc pilot build with its metadata', () => {
    const build = BUILDS.find((entry) => entry.id === 'zealot-paladin-sc')
    expect(build).toBeDefined()
    expect(build?.classId).toBe('paladin')
    expect(build?.mode).toBe('softcore')
    expect(build?.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build?.lastLevel).toBe(75)
  })

  it('registers all 33 builds in catalog order with their metadata', () => {
    expect(BUILDS.map((build) => build.id)).toEqual([...EXPECTED_BUILD_IDS])
    expect(BUILDS).toHaveLength(33)
    expect(BUILDS.map((build) => build.mode).filter((mode) => mode === 'softcore')).toHaveLength(32)
    expect(BUILDS.map((build) => build.mode).filter((mode) => mode === 'hardcore')).toHaveLength(1)
    for (const expected of EXPECTED_BUILD_METADATA) {
      const build = BUILDS.find((entry) => entry.id === expected.id)
      expect(build, `build ${expected.id}`).toBeDefined()
      expect(build?.name, `${expected.id} name`).toBe(expected.name)
      expect(build?.classId, `${expected.id} class`).toBe(expected.classId)
      expect(build?.mode, `${expected.id} mode`).toBe(expected.mode)
      expect(build?.versions, `${expected.id} versions`).toEqual([...expected.versions])
      expect(build?.lastLevel, `${expected.id} lastLevel`).toBe(75)
    }
  })

  it('registers four builds for each of the eight classes', () => {
    const expectedClassCounts: Record<string, number> = {
      amazon: 4,
      assassin: 5,
      barbarian: 4,
      druid: 4,
      necromancer: 4,
      paladin: 4,
      sorceress: 4,
      warlock: 4,
    }
    for (const [classId, expectedCount] of Object.entries(expectedClassCounts)) {
      expect(
        BUILDS.filter((build) => build.classId === classId).length,
        `${classId} build count`,
      ).toBe(expectedCount)
    }
    expect(BUILDS).toHaveLength(Object.values(expectedClassCounts).reduce((a, b) => a + b, 0))
  })

  it('finds builds case-insensitively and returns undefined for unknown ids', () => {
    expect(findBuildById('zealot-paladin-sc')?.id).toBe('zealot-paladin-sc')
    expect(findBuildById('ZEALOT-PALADIN-SC')?.id).toBe('zealot-paladin-sc')
    expect(findBuildById('Zealot-Paladin-Sc')?.id).toBe('zealot-paladin-sc')
    expect(findBuildById('trapsin-hc')?.id).toBe('trapsin-hc')
    expect(findBuildById('TRAPSIN-HC')?.id).toBe('trapsin-hc')
    expect(findBuildById('Trapsin-Hc')?.id).toBe('trapsin-hc')
    for (const id of EXPECTED_BUILD_IDS) {
      expect(findBuildById(id)?.id, `${id} exact lookup`).toBe(id)
      expect(findBuildById(id.toUpperCase())?.id, `${id} uppercase lookup`).toBe(id)
    }
    expect(findBuildById('not-a-build')).toBeUndefined()
    expect(findBuildById('')).toBeUndefined()
  })

  it('returns builds only for versions that include them', () => {
    expect(buildsForVersion('lod')).toEqual([])
    expect(buildsForVersion('pd2')).toEqual([])
    expect(buildsForVersion('d2r').map((build) => build.id)).toEqual(D2R_BUILD_IDS)
    expect(buildsForVersion('d2r-rotw').map((build) => build.id)).toEqual([
      ...EXPECTED_BUILD_IDS,
    ])
    expect(buildsForVersion('d2r')).toHaveLength(29)
    expect(buildsForVersion('d2r-rotw')).toHaveLength(33)
    for (const id of D2R_EXCLUDED_BUILD_IDS) {
      expect(buildsForVersion('d2r').some((build) => build.id === id), `${id} excluded from d2r`).toBe(false)
      expect(buildsForVersion('d2r-rotw').some((build) => build.id === id), `${id} included in d2r-rotw`).toBe(true)
    }
  })
})

describe('build data integrity', () => {
  it('only references runewords that exist in every version the build supports', () => {
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    for (const build of BUILDS) {
      const ids = gearRunewordIds(build)
      expect(ids.length, `${build.id} gear runeword references`).toBeGreaterThan(0)
      for (const id of ids) {
        if (build.versions.includes('d2r')) {
          expect(d2rIds.has(id), `${build.id} ${id} exists in d2r`).toBe(true)
        }
        if (build.versions.includes('d2r-rotw')) {
          expect(rotwIds.has(id), `${build.id} ${id} exists in d2r-rotw`).toBe(true)
        }
      }
    }
    const warlock = BUILDS.find((build) => build.id === 'abyss-warlock-sc')
    expect(warlock?.versions).toEqual(['d2r-rotw'])
    expect(gearRunewordIds(warlock as CharacterBuild)).toContain('void')
    expect(rotwIds.has('void')).toBe(true)
    expect(d2rIds.has('void')).toBe(false)
    const echoing = BUILDS.find((build) => build.id === 'echoing-strike-warlock-sc')
    expect(echoing?.versions).toEqual(['d2r-rotw'])
    expect(echoing?.milestones.gear.some((entry) => entry.item === 'Void')).toBe(true)
  })

  it('does not use em-dashes in any build content string', () => {
    for (const build of BUILDS) {
      for (const text of collectStrings(build)) {
        expect(text, `${build.id} em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      }
    }
  })

  it('gives every build non-empty playstyle tags', () => {
    for (const build of BUILDS) {
      expect(build.playstyleTags.length, `${build.id} tags`).toBeGreaterThan(0)
      for (const tag of build.playstyleTags) {
        expect(tag.trim(), `${build.id} tag`).not.toBe('')
      }
    }
  })

  it('gives every build unique source ids and valid http(s) source urls', () => {
    for (const build of BUILDS) {
      const ids = build.sources.map((source) => source.id)
      expect(build.sources.length, `${build.id} sources`).toBeGreaterThan(0)
      expect(new Set(ids).size, `${build.id} unique source ids`).toBe(ids.length)
      for (const source of build.sources) {
        expect(source.id.trim(), `${build.id} source id`).not.toBe('')
        expect(source.label.trim(), `${build.id} ${source.id} label`).not.toBe('')
        expect(source.url, `${build.id} ${source.id} url`).toMatch(/^https?:\/\//)
        expect(() => new URL(source.url), `${build.id} ${source.id} parses`).not.toThrow()
      }
    }
  })
})

describe('build guide content and wording', () => {
  const build = BUILDS.find((entry) => entry.id === 'zealot-paladin-sc')

  it('ships overview, how-to-use notes and complete phase guidance', () => {
    if (!build) throw new Error('Missing pilot build')
    expect(build.overview.why.trim(), 'overview why').not.toBe('')
    expect(build.overview.strengths.length, 'overview strengths').toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length, 'overview goodToKnow').toBeGreaterThan(0)
    expect(build.overview.sources.length, 'overview sources').toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview good to know').not.toBe('')
    }

    expect(build.howToUse.length, 'howToUse').toBe(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }

    expect(build.phases.length, 'phases').toBeGreaterThan(0)
    for (const phase of build.phases) {
      expect(phase.title.trim(), `${phase.id} title`).not.toBe('')
      expect(phase.play.length, `${phase.id} play`).toBeGreaterThan(0)
      expect(phase.wear.length, `${phase.id} wear`).toBeGreaterThan(0)
      expect(phase.lookFor.length, `${phase.id} lookFor`).toBeGreaterThan(0)
      expect(phase.sources.length, `${phase.id} sources`).toBeGreaterThan(0)
    }
  })

  it('states the Normal quest point rule once in howToUse with no old scope wording', () => {
    if (!build) throw new Error('Missing pilot build')
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse).toHaveLength(5)
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
    const scopeLine = build.howToUse.find((line) => scopeLinePattern.test(line))
    expect(scopeLine).toContain('4 per difficulty, 8 across both')
    for (const line of build.howToUse) {
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }

    const pages = Array.from({ length: build.lastLevel }, (_, index) =>
      resolveBuildLevel(build, index + 1),
    )
    const endgame = resolveBuildEndgame(build)
    const strings = collectStrings({ build, pages, endgame })
    for (const text of strings) {
      expect(text, `old quest point scope wording in ${JSON.stringify(text)}`).not.toMatch(
        /Level pages assign only the four Normal-difficulty quest skill points/,
      )
    }
  })

  it('uses the corrected Anya and Lam Esen quest rewards with no quest-log placeholder', () => {
    if (!build) throw new Error('Missing pilot build')
    const quests = build.milestones.quests
    const anya = quests.find((quest) => /anya/i.test(quest.name))
    expect(anya, 'Anya reminder').toBeDefined()
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*resistance/i)

    const lamEsen = quests.find((quest) => /lam esen/i.test(quest.name))
    expect(lamEsen, 'Lam Esen reminder').toBeDefined()
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 attribute points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/5 stat points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/\+5.*attributes/i)

    const pages = Array.from({ length: build.lastLevel }, (_, index) =>
      resolveBuildLevel(build, index + 1),
    )
    const strings = collectStrings({ build, pages, endgame: resolveBuildEndgame(build) })
    for (const text of strings) {
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the quest log/i,
      )
    }
  })

  it('removes the Normal cow farm and Spirit sword route', () => {
    if (!build) throw new Error('Missing pilot build')
    const normalCows = build.milestones.farms.filter(
      (farm) => farm.difficulty === 'normal' && /cow/i.test(farm.name),
    )
    expect(normalCows).toEqual([])
    const spiritSword = build.milestones.gear.filter(
      (item) => /spirit/i.test(item.item) && /sword/i.test(item.base ?? ''),
    )
    expect(spiritSword).toEqual([])
  })

  it('avoids internal wording in user-facing build strings and humanises tags', () => {
    if (!build) throw new Error('Missing pilot build')
    const pages = Array.from({ length: build.lastLevel }, (_, index) =>
      resolveBuildLevel(build, index + 1),
    )
    const strings = collectStrings({ build, pages, endgame: resolveBuildEndgame(build) })
    for (const text of strings) {
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"]hardcore['"]/i,
      )
      expect(text, `separate build entry wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry/i,
      )
    }

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const tag of build.playstyleTags) {
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('gives plain Hardcore survivability advice without internal mode wording', () => {
    if (!build) throw new Error('Missing pilot build')
    const notes = build.endgame.notes.filter((entry) => /hardcore/i.test(entry.title))
    expect(notes.length, 'Hardcore endgame notes').toBe(3)
    const text = notes.map((note) => note.text).join(' ')
    expect(text).toMatch(/resistances/i)
    expect(text).toMatch(/175 total in Hell/i)
    expect(text).toMatch(/85 extra resistance/i)
    expect(text).toMatch(/damage reduction/i)
    expect(text).toMatch(/35% damage reduction/i)
    expect(text).toMatch(/Cannot Be Frozen/i)
    expect(text).toMatch(/Thundergod's Vigor/i)
    for (const note of notes) {
      expect(note.title.trim(), 'Hardcore note title').not.toBe('')
      expect(note.text.trim(), 'Hardcore note text').not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      expect(note.text, `${note.title} internal mode wording`).not.toMatch(/mode\s*['"]hardcore['"]/i)
      expect(note.text, `${note.title} separate build entry`).not.toMatch(/separate build entry/i)
    }
  })
})
