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
  label?: string
  url?: string
  at?: number
}

function requireFuryDruid(): CharacterBuild {
  const build = findBuildById('fury-druid-sc')
  if (!build) throw new Error('Missing fury-druid-sc build')
  return build
}

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireFuryDruid()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

const UNIQUE_SET_OPTION_ITEMS: Record<string, string> = {
  'offhand|Stormshield': 'Stormshield',
  'helm|Rockstopper': 'Rockstopper',
  "helm|Tal Rasha's Horadric Crest": "Tal Rasha's Horadric Crest",
  'helm|Crown of Ages': 'Crown of Ages',
  'helm|Harlequin Crest': 'Harlequin Crest',
  "body|Skullder's Ire": "Skullder's Ire",
  'gloves|Bloodfist': 'Bloodfist',
  'belt|Goldwrap': 'Goldwrap',
  'belt|String of Ears': 'String of Ears',
  "belt|Verdungo's Hearty Cord": "Verdungo's Hearty Cord",
  'boots|Waterwalk': 'Waterwalk',
  'boots|War Traveler': 'War Traveler',
  "boots|Aldur's Advance": "Aldur's Advance",
  'ring|Raven Frost': 'Raven Frost',
  "charms|Gheed's Fortune": "Gheed's Fortune",
  'charms|Druid Hellfire Torch': 'Hellfire Torch',
  'charms|Annihilus': 'Annihilus',
  "merc-helm|Tal Rasha's Horadric Crest": "Tal Rasha's Horadric Crest",
  "merc-helm|Andariel's Visage": "Andariel's Visage",
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function isZeroRequirement(text: string): boolean {
  return (
    /no (?:Strength or Dexterity|Str or Dex) requirement/i.test(text) ||
    /no off-hand slot/i.test(text) ||
    /crafted item: no Strength or Dexterity requirement/i.test(text)
  )
}

function assertSources(context: string, refs: ResolvedRefLike[]): void {
  expect(refs.length, `${context} sources`).toBeGreaterThan(0)
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    if (ref.label !== undefined) {
      expect(ref.label, `${context} ${ref.sourceId} label`).toBe(source.label)
    }
    if (ref.url !== undefined) {
      expect(ref.url, `${context} ${ref.sourceId} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url as string), `${context} ${ref.sourceId} url parses`).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind, `${context} ${ref.sourceId} timed source`).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} ${ref.url}`).toBe(true)
      }
    }
  }
}

