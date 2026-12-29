import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import type { CharacterBuild } from './types'

function requireBuild(): CharacterBuild {
  const build = findBuildById('zealot-paladin-sc')
  if (!build) throw new Error('Missing pilot build')
  return build
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
  }
  return []
}

const build = requireBuild()
const sourceIds = new Set(build.sources.map((source) => source.id))

describe('phase guidance wording', () => {
  it('keeps point-allocation wording and historical commands out of phase guidance', () => {
    expect(build.phases.length).toBeGreaterThan(0)
    for (const phase of build.phases) {
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) paladin/i,
        )
        expect(line, `Zeal timing command in ${context}`).not.toMatch(/\btake zeal at\b/i)
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy|holy fire|zeal|sacrifice|resist fire)\b/i,
        )
        expect(line, `numbered point allocation in ${context}`).not.toMatch(
          /\b(?:1|one|\d+|all\s+5)\s+(?:skill\s+|stat\s+)?points?\b/i,
        )
        expect(line, `level-up point wording in ${context}`).not.toMatch(
          /\b(?:level[- ]up\s+)?points?\s+(?:every|each)\s+level\b|\bevery level[- ]up point\b|\blevel[- ]up point\b/i,
        )
      }
    }
  })

  it('keeps the Create the Paladin action on level 1 only', () => {
    const createPattern = /create (?:your|the) paladin/i
    for (let level = 1; level <= build.lastLevel; level += 1) {
      const page = resolveBuildLevel(build, level)
      const matches = page.actions.filter((action) => createPattern.test(action))
      if (level === 1) {
        expect(matches, 'level 1 create action').toHaveLength(1)
      } else {
        expect(matches, `level ${level} create action`).toEqual([])
      }
    }
  })
})

