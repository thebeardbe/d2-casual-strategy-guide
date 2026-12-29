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

function requireBladeAssassin(): CharacterBuild {
  const build = findBuildById('blade-assassin-sc')
  if (!build) throw new Error('Missing blade-assassin-sc build')
  return build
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

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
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

const ZERO_REQUIREMENT = /no\s+(?:strength|str)\b/i

const build = requireBladeAssassin()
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

describe('blade-assassin-sc quests, shops and gear milestones', () => {
  it('includes the required quest reminders with concrete rewards and sources', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedIds = [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'mid-nm-hellforge',
      'late-charsi-imbue',
      'late-akara-respec',
    ]
    expect(quests).toHaveLength(expectedIds.length)
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      if (!quest) continue
      expect(quest.action.trim(), `${id} action`).not.toBe('')
      expect(quest.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest.action, `${id} em-dash`).not.toContain('\u2014')
      expect(quest.reward, `${id} em-dash`).not.toContain('\u2014')
      expect(quest.sources.length, `${id} sources`).toBeGreaterThan(0)
      expect(quest.level, `${id} level`).toBeGreaterThanOrEqual(1)
      expect(quest.level, `${id} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest.act, `${id} act`).toBeGreaterThanOrEqual(1)
      expect(quest.act, `${id} act`).toBeLessThanOrEqual(5)
      for (const ref of quest.sources) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[quest.level - 1].quests.some((pageQuest) => pageQuest.id === id),
        `${id} appears on level ${quest.level}`,
      ).toBe(true)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(9)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.action}`).toMatch(/goes into Blade Sentinel/)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(13)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)
    expect(`${radament?.action}`).toMatch(/Radament/)
    expect(`${radament?.action}`).toMatch(/goes into Blade Sentinel/)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(19)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/)
    expect(`${izual?.action}`).toMatch(/both go into Blade Sentinel/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toMatch(/\+5 stat points/)
    expect(lamEsen?.reward).toMatch(/Vitality/)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/5 stat points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/Vitality/i)
    expect(lamEsen?.note).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)/,
    )
    expect(`${lamEsen?.action}`).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(`${lamEsen?.action}`).not.toMatch(/Jade Figurine/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(27)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/4-socket polearm or sword/)
    expect(`${larzuk?.action}`).toMatch(/3-socket helm/)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(31)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/)
    expect(anya?.note).toMatch(/Nightmare and Hell for another \+10% all resistances each time/)

    const hellforge = byId.get('mid-nm-hellforge')
    expect(hellforge?.level).toBe(50)
    expect(`${hellforge?.reward} ${hellforge?.action}`).toMatch(/rune/i)
    expect(`${hellforge?.action}`).toMatch(/Pul, Lem, Um or Ko/)

    const charsi = byId.get('late-charsi-imbue')
    expect(charsi?.level).toBe(68)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/claw, boots, gloves or a helm/)

    const akara = byId.get('late-akara-respec')
    expect(akara?.level).toBe(75)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/No respec is required for the blade route/)
    expect(`${akara?.action}`).toMatch(/fire-trap leveling guide to blades/)
    expect(akara?.note).toMatch(/2023 SC run skipped two Hell respec temptations and never respeced/)
  })

  it('covers the shop windows and farm stops with valid levels and sources', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    const shopById = new Map(build.milestones.shops.map((shop) => [shop.id, shop]))
    for (const shop of build.milestones.shops) {
      const context = `shop ${shop.id}`
      expect(shop.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.fromLevel, `${context} level order`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim(), `${context} npc`).not.toBe('')
      expect(shop.location.trim(), `${context} location`).not.toBe('')
      expect(shop.what.trim(), `${context} what`).not.toBe('')
      expect(shop.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      expect(pages[shop.fromLevel - 1].shops.some((pageShop) => pageShop.id === shop.id)).toBe(true)
    }
    expect(shopById.get('early-charsi-bases')).toMatchObject({
      fromLevel: 1,
      toLevel: 13,
      npc: 'Charsi',
    })
    const ormus = shopById.get('early-ormus-teleport-staff')
    expect(ormus).toMatchObject({ fromLevel: 20, toLevel: 23, npc: 'Ormus' })
    expect(ormus?.what).toMatch(/Red-backed staves with Teleport charges/)
    expect(ormus?.what).toMatch(/require character level 24/)
    expect(shopById.get('early-anya-rare')?.note).toMatch(/\+10% all resistances/)

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      const context = `farm ${farm.id}`
      expect(farm.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.fromLevel, `${context} level order`).toBeLessThanOrEqual(farm.toLevel)
      expect(['normal', 'nightmare', 'hell'], `${context} difficulty`).toContain(farm.difficulty)
      expect(farm.act, `${context} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${context} act`).toBeLessThanOrEqual(5)
      expect(farm.name.trim(), `${context} name`).not.toBe('')
      expect(farm.target.trim(), `${context} target`).not.toBe('')
      expect(farm.why.trim(), `${context} why`).not.toBe('')
      expect(farm.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      expect(pages[farm.fromLevel - 1].farms.some((pageFarm) => pageFarm.id === farm.id)).toBe(true)
    }
    const countess = build.milestones.farms.find((farm) => farm.id === 'early-normal-countess')
    expect(countess).toMatchObject({ fromLevel: 6, toLevel: 17, difficulty: 'normal', act: 1 })
    expect(countess?.why).toMatch(/rune source/)
    expect(build.milestones.farms.find((farm) => farm.id === 'late-hell-pindleskin')).toMatchObject({
      fromLevel: 68,
      toLevel: 75,
      difficulty: 'hell',
    })
  })

  it('gives every gear milestone concrete numeric requirements, stat checks and sources', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const milestone of build.milestones.gear) {
      const resolved = resolvedMilestone(milestone.level, milestone.item)
      const context = `level ${milestone.level} ${milestone.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(resolved.requirement, `${context} em-dash`).not.toContain('\u2014')
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of resolved.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      if (!ZERO_REQUIREMENT.test(resolved.requirement)) {
        expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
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

  it('resolves key milestones from the d2data base, runeword and unique values', () => {
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Bone Shield'].reqstr).toBe(25)
    expect(ITEM_REQUIREMENTS['Grim Shield']).toEqual({
      reqstr: 58,
      reqdex: 0,
      levelreq: 25,
      gemsockets: 2,
    })
    expect(ITEM_REQUIREMENTS['Monarch']).toEqual({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Quhab']).toEqual({ reqstr: 57, reqdex: 57, levelreq: 21 })
    expect(ITEM_REQUIREMENTS['Greater Talons']).toEqual({ reqstr: 79, reqdex: 79, levelreq: 37 })
    expect(ITEM_REQUIREMENTS['Scissors Suwayyah']).toEqual({
      reqstr: 118,
      reqdex: 118,
      levelreq: 64,
    })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })

    const level2 = resolvedMilestone(2, 'Starting one-handed weapon')
    expect(level2.requirement).toBe(
      'Katar 20 Str / 20 Dex / level 0; one-handed only, two-handers take a 3/8 blade penalty',
    )
    expect(level2.requiredStrength).toBe(20)
    expect(level2.requiredDexterity).toBe(20)
    expect(level2.statCheck).toContain('At level 2 your planned stats are 20 Strength and 20 Dexterity, which meets 20 Strength and 20 Dexterity.')

    const level4 = resolvedMilestone(4, '3-row belt')
    expect(level4.requirement).toBe('Belt base: 25 Str / level 0')
    expect(level4.requiredStrength).toBe(25)
    expect(level4.statCheck).toContain('At level 4 your planned stats are 25 Strength and 20 Dexterity, which meets 25 Strength.')

    const level17Stealth = resolvedMilestone(17, 'Stealth')
    expect(level17Stealth.requirement).toBe(
      runewordRequirement('2-socket body armor', 'stealth', 2).requirement,
    )
    expect(level17Stealth.requirement).toBe(
      '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(level17Stealth.statCheck).toContain('At level 17 you have 45 Strength')

    const level17Tal = resolvedMilestone(17, 'Tal rune weapon')
    expect(level17Tal.requirement).toBe(
      'Flail base: 41 Str / 35 Dex / level 0; a 3-socket claw needs 46 Str / 46 Dex',
    )
    expect(level17Tal.requiredStrength).toBe(41)
    expect(level17Tal.requiredDexterity).toBe(35)
    expect(level17Tal.statCheck).toContain('meets 41 Strength and 35 Dexterity')

    const level21 = resolvedMilestone(21, "Ancient's Pledge")
    expect(level21.requirement).toBe(
      runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3).requirement,
    )
    expect(level21.requirement).toBe(
      "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(level21.requiredStrength).toBe(47)
    expect(level21.statCheck).toContain('meets 47 Strength')

    const level24 = resolvedMilestone(24, 'Staff of Teleportation')
    expect(level24.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(level24.statCheck).toContain('you only need character level 24')

    const level25 = resolvedMilestone(25, 'Strength')
    expect(level25.requirement).toBe(
      'Barbed Club base: 30 Str / level 20; Strength requires level 25',
    )
    expect(level25.requiredStrength).toBe(30)
    expect(level25.requiredDexterity).toBeUndefined()
    expect(level25.statCheck).toContain('meets 30 Strength')
    expect(level25.action).toMatch(/Make Strength in a 2-socket Barbed Club/)

    const level27 = resolvedMilestone(27, 'Lore')
    expect(level27.requirement).toBe(runewordRequirement('2-socket helm', 'lore', 2).requirement)
    expect(level27.requirement).toBe(
      '2-socket helm: Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    )
    expect(level27.statCheck).toContain('At level 27 you have 65 Strength')

    const level29 = resolvedMilestone(29, 'Rhyme')
    expect(level29.requirement).toBe(
      runewordRequirement('2-socket Bone Shield', 'rhyme', 2).requirement,
    )
    expect(level29.requirement).toBe('2-socket Bone Shield base: 25 Str; Rhyme requires level 29')
    expect(level29.requiredStrength).toBe(25)
    expect(level29.optional).toBe(true)

    const level38 = resolvedMilestone(38, 'Fleshrender')
    expect(level38.requirement).toBe('Barbed Club: 30 Str / level 38')
    expect(level38.requiredStrength).toBe(30)
    expect(level38.statCheck).toContain('meets 30 Strength')

    const level39 = resolvedMilestone(39, 'Hustle')
    expect(level39.requirement).toBe(
      runewordRequirement('3-socket body armor', 'hustle', 3).requirement,
    )
    expect(level39.requirement).toBe(
      '3-socket body armor: Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Hustle requires level 39',
    )
    expect(level39.statCheck).toContain('fits all listed 3-socket body armor bases')

    const level43 = resolvedMilestone(43, 'Treachery')
    expect(level43.requirement).toBe(
      runewordRequirement('3-socket body armor', 'treachery', 3).requirement,
    )
    expect(level43.requirement).toMatch(/Treachery requires level 43/)
    expect(level43.statCheck).toContain('fits all listed 3-socket body armor bases')

    const level45Wisdom = resolvedMilestone(45, 'Wisdom')
    expect(level45Wisdom.requirement).toBe(
      runewordRequirement('3-socket helm', 'wisdom', 3).requirement,
    )
    expect(level45Wisdom.requirement).toBe(
      '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45',
    )
    expect(level45Wisdom.statCheck).toContain('At level 45 you have 65 Strength')
    expect(level45Wisdom.statCheck).toContain('Winged Helm needs 115 Strength')

    const level45Raven = resolvedMilestone(45, 'Raven Frost')
    expect(level45Raven.requirement).toBe('level 45')
    expect(level45Raven.statCheck).toBe(
      'At level 45 there is no Strength or Dexterity requirement.',
    )

    const level46 = resolvedMilestone(46, "Sigon's Sabot")
    expect(level46.requirement).toBe("Greaves: 70 Str / level 0; Sigon's Sabot requires level 6")
    expect(level46.requiredStrength).toBe(70)
    expect(level46.statCheck).toContain('meets 70 Strength')

    const level47 = resolvedMilestone(47, 'Duress')
    expect(level47.requirement).toBe(
      runewordRequirement('3-socket body armor', 'duress', 3).requirement,
    )
    expect(level47.requirement).toMatch(/Duress requires level 47/)
    expect(level47.optional).toBe(true)

    const level48 = resolvedMilestone(48, 'String of Ears')
    expect(level48.requirement).toBe('20 Str / level 29')
    expect(level48.requiredStrength).toBe(20)
    expect(level48.statCheck).toContain('meets 20 Strength')

    const level52 = resolvedMilestone(52, 'Honor')
    expect(level52.requirement).toBe('Twin Axe: 85 Str / level 25; Honor requires level 27')
    expect(level52.requiredStrength).toBe(85)
    expect(level52.statCheck).toContain('meets 85 Strength')

    const level56 = resolvedMilestone(56, "War Traveler or Aldur's Advance")
    expect(level56.requirement).toBe(
      "Battle Boots: 95 Str / level 25; War Traveler requires level 42; Aldur's Advance requires level 45",
    )
    expect(level56.requiredStrength).toBe(95)
    expect(level56.statCheck).toContain('meets 95 Strength')

    const level62 = resolvedMilestone(62, 'Harlequin Crest')
    expect(level62.requirement).toBe(uniqueSetRequirement('Harlequin Crest').requirement)
    expect(level62.requirement).toBe('50 Str / level 62')
    expect(level62.requiredStrength).toBe(50)

    const level63 = resolvedMilestone(63, 'Laying of Hands')
    expect(level63.requirement).toBe('50 Str / level 63')
    expect(level63.requiredStrength).toBe(50)

    const level65 = resolvedMilestone(65, "Highlord's Wrath or Mara's Kaleidoscope")
    expect(level65.requirement).toBe(
      "level 65 for Highlord's Wrath; level 67 for Mara's Kaleidoscope",
    )
    expect(level65.statCheck).toBe('At level 65 there is no Strength or Dexterity requirement.')
  })

  it('only references runeword ids that exist in both build versions', () => {
    const ids: string[] = []
    for (const entry of build.milestones.gear) {
      if (entry.runewordId) ids.push(entry.runewordId)
    }
    for (const slot of [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.push(option.runewordId)
      }
    }
    expect([...new Set(ids)].sort()).toEqual([
      'ancients-pledge',
      'bulwark',
      'call-to-arms',
      'duress',
      'hustle',
      'lore',
      'rhyme',
      'smoke',
      'stealth',
      'treachery',
      'wisdom',
    ])
    for (const id of ids) assertRunewordAvailable(id, 'build')
  })
})

describe('blade-assassin-sc gear guide config', () => {
  it('uses the claw and gear keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint).toBe(
      'The stats that matter on claws, swords, armor and jewellery, and which bases to keep.',
    )
    expect(guide.intro).toBe(
      'Check new gear against these stats first, then keep the claw, sword and runeword bases your plan still needs.',
    )
    expect(guide.keepTitle).toBe('Which claws and gear to keep')
    expect(guide.keepIntro).toBe(
      'Keep these bases and socketed items for Plague, Strength, Spirit, Wisdom and your mercenary.',
    )
    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      'Weapon damage is the damage stat',
      'Off-weapon Enhanced Damage and Attack Modifiers',
      '+skills are blade damage',
      'Attack Rating is the real bottleneck',
      'Attack modifiers work on Blade Fury, not Blade Sentinel',
      'Crushing blow is a Blade Fury stat',
      'Strength and Dexterity unlock gear, Vitality is the sink',
      'Life leech and mana sustain on Blade Fury',
      'Cannot Be Frozen',
      'Never Blade Shield an ethereal weapon',
      'Weapon speed only matters for Blade Sentinel and setup',
      'Resistances, life and damage reduction before Hell',
      'Keep a physical-immunity answer',
    ])
    expect(guide.keep).toHaveLength(13)
    expect(guide.keepSources).toHaveLength(17)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const priorityText = guide.priorities
      .map((priority) => `${priority.name}: ${priority.why}`)
      .join('\n')
    expect(priorityText).toMatch(/75% of weapon damage/)
    expect(priorityText).toMatch(/3\/8 damage penalty/)
    expect(priorityText).toMatch(/applied before off-weapon Enhanced Damage/)
    expect(priorityText).toMatch(/Blade Sentinel gets no Claw Mastery attack rating bonus/)
    expect(priorityText).toMatch(/It does nothing for Blade Sentinel/)
    expect(priorityText).toMatch(/only blade skill that consumes weapon durability/)
    expect(priorityText).toMatch(/fixed 5 frames per attack with a wind-up/)
    expect(priorityText).toMatch(/Cap cold, fire and lightning resistance at 75%/)
    expect(priorityText).toMatch(/Bone Break sunder charm/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest-log wording in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    for (const token of [
      'Greater Talons 79/79 at level 37',
      'Greater Claws 76/76 at level 33',
      'Quhab 57/57 at level 21',
      'Suwayyah 99/99 at level 44',
      'Feral Claws 113/113 at level 58',
      'Runic Talons 115/115 at level 60',
      'Scissors Suwayyah 118/118 at level 64',
      'Claws 46/46 at level 0',
      'Blade Talons 50/50 at level 0',
      'Crystal Sword 43 Strength',
      'Broad Sword 48 Strength',
      'Long Sword 55 Strength and 39 Dexterity',
      'Phase Blade 25 Strength and 136 Dexterity at level 54',
      'Twin Axe 85 Strength at level 25',
      'Naga 121 Strength at level 25',
      'Flail 41 Strength and 35 Dexterity',
      'Barbed Club 30 Strength at level 20',
      'Battle Hammer 100 Strength at level 25',
      'Ettin Axe 145 Strength and 45 Dexterity at level 52',
      'Berserker Axe 138 Strength and 59 Dexterity at level 64',
      'Scourge 125 Strength and 77 Dexterity at level 57',
      '3-socket Kite Shield 47 Strength',
      'Large Shield 34 Strength with 5%',
      'Tower Shield 75 Strength with 10%',
      'Bone Shield 25 Strength',
      'Grim Shield 58 Strength at level 25',
      'Monarch 156 Strength at level 54',
      'Archon Plate 103 Strength at level 63',
      'Tiara 0 at level 52',
      'Diadem 0 at level 64',
      'Bill 95 Strength at level 25',
      'Partizan 113 Strength and 67 Dexterity at level 23',
      'Thresher 152 Strength and 118 Dexterity at level 53',
      "Gheed's Fortune at level 62",
      'Annihilus at level 70',
      'Hellfire Torch at level 75',
      'Bone Break at level 75',
      'Do not keep Grief',
      'ethereal weapons you intend to use Blade Shield with',
      'two-handed weapons as a main weapon',
    ]) {
      expect(keepText, `keep token ${token}`).toContain(token)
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

describe('blade-assassin-sc endgame completeness', () => {
  it('fills the summary and skill plan including the 8 quest and 10 Lam Esen endgame points', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary).toMatch(/Softcore Blade Assassin/)
    expect(endgame.summary).toMatch(/no required respec/)
    expect(endgame.summary).toMatch(/Fade and crowd control/)
    expect(endgame.summary).toMatch(/Nightmare and Hell Lam Esen points go into Vitality/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of endgame.summarySources) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Blade Sentinel',
      '20 Blade Fury',
      '20 Blade Shield',
      '6 Death Sentry',
      '3 Fire Blast',
      '1 each Claw Mastery, Burst of Speed, Wake of Fire, Shock Web, Charged Bolt Sentry, Lightning Sentry, Psychic Hammer, Cloak of Shadows and Fade',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Maxroll Standard at level 99: 20 Blade Fury, 20 Blade Shield, 20 Blade Sentinel, 20 Claw Mastery if using a claw, 18 Death Sentry, 6 Fire Blast/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /1 Fade, 1 Burst of Speed, 1 Wake of Fire, 1 Shock Web, 1 Charged Bolt Sentry and 1 Lightning Sentry, for 110 points/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Without a claw keep Claw Mastery at 1 and put the points into Death Sentry 20 and spare utility/,
    )
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('Den of Evil, Radament and Izual (4 per difficulty)')
    expect(endgame.skillPlan.remaining).toContain(
      '10 Nightmare and Hell Lam Esen stat points (5 per difficulty, put into Vitality)',
    )
    expect(endgame.skillPlan.remaining).toContain(
      '86-point Starter target adds Mind Blast 1, Weapon Block 1, Shadow Warrior 1, Shadow Master 1, Dragon Talon 1, Dragon Claw 1, Dragon Tail 1 and Dragon Flight 1',
    )
    expect(endgame.skillPlan.remaining).toContain(
      '24 points from 76 to 99 go into Claw Mastery 1 to 20, Death Sentry 6 to 18 and Fire Blast 3 to 6',
    )
    expect(endgame.skillPlan.remaining).toMatch(/10-point utility kit by respec/)
    expect(endgame.skillPlan.differenceNote).toMatch(
      /level 75 plan includes Psychic Hammer 1 and Cloak of Shadows 1/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Standard 110-point target trades those and the 10-point utility kit for Claw Mastery 20, Death Sentry 18 and Fire Blast 6/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /2023 SC run cleared Hell at 64 with no Death Sentry, Fade or Shadow/,
    )
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }
  })

  it('defines the four matching level 75 and endgame stat targets', () => {
    const endgame = endgamePage.endgame
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    expect(endgame.statTargets.map((target) => target.target)).toEqual([
      '102 total (82 allocated) at level 75; 118 for Scissors Suwayyah, 125 for War Boots and 156 for a Monarch.',
      '59 total (39 allocated) at level 75; 86 for Fleshripper, 118 for Scissors Suwayyah and 136 for Phase Blade.',
      '274 total (254 allocated including 5 Normal Lam Esen) at level 75; 284 total after the 10 Nightmare and Hell Lam Esen points.',
      '25 total (0 allocated).',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.target, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.note, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const statText = new Map(
      endgame.statTargets.map((target) => [target.stat, `${target.target} ${target.note}`]),
    )
    expect(statText.get('Strength')).toMatch(/0\.75% enhanced damage per Strength/)
    expect(statText.get('Strength')).toMatch(/Monarch at 156 or Scissors Suwayyah at 118\/118/)
    expect(statText.get('Dexterity')).toMatch(/ToHitFactor of 15/)
    expect(statText.get('Dexterity')).toMatch(/Softcore has no block target/)
    expect(statText.get('Dexterity')).toMatch(/Feral Claws 113\/113 or Scissors Suwayyah 118\/118/)
    expect(statText.get('Vitality')).toMatch(/3 life per point/)
    expect(statText.get('Vitality')).toMatch(/10 Nightmare and Hell Lam Esen points into Vitality/)
    expect(statText.get('Vitality')).toMatch(
      /102 Strength, 59 Dexterity and 284 Vitality after all 15 Lam Esen points/,
    )
    expect(statText.get('Energy')).toMatch(/Base 25 is enough/)
    expect(statText.get('Energy')).toMatch(/blade skills cost 7 to 8 mana early/)
    expect(statText.get('Energy')).toMatch(/Insight on the mercenary ends mana problems/)
    expect(statText.get('Energy')).toMatch(/No source puts points into Energy/)
  })

  it('fills every player and mercenary gear slot with budget, mid and best numeric options', () => {
    const endgame = endgamePage.endgame
    expect(endgame.gear.map((slot) => slot.slot)).toEqual([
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
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    expect(endgame.gear.map((slot) => slot.label)).toEqual([
      'Weapon',
      'Shield or off-hand claw',
      'Helmet',
      'Body armor',
      'Gloves',
      'Belt',
      'Boots',
      'Amulet',
      'Rings',
      'Charms',
      'Weapon swap',
    ])
    expect(endgame.mercenary.gear.map((slot) => slot.label)).toEqual([
      'Mercenary weapon',
      'Mercenary armor',
      'Mercenary helmet',
    ])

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
        expect(option.requirement, `${context} unpinned`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(option.requirement, `${context} em-dash`).not.toContain('\u2014')
        expect(option.why, `${context} why em-dash`).not.toContain('\u2014')
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
        if (!ZERO_REQUIREMENT.test(option.requirement)) {
          expect(option.requirement, `${context} numeric requirement`).toMatch(/\d/)
        }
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

  it('resolves key endgame options from base, runeword and unique requirement data', () => {
    expect(endgameOption('weapon', "Cleglaw's Tooth")).toMatchObject({
      tier: 'budget',
      base: 'Long Sword',
      requirement: 'Long Sword: 55 Str / 39 Dex / level 4',
      requiredStrength: 55,
      requiredDexterity: 39,
    })
    expect(endgameOption('weapon', 'Strength')).toMatchObject({
      requirement: 'Barbed Club base: 30 Str / level 20; Strength requires level 25',
      requiredStrength: 30,
    })
    expect(endgameOption('weapon', 'Black')).toMatchObject({
      requirement: 'Battle Hammer: 100 Str / level 25; Black requires level 35',
      requiredStrength: 100,
    })
    expect(endgameOption('weapon', 'Fleshrender')).toMatchObject({
      requirement: 'Barbed Club: 30 Str / level 38',
      requiredStrength: 30,
    })
    expect(endgameOption('weapon', 'Honor')).toMatchObject({
      requirement: 'Twin Axe: 85 Str / level 25; Honor requires level 27',
      requiredStrength: 85,
    })
    expect(endgameOption('weapon', 'Lawbringer')).toMatchObject({
      requirement: 'Crystal Sword: 43 Str; Lawbringer requires level 43',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Pattern')).toMatchObject({
      requirement: 'Greater Talons: 79 Str / 79 Dex / level 37; Pattern requires level 23',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(endgameOption('weapon', 'Plague')).toMatchObject({
      tier: 'best',
      base: '3-socket Scissors Suwayyah',
      requirement: 'Scissors Suwayyah: 118 Str / 118 Dex / level 64; Plague requires level 67',
      requiredStrength: 118,
      requiredDexterity: 118,
    })
    expect(endgameOption('weapon', 'Death')).toMatchObject({
      requirement: 'Ettin Axe: 145 Str / 45 Dex / level 52; Death requires level 55',
      requiredStrength: 145,
      requiredDexterity: 45,
    })
    expect(endgameOption('weapon', 'Fleshripper')).toMatchObject({
      requirement: 'Fanged Knife: 42 Str / 86 Dex / level 68',
      requiredStrength: 42,
      requiredDexterity: 86,
    })
    expect(endgameOption('weapon', 'Unbending Will')).toMatchObject({
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Unbending Will requires level 41',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('weapon', 'Cunning Feral Claws of Piercing')).toMatchObject({
      base: 'Feral Claws',
      requirement: 'Feral Claws: 113 Str / 113 Dex / level 58',
      requiredStrength: 113,
      requiredDexterity: 113,
    })

    expect(endgameOption('offhand', "Cleglaw's Claw")).toMatchObject({
      requirement: 'Small Shield: 22 Str / level 4',
      requiredStrength: 22,
    })
    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      tier: 'budget',
      base: '3-socket Kite Shield',
      runewordId: 'ancients-pledge',
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      base: '2-socket Bone Shield',
      runewordId: 'rhyme',
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      tier: 'best',
      requirement: 'Monarch: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Phoenix Monarch')).toMatchObject({
      requirement: 'Monarch: 156 Str / level 54; Phoenix requires level 65',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: 'Monarch: 156 Str / level 73',
      requiredStrength: 156,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      tier: 'budget',
      base: '2-socket helm',
      runewordId: 'lore',
      requirement:
        '2-socket helm: Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    })
    expect(endgameOption('helm', 'Wisdom')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'wisdom',
      requirement:
        '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45',
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: uniqueSetRequirement('Harlequin Crest').requirement,
      requiredStrength: 50,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Harlequin Crest')?.requirement).toBe('50 Str / level 62')
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: '174 Str / level 82',
      requiredStrength: 174,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', "Kira's Guardian")?.requirement).toBe('Tiara: level 77')

    expect(endgameOption('body', 'Treachery')).toMatchObject({
      runewordId: 'treachery',
      requirement:
        '3-socket body armor: Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Treachery requires level 43',
    })
    expect(endgameOption('body', 'Hustle (Hysteria in RotW)')).toMatchObject({
      runewordId: 'hustle',
      requirement:
        '3-socket body armor: Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Hustle requires level 39',
    })
    expect(endgameOption('body', 'Smoke')).toMatchObject({
      runewordId: 'smoke',
      requirement:
        '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Smoke requires level 37',
    })
    expect(endgameOption('body', 'Duress')).toMatchObject({
      runewordId: 'duress',
      requirement:
        '3-socket body armor: Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Duress requires level 47',
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate: 55 Str / level 25; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Fortitude')).toMatchObject({
      requirement: 'Archon Plate: 103 Str / level 63; Fortitude requires level 59',
      requiredStrength: 103,
    })

    expect(endgameOption('gloves', 'Heavy Gloves of Alacrity')?.requirement).toBe(
      'No Str or Dex requirement',
    )
    expect(endgameOption('gloves', "Sigon's Gage")).toMatchObject({
      requirement: 'Gauntlets: 60 Str / level 6',
      requiredStrength: 60,
    })
    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts: 50 Str / level 63',
      requiredStrength: 50,
    })

    expect(endgameOption('belt', 'Magic 3-row belt')).toMatchObject({
      requirement: 'Belt base: 25 Str / level 0',
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requirement: '20 Str / level 29',
      requiredStrength: 20,
      requiredDexterity: 0,
    })
    expect(endgameOption('belt', 'Mesh Belt 4-row upgrade')).toMatchObject({
      requirement: 'Mesh Belt: 58 Str / level 25',
      requiredStrength: 58,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: '106 Str / level 63',
      requiredStrength: 106,
      requiredDexterity: 0,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: '50 Str / level 80',
      requiredStrength: 50,
    })

    expect(endgameOption('boots', "Sigon's Sabot")).toMatchObject({
      requirement: "Greaves: 70 Str / level 6",
      requiredStrength: 70,
    })
    expect(endgameOption('boots', 'Waterwalk')).toMatchObject({
      requirement: '47 Str / level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: '95 Str / level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', "Aldur's Advance")).toMatchObject({
      requirement: '95 Str / level 45',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Gore Rider')).toMatchObject({
      requirement: 'War Boots: 125 Str / level 47',
      requiredStrength: 125,
    })

    expect(endgameOption('amulet', 'Angelic Wings')?.requirement).toBe('level 12')
    expect(endgameOption('amulet', 'Rare life and resistance amulet')?.requirement).toBe(
      'No Strength or Dexterity requirement.',
    )
    expect(endgameOption('amulet', 'Prismatic Amulet (crafted)')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )
    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: 'level 67',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Highlord's Wrath")?.requirement).toBe('Amulet: level 65')

    expect(endgameOption('ring', 'Angelic Halo')?.requirement).toBe('Ring: level 12')
    expect(endgameOption('ring', 'Raven Frost')).toMatchObject({
      requirement: 'level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', "Stone of Jordan or Bul-Kathos' Wedding Band")?.requirement).toBe(
      "Stone of Jordan: level 29; Bul-Kathos' Wedding Band: level 58",
    )

    expect(endgameOption('charms', 'Resist and life small charms')?.requirement).toBe(
      'Charm: no Strength or Dexterity requirement.',
    )
    expect(endgameOption('charms', "Gheed's Fortune")).toMatchObject({
      requirement: 'level 62',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Hellfire Torch and Annihilus')?.requirement).toBe(
      'Hellfire Torch: level 75; Annihilus: level 70',
    )
    expect(endgameOption('charms', 'Bone Break')?.requirement).toBe('Charm: level 75')

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(endgameOption('weapon-swap', 'Demon Limb')).toMatchObject({
      requirement: 'Tyrant Club: 133 Str / level 63',
      requiredStrength: 133,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      runewordId: 'call-to-arms',
      requirement: 'Crystal Sword base: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      tier: 'budget',
      requirement: 'Bill: 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      requirement: 'Thresher: 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      tier: 'best',
      requirement: 'Thresher: 152 Str / 118 Dex / level 75',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      tier: 'best',
      requirement: 'Sacred Armor: 232 Str / level 66; Fortitude requires level 59',
      requiredStrength: 232,
    })
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      tier: 'budget',
      runewordId: 'bulwark',
      requirement:
        '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
    })
    expect(
      endgameOption('merc-helm', "Tal Rasha's Horadric Crest or Rockstopper")?.requirement,
    ).toBe("Tal Rasha's Horadric Crest: 55 Str / level 66; Rockstopper: 43 Str / level 31")
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: '102 Str / level 83',
      requiredStrength: 102,
      requiredDexterity: 0,
    })
    expect(baseRequirement('Monarch', 4).requirement).toBe('156 Str / level 54')
  })

  it('fills the mercenary plan, breakpoints, farming spots and endgame notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.mercenary.choice).toBe(
      'Act 2 Desert Mercenary with Might aura; Blessed Aim is fine if hit chance is the problem.',
    )
    expect(endgame.mercenary.note).toMatch(/Hire from Greiz in Act 2/)
    expect(endgame.mercenary.note).toMatch(/Might boosts physical damage/)
    expect(endgame.mercenary.note).toMatch(/The Reaper's Toll adds 33% Decrepify on striking/)
    expect(endgame.mercenary.note).toMatch(/dragging onto the portrait or pressing shift and 1 to 4/)
    expect(endgame.mercenary.note).toMatch(/thawing and antidote potions/)
    expect(endgame.mercenary.differenceNote).toMatch(
      /Starter planner uses an Act 2 Offensive mercenary with Insight Partizan, Treachery Tigulated Mail and Bulwark Winged Helm/,
    )
    expect(endgame.mercenary.differenceNote).toMatch(/hired Blessed Aim in Normal/)
    expect(endgame.mercenary.differenceNote).toMatch(/Insight in an ethereal Bill/)
    expect(endgame.mercenary.differenceNote).toMatch(/switched to Holy Freeze in Nightmare/)
    expect(endgame.mercenary.differenceNote).toMatch(/Blood helm/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.mercenary.sources) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }
    expect(endgame.mercenary.gear).toHaveLength(3)

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Increased Attack Speed and Burst of Speed',
      'Faster Hit Recovery',
      'Faster Cast Rate',
      'Cannot Be Frozen',
      'Block and Weapon Block',
      'Blade Shield durability',
      'Death Sentry mechanics',
    ])
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.note, `${breakpoint.name} em-dash`).not.toContain('\u2014')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const breakpointText = endgame.breakpoints
      .map((breakpoint) => `${breakpoint.name}: ${breakpoint.target} ${breakpoint.note}`)
      .join('\n')
    expect(breakpointText).toMatch(/-20 or -30 weapon speed bases/)
    expect(breakpointText).toMatch(/fixed 5 frames per attack with a wind-up even when frozen/)
    expect(breakpointText).toMatch(/1 second cast delay/)
    expect(breakpointText).toMatch(/6 frames/)
    expect(breakpointText).toMatch(/At least 48% Faster Hit Recovery/)
    expect(breakpointText).toMatch(/No FCR breakpoint for blade skills/)
    expect(breakpointText).toMatch(/No Softcore block target; dual claws get Weapon Block instead/)
    expect(breakpointText).toMatch(/Never cast Blade Shield with an ethereal weapon/)
    expect(breakpointText).toMatch(/Shoots every 31 frames; 5 base shots plus 1 per 3 Fire Blast points up to 11 shots/)
    expect(breakpointText).toMatch(/40 to 80% of monster base life split fire and physical/)
    expect(breakpointText).toMatch(/does not scale with player count/)

    expect(endgame.farmingSpots).toHaveLength(15)
    expect(endgame.farmingSpots.map((farm) => farm.name)).toEqual([
      'The Countess',
      'The Pit',
      'Andariel',
      'Lower Kurast',
      'Travincal',
      'Mephisto',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
      'Uber Tristram and the Mini Ubers',
    ])
    for (const farm of endgame.farmingSpots) {
      expect(farm.fromLevel, `${farm.name} fromLevel`).toBe(75)
      expect(farm.toLevel, `${farm.name} toLevel`).toBe(99)
      expect(farm.difficulty, `${farm.name} difficulty`).toBe('hell')
      expect(farm.act, `${farm.name} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.name} act`).toBeLessThanOrEqual(5)
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.why, `${farm.name} em-dash`).not.toContain('\u2014')
      expect(farm.sources.length, `${farm.name} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(
      endgame.farmingSpots.filter((farm) => farm.starter).map((farm) => farm.name),
    ).toEqual([
      'The Countess',
      'Lower Kurast',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
    ])
    expect(endgame.farmingSpots.find((farm) => farm.name === 'The Pit')?.why).toMatch(
      /physical immunity answer/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.name === 'Uber Tristram and the Mini Ubers')?.why).toMatch(
      /100% crushing blow/,
    )

    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Softcore priorities',
      'Hardcore differences',
      'Respec and leveling route',
      "Cleglaw's Tooth base conflict",
      'Grief and chance to cast on attack',
      'Claw Mastery conflict',
      'Blade speed conflict',
      'Blade Shield and ethereal weapons',
      'Death Sentry and pure blades',
      'Wisdom, Venom and Shadow conflicts',
      'Mercenary aura and Hysteria naming',
    ])
    for (const note of endgame.notes) {
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const notesByTitle = new Map(endgame.notes.map((note) => [note.title, note.text]))
    expect(notesByTitle.get('Softcore priorities')).toMatch(/Strength and Dexterity are for gear and attack rating/)
    expect(notesByTitle.get('Softcore priorities')).toMatch(/every spare point goes into Vitality/)
    expect(notesByTitle.get('Softcore priorities')).toMatch(
      /267 Dexterity with a 22% Monarch at 99 is about 28% block/,
    )
    expect(notesByTitle.get('Hardcore differences')).toMatch(
      /stacks resistances, damage reduction, block and maximum life first/,
    )
    expect(notesByTitle.get('Respec and leveling route')).toMatch(/assumes level 75/)
    expect(notesByTitle.get('Respec and leveling route')).toMatch(/respecs at 38/)
    expect(notesByTitle.get('Respec and leveling route')).toMatch(/zero respecs/)
    expect(notesByTitle.get("Cleglaw's Tooth base conflict")).toMatch(/Rune Sword/)
    expect(notesByTitle.get("Cleglaw's Tooth base conflict")).toMatch(
      /Long Sword \(55 Str \/ 39 Dex, level 4\)/,
    )
    expect(notesByTitle.get('Grief and chance to cast on attack')).toMatch(
      /Grief does not work with the blade skills/,
    )
    expect(notesByTitle.get('Claw Mastery conflict')).toMatch(
      /percent attack rating applies to neither blade skill and only the damage percent works/,
    )
    expect(notesByTitle.get('Blade speed conflict')).toMatch(/fixed 5 frames with a wind-up/)
    expect(notesByTitle.get('Blade Shield and ethereal weapons')).toMatch(
      /best-in-slot Ethereal Plague Scissors Suwayyah cannot use Blade Shield/,
    )
    expect(notesByTitle.get('Death Sentry and pure blades')).toMatch(
      /2023 SC run stayed pure blades and skipped Death Sentry/,
    )
    expect(notesByTitle.get('Wisdom, Venom and Shadow conflicts')).toMatch(
      /piercing does nothing for Blade Fury/,
    )
    expect(notesByTitle.get('Mercenary aura and Hysteria naming')).toMatch(
      /Hysteria and Hustle are the same Shael Ko Eld body armor/,
    )
  })

  it('exposes the shared howToUse and resolved sources and gear guide on the endgame page', () => {
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of endgamePage.sources) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`)).toBe(true)
      }
    }
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
    for (const ref of collectRefs(endgamePage.endgame)) {
      expect(sourceById.has(ref.sourceId), `endgame ref ${ref.sourceId}`).toBe(true)
    }
  })
})