describe('fury-druid-sc item requirements', () => {
  it('holds the d2data numbers for the Druid weapon, pelt and armor bases', () => {
    expect(ITEM_REQUIREMENTS.Bill).toEqual({ reqstr: 95, reqdex: 0, levelreq: 25 })
    expect(ITEM_REQUIREMENTS.Partizan).toEqual({ reqstr: 113, reqdex: 67, levelreq: 23 })
    expect(ITEM_REQUIREMENTS.Thresher).toEqual({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Cryptic Axe']).toEqual({ reqstr: 165, reqdex: 103, levelreq: 59 })
    expect(ITEM_REQUIREMENTS['Colossus Voulge']).toEqual({ reqstr: 210, reqdex: 55, levelreq: 48 })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS.Monarch).toEqual({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Bone Shield']).toEqual({
      reqstr: 25,
      reqdex: 0,
      levelreq: 0,
      gemsockets: 2,
    })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toEqual({
      reqstr: 77,
      reqdex: 0,
      levelreq: 49,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Winged Helm']).toEqual({
      reqstr: 115,
      reqdex: 0,
      levelreq: 25,
      gemsockets: 3,
    })

    expect(baseRequirement('staff with Teleport charges')).toEqual({
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
    expect(runewordRequirement('2-socket body armor', 'stealth', 2).requirement).toBe(
      '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(runewordRequirement('2-socket helm', 'lore', 2).requirement).toBe(
      '2-socket helm: Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    )
    expect(runewordRequirement('4-socket Bill', 'insight', 4)).toEqual({
      requirement: '4-socket Bill base: 95 Str; Insight requires level 27',
      requiredStrength: 95,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('Phase Blade', 'grief', 5)).toEqual({
      requirement: 'Phase Blade base: 25 Str / 136 Dex; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(uniqueSetRequirement('Rockstopper').requirement).toBe('43 Str / level 31')
    expect(uniqueSetRequirement('Raven Frost').requirement).toBe('level 45')
    expect(uniqueSetRequirement("Verdungo's Hearty Cord").requirement).toBe('106 Str / level 63')
    expect(uniqueSetRequirement("Tal Rasha's Horadric Crest").requirement).toBe(
      '55 Str / level 66',
    )
  })
})

describe('fury-druid-sc gear milestones and stat checks', () => {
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
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(/check the item tooltip/i)
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      if (!isZeroRequirement(resolved.requirement)) {
        expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
      }
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder statCheck`).not.toMatch(
        /No single base is pinned/i,
      )
      assertSources(context, resolved.sources)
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
            `${context} runeword ${resolved.runewordId} in ${version}`,
          ).toContain(version)
        }
      }
    }
  })

  it('resolves key milestones from the planned stats and gear requirements', () => {
    const level6 = pages[5]
    const largeAxe = level6.gear.find((item) => item.item === 'Large Axe')
    expect(largeAxe).toMatchObject({
      requirement: 'Large Axe base: 35 Str / level 0',
      requiredStrength: 35,
    })
    expect(largeAxe?.statCheck).toContain(
      'At level 6 your planned stats are 35 Strength and 25 Dexterity, which meets 35 Strength.',
    )

    const level13 = pages[12]
    expect(level13.gear.find((item) => item.item === 'Steel')?.requirement).toBe(
      '2-socket axe base: Large Axe 35 Str / level 0; Steel requires level 13',
    )

    expect(pages[15].gear.find((item) => item.item === 'Twitchthroe')?.requirement).toBe(
      'Studded Leather base: 27 Str / level 0; Twitchthroe requires level 16',
    )

    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.requirement).toBe(
      '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(stealth?.runewordId).toBe('stealth')

    const level24 = pages[23]
    const teleport = level24.gear.find((item) => item.item === 'Staff of Teleportation')
    expect(teleport?.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(teleport?.statCheck).toContain('character level 24')
    expect(teleport?.action).toMatch(/Equip the teleport staff you shopped from Ormus at level 24/)

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe(
      '2-socket helm: Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    )
    expect(lore?.statCheck).toContain('At level 27 you have 65 Strength')

    const level31 = pages[30]
    const ribcracker = level31.gear.find((item) => item.item === 'Ribcracker')
    expect(ribcracker).toMatchObject({
      requirement: 'Quarterstaff base: 25 Str / level 23; Ribcracker requires level 31',
      requiredStrength: 25,
    })
    const rockstopper = level31.gear.find((item) => item.item === 'Rockstopper')
    expect(rockstopper).toMatchObject({
      requirement: '43 Str / level 31',
      requiredStrength: 43,
    })
    const deathSet = level31.gear.find((item) => item.item === "Death's Hand + Death's Guard")
    expect(deathSet).toMatchObject({
      requirement: 'Leather Gloves and Sash bases: 0 Str / level 0; both items require level 6',
      requiredStrength: 0,
    })
    expect(deathSet?.statCheck).toContain('no Strength or Dexterity requirement')

    const level35 = pages[34]
    expect(level35.gear.find((item) => item.item === 'Black')).toMatchObject({
      requirement: 'Maul base: 69 Str / level 0; Black requires level 35',
      requiredStrength: 69,
    })

    const level39 = pages[38]
    const headstriker = level39.gear.find((item) => item.item === 'Headstriker')
    expect(headstriker).toMatchObject({
      requirement: 'Battle Sword base: 92 Str / 43 Dex / level 25; Headstriker requires level 39',
      requiredStrength: 92,
      requiredDexterity: 43,
    })
    expect(headstriker?.statCheck).toContain('short of 92 Strength and 43 Dexterity')
    expect(headstriker?.statCheck).toContain('Move 8 points from Vitality into Dexterity')

    expect(pages[39].gear.find((item) => item.item === 'Insight')).toMatchObject({
      requirement: '4-socket Bill base: 95 Str; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(pages[41].gear.find((item) => item.item === "Jalal's Mane")).toMatchObject({
      requirement: "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42",
      requiredStrength: 65,
    })
    expect(pages[42].gear.find((item) => item.item === 'Treachery')?.requirement).toBe(
      '3-socket body armor: Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Treachery requires level 43',
    )
    expect(pages[44].gear.find((item) => item.item === 'Raven Frost')).toMatchObject({
      requirement: 'level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    const level47 = pages[46]
    const crescentMoon = level47.gear.find((item) => item.item === 'Crescent Moon')
    expect(crescentMoon).toMatchObject({
      requirement: 'Bearded Axe base: 92 Str / level 25; Crescent Moon requires level 47',
      requiredStrength: 92,
    })
    const goreRider = level47.gear.find((item) => item.item === 'Gore Rider')
    expect(goreRider).toMatchObject({
      requirement:
        'War Boots base: 125 Str / level 25; Gore Rider requires level 47 and has -25% requirements',
      requiredStrength: 125,
    })
    expect(goreRider?.statCheck).toContain('short of 125 Strength')
    expect(goreRider?.statCheck).toContain('Move 15 points from Vitality into Strength')
    expect(level47.gear.find((item) => item.item === 'Duress')?.requirement).toBe(
      '3-socket body armor: Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Duress requires level 47',
    )
    expect(level47.gear.find((item) => item.item === "Thundergod's Vigor")).toMatchObject({
      requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })

    expect(pages[62].gear.find((item) => item.item === 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(pages[62].gear.find((item) => item.item === "Verdungo's Hearty Cord")).toMatchObject({
      requirement: '106 Str / level 63',
      requiredStrength: 106,
    })
    expect(pages[65].gear.find((item) => item.item === 'Eternity')).toMatchObject({
      requirement: 'Archon Staff base: 34 Str / level 66; Eternity requires level 61',
      requiredStrength: 34,
    })
    const metamorphosis = pages[66].gear.find((item) => item.item === 'Metamorphosis')
    expect(metamorphosis?.requirement).toContain('Wolf Head 16 Str')
    expect(metamorphosis?.requirement).toContain('Destroyer Helm 151 Str')
    expect(metamorphosis?.requirement).toContain('Metamorphosis requires level 67')
    expect(metamorphosis?.requiredStrength).toBe(16)
    expect(pages[68].gear.find((item) => item.item === 'Breath of the Dying')).toMatchObject({
      requirement: 'Archon Staff base: 34 Str / level 66; Breath of the Dying requires level 69',
      requiredStrength: 34,
    })
    const reapersToll = pages[74].gear.find((item) => item.item === "The Reaper's Toll")
    expect(reapersToll).toMatchObject({
      requirement: "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(reapersToll?.statCheck).toContain('short of 152 Strength and 118 Dexterity')
  })

  it('includes shop windows and farm stops with sources across the leveling stretch', () => {
    const shops = build.milestones.shops
    expect(shops.map((shop) => shop.id)).toEqual([
      'early-charsi-gheed-axes',
      'early-farah-elzix-axes',
      'early-ormus-teleport',
      'mid-nightmare-mercs',
      'mid-lk-nightmare-bases',
      'mid-nightmare-resist-shopping',
      'late-lk-hell-bases',
      'late-hell-vendors',
    ])
    for (const shop of shops) {
      const context = `shop ${shop.id}`
      expect(shop.npc.trim(), `${context} npc`).not.toBe('')
      expect(shop.location.trim(), `${context} location`).not.toBe('')
      expect(shop.what.trim(), `${context} what`).not.toBe('')
      expect(shop.fromLevel).toBeLessThanOrEqual(shop.toLevel)
      assertSources(context, shop.sources)
    }
    const ormus = shops.find((shop) => shop.id === 'early-ormus-teleport')
    expect(ormus).toMatchObject({ npc: 'Ormus', fromLevel: 20, toLevel: 23 })
    expect(ormus?.what).toMatch(/Battle Staff of Teleportation/i)
    const mercHire = shops.find((shop) => shop.id === 'mid-nightmare-mercs')
    expect(mercHire?.location).toBe('Act 2 Nightmare')
    expect(mercHire?.what).toMatch(/Might/i)

    const farms = build.milestones.farms
    const farmIds = new Set(farms.map((farm) => farm.id))
    for (const id of [
      'early-rakanishu',
      'early-countess-normal',
      'early-andariel-mephisto-normal',
      'early-cows-normal',
      'mid-countess-nightmare',
      'mid-lk-nightmare',
      'mid-nightmare-boss-terror-zones',
      'late-hell-countess',
      'late-hell-pit',
      'late-hell-andariel',
      'late-hell-stony-tomb',
      'late-hell-arachnid-lair',
      'late-hell-eldritch',
      'late-hell-shenk',
      'late-hell-mephisto',
      'late-hell-chaos',
    ]) {
      expect(farmIds.has(id), `farm ${id}`).toBe(true)
    }
    for (const farm of farms) {
      const context = `farm ${farm.id}`
      expect(farm.name.trim(), `${context} name`).not.toBe('')
      expect(farm.target.trim(), `${context} target`).not.toBe('')
      expect(farm.why.trim(), `${context} why`).not.toBe('')
      expect(farm.fromLevel).toBeLessThanOrEqual(farm.toLevel)
      assertSources(context, farm.sources)
    }
    const cowKing = farms.find((farm) => farm.id === 'early-cows-normal')
    expect(cowKing?.target).toMatch(/1 in 53/)
    expect(cowKing?.target).toMatch(/1 in 696/)
    expect(cowKing?.players).toMatch(/Players 1/i)
  })
})

describe('fury-druid-sc gear guide config', () => {
  it('uses the two-hander and pelt keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which axes, mauls and pelts to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities).toHaveLength(12)
    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      'Attack speed from the weapon first',
      'The right weapon class',
      'Werewolf levels are speed and attack rating',
      'Attack rating and character level',
      'Cannot Be Frozen is mandatory',
      'Crushing blow and Open Wounds',
      'Resistances then max life',
      '+ Shape Shifting and Druid skills',
      'Faster Hit Recovery in werewolf form',
      'Strength and Dexterity for gear, plus the damage option',
      "Death's Hand and Death's Guard as a 2-piece",
      'Charms, leech and magic find last',
    ])
    expect(guide.keep).toHaveLength(12)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    expect(build.gearPriorities).toEqual(guide.priorities)
    expect(build.scepters).toEqual(guide.keep)
    expect(build.scepterSources).toEqual(guide.keepSources)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.why, `${priority.name} placeholder`).not.toMatch(/check the item tooltip/i)
      assertSources(`priority ${priority.name}`, priority.sources)
    }
    expect(guide.priorities[0].why).toMatch(/weapon IAS goes straight into the weapon speed modifier/i)
    expect(guide.priorities[4].why).toMatch(/Death's Guard, Raven Frost, Rhyme/i)
    expect(guide.priorities[8].why).toMatch(/42% FHR for 4 frames or 86% for 3 frames/)
    expect(guide.priorities[9].why).toMatch(/200 to 300 stat points on Strength/)
    expect(guide.priorities[10].why).toMatch(/30 IAS, Cannot Be Frozen and 15 all resistances/i)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `tooltip in keep line ${line}`).not.toMatch(/check the item tooltip/i)
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
      expect(line, `placeholder in keep line ${line}`).not.toMatch(/No single base is pinned/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Feral Axe 196 Strength \/ level 42/)
    expect(keepText).toMatch(/Partizan 113 \/ 67/)
    expect(keepText).toMatch(/Archon Staff 34 Strength \/ level 66/)
    expect(keepText).toMatch(/Totemic Mask 65/)
    expect(keepText).toMatch(/Raven Frost \(level 45\)/)
    expect(keepText).toMatch(/Highlord's Wrath \(level 65\)/)
    expect(keepText).toMatch(/Cannot Be Frozen/i)
    expect(keepText).toMatch(/Runewords only work in white or grey bases/)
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
      assertSources(`resolved priority ${priority.name}`, priority.sources)
    }
    assertSources('resolved keep sources', resolved.gearGuide.keepSources)

    for (const page of pages) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
      expect(page.gearGuide.priorities.map((item) => item.name)).toEqual(
        guide.priorities.map((item) => item.name),
      )
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('fury-druid-sc endgame completeness', () => {
  it('fills the skill plan, stat targets and mercenary plan', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore Fury Werewolf/)
    expect(endgame.summary).toMatch(/no mandatory respec/)
    expect(endgame.summary).toMatch(/8 Nightmare and Hell quest points finish the Grizzly chain/)
    assertSources('endgame summary', endgame.summarySources)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Werewolf',
      '20 Lycanthropy',
      '20 Fury',
      '15 Feral Rage',
      '1 Rabies',
      '1 Oak Sage',
      '1 Heart of Wolverine',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toContain('86 points total')
    for (const phrase of [
      '20 Werewolf',
      '20 Lycanthropy',
      '20 Fury',
      '15 Feral Rage',
      '3 Heart of Wolverine',
      '1 Rabies',
      '1 Werebear',
      '1 Maul',
      '1 Oak Sage',
      '1 Raven',
      '1 Summon Spirit Wolf',
      '1 Summon Dire Wolf',
      '1 Summon Grizzly',
    ]) {
      expect(endgame.skillPlan.finalTarget, `finalTarget ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(/Summon Dire Wolf for more Grizzly life/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toMatch(/4 in Nightmare and 4 in Hell/)
    for (const phrase of [
      'Raven 1',
      'Summon Spirit Wolf 1',
      'Summon Dire Wolf 1',
      'Summon Grizzly 1',
      'Werebear 1',
      'Maul 1',
      'Heart of Wolverine +2',
    ]) {
      expect(endgame.skillPlan.remaining, `remaining ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.remaining).toMatch(/full Grizzly chain costs 5 points/)
    expect(endgame.skillPlan.remaining).toMatch(/Nightmare and Hell Lam Esen's Tome also adds 10 stat points/)
    expect(endgame.skillPlan.remaining).toMatch(/5 per difficulty/)
    expect(endgame.skillPlan.remaining).toMatch(/Vitality/)
    expect(endgame.skillPlan.differenceNote?.trim()).not.toBe('')
    expect(endgame.skillPlan.differenceNote).toMatch(/Rabies prerequisite/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Grizzly as one point/)
    expect(endgame.skillPlan.differenceNote).toMatch(/no respec is needed on the default path/)
    expect(endgame.skillPlan.differenceNote).toMatch(/optional Hell Oak Sage switch/)
    assertSources('skill plan', endgame.skillPlan.sources)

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
      assertSources(`stat target ${target.stat}`, target.sources)
    }
    const targets = Object.fromEntries(
      endgame.statTargets.map((target) => [target.stat, target]),
    )
    expect(targets.Strength.target).toMatch(/125 total at level 75 with 110 allocated plus base 15/)
    expect(targets.Strength.target).toMatch(/189 for a Colossus Blade or 196 for a Feral Axe/)
    expect(targets.Strength.target).toMatch(/200 to 300 points on Strength/)
    expect(targets.Strength.note).toMatch(/Maxroll Standard and Magic Find spend 200 to 300 stat points/)
    expect(targets.Dexterity.target).toMatch(/45 total at level 75 with 25 allocated plus base 20/)
    expect(targets.Dexterity.target).toMatch(/43 covers a Battle Sword or Bearded Axe/)
    expect(targets.Dexterity.target).toMatch(/103 a Cryptic Axe, 110 a Colossus Blade, 118 a Thresher and 136 a Phase Blade/)
    expect(targets.Dexterity.note).toMatch(/no block plan/i)
    expect(targets.Vitality.target).toMatch(/265 total at level 75 with 240 allocated plus base 25/)
    expect(targets.Vitality.target).toMatch(/10 Nightmare and Hell Lam Esen points take it to 275 total/)
    expect(targets.Vitality.note).toMatch(/Vitality gives 2 life per point/)
    expect(targets.Vitality.note).toMatch(/Lycanthropy adds 5% life per level and Oak Sage/)
    expect(targets.Energy.target).toBe('Base 20 with 0 allocated points.')
    expect(targets.Energy.note).toMatch(/Insight mercenary/)

    expect(endgame.mercenary.choice).toBe('Act 2 Desert Mercenary with Might.')
    expect(endgame.mercenary.note).toMatch(/Insight solves mana early/)
    expect(endgame.mercenary.note).toMatch(/The Reaper's Toll for Decrepify or Pride for more damage/)
    expect(endgame.mercenary.differenceNote).toMatch(/Act 5 Frenzy mercenary with two Lawbringers/)
    expect(endgame.mercenary.differenceNote).toMatch(/mercenary lags behind in werewolf form/)
    assertSources('mercenary', endgame.mercenary.sources)
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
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
        if (!isZeroRequirement(option.requirement)) {
          expect(option.requirement, `${context} numeric requirement`).toMatch(/\d/)
        }
        assertSources(context, option.sources)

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
        }

        if (option.runewordId) {
          const word = findRunewordById(option.runewordId)
          expect(word, `${context} runeword ${option.runewordId}`).toBeDefined()
          for (const version of build.versions) {
            expect(word?.versions, `${context} runeword ${option.runewordId} in ${version}`).toContain(
              version,
            )
          }
        }
      }
    }
  })

  it('uses the expected numbers and runeword requirements on key endgame options', () => {
    const weaponCases: Array<[string, Record<string, unknown>]> = [
      [
        'Steel',
        {
          requirement: '2-socket axe base: Large Axe 35 Str / level 0; Steel requires level 13',
          requiredStrength: 35,
        },
      ],
      [
        'Malice',
        {
          requirement:
            '3-socket melee weapon base: Large Axe 35 Str / level 0; Malice requires level 15',
          requiredStrength: 35,
        },
      ],
      [
        'Ribcracker',
        {
          requirement: 'Quarterstaff base: 25 Str / level 23; Ribcracker requires level 31',
          requiredStrength: 25,
        },
      ],
      [
        'Black',
        {
          requirement: 'Maul base: 69 Str / level 0; Black requires level 35',
          requiredStrength: 69,
        },
      ],
      [
        'Headstriker',
        {
          requirement: 'Battle Sword base: 92 Str / 43 Dex / level 25; Headstriker requires level 39',
          requiredStrength: 92,
          requiredDexterity: 43,
        },
      ],
      [
        'Crescent Moon',
        {
          requirement: 'Bearded Axe base: 92 Str / level 25; Crescent Moon requires level 47',
          requiredStrength: 92,
        },
      ],
      [
        'Steeldriver',
        {
          requirement: 'Great Maul base: 99 Str / level 0; Steeldriver requires level 29',
          requiredStrength: 99,
        },
      ],
      [
        'Hustle',
        {
          requirement: 'Feral Axe base: 196 Str / level 42; Hustle requires level 39',
          requiredStrength: 196,
        },
      ],
      [
        'Oath',
        {
          requirement: 'Feral Axe base: 196 Str / level 42; Oath requires level 49',
          requiredStrength: 196,
        },
      ],
      [
        'Unbending Will',
        {
          requirement: 'Colossus Blade base: 189 Str / 110 Dex / level 63; Unbending Will requires level 41',
          requiredStrength: 189,
          requiredDexterity: 110,
        },
      ],
      [
        'Eternity',
        {
          requirement: 'Archon Staff base: 34 Str / level 66; Eternity requires level 61',
          requiredStrength: 34,
        },
      ],
      [
        'Breath of the Dying',
        {
          requirement: 'Archon Staff base: 34 Str / level 66; Breath of the Dying requires level 69',
          requiredStrength: 34,
        },
      ],
      [
        'Tomb Reaver',
        {
          requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
          requiredStrength: 165,
          requiredDexterity: 103,
        },
      ],
      [
        'Grief',
        {
          requirement: 'Phase Blade base: 25 Str / 136 Dex; Grief requires level 59',
          requiredStrength: 25,
          requiredDexterity: 136,
        },
      ],
      [
        'Upgraded Ribcracker',
        {
          requirement: 'Stalagmite base: 63 Str / 35 Dex / level 49; upgraded Ribcracker needs a Zod rune',
          requiredStrength: 63,
          requiredDexterity: 35,
        },
      ],
    ]
    for (const [item, expected] of weaponCases) {
      expect(endgameOption('weapon', item), `weapon ${item}`).toMatchObject(expected)
    }

    expect(endgameOption('offhand', 'None (two-hander)')?.requirement).toBe(
      'Two-handed weapon: no off-hand slot.',
    )
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', 'Sanctuary')?.requirement).toBe(
      '3-socket shield base: Bone Shield 25 Str, Kite Shield 47 Str, Monarch 156 Str / level 54; Sanctuary requires level 49',
    )
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: '156 Str / level 73',
      requiredStrength: 156,
    })

    expect(endgameOption('helm', 'Lore')?.requirement).toBe(
      '2-socket helm: Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    )
    expect(endgameOption('helm', "Jalal's Mane")).toMatchObject({
      requirement: "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42",
      requiredStrength: 65,
    })
    const meta = endgameOption('helm', 'Metamorphosis')
    expect(meta?.requirement).toContain('Wolf Head 16 Str')
    expect(meta?.requirement).toContain('Destroyer Helm 151 Str')
    expect(meta?.requirement).toContain('Metamorphosis requires level 67')

    expect(endgameOption('body', 'Stealth')?.requirement).toBe(
      '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(endgameOption('body', 'Fortitude')).toMatchObject({
      requirement:
        '4-socket body armor: Base varies for 4 sockets: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str; Fortitude requires level 59',
    })
    expect(endgameOption('body', "Duriel's Shell")).toMatchObject({
      requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41",
      requiredStrength: 65,
    })

    expect(endgameOption('gloves', "Death's Hand")).toMatchObject({
      requirement: "Leather Gloves base: 0 Str / level 0; Death's Hand requires level 6",
      requiredStrength: 0,
    })
    expect(endgameOption('gloves', 'Bloodfist')).toMatchObject({
      requirement: 'level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', "Dracul's Grasp")).toMatchObject({
      requirement: "Vampirebone Gloves base: 50 Str / level 47; Dracul's Grasp requires level 76",
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Blood crafted gloves')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )

    expect(endgameOption('belt', "Death's Guard")).toMatchObject({
      requirement: "Sash base: 0 Str / level 0; Death's Guard requires level 6",
      requiredStrength: 0,
    })
    expect(endgameOption('belt', 'Goldwrap')).toMatchObject({
      requirement: '45 Str / level 27',
      requiredStrength: 45,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: '106 Str / level 63',
      requiredStrength: 106,
    })
    expect(endgameOption('belt', "Gheed's Wager")).toMatchObject({
      requirement: "Troll Belt base: 151 Str; Gheed's Wager requires level 71",
      requiredStrength: 151,
    })
    expect(endgameOption('belt', 'Blood crafted belt')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )

    expect(endgameOption('boots', 'Goblin Toe')).toMatchObject({
      requirement: 'Light Plated Boots base: 50 Str / level 0; Goblin Toe requires level 22',
      requiredStrength: 50,
    })
    expect(endgameOption('boots', 'Gore Rider')).toMatchObject({
      requirement:
        'War Boots base: 125 Str / level 25; Gore Rider requires level 47 and has -25% requirements',
      requiredStrength: 125,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: '95 Str / level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    })

    expect(endgameOption('amulet', 'Rare resist / +skills amulet')?.requirement).toBe(
      'No Strength or Dexterity requirement.',
    )
    expect(endgameOption('amulet', "Highlord's Wrath")).toMatchObject({
      requirement: "Amulet: no Strength or Dexterity requirement; Highlord's Wrath requires level 65",
      requiredStrength: 0,
    })
    expect(endgameOption('amulet', "Atma's Scarab")?.requirement).toBe(
      "Amulet: no Strength or Dexterity requirement; Atma's Scarab requires level 60",
    )

    expect(endgameOption('ring', 'Raven Frost')).toMatchObject({
      requirement: 'level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Rare resist ring')?.requirement).toBe(
      'Ring: no Strength or Dexterity requirement',
    )
    expect(endgameOption('ring', 'Nagelring or Manald Heal')?.requirement).toBe(
      'Ring: no Strength or Dexterity requirement; Nagelring requires level 7 and Manald Heal requires level 15',
    )

    expect(endgameOption('charms', "Gheed's Fortune")).toMatchObject({
      requirement: 'level 62',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Druid Hellfire Torch')).toMatchObject({
      requirement: 'level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Annihilus')).toMatchObject({
      requirement: 'level 70',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Bone Break')).toMatchObject({
      requirement: 'Charm: no Strength or Dexterity requirement; Bone Break requires level 75',
      requiredStrength: 0,
    })

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')).toMatchObject({
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
    expect(endgameOption('weapon-swap', 'Demon Limb')).toMatchObject({
      requirement: 'Tyrant Club base: 133 Str / level 42; Demon Limb requires level 63',
      requiredStrength: 133,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Crystal Sword base: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon-swap', 'Spirit Monarch')).toMatchObject({
      requirement: '4-socket Monarch base: 156 Str; Spirit requires level 25',
      requiredStrength: 156,
    })

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      requirement: '4-socket Bill base: 95 Str; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      requirement: '5-socket Thresher base: 152 Str / 118 Dex; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requirement: "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Faith')).toMatchObject({
      requirement: 'Matriarchal Bow base: 87 Str / 187 Dex / level 39; Faith requires level 65',
      requiredStrength: 87,
      requiredDexterity: 187,
    })

    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59',
      requiredStrength: 232,
    })
    expect(endgameOption('merc-armor', 'Lionheart')?.requirement).toBe(
      '3-socket body armor base: Breast Plate 30 Str, Ring Mail 36, Light Plate 41, Mage Plate 55 Str / level 25; Lionheart requires level 41',
    )

    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      requirement:
        '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
    })
    expect(endgameOption('merc-helm', 'Cure')?.requirement).toBe(
      '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Cure requires level 35',
    )
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: '102 Str / level 83',
      requiredStrength: 102,
    })
    expect(endgameOption('merc-helm', "Kira's Guardian")).toMatchObject({
      requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
    })
  })

  it('lists sourced breakpoints, farming spots and endgame notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Attack speed (Fury and Werewolf)',
      'Faster Hit Recovery (Werewolf)',
      'Faster Hit Recovery (human form)',
      'Block rate',
      'Feral Rage buff',
      'Mark of the Wolf and Mark of the Bear',
    ])
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      assertSources(`breakpoint ${breakpoint.name}`, breakpoint.sources)
    }
    const attackSpeed = endgame.breakpoints.find((breakpoint) =>
      /Attack speed/i.test(breakpoint.name),
    )
    expect(attackSpeed?.target).toMatch(/No printed ladder; use the D2Planner/)
    expect(attackSpeed?.target).toMatch(/70 total IAS on a Headstriker/)
    expect(attackSpeed?.target).toMatch(/6 Werewolf points with a Large Axe gives 10 frames/)
    expect(attackSpeed?.note).toMatch(/Fury is a rollback skill/)
    expect(attackSpeed?.note).toMatch(/weapon IAS goes straight into the weapon speed modifier/)
    expect(attackSpeed?.sources.some((ref) => ref.sourceId === 'maxroll-attack-speed')).toBe(true)
    expect(attackSpeed?.sources.some((ref) => ref.sourceId === 'maxroll-breakpoints')).toBe(true)

    const fhrWerewolf = endgame.breakpoints.find(
      (breakpoint) => breakpoint.name === 'Faster Hit Recovery (Werewolf)',
    )
    expect(fhrWerewolf?.target).toBe('42% FHR for 4 frames; 86% FHR for 3 frames.')
    expect(fhrWerewolf?.note).toContain('0 / 9 / 20 / 42 / 86 / 280')
    expect(fhrWerewolf?.note).toContain('7 / 6 / 5 / 4 / 3 / 2 frames')
    expect(fhrWerewolf?.sources.some((ref) => ref.sourceId === 'maxroll-breakpoints')).toBe(true)

    const fhrHuman = endgame.breakpoints.find(
      (breakpoint) => breakpoint.name === 'Faster Hit Recovery (human form)',
    )
    expect(fhrHuman?.target).toBe('Not a priority in werewolf form.')
    expect(fhrHuman?.note).toContain('0 / 3 / 7 / 13 / 19 / 29 / 42 / 63 / 99 / 174 / 456')
    expect(fhrHuman?.note).toContain('0 / 5 / 10 / 16 / 26 / 39 / 56 / 86 / 152 / 377')

    const block = endgame.breakpoints.find((breakpoint) => breakpoint.name === 'Block rate')
    expect(block?.target).toBe('No block target.')
    expect(block?.note).toMatch(/shapeshifted Druid uses hit recovery frames for blocking/)
    expect(block?.note).toMatch(/Only the Hardcore Stormshield route builds 75% block with 136 Dexterity/)

    const feral = endgame.breakpoints.find((breakpoint) => breakpoint.name === 'Feral Rage buff')
    expect(feral?.target).toBe('20 seconds at every level.')

    const marks = endgame.breakpoints.find(
      (breakpoint) => breakpoint.name === 'Mark of the Wolf and Mark of the Bear',
    )
    expect(marks?.target).toBe('Refresh every 3 minutes (180 seconds).')

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      assertSources(`endgame farm ${farm.id}`, farm.sources)
    }
    const starterFarms = endgame.farmingSpots.filter((farm) => farm.starter)
    expect(starterFarms.map((farm) => farm.name)).toEqual([
      'The Countess',
      'The Pit',
      'Andariel',
      'Stony Tomb',
      'Arachnid Lair',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
    ])
    expect(endgame.farmingSpots.map((farm) => farm.name)).toContain('Ancient Tunnels')
    expect(endgame.farmingSpots.map((farm) => farm.name)).toContain('Travincal')
    expect(endgame.farmingSpots.map((farm) => farm.name)).toContain('Chaos Sanctuary')
    expect(endgame.farmingSpots.map((farm) => farm.name)).toContain('Uber Tristram and Mini Ubers')

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      assertSources(`note ${note.title}`, note.sources)
    }
    const unavailable = endgame.notes.find((note) => /Unavailable video/i.test(note.title))
    expect(unavailable?.text).toMatch(/aIHhK6Llw1Q/)
    expect(unavailable?.text).toMatch(/6f_d9Yogsk0/)
    const hidden = endgame.notes.find((note) => note.title === 'Hidden prerequisites')
    expect(hidden?.text).toMatch(/Fury requires one point in Rabies/)
    expect(hidden?.text).toMatch(/Summon Grizzly costs 5 points in total/)
    expect(hidden?.text).toMatch(/Raven 1, Oak Sage 1, Summon Spirit Wolf 1, Summon Dire Wolf 1 and Summon Grizzly 1/)
    const hardcore = endgame.notes.find((note) => note.title === 'Hardcore differences')
    expect(hardcore?.text).toMatch(/maxes Oak Sage instead of Heart of Wolverine/)
    expect(hardcore?.text).toMatch(/85 over cap/)
  })

  it('resolves every endgame source and gear-guide source onto the endgame page', () => {
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.endgame.summarySources,
      ...endgamePage.endgame.skillPlan.sources,
      ...endgamePage.endgame.statTargets.flatMap((target) => target.sources),
      ...endgamePage.endgame.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
      ...endgamePage.endgame.mercenary.sources,
      ...endgamePage.endgame.mercenary.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
      ...endgamePage.endgame.breakpoints.flatMap((breakpoint) => breakpoint.sources),
      ...endgamePage.endgame.farmingSpots.flatMap((farm) => farm.sources),
      ...endgamePage.endgame.notes.flatMap((note) => note.sources),
      ...endgamePage.gearGuide.priorities.flatMap((priority) => priority.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