describe('gear priorities and scepter guidance', () => {
  it('describes each gear priority with a reason and sourcing', () => {
    expect(build.gearPriorities.length).toBeGreaterThan(0)
    for (const priority of build.gearPriorities) {
      expect(priority.name.trim(), 'gear priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      for (const ref of priority.sources) {
        expect(sourceIds.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
  })

  it('covers the required gear priorities and limits FCR to swaps', () => {
    const expected: Array<{ label: string; pattern: RegExp }> = [
      { label: 'IAS', pattern: /\bIAS\b|Increased Attack Speed/i },
      { label: 'Crushing Blow', pattern: /Crushing Blow/i },
      { label: 'Deadly Strike', pattern: /Deadly Strike/i },
      { label: 'Open Wounds', pattern: /Open Wounds/i },
      { label: 'leech', pattern: /\bleech\b/i },
      { label: 'Cannot Be Frozen', pattern: /Cannot Be Frozen/i },
      { label: 'resistances', pattern: /resistan(?:ce|ces)/i },
      { label: 'FHR', pattern: /\bFHR\b|Faster Hit Recovery/i },
      { label: 'FRW', pattern: /\bFRW\b|Faster Run\/Walk/i },
      { label: 'FCR', pattern: /\bFCR\b|Faster Cast Rate/i },
      { label: '+skills', pattern: /\+\s*skills?\b|plus skills/i },
      { label: 'Attack Rating', pattern: /Attack Rating/i },
    ]

    for (const entry of expected) {
      const match = build.gearPriorities.some((priority) =>
        entry.pattern.test(`${priority.name} ${priority.why}`),
      )
      expect(match, `gear priorities cover ${entry.label}`).toBe(true)
    }

    const fcrPriorities = build.gearPriorities.filter((priority) =>
      /\bFCR\b|Faster Cast Rate/i.test(`${priority.name} ${priority.why}`),
    )
    expect(fcrPriorities.length, 'FCR priority entries').toBeGreaterThan(0)
    for (const priority of fcrPriorities) {
      expect(
        `${priority.name} ${priority.why}`,
        `${priority.name} restricts FCR to swap or teleport`,
      ).toMatch(/teleport|swap/i)
    }
    const fcrText = fcrPriorities.map((priority) => `${priority.name} ${priority.why}`).join(' ')
    expect(fcrText).toMatch(/Zeal does not use FCR/i)
    expect(fcrText).toMatch(/ignore it on your main weapon/i)
    expect(fcrText).toMatch(/48%/)
  })

  it('cites the FCR Teleport swap advice at guide 57 and drops guide 353 from +skills', () => {
    const guideId = 'mrllama-zealot-guide'
    const fcrPriority = build.gearPriorities.find((priority) =>
      /\bFCR\b|Faster Cast Rate/i.test(`${priority.name} ${priority.why}`),
    )
    expect(fcrPriority, 'FCR priority').toBeDefined()
    expect(
      fcrPriority?.sources.some((ref) => ref.sourceId === guideId && ref.at === 57),
      'FCR priority cites the Zealot guide at 57s',
    ).toBe(true)

    const skillsPriority = build.gearPriorities.find((priority) =>
      /\+\s*skills?\b|plus skills/i.test(`${priority.name} ${priority.why}`),
    )
    expect(skillsPriority, '+skills priority').toBeDefined()
    expect(
      skillsPriority?.sources.some((ref) => ref.sourceId === guideId && ref.at === 353),
      '+skills priority no longer cites the Zealot guide at 353s',
    ).toBe(false)
    expect(
      skillsPriority?.sources.some((ref) => ref.sourceId === guideId && ref.at === 588),
      '+skills priority still cites the Zealot guide at 588s',
    ).toBe(true)
  })

  it('gives scepter guidance, scepter sources and the FCR advice with no em-dashes', () => {
    expect(build.scepters.length).toBeGreaterThan(0)
    for (const line of build.scepters) {
      expect(line.trim(), 'scepter line').not.toBe('')
      expect(line, `em-dash in ${line}`).not.toContain('\u2014')
    }
    expect(build.scepterSources.length).toBeGreaterThan(0)
    for (const ref of build.scepterSources) {
      expect(sourceIds.has(ref.sourceId), `scepter source ${ref.sourceId}`).toBe(true)
    }

    const text = build.scepters.join(' ')
    expect(text).toMatch(/\+(?:Paladin|Combat) skills/i)
    expect(text).toMatch(/\+(?:Holy Fire|Zeal|Fanaticism)/i)
    expect(text).toMatch(/Faster Cast Rate|\bFCR\b/i)
    expect(text).toMatch(/Zeal/i)
    expect(text).toMatch(/Weapon damage and attack speed matter more than Faster Cast Rate/i)
    expect(text).toMatch(/plain white Scepter from Akara/i)
    expect(text).toMatch(/Den of Evil/i)
    expect(text).toMatch(/Reroll magic Scepters with chipped gems/i)

    const strings = collectStrings({
      phases: build.phases,
      gearPriorities: build.gearPriorities,
      scepters: build.scepters,
      scepterSources: build.scepterSources,
    })
    for (const value of strings) {
      expect(value, `em-dash in ${JSON.stringify(value)}`).not.toContain('\u2014')
    }
  })
})

describe('Paladin gear guide configuration and why clauses', () => {
  it('configures the gear guide and resolves it on level and endgame pages', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro).toBe(
      'Check new gear against these stats first, then keep the bases your runewords still need.',
    )
    expect(guide.keepTitle).toBe('Which scepters to keep')
    expect(guide.keepIntro).toBe('Keep these scepters for Holy Fire leveling and later +skills.')
    expect(guide.priorities.map((item) => item.name)).toEqual(
      build.gearPriorities.map((item) => item.name),
    )
    expect(guide.keep).toEqual(build.scepters)
    expect(guide.keepSources).toEqual(build.scepterSources)
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    for (const priority of guide.priorities) {
      expect(priority.name.trim()).not.toBe('')
      expect(priority.why.trim()).not.toBe('')
      expect(priority.sources.length).toBeGreaterThan(0)
    }

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )
    for (const priority of resolved.gearGuide.priorities) {
      for (const ref of priority.sources) {
        expect(sourceIds.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
        expect(ref.url).toMatch(/^https?:\/\//)
      }
    }

    const level3 = resolveBuildLevel(build, 3)
    expect(level3.gearGuide.title).toBe(guide.title)
    expect(level3.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(level3.gearGuide.keep).toEqual(guide.keep)
    expect(level3.gearGuide.priorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )
    const endgame = resolveBuildEndgame(build)
    expect(endgame.gearGuide.title).toBe(guide.title)
    expect(endgame.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgame.gearGuide.keep).toEqual(guide.keep)
    const sourceKey = (ref: (typeof level3.sources)[number]) =>
      `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
    const pageKeys = new Set(level3.sources.map(sourceKey))
    for (const ref of [
      ...level3.gearGuide.priorities.flatMap((item) => item.sources),
      ...level3.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(sourceKey(ref)), `level 3 page source ${sourceKey(ref)}`).toBe(true)
    }
  })

  it('keeps the updated Paladin action and note why clauses', () => {
    const gear = build.milestones.gear
    const quests = build.milestones.quests
    const gearByItem = (item: string) => gear.find((entry) => entry.item === item)
    const questById = (id: string) => quests.find((entry) => entry.id === id)

    expect(gearByItem('Scepter')?.action).toBe(
      'Buy a plain Scepter from Akara after the Den of Evil and equip it for better Holy Fire damage and +skills.',
    )
    expect(gearByItem('Steel')?.note).toBe(
      'Tir + El in a white 2-socket Scimitar for fast attacks and Open Wounds while Holy Fire carries the damage.',
    )
    expect(gearByItem('Nadir')?.note).toBe(
      'Optional Nef + Tir helm for cheap early stats and Cloak of Shadows charges. Save a white 2-socket helm for Lore later.',
    )
    expect(gearByItem('Stealth')?.note).toBe(
      'Tal + Eth in a 2-socket body armor for Faster Run/Walk and Faster Cast Rate.',
    )
    expect(gearByItem('Gemmed Cap (2 Ral runes)')?.action).toBe(
      'Put 2 Ral runes in a 2-socket white helm and equip it for fire resistance.',
    )
    expect(gearByItem('Staff of Teleportation')?.action).toBe(
      'Equip the Staff of Teleportation you bought from Ormus to get out of trouble and skip walls.',
    )
    expect(gearByItem("Ancient's Pledge")?.note).toBe(
      'Ral + Ort + Tal in a Paladin shield for cheap extra resistances.',
    )
    expect(gearByItem('Lore')?.note).toBe('Ort + Sol in a 2-socket helm for cheap +skills.')
    expect(gearByItem('Honor')?.note).toBe(
      'Mid-tier melee weapon and a damage upgrade for entering Nightmare Act 1.',
    )
    expect(gearByItem('Rhyme')?.note).toBe(
      'Shael + Eth in a 2-socket Paladin shield for Cannot Be Frozen and resistances.',
    )
    expect(gearByItem('Smoke')?.note).toBe(
      'Nef + Lum for budget resistances until the Treachery runes are ready.',
    )
    expect(gearByItem('Treachery')?.note).toBe(
      'Shael + Thul + Lem for Fade resistances, IAS and survivability.',
    )
    expect(gearByItem('Spirit')?.note).toBe(
      'Tal + Thul + Ort + Amn in a 4-socket Paladin shield with the highest resistances for skills, FCR and mana.',
    )
    expect(gearByItem('Duress')?.note).toBe(
      'Shael + Um + Thul. Optional if an Um drops, for Crushing Blow, Open Wounds and resists.',
    )
    expect(gearByItem('Oath or a better weapon')?.note).toBe(
      'Oath or a better melee weapon for a Hell-ready damage upgrade. Grief is the endgame target.',
    )
    expect(gearByItem('Grief')?.note).toBe(
      'Endgame weapon target and the best weapon for the Zealot, for its top damage.',
    )
    expect(gearByItem('Fortitude')?.note).toBe(
      'Endgame armor target and best in slot for the Zealot, with 300% enhanced damage.',
    )

    expect(questById('early-den-of-evil')?.action).toBe(
      "Clear the Den of Evil in Act 1 for the skill point and Akara's free respec.",
    )
    expect(questById('mid-larzuk-socket')?.action).toBe(
      "Use the Normal socket reward to add sockets to a white Paladin shield base for Ancient's Pledge, or save it for a 4-socket Spirit shield later.",
    )
    expect(questById('mid-anya')?.action).toBe(
      'Rescue Anya in the Frozen River in Act 5 Normal, then talk to her in Harrogath for +10% to all resistances.',
    )
    expect(questById('mid-akara-respec')?.action).toBe(
      "Use Akara's free respec at level 30 to switch from Holy Fire to Fanaticism, Zeal and Sacrifice.",
    )
    expect(questById('mid-charsi-imbue')?.action).toBe(
      'Save the Act 1 Normal imbue for a circlet in Nightmare to roll a rare circlet with useful Paladin stats.',
    )
  })
})
