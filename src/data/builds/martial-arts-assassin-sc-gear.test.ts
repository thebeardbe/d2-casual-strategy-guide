import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireMartialArts(): CharacterBuild {
  const build = findBuildById('martial-arts-assassin-sc')
  if (!build) throw new Error('Missing martial-arts-assassin-sc build')
  return build
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function collectRefs(value: unknown): ResolvedRefLike[] {
  if (Array.isArray(value)) return value.flatMap(collectRefs)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (
      typeof record.sourceId === 'string' &&
      typeof record.label === 'string' &&
      typeof record.url === 'string'
    ) {
      return [record as unknown as ResolvedRefLike]
    }
    return Object.values(record).flatMap(collectRefs)
  }
  return []
}

function hasConcreteRequirement(requirement: string): boolean {
  return /\d/.test(requirement) || /no (str|strength)/i.test(requirement)
}

function assertSourcesResolve(build: CharacterBuild, value: unknown, context: string): void {
  const sourceById = new Map(build.sources.map((source) => [source.id, source]))
  for (const ref of collectRefs(value)) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    expect(ref.label, `${context} ${ref.sourceId} label`).toBe(source.label)
    expect(ref.url, `${context} ${ref.sourceId} url`).toMatch(/^https?:\/\//)
    expect(() => new URL(ref.url), `${context} ${ref.sourceId} url parses`).not.toThrow()
    if (ref.at !== undefined) {
      expect(source.kind, `${context} ${ref.sourceId} timestamp kind`).toBe('video')
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} ${ref.url}`).toBe(true)
    }
  }
}

const build = requireMartialArts()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

function resolvedMilestone(level: number, item: string) {
  const found = pages[level - 1].gear.find((entry) => entry.item === item)
  if (!found) throw new Error(`Missing resolved gear milestone level ${level} ${item}`)
  return found
}

function endgameOption(slotId: string, item: string, fromMercenary = false) {
  const slots = fromMercenary
    ? endgamePage.endgame.mercenary.gear
    : endgamePage.endgame.gear
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function assertRunewordAvailable(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  for (const version of build.versions) {
    expect(word?.versions, `${context} ${runewordId} in ${version}`).toContain(version)
  }
}

describe('martial-arts-assassin-sc gear milestones', () => {
  it('uses d2data claw and shield numbers and gives every milestone a concrete requirement', () => {
    expect(ITEM_REQUIREMENTS['Blade Talons']).toEqual({ reqstr: 50, reqdex: 50, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Greater Claws']).toEqual({ reqstr: 76, reqdex: 76, levelreq: 33 })
    expect(ITEM_REQUIREMENTS['Greater Talons']).toEqual({ reqstr: 79, reqdex: 79, levelreq: 37 })
    expect(ITEM_REQUIREMENTS['Runic Talons']).toEqual({ reqstr: 115, reqdex: 115, levelreq: 60 })
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Bone Shield'].reqstr).toBe(25)
    expect(ITEM_REQUIREMENTS['Monarch']).toEqual({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })

    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const entry of build.milestones.gear) {
      expect(entry.level, `${entry.item} level`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${entry.item} level`).toBeLessThanOrEqual(build.lastLevel)
      const resolved = resolvedMilestone(entry.level, entry.item)
      const context = `level ${entry.level} ${entry.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(
        hasConcreteRequirement(resolved.requirement),
        `${context} numeric or zero requirement: ${resolved.requirement}`,
      ).toBe(true)
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      if (resolved.requiredStrength !== undefined && resolved.requiredStrength > 0) {
        expect(resolved.requirement, `${context} required Strength`).toContain(
          String(resolved.requiredStrength),
        )
      }
      if (resolved.requiredDexterity !== undefined && resolved.requiredDexterity > 0) {
        expect(resolved.requirement, `${context} required Dexterity`).toContain(
          String(resolved.requiredDexterity),
        )
      }
      if (entry.runewordId) assertRunewordAvailable(entry.runewordId, context)
    }
  })

  it('resolves key milestones from the d2data base and unique values', () => {
    const level1 = resolvedMilestone(1, 'Starting Katar')
    expect(level1.requirement).toBe('Katar base: 20 Str / 20 Dex')
    expect(level1.requiredStrength).toBe(20)
    expect(level1.requiredDexterity).toBe(20)
    expect(level1.statCheck).toContain('meets 20 Strength and 20 Dexterity')

    const level11 = resolvedMilestone(11, '3-row belt')
    expect(level11.requirement).toBe('Belt base: 25 Str / level 0')
    expect(level11.requiredStrength).toBe(25)
    expect(level11.statCheck).toContain('meets 25 Strength')

    const level12 = resolvedMilestone(12, 'Blade Talons')
    expect(level12.requirement).toBe(baseRequirement('Blade Talons').requirement)
    expect(level12.requiredStrength).toBe(50)
    expect(level12.requiredDexterity).toBe(50)
    expect(level12.statCheck).toContain('level 41 respec reaches 50/50')

    const level17 = resolvedMilestone(17, 'Stealth')
    expect(level17.requirement).toBe(
      runewordRequirement('2-socket body armor', 'stealth', 2).requirement,
    )
    expect(level17.requirement).toMatch(/Stealth requires level 17/)
    expect(level17.requirement).toMatch(/Quilted 12/)
    expect(level17.statCheck).toContain('At level 17 you have 25 Strength')

    const level21 = resolvedMilestone(21, "Ancient's Pledge")
    expect(level21.requirement).toBe(
      runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3).requirement,
    )
    expect(level21.requiredStrength).toBe(47)
    expect(level21.statCheck).toContain('short of 47 Strength')

    const level23 = resolvedMilestone(23, 'Pattern')
    expect(level23.requirement).toBe(
      runewordRequirement('Blade Talons', 'pattern', 3).requirement,
    )
    expect(level23.requiredStrength).toBe(50)
    expect(level23.requiredDexterity).toBe(50)

    const level24 = resolvedMilestone(24, 'Battle Staff of Teleportation')
    expect(level24.requirement).toMatch(/No Str or Dex requirement/)
    expect(level24.requirement).toMatch(/level 24/)
    expect(level24.statCheck).toContain('character level 24')

    const level25Strength = resolvedMilestone(25, 'Strength')
    expect(level25Strength.requirement).toBe(
      '2-socket claw: Blade Talons 50 Str / 50 Dex; Strength requires level 25',
    )
    expect(level25Strength.requiredStrength).toBe(50)
    expect(level25Strength.requiredDexterity).toBe(50)

    const level25Spirit = resolvedMilestone(25, 'Spirit')
    expect(level25Spirit.requirement).toBe(
      runewordRequirement('4-socket Crystal Sword', 'spirit', 4).requirement,
    )
    expect(level25Spirit.requiredStrength).toBe(43)
    expect(level25Spirit.optional).toBe(true)

    const level27 = resolvedMilestone(27, 'Lore')
    expect(level27.requirement).toBe(runewordRequirement('2-socket helm', 'lore', 2).requirement)
    expect(level27.requirement).toMatch(/Lore requires level 27/)
    expect(level27.statCheck).toContain('At level 27 you have 28 Strength')

    const level28 = resolvedMilestone(28, 'The Spirit Shroud')
    expect(level28.requirement).toBe(
      'Ghost Armor: 38 Str / level 22; The Spirit Shroud requires level 28',
    )
    expect(level28.requiredStrength).toBe(38)

    const level29Rhyme = resolvedMilestone(29, 'Rhyme')
    expect(level29Rhyme.requirement).toBe(
      runewordRequirement('2-socket Bone Shield', 'rhyme', 2).requirement,
    )
    expect(level29Rhyme.requiredStrength).toBe(25)
    expect(level29Rhyme.statCheck).toContain('meets 25 Strength')

    const level29Belt = resolvedMilestone(29, 'String of Ears')
    expect(level29Belt.requirement).toBe(uniqueSetRequirement('String of Ears').requirement)
    expect(level29Belt.requirement).toBe('20 Str / level 29')
    expect(level29Belt.requiredStrength).toBe(20)

    const level29Body = resolvedMilestone(29, 'Skin of the Vipermagi')
    expect(level29Body.requirement).toBe(uniqueSetRequirement('Skin of the Vipermagi').requirement)
    expect(level29Body.requirement).toBe('43 Str / level 29')
    expect(level29Body.requiredStrength).toBe(43)

    const level33 = resolvedMilestone(33, 'Greater Claws')
    expect(level33.requirement).toBe(baseRequirement('Greater Claws').requirement)
    expect(level33.requirement).toBe('76 Str / 76 Dex / level 33')
    expect(level33.requiredStrength).toBe(76)
    expect(level33.requiredDexterity).toBe(76)
    expect(level33.optional).toBe(true)

    const level37 = resolvedMilestone(37, 'Greater Talons')
    expect(level37.requirement).toBe(baseRequirement('Greater Talons').requirement)
    expect(level37.requirement).toBe('79 Str / 79 Dex / level 37')
    expect(level37.requiredStrength).toBe(79)
    expect(level37.requiredDexterity).toBe(79)
    expect(level37.optional).toBe(true)

    const level42 = resolvedMilestone(42, 'War Traveler')
    expect(level42.requirement).toBe('95 Str / level 42')
    expect(level42.requiredStrength).toBe(95)
    expect(level42.optional).toBe(true)

    const level45 = resolvedMilestone(45, 'Raven Frost')
    expect(level45.requirement).toBe('level 45')
    expect(level45.requiredStrength).toBe(0)
    expect(level45.requiredDexterity).toBe(0)

    const level47 = resolvedMilestone(47, 'Gore Rider')
    expect(level47.requirement).toBe('War Boots base: 125 Str / level 25; Gore Rider requires level 47')
    expect(level47.requiredStrength).toBe(125)
    expect(level47.optional).toBe(true)

    const level53 = resolvedMilestone(53, 'Mosaic')
    expect(level53.requirement).toBe(
      runewordRequirement('Greater Talons', 'mosaic', 3).requirement,
    )
    expect(level53.requirement).toBe(
      'Greater Talons base: 79 Str / 79 Dex; Mosaic requires level 53',
    )
    expect(level53.requiredStrength).toBe(79)
    expect(level53.requiredDexterity).toBe(79)
    expect(level53.note).toContain(
      'The Mosaic Runeword is disabled on Ladder. You are able to build it Non-Ladder and in Single Player.',
    )
    expect(level53.action).toMatch(/offline or non-Ladder/i)

    const level54 = resolvedMilestone(54, 'Spirit Monarch')
    expect(level54.requirement).toBe(
      'Monarch base: 156 Str / level 54; Spirit requires level 25',
    )
    expect(level54.requiredStrength).toBe(156)
    expect(level54.optional).toBe(true)

    const level62 = resolvedMilestone(62, 'Harlequin Crest')
    expect(level62.requirement).toBe(uniqueSetRequirement('Harlequin Crest').requirement)
    expect(level62.requirement).toBe('50 Str / level 62')
    expect(level62.requiredStrength).toBe(50)

    const level63 = resolvedMilestone(63, 'Laying of Hands')
    expect(level63.requirement).toBe(
      'Bramble Mitts: 50 Str / level 42; Laying of Hands requires level 63',
    )
    expect(level63.requiredStrength).toBe(50)

    const level64 = resolvedMilestone(64, 'Diadem base')
    expect(level64.requirement).toBe(baseRequirement('Diadem').requirement)
    expect(level64.requirement).toBe('level 64')
    expect(level64.optional).toBe(true)

    const level65 = resolvedMilestone(65, 'Enigma')
    expect(level65.requirement).toBe(runewordRequirement('Mage Plate', 'enigma', 3).requirement)
    expect(level65.requirement).toBe('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(level65.requiredStrength).toBe(55)

    const level67 = resolvedMilestone(67, "Mara's Kaleidoscope")
    expect(level67.requirement).toBe(uniqueSetRequirement("Mara's Kaleidoscope").requirement)
    expect(level67.requirement).toBe('level 67')
    expect(level67.requiredStrength).toBe(0)

    const level75 = resolvedMilestone(75, 'Crack of the Heavens')
    expect(level75.requirement).toBe(uniqueSetRequirement('Crack of the Heavens').requirement)
    expect(level75.requirement).toBe('level 75')
    expect(level75.requiredStrength).toBe(0)
    expect(level75.requiredDexterity).toBe(0)
  })

  it('uses only runeword ids that exist in both build versions', () => {
    const ids = new Set<string>()
    for (const entry of build.milestones.gear) {
      if (entry.runewordId) ids.add(entry.runewordId)
    }
    for (const slot of [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.add(option.runewordId)
      }
    }
    expect([...ids]).toEqual(
      expect.arrayContaining([
        'ancients-pledge',
        'call-to-arms',
        'duress',
        'enigma',
        'infinity',
        'lore',
        'mosaic',
        'pattern',
        'plague',
        'rhyme',
        'smoke',
        'spirit',
        'stealth',
        'treachery',
      ]),
    )
    for (const id of ids) assertRunewordAvailable(id, 'build')
  })
})

describe('martial-arts-assassin-sc gear guide config', () => {
  it('uses the claw and base keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which claws and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(guide.priorities.some((priority) => priority.derived === true)).toBe(true)
    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const name of [
      '+Martial Arts and +All Skills',
      'Claw staffmods to check',
      'Attack rating is a real damage stat',
      'Faster claw bases matter more than weapon damage',
      'Weapon damage is mostly irrelevant',
      'Cannot Be Frozen is mandatory',
      'Resistances before Nightmare and Hell',
      'Life first, then damage',
      'Mana after each kill works',
      'IAS pushes attack speed',
      'Crushing blow for bosses and council',
      "Death's Hand and Death's Guard pair",
      'Low requirements and Mosaic',
    ]) {
      expect(priorityNames, `priority ${name}`).toContain(name)
    }
    const priorityText = guide.priorities
      .map((priority) => `${priority.name}: ${priority.why}`)
      .join('\n')
    expect(priorityText).toMatch(/80% in Act 5 Normal and 40% at level 61/)
    expect(priorityText).toMatch(/Burst of Speed 4 reaches 9 frames per attack/)
    expect(priorityText).toMatch(/25% crushing blow/)
    expect(priorityText).toMatch(/50% chance for finishers not to consume charges/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest-log wording in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    for (const token of [
      'Katar 20/20',
      'Blade Talons 50/50',
      'Greater Claws 76/76 at level 33',
      'Greater Talons 79/79 at level 37',
      'Suwayyah 99/99 level 44',
      'Runic Talons 115/115 at level 60',
      'Scissors Suwayyah 118/118 level 64',
      'Pattern (Tal, Ort, Thul, level 23)',
      'Mosaic (Mal, Gul, Amn, level 53, offline or non-Ladder)',
      'Strength (Amn, Tir, level 25)',
      'Crystal Sword 43 Strength',
      'Broad Sword 48 Strength',
      'Long Sword 55 Strength and 39 Dexterity',
      'Phase Blade 25 Strength and 136 Dexterity',
      'Kite Shield 47 Strength',
      'Large Shield 34 Strength',
      'Bone Shield (25 Strength)',
      'Grim Shield (58 Strength, level 25)',
      'Quilted 12',
      'Light Plate (41 Strength) for Treachery',
      'Mage Plate (55 Strength, level 25) for Enigma',
      'Monarch (156 Strength, level 54)',
      'Diadem level 64',
      'Bill 95 Strength and level 25',
      'Partizan 113 Strength and 67 Dexterity at level 23',
      'Thresher 152 Strength and 118 Dexterity at level 53',
      "Death's Hand plus Death's Guard (level 6)",
      '1 chipped gem plus 1 Ort rune',
    ]) {
      expect(keepText, `keep guide contains ${token}`).toContain(token)
    }
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(priorityNames)
    assertSourcesResolve(build, resolved.gearGuide, 'gear guide')
    for (const page of pages) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
    const pageSourceKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageSourceKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})

describe('martial-arts-assassin-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary and breakpoints', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore elemental Martial Arts Assassin/)
    expect(endgame.summary).toMatch(/respecs at level 41/)
    expect(endgame.summary).toMatch(/Mosaic is disabled on Ladder in Season 16/)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Phoenix Strike',
      '20 Claws of Thunder',
      '20 Blades of Ice',
      '4 Burst of Speed',
      '4 Claw Mastery',
      'Weapon Block',
      'Cloak of Shadows',
      'Mind Blast',
      'Fade',
      'Psychic Hammer',
      'Tiger Strike',
      'Cobra Strike',
      'Dragon Talon',
      'Dragon Claw',
      'Fists of Fire',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toContain('86 points')
    expect(endgame.skillPlan.finalTarget).toContain('Phoenix Strike 20, Dragon Talon 20')
    expect(endgame.skillPlan.finalTarget).toContain('Tiger Strike 15')
    expect(endgame.skillPlan.finalTarget).toContain('Blades of Ice 1')
    expect(endgame.skillPlan.finalTarget).toMatch(/needs a respec because it drops Blades of Ice/i)
    expect(endgame.skillPlan.finalTarget).toMatch(/Mosaic is disabled on Ladder in Season 16/i)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 per difficulty')
    expect(endgame.skillPlan.remaining).toContain(
      "Nightmare and Hell Lam Esen's Tome adds 10 more stat points",
    )
    expect(endgame.skillPlan.remaining).toContain('Dragon Talon (1 to 9)')
    expect(endgame.skillPlan.remaining).toContain('Claw Mastery (4 to 12)')
    expect(endgame.skillPlan.remaining).toContain(
      '+19 Dragon Talon, +14 Tiger Strike, +1 Weapon Block, minus 19 Blades of Ice, 3 Burst of Speed, 3 Claw Mastery and 1 Dragon Claw',
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/Maxroll maxes the physical side/)
    expect(endgame.skillPlan.differenceNote).toMatch(/swapping Blades of Ice for Fists of Fire/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    const statTargets = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
    }
    expect(statTargets.get('Strength')?.target).toContain('50 for Blade Talons at level 75')
    expect(statTargets.get('Strength')?.target).toContain('79 for Greater Talons')
    expect(statTargets.get('Strength')?.target).toContain('115 for Runic Talons')
    expect(statTargets.get('Strength')?.target).toContain('Strength only unlocks gear')
    expect(statTargets.get('Strength')?.note).toMatch(/29 more Strength and Dexterity/)
    expect(statTargets.get('Dexterity')?.target).toMatch(/Weapon Block is skill-based/i)
    expect(statTargets.get('Dexterity')?.note).toMatch(/59 extra points in each stat over base 20/)
    expect(statTargets.get('Dexterity')?.note).toMatch(/about 354 life/)
    expect(statTargets.get('Vitality')?.target).toContain(
      '315 points at level 75 in this plan for 335 total Vitality',
    )
    expect(statTargets.get('Vitality')?.note).toMatch(/3 life per point/)
    expect(statTargets.get('Vitality')?.note).toContain(
      '30 Strength, 30 Dexterity, 315 Vitality and 0 Energy',
    )
    expect(statTargets.get('Vitality')?.note).toMatch(/5 Normal Lam Esen points/)
    expect(statTargets.get('Energy')?.target).toBe('Base 25 is enough; 0 points in this plan.')
    expect(statTargets.get('Energy')?.note).toMatch(/Mana after each kill works/)
    expect(statTargets.get('Energy')?.note).toMatch(/Three to five mana per kill/)

    expect(endgame.mercenary.choice).toContain(
      'Act 2 Desert Mercenary with Blessed Aim while leveling',
    )
    expect(endgame.mercenary.choice).toContain('Holy Freeze in Nightmare')
    expect(endgame.mercenary.choice).toContain('Might with Infinity')
    expect(endgame.mercenary.note).toMatch(/building charges needs hits/i)
    expect(endgame.mercenary.note).toMatch(/shift and 1 to 4/i)
    expect(endgame.mercenary.differenceNote).toMatch(/Maxroll endgame uses a Might mercenary/)
    expect(endgame.mercenary.differenceNote).toContain("Fortitude and Andariel's Visage")
    expect(endgame.mercenary.differenceNote).toContain('Insight and Bulwark')
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)

    const breakpointNames = endgame.breakpoints.map((breakpoint) => breakpoint.name)
    for (const name of [
      'Attack speed (IAS)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Faster Cast Rate (FCR)',
      'Cannot Be Frozen (CBF)',
      'Charge timer',
    ]) {
      expect(breakpointNames, `breakpoint ${name}`).toContain(name)
    }
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
    }
    const breakpointText = endgame.breakpoints
      .map((breakpoint) => `${breakpoint.name}: ${breakpoint.target} ${breakpoint.note}`)
      .join('\n')
    expect(breakpointText).toMatch(/Burst of Speed 4 reaches 9 frames per attack/)
    expect(breakpointText).toMatch(/Burst of Speed 7 would need 30 gear IAS/)
    expect(breakpointText).toMatch(/At least 48% FHR/)
    expect(breakpointText).toMatch(/No Softcore block target/)
    expect(breakpointText).toMatch(/32% FBR/)
    expect(breakpointText).toMatch(/Pattern gives 30% FBR/)
    expect(breakpointText).toMatch(/45% FCR for Teleport with Enigma/)
    expect(breakpointText).toMatch(/105% on the Magic Find swap/)
    expect(breakpointText).toMatch(/Hit with a finisher every 15 seconds/)
    expect(breakpointText).toMatch(/every 14 seconds/)
    expect(breakpointText).toMatch(/Rhyme, The Spirit Shroud, Raven Frost/)
  })

  it('fills every player and mercenary gear slot with budget, mid and best requirements', () => {
    const endgame = endgamePage.endgame
    const playerSlots = endgame.gear.map((slot) => slot.slot)
    expect([...playerSlots].sort()).toEqual(
      [
        'amulet',
        'belt',
        'body',
        'boots',
        'charms',
        'gloves',
        'helm',
        'offhand',
        'ring',
        'weapon',
        'weapon-swap',
      ].sort(),
    )
    const mercSlots = endgame.mercenary.gear.map((slot) => slot.slot)
    expect([...mercSlots].sort()).toEqual(['merc-armor', 'merc-helm', 'merc-weapon'])

    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      for (const tier of ['budget', 'mid', 'best'] as const) {
        expect(tiers.has(tier), `${slot.slot} has ${tier} option`).toBe(true)
      }
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(
          hasConcreteRequirement(option.requirement),
          `${context} numeric or zero requirement: ${option.requirement}`,
        ).toBe(true)
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        if (option.requiredStrength !== undefined && option.requiredStrength > 0) {
          expect(option.requirement, `${context} required Strength`).toContain(
            String(option.requiredStrength),
          )
        }
        if (option.requiredDexterity !== undefined && option.requiredDexterity > 0) {
          expect(option.requirement, `${context} required Dexterity`).toContain(
            String(option.requiredDexterity),
          )
        }
      }
    }
  })

  it('matches d2data and runeword requirements for key player and mercenary options', () => {
    expect(endgameOption('weapon', 'Pattern Blade Talons')).toMatchObject({
      requirement: runewordRequirement('Blade Talons', 'pattern', 3).requirement,
      requiredStrength: 50,
      requiredDexterity: 50,
    })
    expect(endgameOption('weapon', 'Magic Greater Talons of +Martial Arts')).toMatchObject({
      requirement: '79 Str / 79 Dex / level 37',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(endgameOption('weapon', 'Mosaic Greater Talons')).toMatchObject({
      requirement: 'Greater Talons base: 79 Str / 79 Dex; Mosaic requires level 53',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(endgameOption('weapon', 'Mosaic Greater Talons')?.why).toMatch(
      /disabled on Ladder in Season 16/i,
    )
    expect(endgameOption('weapon', '2x Mosaic Runic Talons')).toMatchObject({
      requirement: 'Runic Talons base: 115 Str / 115 Dex; Mosaic requires level 53',
      requiredStrength: 115,
      requiredDexterity: 115,
    })
    expect(endgameOption('offhand', 'Rhyme Bone Shield')).toMatchObject({
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: uniqueSetRequirement('Stormshield').requirement,
      requiredStrength: 156,
    })
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toMatch(
      /No Str or Dex requirement/,
    )
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toMatch(/level 24/)
    expect(endgameOption('weapon-swap', 'Wand of Lower Resistance')).toMatchObject({
      requirement:
        'Bone Wand base: no Strength or Dexterity requirement; shopped Lower Resistance wands need level 36',
    })
    expect(endgameOption('weapon-swap', 'Strength')).toMatchObject({
      requirement: '2-socket claw: Blade Talons 50 Str / 50 Dex; Strength requires level 25',
      requiredStrength: 50,
      requiredDexterity: 50,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: runewordRequirement('Crystal Sword', 'call-to-arms', 5).requirement,
      requiredStrength: 43,
    })
    expect(endgameOption('helm', 'Lore')?.requirement).toBe(
      runewordRequirement('2-socket helm', 'lore', 2).requirement,
    )
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', "Griffon's Eye")).toMatchObject({
      requirement: 'level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Treachery')).toMatchObject({
      requirement: runewordRequirement('Light Plate', 'treachery', 3).requirement,
      requiredStrength: 41,
    })
    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requirement: uniqueSetRequirement('String of Ears').requirement,
      requiredStrength: 20,
    })
    expect(endgameOption('boots', 'Rare Myrmidon Greaves')).toMatchObject({
      requirement: 'Myrmidon Greaves base: 208 Str / level 65',
      requiredStrength: 208,
    })
    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: 'level 67',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Raven Frost')).toMatchObject({
      requirement: 'level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Crack of the Heavens')).toMatchObject({
      requirement: 'level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('merc-weapon', 'Insight', true)).toMatchObject({
      requirement: 'Bill base: 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Infinity', true)).toMatchObject({
      requirement: runewordRequirement('4-socket Thresher', 'infinity', 4).requirement,
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Kelpie Snare', true)).toMatchObject({
      requirement: uniqueSetRequirement('Kelpie Snare').requirement,
      requiredStrength: 77,
      requiredDexterity: 25,
    })
    expect(endgameOption('merc-armor', 'Fortitude', true)).toMatchObject({
      requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59',
      requiredStrength: 232,
    })
    expect(endgameOption('merc-helm', 'Bulwark', true)).toMatchObject({
      requirement: 'Winged Helm base: 115 Str / level 25; Bulwark requires level 35',
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", true)).toMatchObject({
      requirement: uniqueSetRequirement("Andariel's Visage").requirement,
      requiredStrength: 102,
    })
  })

  it('populates farming spots, notes and the Mosaic Ladder-disabled note', () => {
    const endgame = endgamePage.endgame
    expect(endgame.farmingSpots.length).toBeGreaterThanOrEqual(25)
    for (const farm of endgame.farmingSpots) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBe(75)
      expect(farm.toLevel, `${farm.id} toLevel`).toBe(99)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
    }
    const farmNames = endgame.farmingSpots.map((farm) => farm.name)
    for (const name of [
      'Mausoleum',
      'The Countess',
      'The Pit',
      'Andariel',
      'The Secret Cow Level',
      'Stony Tombs',
      'Ancient Tunnels',
      'The Summoner',
      'Arachnid Lair',
      'Lower Kurast',
      'Temple Runs',
      'Travincal',
      'Mephisto',
      'City of the Damned',
      'River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Thresh Socket',
      'Drifter Cavern',
      'Nihlathak',
      'Icy Cellar',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
      'Terror Zones',
      'Uber Tristram',
      'Uber Duriel (mini Uber)',
      'Uber Izual (mini Uber)',
      'Uber Lilith (mini Uber)',
    ]) {
      expect(farmNames, `farming spot ${name}`).toContain(name)
    }
    const icyCellar = endgame.farmingSpots.find((farm) => farm.name === 'Icy Cellar')
    expect(icyCellar?.starter, 'Icy Cellar is not starter friendly').not.toBe(true)
    expect(endgame.farmingSpots.filter((farm) => farm.starter === true).length).toBeGreaterThan(20)

    expect(endgame.notes.length).toBeGreaterThanOrEqual(10)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Mosaic is disabled on Ladder',
      'Physical skills versus elemental skills',
      'Respec timing conflict',
      'Fade versus Burst of Speed',
      'Mercenary aura conflict',
      'Attack rating in Hell',
      'Fists of Fire versus Blades of Ice',
      'Spirit sword and shield versus dual claws',
      'Shield or kick when survival is tight',
      'Gear upgrades in Hell',
      'Hardcore differences',
      'Ubers is out of scope for leveling',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const mosaicNote = endgame.notes.find((note) => note.title === 'Mosaic is disabled on Ladder')
    expect(mosaicNote?.text).toContain(
      'The Mosaic Runeword is disabled on Ladder. You are able to build it Non-Ladder and in Single Player',
    )
    expect(mosaicNote?.text).toMatch(/2026 RotW runs skip it because Mosaic is being reworked/i)
    const notesText = endgame.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(notesText).toMatch(/8-point delta/)
    expect(notesText).toMatch(/level 41 or 42/)
    expect(notesText).toMatch(/Fists of Fire may have been better/)
    expect(notesText).toMatch(/about 40% chance to hit/)
    expect(notesText).toMatch(/level 90 or higher/)
  })

  it('keeps all endgame and milestone sources resolvable', () => {
    assertSourcesResolve(build, endgamePage.endgame, 'endgame')
    assertSourcesResolve(build, build.milestones, 'milestones')
    assertSourcesResolve(build, pages, 'level pages')
  })
})
