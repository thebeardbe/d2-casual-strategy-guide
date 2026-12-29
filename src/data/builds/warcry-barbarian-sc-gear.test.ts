import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import {
  ITEM_REQUIREMENTS,
  baseRequirement,
  formatItemRequirement,
  runewordRequirement,
} from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import { findRunewordById, runewordsForVersion } from '../runes/runewords'
import type { CharacterBuild } from './types'

function requireWarcry(): CharacterBuild {
  const build = findBuildById('warcry-barbarian-sc')
  if (!build) throw new Error('Missing warcry-barbarian-sc build')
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

function collectRefs(
  value: unknown,
): Array<{ sourceId: string; label: string; url: string; at?: number }> {
  if (Array.isArray(value)) return value.flatMap(collectRefs)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (
      typeof record.sourceId === 'string' &&
      typeof record.label === 'string' &&
      typeof record.url === 'string'
    ) {
      return [record as { sourceId: string; label: string; url: string; at?: number }]
    }
    return Object.values(record).flatMap(collectRefs)
  }
  return []
}

function refKey(ref: { sourceId: string; at?: number; derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireWarcry()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

const UNIQUE_SET_OPTION_ITEMS: Record<string, string | string[]> = {
  'weapon|Wizardspike': 'Wizardspike',
  'offhand|Lidless Wall': 'Lidless Wall',
  'offhand|Stormshield': 'Stormshield',
  'helm|Tarnhelm or Peasant Crown': ['Tarnhelm', 'Peasant Crown'],
  'helm|Harlequin Crest': 'Harlequin Crest',
  'body|Skin of the Vipermagi': 'Skin of the Vipermagi',
  "body|Skullder's Ire": "Skullder's Ire",
  'gloves|Bloodfist': 'Bloodfist',
  'gloves|Chance Guards': 'Chance Guards',
  'gloves|Magefist': 'Magefist',
  "gloves|Trang-Oul's Claws": "Trang-Oul's Claws",
  'belt|Goldwrap': 'Goldwrap',
  'belt|String of Ears': 'String of Ears',
  'belt|Arachnid Mesh': 'Arachnid Mesh',
  "belt|Verdungo's Hearty Cord": "Verdungo's Hearty Cord",
  "boots|Hsarus' Iron Heel": "Hsarus' Iron Heel",
  'boots|Waterwalk': 'Waterwalk',
  "boots|Natalya's Soul": "Natalya's Soul",
  'boots|War Traveler': 'War Traveler',
  "boots|Aldur's Advance": "Aldur's Advance",
  "amulet|Mara's Kaleidoscope": "Mara's Kaleidoscope",
  'ring|Stone of Jordan': 'Stone of Jordan',
  "ring|Stone of Jordan or Bul-Kathos' Wedding Band": [
    'Stone of Jordan',
    "Bul-Kathos' Wedding Band",
  ],
  "charms|Gheed's Fortune": "Gheed's Fortune",
  'charms|Hellfire Torch and Annihilus': ['Hellfire Torch', 'Annihilus'],
  'merc-helm|Rockstopper': 'Rockstopper',
  "merc-helm|Tal Rasha's Horadric Crest": "Tal Rasha's Horadric Crest",
  "merc-helm|Andariel's Visage": "Andariel's Visage",
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

describe('warcry-barbarian-sc item requirements', () => {
  it('holds the d2data numbers for swords, flails, shields and polearms', () => {
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Long Sword']).toMatchObject({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toMatchObject({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS.Flail).toMatchObject({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS.Monarch).toMatchObject({ reqstr: 156, reqdex: 0, levelreq: 54 })
    expect(ITEM_REQUIREMENTS.Aegis).toMatchObject({ reqstr: 219, reqdex: 0, levelreq: 59 })
    expect(ITEM_REQUIREMENTS['Bone Shield'].reqstr).toBe(25)
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Grim Shield']).toMatchObject({ reqstr: 58, reqdex: 0, levelreq: 25 })
    expect(ITEM_REQUIREMENTS.Bill).toMatchObject({ reqstr: 95, reqdex: 0, levelreq: 25 })
    expect(ITEM_REQUIREMENTS.Partizan).toMatchObject({ reqstr: 113, reqdex: 67, levelreq: 23 })
    expect(ITEM_REQUIREMENTS.Thresher).toMatchObject({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, reqdex: 0, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud'].reqstr).toBe(77)
    expect(ITEM_REQUIREMENTS['Archon Plate'].reqstr).toBe(103)
    expect(ITEM_REQUIREMENTS.Shako).toMatchObject({ reqstr: 50, reqdex: 0, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Berserker Axe']).toMatchObject({ reqstr: 138, reqdex: 59, levelreq: 64 })

    expect(formatItemRequirement('Crystal Sword')).toBe('43 Str')
    expect(formatItemRequirement('Flail')).toBe('41 Str / 35 Dex')
    expect(formatItemRequirement('Thresher')).toBe('152 Str / 118 Dex / level 53')
    expect(baseRequirement('3-socket Flail')).toEqual({
      requirement: '41 Str / 35 Dex',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(baseRequirement('4-socket Crystal Sword')).toEqual({
      requirement: '43 Str',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(baseRequirement('3-socket Kite Shield')).toEqual({
      requirement: '47 Str',
      requiredStrength: 47,
      requiredDexterity: 0,
    })
  })
})

describe('warcry-barbarian-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete numeric requirements and a stat check', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === milestone.item && item.slot === milestone.slot,
      )
      expect(resolved, `level ${milestone.level} ${milestone.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${milestone.level} ${milestone.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} tooltip placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      if (!/\d/.test(resolved.requirement)) {
        expect(resolved.requirement, `${context} zero requirement wording`).toMatch(
          /No Strength or Dexterity requirement|No Str or Dex requirement/i,
        )
      }
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of resolved.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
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
    }
  })

  it('resolves key milestones from the d2data base and unique values', () => {
    const level4 = pages[3]
    const scepters = level4.gear.find((item) => item.item === 'Scepters x2')
    expect(scepters?.requirement).toBe('25 Str')
    expect(scepters?.requiredStrength).toBe(25)
    expect(scepters?.statCheck).toContain('meets 25 Strength')
    expect(scepters?.action).toContain('Buy two plain Scepters from Akara after the Den of Evil')

    const level9 = pages[8]
    const bloodfist = level9.gear.find((item) => item.item === 'Bloodfist')
    expect(bloodfist?.requirement).toBe('level 9')
    expect(bloodfist?.requiredStrength).toBe(0)
    expect(bloodfist?.optional).toBe(true)

    const level13 = pages[12]
    const nadir = level13.gear.find((item) => item.item === 'Nadir')
    expect(nadir?.requirement).toBe(
      'Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str',
    )
    expect(nadir?.runewordId).toBe('nadir')
    expect(nadir?.statCheck).toContain('At level 13 you have 41 Strength')

    const level15 = pages[14]
    const malice = level15.gear.find((item) => item.item === 'Malice')
    expect(malice?.requirement).toBe('41 Str / 35 Dex')
    expect(malice?.requiredStrength).toBe(41)
    expect(malice?.requiredDexterity).toBe(35)
    expect(malice?.runewordId).toBe('malice')
    expect(malice?.statCheck).toContain('meets 41 Strength and 35 Dexterity')
    const gemmedFlail = level15.gear.find((item) => item.item === 'Gemmed Flail (3 Tal runes)')
    expect(gemmedFlail?.requirement).toBe('41 Str / 35 Dex')

    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.requirement).toBe(
      'Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str',
    )
    expect(stealth?.statCheck).toContain('At level 17 you have 41 Strength')

    const level21 = pages[20]
    const ancientsPledge = level21.gear.find((item) => item.item === "Ancient's Pledge")
    expect(ancientsPledge?.requirement).toBe('47 Str')
    expect(ancientsPledge?.requiredStrength).toBe(47)
    expect(ancientsPledge?.statCheck).toContain('short of 47 Strength')

    const level24 = pages[23]
    const teleport = level24.gear.find((item) => item.item === 'Staff of Teleportation')
    expect(teleport?.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(teleport?.statCheck).toContain('character level 24')

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe(
      'Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str',
    )
    const insight = level27.gear.find((item) => item.item === 'Insight')
    expect(insight?.requirement).toBe(
      'Base varies: Scythe 41 Str / 41 Dex, War Scythe 80 Str / 80 Dex, Bill 95 Str / level 25, Partizan 113 Str / 67 Dex; Insight requires level 27',
    )
    expect(insight?.statCheck).toContain('Mercenary item')

    const level29 = pages[28]
    const rhyme = level29.gear.find((item) => item.item === 'Rhyme')
    expect(rhyme?.requirement).toBe('25 Str')
    expect(rhyme?.requiredStrength).toBe(25)

    const level31 = pages[30]
    const spirit = level31.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.requirement).toBe('43 Str')
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.statCheck).toContain('meets 43 Strength')
    expect(spirit?.action).toContain('Larzuk socket reward')
    expect(spirit?.action).toContain('Crystal Sword')

    const level35 = pages[34]
    const black = level35.gear.find((item) => item.item === 'Black')
    expect(black?.requirement).toBe('41 Str / 35 Dex')
    expect(black?.runes).toBe('Thul + Io + Nef')

    const level42 = pages[41]
    const arreats = level42.gear.find((item) => item.item === "Arreat's Face")
    expect(arreats?.requirement).toBe('118 Str / level 42')
    expect(arreats?.requiredStrength).toBe(118)
    expect(arreats?.statCheck).toContain('short of 118 Strength')

    const level55 = pages[54]
    const hoto = level55.gear.find((item) => item.item === 'Heart of the Oak')
    expect(hoto?.requirement).toBe('41 Str / 35 Dex')
    expect(hoto?.runewordId).toBe('heart-of-the-oak')

    const level62 = pages[61]
    const shako = level62.gear.find((item) => item.item === 'Harlequin Crest')
    expect(shako?.requirement).toBe('50 Str / level 62')
    expect(shako?.requiredStrength).toBe(50)

    const level65 = pages[64]
    const enigma = level65.gear.find((item) => item.item === 'Enigma')
    expect(enigma?.requirement).toBe('55 Str / level 25')
    expect(enigma?.statCheck).toContain('short of 55 Strength')

    const level73 = pages[72]
    const stormshield = level73.gear.find((item) => item.item === 'Stormshield')
    expect(stormshield?.requirement).toBe('156 Str / level 73')
    expect(stormshield?.requiredStrength).toBe(156)

    const level75 = pages[74]
    const reapers = level75.gear.find((item) => item.item === "The Reaper's Toll")
    expect(reapers?.requirement).toBe('Thresher: 152 Str / 118 Dex / level 75')
    expect(reapers?.statCheck).toContain('Mercenary item')
    const boneBreak = level75.gear.find((item) => item.item === 'Bone Break')
    expect(boneBreak?.requirement).toBe('level 75')
    const torch = level75.gear.find((item) => item.item === 'Hellfire Torch')
    expect(torch?.requirement).toBe('level 75')
  })

  it('uses valid runeword ids in both supported versions for milestones and endgame gear', () => {
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    const ids: string[] = []
    for (const milestone of build.milestones.gear) {
      if (milestone.runewordId) ids.push(milestone.runewordId)
    }
    for (const slot of [...build.endgame.gear, ...build.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.push(option.runewordId)
      }
    }
    expect(ids.length).toBeGreaterThan(10)
    for (const id of ids) {
      expect(findRunewordById(id), `runeword ${id} exists`).toBeDefined()
      expect(d2rIds.has(id), `${id} exists in d2r`).toBe(true)
      expect(rotwIds.has(id), `${id} exists in d2r-rotw`).toBe(true)
    }
  })
})

describe('warcry-barbarian-sc gear guide config', () => {
  it('uses the flail, sword and caster keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which flails, swords and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(10)
    expect(guide.keep.length).toBeGreaterThan(10)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const priorityText = guide.priorities.map((priority) => priority.name).join('\n')
    expect(priorityText).toMatch(/All Skills and \+ to Warcries/i)
    expect(priorityText).toMatch(/Faster Cast Rate to a breakpoint/i)
    expect(priorityText).toMatch(/Flat mana and mana per kill/i)
    expect(priorityText).toMatch(/Elemental resistances/i)
    expect(priorityText).toMatch(/Faster Hit Recovery/i)
    expect(priorityText).toMatch(/Life and Vitality multiplied by Battle Orders/i)
    expect(priorityText).toMatch(/Crushing Blow for the boss swap/i)
    expect(priorityText).toMatch(/Cannot Be Frozen/i)
    expect(priorityText).toMatch(/Magic Find/i)
    expect(priorityText).toMatch(/Faster Run\/Walk and a teleport staff/i)
    expect(priorityText).toMatch(/A few Energy points are not wasted/i)
    expect(priorityText).toMatch(/Mercenary survivability stats/i)
    expect(priorityText).toMatch(/Damage reduction and physical survivability/i)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
    }
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Crystal Sword 43 Strength/)
    expect(keepText).toMatch(/Broad Sword 48 Strength/)
    expect(keepText).toMatch(/Long Sword 55 Strength and 39 Dexterity/)
    expect(keepText).toMatch(/Dimensional Blade 85 Strength and 60 Dexterity at level 25/)
    expect(keepText).toMatch(/Phase Blade 25 Strength and 136 Dexterity at level 54/)
    expect(keepText).toMatch(/Flail needs 41 Strength and 35 Dexterity/)
    expect(keepText).toMatch(/Knout 82 Strength and 73 Dexterity at level 25/)
    expect(keepText).toMatch(/Scourge 125 Strength and 77 Dexterity at level 57/)
    expect(keepText).toMatch(/Monarch with 4 sockets for Spirit shield is Hell only and needs 156 Strength at level 54/)
    expect(keepText).toMatch(/Aegis at 219 Strength and level 59/)
    expect(keepText).toMatch(/Bone Shield at 25 Strength/)
    expect(keepText).toMatch(/Grim Shield at 58 Strength and level 25/)
    expect(keepText).toMatch(/Kite Shield 47 Strength, Large Shield 34, Tower Shield 75, Bone Shield 25/)
    expect(keepText).toMatch(/Mage Plate 55 at level 25/)
    expect(keepText).toMatch(/Dusk Shroud 77 at level 49/)
    expect(keepText).toMatch(/Archon Plate 103 at level 63/)
    expect(keepText).toMatch(/Destroyer Helm 151 at level 54/)
    expect(keepText).toMatch(/Scythe 41 Strength and 41 Dexterity/)
    expect(keepText).toMatch(/Bill 95 Strength at level 25/)
    expect(keepText).toMatch(/Thresher 152 Strength and 118 Dexterity at level 53/)
    expect(keepText).toMatch(/Giant Thresher 188 Strength and 140 Dexterity at level 66/)
    expect(keepText).toMatch(/Gheed's Fortune \(level 62\)/)
    expect(keepText).toMatch(/Bone Break \(level 75\)/)
    expect(keepText).toMatch(/Hellfire Torch \(level 75\)/)
    expect(keepText).toMatch(/Annihilus \(level 70\)/)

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
      expect(priority.sources.length, `${priority.name} resolved sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved source ${ref.sourceId}`).toBe(
          true,
        )
        expect(ref.label.trim()).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }
    for (const ref of resolved.gearGuide.keepSources) {
      expect(sourceById.has(ref.sourceId), `resolved keep source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    for (const page of pages) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
      expect(page.scepters).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('warcry-barbarian-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary, farming spots and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('18 War Cry')
    expect(endgame.skillPlan.currentAt75).toContain('18 Battle Cry')
    expect(endgame.skillPlan.currentAt75).toContain('17 Taunt')
    expect(endgame.skillPlan.currentAt75).toContain('8 Battle Orders')
    expect(endgame.skillPlan.currentAt75).toContain('4 Howl')
    expect(endgame.skillPlan.finalTarget).toMatch(/Find Potion/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Find Item/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Grim Ward/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest points')
    expect(endgame.skillPlan.remaining).toContain('4 in Nightmare and 4 in Hell')
    expect(endgame.skillPlan.remaining).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(endgame.skillPlan.remaining).toContain('5 per difficulty')
    expect(endgame.skillPlan.remaining).toMatch(/finish Battle Orders to 20, then Howl to 20/)
    expect(endgame.skillPlan.differenceNote?.trim()).not.toBe('')
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets).toHaveLength(4)
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
    }
    expect(endgame.statTargets[0].target).toContain('43 for Crystal Swords and Flails')
    expect(endgame.statTargets[0].note).toContain('50 covers Harlequin Crest')
    expect(endgame.statTargets[0].note).toContain('55 a Mage Plate Enigma')
    expect(endgame.statTargets[0].note).toContain("118 Arreat's Face")
    expect(endgame.statTargets[0].note).toContain('156 a Spirit Monarch or Stormshield')
    expect(endgame.statTargets[1].target).toContain('70 from the leveling plan')
    expect(endgame.statTargets[1].note).toContain('War Cry always hits')
    expect(endgame.statTargets[1].note).toContain('130 Dexterity')
    expect(endgame.statTargets[2].target).toContain('337 at level 75')
    expect(endgame.statTargets[2].note).toContain(
      'With 13 Strength, 50 Dexterity and 312 Vitality spent, level 75 ends at 43 Strength, 70 Dexterity, 337 Vitality, 10 Energy and 375 points spent',
    )
    expect(endgame.statTargets[2].note).toContain(
      '10 Nightmare and Hell Lam Esen stat points (5 per difficulty)',
    )
    expect(endgame.statTargets[3].target).toBe('Base 10; no points in the leveling plan.')
    expect(endgame.statTargets[3].note).toContain('Insight')
    expect(endgame.statTargets[3].note).toContain('mana potion crit chance')

    expect(endgame.gear.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBeGreaterThan(0)
    expect(endgame.mercenary.choice).toContain('Act 2 Desert Mercenary with Might aura')
    expect(endgame.mercenary.choice).toContain('Greiz')
    expect(endgame.mercenary.note).toContain('Prayer')
    expect(endgame.mercenary.note).toContain('Insight')
    expect(endgame.mercenary.note).toContain("The Reaper's Toll")
    expect(endgame.mercenary.differenceNote?.trim()).not.toBe('')
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)

    const expectedPlayerSlots = [
      'weapon',
      'offhand',
      'helm',
      'body',
      'gloves',
      'belt',
      'boots',
      'amulet',
      'ring',
      'charms',
      'weapon-swap',
    ]
    expect(endgame.gear.map((slot) => slot.slot)).toEqual(expectedPlayerSlots)
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      for (const tier of ['budget', 'mid', 'best'] as const) {
        expect(tiers.has(tier), `${slot.slot} has ${tier} option`).toBe(true)
      }
      for (const option of slot.options) {
        expect(option.item.trim(), `${slot.slot} item`).not.toBe('')
        expect(option.why.trim(), `${slot.slot} ${option.item} why`).not.toBe('')
        expect(option.why, `${slot.slot} ${option.item} em-dash`).not.toContain('\u2014')
        expect(option.requirement.trim(), `${slot.slot} ${option.item} requirement`).not.toBe('')
        expect(option.requirement, `${slot.slot} ${option.item} tooltip placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${slot.slot} ${option.item} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        if (!/\d/.test(option.requirement)) {
          expect(option.requirement, `${slot.slot} ${option.item} zero requirement`).toMatch(
            /No Strength or Dexterity requirement/i,
          )
        }
        expect(option.sources.length, `${slot.slot} ${option.item} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${slot.slot} ${option.item} source`).toBe(true)
        }
        if (option.runewordId) {
          const expected = runewordRequirement(option.base, option.runewordId, option.sockets)
          expect(
            option.requirement,
            `${slot.slot} ${option.item} runeword requirement`,
          ).toBe(expected.requirement)
          if (expected.requiredStrength !== undefined) {
            expect(option.requiredStrength).toBe(expected.requiredStrength)
          }
          if (expected.requiredDexterity !== undefined) {
            expect(option.requiredDexterity).toBe(expected.requiredDexterity)
          }
        }
        const uniqueKey = UNIQUE_SET_OPTION_ITEMS[`${slot.slot}|${option.item}`]
        if (uniqueKey) {
          const expected = uniqueSetRequirement(uniqueKey)
          expect(option.requirement, `${slot.slot} ${option.item} unique requirement`).toBe(
            expected.requirement,
          )
          if (expected.requiredStrength !== undefined) {
            expect(option.requiredStrength).toBe(expected.requiredStrength)
          } else {
            expect(option.requiredStrength).toBeUndefined()
          }
          if (expected.requiredDexterity !== undefined) {
            expect(option.requiredDexterity).toBe(expected.requiredDexterity)
          } else {
            expect(option.requiredDexterity).toBeUndefined()
          }
        }
      }
    }

    const weapon = endgame.gear.find((slot) => slot.slot === 'weapon')
    const spirit = weapon?.options.find((option) => option.item === 'Spirit')
    expect(spirit?.requirement).toBe(
      '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
    )
    expect(spirit?.requiredStrength).toBe(43)
    const hoto = weapon?.options.find((option) => option.item === 'Heart of the Oak')
    expect(hoto?.requirement).toBe(
      '4-socket Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
    )
    expect(hoto?.requiredStrength).toBe(41)
    expect(hoto?.requiredDexterity).toBe(35)

    const offhand = endgame.gear.find((slot) => slot.slot === 'offhand')
    const ancients = offhand?.options.find((option) => option.item === "Ancient's Pledge")
    expect(ancients?.requirement).toBe(
      "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(47)
    const rhyme = offhand?.options.find((option) => option.item === 'Rhyme')
    expect(rhyme?.requirement).toBe(
      '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
    )
    const monarch = offhand?.options.find((option) => option.item === 'Spirit Monarch')
    expect(monarch?.requirement).toBe(
      '4-socket Monarch base: 156 Str; Spirit requires level 25',
    )
    expect(monarch?.requiredStrength).toBe(156)
    const stormshield = offhand?.options.find((option) => option.item === 'Stormshield')
    expect(stormshield?.requirement).toBe('156 Str / level 73')
    expect(stormshield?.requiredStrength).toBe(156)

    expect(endgameOption('weapon', 'Black')?.requirement).toBe(
      'Flail 41 Str / 35 Dex; Black requires level 35',
    )
    expect(endgameOption('body', 'Enigma')?.requirement).toBe(
      '3-socket Mage Plate base: 55 Str; Enigma requires level 65',
    )
    expect(endgameOption('helm', 'Harlequin Crest')?.requirement).toBe('50 Str / level 62')
    expect(endgameOption('gloves', 'Magefist')?.requirement).toBe('45 Str / level 23')
    expect(endgameOption('weapon-swap', 'Call to Arms')?.requirement).toBe(
      '5-socket Berserker Axe base: 138 Str / 59 Dex; Call to Arms requires level 57',
    )
    expect(endgameOption('merc-weapon', 'Insight')?.requirement).toBe(
      '4-socket Bill base: 95 Str; Insight requires level 27',
    )
    expect(endgameOption('merc-weapon', "The Reaper's Toll")?.requirement).toBe(
      '152 Str / 118 Dex / level 75',
    )
    expect(endgameOption('merc-helm', 'Temper')?.requirement).toBe(
      '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Temper requires level 35',
    )

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    const farmNames = endgame.farmingSpots.map((farm) => farm.name)
    expect(farmNames).toEqual([
      'Mausoleum',
      'The Pit',
      'The Countess',
      'Travincal',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
    ])
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim()).not.toBe('')
      expect(farm.target.trim()).not.toBe('')
      expect(farm.why.trim()).not.toBe('')
      expect(farm.difficulty).toBe('hell')
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      expect(farm.sources.length).toBeGreaterThan(0)
      if (farm.name !== 'The Countess') expect(farm.starter, `${farm.name} starter`).toBe(true)
      if (farm.name === 'The Countess') expect(farm.starter).toBeUndefined()
    }

    expect(endgame.notes.length).toBeGreaterThan(0)
    const notesByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    for (const note of endgame.notes) {
      expect(note.title.trim()).not.toBe('')
      expect(note.text.trim()).not.toBe('')
      expect(note.sources.length).toBeGreaterThan(0)
    }
    for (const title of [
      'Respec timing conflict',
      'Dexterity and block conflict',
      'Battle Orders versus Howl order',
      'Skill list omissions',
      'Spirit versus Heart of the Oak',
      'Energy investment conflict',
      'Mercenary aura conflict',
      'Level expectations',
      'Physical immunes and Grim Ward',
      'Hardcore and softcore differences',
      'Points past 75 and full max',
      'Magic Find variant',
      'War Cry mana cost',
    ]) {
      expect(notesByTitle.has(title), `endgame note ${title}`).toBe(true)
    }
    expect(notesByTitle.get('Respec timing conflict')?.text).toContain(
      'level 31 respec with 34 legal points',
    )
    expect(notesByTitle.get('Dexterity and block conflict')?.text).toContain('70 Dexterity')
    expect(notesByTitle.get('Dexterity and block conflict')?.text).toContain('130 Dexterity')
    expect(notesByTitle.get('Battle Orders versus Howl order')?.text).toContain(
      'Battle Orders at 8 and Howl at 4',
    )
    expect(notesByTitle.get('Skill list omissions')?.text).toContain(
      'Find Potion, Increased Stamina, Shout and Battle Command',
    )
    expect(notesByTitle.get('Skill list omissions')?.text).toContain('34-point respec')
    expect(notesByTitle.get('Spirit versus Heart of the Oak')?.text).toContain('Dual Spirit')
    expect(notesByTitle.get('Spirit versus Heart of the Oak')?.text).toContain(
      'dual Heart of the Oak',
    )
    expect(notesByTitle.get('Energy investment conflict')?.text).toContain('base 10 Energy')
    expect(notesByTitle.get('Mercenary aura conflict')?.text).toContain('Might')
    expect(notesByTitle.get('Level expectations')?.text).toContain(
      'Eldritch, Pindleskin or Nightmare Terror Zones',
    )
    expect(notesByTitle.get('Physical immunes and Grim Ward')?.text).toContain(
      'exactly 100% physical resistance',
    )
    expect(notesByTitle.get('Physical immunes and Grim Ward')?.text).toContain('Bone Break')
    expect(notesByTitle.get('Hardcore and softcore differences')?.text).toContain('Stormshield')
    expect(notesByTitle.get('Points past 75 and full max')?.text).toContain('level 97')
    expect(notesByTitle.get('Magic Find variant')?.text).toContain('200% Faster Cast Rate')
    expect(notesByTitle.get('Magic Find variant')?.text).toContain('2500 to 3500 life')
    expect(notesByTitle.get('War Cry mana cost')?.text).toContain('40 mana')
    expect(notesByTitle.get('War Cry mana cost')?.text).toContain('0.75')
    expect(notesByTitle.get('War Cry mana cost')?.text).toContain('25.7')
  })

  it('sources the FCR, FHR, IAS and FBR breakpoints with exact values', () => {
    const breakpoints = endgamePage.endgame.breakpoints
    expect(breakpoints).toHaveLength(4)
    for (const breakpoint of breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source`).toBe(true)
      }
    }

    const fcr = breakpoints.find((breakpoint) => /Faster Cast Rate/i.test(breakpoint.name))
    expect(fcr).toBeDefined()
    expect(fcr?.target).toBe(
      '105% for the starter and standard setup; 200% for the Magic Find variant.',
    )
    expect(fcr?.note).toContain('0, 9, 15, 20, 37, 39, 63, 86, 105 and 200')
    expect(fcr?.note).toContain('13 down to 7 frames')
    expect(fcr?.sources.some((ref) => ref.sourceId === 'maxroll-breakpoints-animations')).toBe(true)

    const fhr = breakpoints.find((breakpoint) => /Faster Hit Recovery/i.test(breakpoint.name))
    expect(fhr?.target).toBe('48% FHR for 5 frames.')
    expect(fhr?.note).toContain('0, 7, 15, 27, 48, 86 and 200')
    expect(fhr?.note).toContain('9 down to 3 frames')
    expect(fhr?.note).toContain('Spirit supplies 55% FHR')
    expect(fhr?.note).toContain('Stealth supplies 25% FHR')

    const ias = breakpoints.find((breakpoint) => /Attack speed/i.test(breakpoint.name))
    expect(ias?.target).toBe('Not needed for War Cry.')
    expect(ias?.note).toMatch(/Faster Cast Rate, not Increased Attack Speed/i)

    const fbr = breakpoints.find((breakpoint) => /Faster Block Rate/i.test(breakpoint.name))
    expect(fbr?.target).toBe('Only matters if you carry a shield for block.')
    expect(fbr?.note).toContain('0, 9, 20, 42 and 86')
    expect(fbr?.note).toContain('7 down to 3 frames')
  })

  it('has no em-dashes, placeholders or unresolved refs in the endgame page', () => {
    for (const text of collectStrings({ endgame: endgamePage, gearGuide: endgamePage.gearGuide })) {
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      expect(text, `quest log in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `tooltip in ${JSON.stringify(text)}`).not.toMatch(/check the item tooltip/i)
      expect(text, `meta wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry|curated runeword list|mode\s*['"](?:softcore|hardcore)['"]/i,
      )
    }
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of collectRefs(endgamePage)) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame ref source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
      }
      expect(pageKeys.has(refKey(ref as { sourceId: string; at?: number }))).toBe(true)
    }
  })
})
