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
}

function requireWindDruid(): CharacterBuild {
  const build = findBuildById('wind-druid-sc')
  if (!build) throw new Error('Missing wind-druid-sc build')
  return build
}

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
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

const build = requireWindDruid()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

const UNIQUE_SET_OPTION_ITEMS: Record<string, string> = {
  'weapon|Wizardspike': 'Wizardspike',
  'offhand|Lidless Wall': 'Lidless Wall',
  'helm|Peasant Crown': 'Peasant Crown',
  'helm|Tarnhelm': 'Tarnhelm',
  'helm|Rockstopper': 'Rockstopper',
  'helm|Harlequin Crest': 'Harlequin Crest',
  'helm|Crown of Ages': 'Crown of Ages',
  'body|Skin of the Vipermagi': 'Skin of the Vipermagi',
  "body|Skullder's Ire": "Skullder's Ire",
  'gloves|Bloodfist': 'Bloodfist',
  'gloves|Magefist': 'Magefist',
  'gloves|Chance Guards': 'Chance Guards',
  "gloves|Trang-Oul's Claws": "Trang-Oul's Claws",
  'belt|Goldwrap': 'Goldwrap',
  'belt|String of Ears': 'String of Ears',
  "belt|Verdungo's Hearty Cord": "Verdungo's Hearty Cord",
  'belt|Arachnid Mesh': 'Arachnid Mesh',
  "boots|Hsarus' Iron Heel": "Hsarus' Iron Heel",
  "boots|Natalya's Soul": "Natalya's Soul",
  'boots|Waterwalk': 'Waterwalk',
  "boots|Aldur's Advance": "Aldur's Advance",
  'boots|War Traveler': 'War Traveler',
  "amulet|Mara's Kaleidoscope": "Mara's Kaleidoscope",
  'ring|Stone of Jordan': 'Stone of Jordan',
  "ring|Bul-Kathos' Wedding Band": "Bul-Kathos' Wedding Band",
  'charms|Gheed\'s Fortune': "Gheed's Fortune",
  'charms|Annihilus': 'Annihilus',
  'charms|Druid Hellfire Torch': 'Hellfire Torch',
  "merc-helm|Tal Rasha's Horadric Crest": "Tal Rasha's Horadric Crest",
  "merc-helm|Andariel's Visage": "Andariel's Visage",
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

describe('wind-druid-sc item requirements', () => {
  it('holds the d2data numbers for the Druid bases and runewords', () => {
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Long Sword']).toEqual({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Large Shield'].reqstr).toBe(34)
    expect(ITEM_REQUIREMENTS['Monarch']).toEqual({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Flail']).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Phase Blade'].reqdex).toBe(136)
    expect(ITEM_REQUIREMENTS['Scarabshell Boots'].reqstr).toBe(91)

    expect(runewordRequirement('4-socket Crystal Sword', 'spirit', 4)).toEqual({
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3)).toEqual({
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('Flail', 'heart-of-the-oak', 4)).toEqual({
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(runewordRequirement('Mage Plate', 'enigma', 3)).toEqual({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
      requiredDexterity: 0,
    })
    expect(baseRequirement('staff with Teleport charges')).toEqual({
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
  })
})

describe('wind-druid-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirements, stat checks and valid runewords', () => {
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
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      if (!/no (?:Strength or Dexterity|Str or Dex) requirement/i.test(resolved.requirement)) {
        expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
      }
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder statCheck`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of resolved.sources) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
        expect(ref.label).toBe(source?.label)
        expect(ref.url).toMatch(/^https?:\/\//)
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
      if (resolved.runewordId) {
        const word = findRunewordById(resolved.runewordId)
        expect(word, `${context} runeword ${resolved.runewordId}`).toBeDefined()
        for (const version of build.versions) {
          expect(
            word?.versions,
            `${context} runeword ${resolved.runewordId} available in ${version}`,
          ).toContain(version)
        }
      }
    }
  })

  it('resolves key milestones from the d2data base values and planned stats', () => {
    const level19 = pages[18]
    const leaf = level19.gear.find((item) => item.item === 'Leaf')
    expect(leaf?.base).toBe('Short Staff')
    expect(leaf?.requirement).toBe('Short Staff base: No Str or Dex requirement; Leaf requires level 19')

    const level24 = pages[23]
    const teleport = level24.gear.find((item) => item.item === 'Battle Staff of Teleportation')
    expect(teleport?.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(teleport?.statCheck).toContain('character level 24')

    const level25 = pages[24]
    const spirit = level25.gear.find((item) => item.item === 'Spirit' && item.slot === 'weapon')
    expect(spirit?.base).toBe('4-socket Crystal Sword')
    expect(spirit?.requirement).toBe('4-socket Crystal Sword base: 43 Str; Spirit requires level 25')
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.statCheck).toContain('meets 43 Strength')
    const spiritMonarch = level25.gear.find((item) => item.item === 'Spirit (endgame goal)')
    expect(spiritMonarch?.requirement).toBe('Monarch base: 156 Str / level 54; Spirit requires level 25')
    expect(spiritMonarch?.requiredStrength).toBe(156)

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe(
      '2-socket helm: Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    )
    expect(lore?.statCheck).toContain('At level 27 you have 48 Strength')

    const level38 = pages[37]
    const spiritFinal = level38.gear.find((item) => item.item === 'Spirit (final)')
    expect(spiritFinal?.requirement).toBe(
      '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
    )
    expect(spiritFinal?.statCheck).toBe(
      'At level 38 your planned stats are 48 Strength and 20 Dexterity, which meets 43 Strength.',
    )

    const level42 = pages[41]
    const jalal = level42.gear.find((item) => item.item === "Jalal's Mane")
    expect(jalal?.requirement).toBe("Totemic Mask base: 65 Str; Jalal's Mane requires level 42")
    expect(jalal?.requiredStrength).toBe(65)
    expect(jalal?.statCheck).toContain('short of 65 Strength')
    expect(jalal?.statCheck).toContain('Move 17 points from Vitality into Strength')

    const level45 = pages[44]
    const magefist = level45.gear.find((item) => item.item === 'Magefist')
    expect(magefist?.requirement).toBe('45 Str / level 23')
    expect(magefist?.requiredStrength).toBe(45)

    const level55 = pages[54]
    const hoto = level55.gear.find((item) => item.item === 'Heart of the Oak')
    expect(hoto?.requirement).toBe(
      'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
    )
    expect(hoto?.requiredStrength).toBe(41)
    expect(hoto?.requiredDexterity).toBe(35)

    const level62 = pages[61]
    const shako = level62.gear.find((item) => item.item === 'Harlequin Crest')
    expect(shako?.requirement).toBe('50 Str / level 62')
    expect(shako?.requiredStrength).toBe(50)

    const level64 = pages[63]
    const sandstorm = level64.gear.find((item) => item.item === 'Sandstorm Trek')
    expect(sandstorm?.requirement).toBe('Scarabshell Boots base: 91 Str; Sandstorm Trek requires level 64')
    expect(sandstorm?.requiredStrength).toBe(91)
    expect(sandstorm?.statCheck).toContain('short of 91 Strength')

    const level65 = pages[64]
    const enigma = level65.gear.find((item) => item.item === 'Enigma')
    expect(enigma?.requirement).toBe('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(enigma?.requiredStrength).toBe(55)
    expect(enigma?.statCheck).toContain('short of 55 Strength')
    expect(enigma?.statCheck).toContain('Move 7 points from Vitality into Strength')
  })

  it('includes shop windows and farm stops with sources across the leveling stretch', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    const shopIds = new Set(build.milestones.shops.map((shop) => shop.id))
    for (const id of [
      'early-akara-staff',
      'early-charsi-sockets',
      'early-farah-base',
      'early-ormus-teleport',
      'early-nightmare-charsi',
    ]) {
      expect(shopIds.has(id), `shop ${id}`).toBe(true)
    }
    for (const shop of build.milestones.shops) {
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.fromLevel).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
    }
    const ormus = build.milestones.shops.find((shop) => shop.id === 'early-ormus-teleport')
    expect(ormus?.npc).toBe('Ormus')
    expect(ormus?.fromLevel).toBe(20)
    expect(ormus?.toLevel).toBe(23)
    expect(ormus?.what).toMatch(/Battle Staff of Teleportation/i)

    const farmIds = new Set(build.milestones.farms.map((farm) => farm.id))
    for (const id of [
      'early-countess-normal',
      'early-cows-and-throne',
      'early-countess-nightmare',
      'mid-flayer-cows-nightmare',
      'late-mephisto-hell',
      'late-eldritch-pit-travincal',
      'late-baal-waves',
    ]) {
      expect(farmIds.has(id), `farm ${id}`).toBe(true)
    }
    for (const farm of build.milestones.farms) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
    }
  })
})

describe('wind-druid-sc gear guide config', () => {
  it('uses the pelt and base keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title.trim()).not.toBe('')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which pelts, staves and bases to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    expect(build.gearPriorities).toEqual(guide.priorities)
    expect(build.scepters).toEqual(guide.keep)
    expect(build.scepterSources).toEqual(guide.keepSources)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `tooltip in keep line ${line}`).not.toMatch(/check the item tooltip/i)
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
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
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('wind-druid-sc endgame completeness', () => {
  it('fills the skill plan, stat targets and mercenary plan', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('20 Tornado')
    expect(endgame.skillPlan.currentAt75).toContain('20 Hurricane')
    expect(endgame.skillPlan.currentAt75).toContain('20 Cyclone Armor')
    expect(endgame.skillPlan.currentAt75).toContain('12 Twister')
    expect(endgame.skillPlan.finalTarget.trim()).not.toBe('')
    expect(endgame.skillPlan.finalTarget).toMatch(/Oak Sage/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Summon Dire Wolf/)
    expect(endgame.skillPlan.remaining).toMatch(/8 Nightmare and Hell quest points/)
    expect(endgame.skillPlan.remaining).toMatch(/4 in Nightmare and 4 in Hell/)
    expect(endgame.skillPlan.remaining).toMatch(/Twister to take it from 12 to 20/)
    expect(endgame.skillPlan.remaining).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
    expect(endgame.skillPlan.remaining).toMatch(/5 per difficulty/)
    expect(endgame.skillPlan.remaining).toMatch(/Vitality/)
    expect(endgame.skillPlan.differenceNote?.trim()).not.toBe('')
    expect(endgame.skillPlan.differenceNote).toMatch(/41-point respec/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Cyclone Armor from 14 to 10/)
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
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const targets = Object.fromEntries(
      endgame.statTargets.map((target) => [target.stat, target]),
    )
    expect(targets.Strength.target).toMatch(/48 for a Broad Sword Spirit/)
    expect(targets.Strength.target).toMatch(/50 Shako/)
    expect(targets.Strength.target).toMatch(/65 Jalal's Mane/)
    expect(targets.Strength.target).toMatch(/91 Sandstorm Trek/)
    expect(targets.Strength.target).toMatch(/95 War Traveler or Aldur's Advance/)
    expect(targets.Strength.target).toMatch(/156 Spirit Monarch/)
    expect(targets.Dexterity.target).toMatch(/Base 20 with 0 allocated points/)
    expect(targets.Dexterity.target).toMatch(/35 if you use a Flail/)
    expect(targets.Dexterity.target).toMatch(/75 if you use Wizardspike/)
    expect(targets.Vitality.target).toMatch(/367 Vitality at level 75 with 342 points allocated/)
    expect(targets.Energy.target).toMatch(/Base 20 with 0 allocated points/)

    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary with Might aura/)
    expect(endgame.mercenary.note).toMatch(/Insight, Smoke and Bulwark/)
    expect(endgame.mercenary.note).toMatch(/The Reaper's Toll, Treachery and Guillaume's Face/)
    expect(endgame.mercenary.differenceNote).toMatch(/Act 5 Frenzy mercenary/)
    expect(endgame.mercenary.differenceNote).toMatch(/Infinity/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear).toHaveLength(3)
  })

  it('gives every endgame gear option a requirement, sources and budget/mid/best tiers', () => {
    const playerSlots = endgamePage.endgame.gear
    expect(playerSlots.map((slot) => slot.slot)).toEqual([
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
    ])
    expect(endgamePage.endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])

    for (const slot of [...playerSlots, ...endgamePage.endgame.mercenary.gear]) {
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
        expect(option.requirement, `${context} unpinned`).not.toMatch(/No single base is pinned/i)
        if (!/no (?:Strength or Dexterity|Str or Dex) requirement/i.test(option.requirement)) {
          expect(option.requirement, `${context} numeric requirement`).toMatch(/\d/)
        }
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          const source = sourceById.get(ref.sourceId)
          expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
          expect(ref.label).toBe(source?.label)
          expect(ref.url).toMatch(/^https?:\/\//)
        }

        const uniqueKey = UNIQUE_SET_OPTION_ITEMS[`${slot.slot}|${option.item}`]
        if (uniqueKey) {
          const expected = uniqueSetRequirement(uniqueKey)
          expect(option.requirement, `${context} unique requirement`).toBe(expected.requirement)
          expect(option.requiredStrength, `${context} unique req Str`).toBe(
            expected.requiredStrength,
          )
          expect(option.requiredDexterity, `${context} unique req Dex`).toBe(
            expected.requiredDexterity,
          )
        } else if (option.runewordId && option.item !== 'Spirit (Monarch)') {
          const expected = runewordRequirement(option.base, option.runewordId, option.sockets)
          expect(option.requirement, `${context} runeword requirement`).toBe(expected.requirement)
          expect(option.requiredStrength, `${context} runeword req Str`).toBe(
            expected.requiredStrength,
          )
          expect(option.requiredDexterity, `${context} runeword req Dex`).toBe(
            expected.requiredDexterity,
          )
        }

        if (option.runewordId) {
          const word = findRunewordById(option.runewordId)
          expect(word, `${context} runeword ${option.runewordId}`).toBeDefined()
          for (const version of build.versions) {
            expect(
              word?.versions,
              `${context} runeword ${option.runewordId} in ${version}`,
            ).toContain(version)
          }
        }
      }
    }
  })

  it('uses the expected unique, base and runeword numbers on key endgame options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Wizardspike')).toMatchObject({
      requirement: '38 Str / 75 Dex / level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Suicide Branch')).toMatchObject({
      requirement: 'Burnt Wand base: 25 Str; Suicide Branch requires level 33',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Spectral Shard')).toMatchObject({
      requirement: 'Blade base: 35 Str / 51 Dex; Spectral Shard requires level 25',
      requiredStrength: 35,
      requiredDexterity: 51,
    })

    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', "Moser's Blessed Circle")).toMatchObject({
      requirement: "Round Shield base: 53 Str; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
    })
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: '58 Str / level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('offhand', 'Spirit (Monarch)')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })

    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', "Jalal's Mane")).toMatchObject({
      requirement: "Totemic Mask base: 65 Str; Jalal's Mane requires level 42",
      requiredStrength: 65,
    })
    expect(endgameOption('helm', "Nightwing's Veil")).toMatchObject({
      requirement: "Spired Helm base: 192 Str; Nightwing's Veil requires level 67",
      requiredStrength: 192,
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: '174 Str / level 82',
      requiredStrength: 174,
    })

    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Skin of the Vipermagi')).toMatchObject({
      requirement: '43 Str / level 29',
      requiredStrength: 43,
    })

    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      requirement: '45 Str / level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: '58 Str / level 45',
      requiredStrength: 58,
    })

    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: '106 Str / level 63',
      requiredStrength: 106,
    })
    expect(endgameOption('belt', "Thundergod's Vigor")).toMatchObject({
      requirement: "War Belt base: 110 Str; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: '50 Str / level 80',
      requiredStrength: 50,
    })

    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      requirement: 'Scarabshell Boots base: 91 Str; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Waterwalk')).toMatchObject({
      requirement: '47 Str / level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: '95 Str / level 42',
      requiredStrength: 95,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: 'level 67',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Nagelring')?.requirement).toBe(
      'Ring: no Strength or Dexterity requirement; Nagelring requires level 7',
    )
    expect(endgameOption('ring', 'Nagelring')?.requiredStrength).toBeUndefined()
    expect(endgameOption('ring', 'Nagelring')?.requiredDexterity).toBeUndefined()

    expect(endgameOption('ring', 'Stone of Jordan')).toMatchObject({
      requirement: 'level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', "Bul-Kathos' Wedding Band")).toMatchObject({
      requirement: 'level 58',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('charms', "Gheed's Fortune")).toMatchObject({
      requirement: 'level 62',
    })
    expect(endgameOption('charms', 'Annihilus')).toMatchObject({
      requirement: 'level 70',
    })
    expect(endgameOption('charms', 'Druid Hellfire Torch')).toMatchObject({
      requirement: 'level 75',
    })
    expect(endgameOption('charms', 'Bone Break')).toMatchObject({
      requirement:
        'Charm: no Strength or Dexterity requirement; Bone Break requires level 75',
    })
    expect(endgameOption('charms', 'Cold Rupture')).toMatchObject({
      requirement:
        'Charm: no Strength or Dexterity requirement; Cold Rupture requires level 75',
    })

    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Flail base: 41 Str / 35 Dex; Call to Arms requires level 57',
      requiredStrength: 41,
      requiredDexterity: 35,
    })

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      requirement:
        'Polearm bases: Colossus Voulge 210 Str / 55 Dex, Thresher 152 Str / 118 Dex, Cryptic Axe 165 Str / 103 Dex, Ogre Axe 195 Str / 75 Dex; Insight requires level 27',
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requirement: "Thresher base: 152 Str / 118 Dex; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      requirement:
        '4-socket body armor: Base varies for 4 sockets: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str; Fortitude requires level 59',
    })
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      requirement:
        '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
    })
  })

  it('lists sourced breakpoints, farming spots and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Cast delays',
    ])
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const fcr = endgame.breakpoints.find((breakpoint) =>
      /Faster Cast Rate/i.test(breakpoint.name),
    )
    expect(fcr?.target).toBe('99% on the starter kit and 163% on the full setup.')
    expect(fcr?.note).toContain('0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163')
    expect(fcr?.note).toContain('30, 46, 68, 99 and 163')
    expect(fcr?.sources.some((ref) => ref.sourceId === 'maxroll-breakpoints')).toBe(true)

    const fhr = endgame.breakpoints.find((breakpoint) => /Faster Hit Recovery/i.test(breakpoint.name))
    expect(fhr?.target).toBe(
      'At least 42% FHR with a one-handed swinging weapon such as a Flail or sword.',
    )
    expect(fhr?.note).toContain('0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56, 86, 152 and 377')

    const fbr = endgame.breakpoints.find((breakpoint) => /Faster Block Rate/i.test(breakpoint.name))
    expect(fbr?.target).toBe('52% FBR on Hardcore only.')
    expect(fbr?.note).toContain('0, 6, 13, 20, 32, 52 and 86')
    expect(fbr?.note).toContain('Softcore has no block plan.')

    const delays = endgame.breakpoints.find((breakpoint) => /Cast delays/i.test(breakpoint.name))
    expect(delays?.target).toBe(
      'Hurricane 6s, Fissure 2s, Molten Boulder 2s, Volcano 4s, Armageddon 6s and Firestorm 0.6s.',
    )
    expect(delays?.note).toContain('does not reduce these cooldowns')

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const farmByName = new Map(endgame.farmingSpots.map((farm) => [farm.name, farm]))
    for (const name of [
      'The Countess',
      'The Pit',
      'Andariel',
      'Travincal',
      'Mephisto',
      'The Summoner',
      'Nihlathak',
      'Chaos Sanctuary',
      'Baal and the Waves',
    ]) {
      expect(farmByName.has(name), `farming spot ${name}`).toBe(true)
    }
    expect(farmByName.get('The Pit')?.starter).toBe(true)
    expect(farmByName.get('Mephisto')?.starter).toBe(true)
    expect(farmByName.get('Chaos Sanctuary')?.starter).not.toBe(true)
    expect(farmByName.get('Baal and the Waves')?.starter).not.toBe(true)

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Physical immunes and Decrepify',
      "Infinity versus Reaper's Toll",
      'Respec timing conflict',
      'FCR thresholds not frame counts',
      'Summon timing option',
      'Hardcore differences',
    ])
  })

  it('resolves all endgame, gear guide and keep source references on the endgame page', () => {
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    const refs = [
      ...endgamePage.endgame.summarySources,
      ...endgamePage.endgame.skillPlan.sources,
      ...endgamePage.endgame.statTargets.flatMap((item) => item.sources),
      ...endgamePage.endgame.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
      ...endgamePage.endgame.mercenary.sources,
      ...endgamePage.endgame.mercenary.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
      ...endgamePage.endgame.breakpoints.flatMap((item) => item.sources),
      ...endgamePage.endgame.farmingSpots.flatMap((item) => item.sources),
      ...endgamePage.endgame.notes.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]
    for (const ref of refs) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
    const refsOnPage = collectRefs(endgamePage)
    for (const ref of refsOnPage) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame resolved source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(() => new URL(ref.url)).not.toThrow()
    }
  })
})
