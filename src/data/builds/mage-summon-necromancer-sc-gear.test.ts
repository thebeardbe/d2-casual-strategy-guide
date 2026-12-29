import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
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

function requireMageNecromancer(): CharacterBuild {
  const build = findBuildById('mage-summon-necromancer-sc')
  if (!build) throw new Error('Missing mage-summon-necromancer-sc build')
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

const ZERO_REQUIREMENT = /no (?:Strength or Dexterity|Str or Dex) requirement/i

function hasConcreteRequirement(requirement: string): boolean {
  return /\d/.test(requirement) || ZERO_REQUIREMENT.test(requirement)
}

const build = requireMageNecromancer()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

function assertResolvedRefs(
  refs: Array<ResolvedRefLike & { derived?: boolean; note?: string }>,
  context: string,
): void {
  expect(refs.length, `${context} sources`).toBeGreaterThan(0)
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    expect(ref.label, `${context} label`).toBe(source.label)
    expect(ref.label.trim(), `${context} label`).not.toBe('')
    expect(ref.url, `${context} url`).toMatch(/^https?:\/\//)
    expect(() => new URL(ref.url), `${context} url parses`).not.toThrow()
    if (ref.at !== undefined) {
      expect(source.kind, `${context} timestamped video source`).toBe('video')
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} url ${ref.url}`).toBe(true)
    }
  }
}

function resolvedMilestone(level: number, item: string) {
  const found = pages[level - 1].gear.find((entry) => entry.item === item)
  if (!found) throw new Error(`Missing resolved gear milestone level ${level} ${item}`)
  return found
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots.find((slot) => slot.slot === slotId)?.options.find((option) => option.item === item)
}

function assertRunewordAvailable(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  for (const version of build.versions) {
    expect(word?.versions, `${context} ${runewordId} in ${version}`).toContain(version)
  }
}

describe('mage-summon-necromancer-sc item requirements', () => {
  it('uses the d2data numbers for the mage bases and runewords', () => {
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Long Sword']).toEqual({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Large Shield'].reqstr).toBe(34)
    expect(ITEM_REQUIREMENTS['Breast Plate'].reqstr).toBe(30)
    expect(ITEM_REQUIREMENTS['Monarch']).toMatchObject({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Flail']).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Shako']).toMatchObject({ reqstr: 50, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({ reqstr: 77, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Archon Plate']).toMatchObject({ reqstr: 103, levelreq: 63 })
    expect(ITEM_REQUIREMENTS['Thresher']).toMatchObject({
      reqstr: 152,
      reqdex: 118,
      levelreq: 53,
    })
  })
})

describe('mage-summon-necromancer-sc gear milestones and stat checks', () => {
  it('gives every resolved gear milestone concrete requirements, stat checks, sources and valid runewords', () => {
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
      expect(hasConcreteRequirement(resolved.requirement), `${context} concrete requirement`).toBe(
        true,
      )
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder stat check`).not.toMatch(
        /No single base is pinned/i,
      )
      assertResolvedRefs(resolved.sources, context)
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
        assertRunewordAvailable(resolved.runewordId, context)
      }
    }
  })

  it('includes the Insight gear milestone the phases tell the player to make', () => {
    const insight = build.milestones.gear.find(
      (entry) => entry.runewordId === 'insight' || entry.item === 'Insight',
    )
    expect(insight, 'Insight gear milestone on the level pages').toBeDefined()
    if (!insight) return
    expect(insight.level, 'Insight milestone level').toBeGreaterThanOrEqual(27)
    expect(insight.level, 'Insight milestone level').toBeLessThanOrEqual(43)
    expect(insight.item).toBe('Insight')
    expect(insight.runewordId).toBe('insight')
    expect(insight.requirement).toContain('Insight requires level 27')
    assertRunewordAvailable('insight', `level ${insight.level} Insight`)
    const resolved = pages[insight.level - 1].gear.find(
      (entry) => entry.item === insight.item && entry.slot === insight.slot,
    )
    expect(resolved, `resolved Insight milestone at level ${insight.level}`).toBeDefined()
    if (resolved) assertResolvedRefs(resolved.sources, 'Insight milestone')
  })

  it('resolves the key early and mid milestones with expected bases and stat checks', () => {
    const wand = resolvedMilestone(2, '+skills wand')
    expect(wand.requiredStrength).toBe(0)
    expect(wand.requirement).toContain('Wand 0 Str / level 0')
    expect(wand.statCheck).toContain('no Strength or Dexterity requirement')

    const head = resolvedMilestone(3, '+skills necromancer head')
    expect(head.requiredStrength).toBe(12)
    expect(head.requirement).toContain('Preserved Head 12 Str / level 3')
    expect(head.statCheck).toContain('At level 3 your planned stats are 15 Strength')
    expect(head.statCheck).toContain('meets 12 Strength')

    const mageWand = resolvedMilestone(12, '+Skeletal Mage wand or cubed +skill wand')
    expect(mageWand.requiredStrength).toBe(0)
    expect(mageWand.requirement).toContain('Bone Wand 0 Str / level 0')
    expect(mageWand.statCheck).toContain('no Strength or Dexterity requirement')

    const stealth = resolvedMilestone(17, 'Stealth')
    expect(stealth.runewordId).toBe('stealth')
    expect(stealth.requiredStrength).toBe(12)
    expect(stealth.requirement).toContain('Quilted 12 Str')
    expect(stealth.requirement).toContain('Stealth requires level 17')
    expect(stealth.statCheck).toContain('At level 17 your planned stats are 25 Strength')
    expect(stealth.statCheck).toContain('meets 12 Strength')

    const ancients = resolvedMilestone(21, "Ancient's Pledge")
    expect(ancients.runewordId).toBe('ancients-pledge')
    expect(ancients.requiredStrength).toBe(34)
    expect(ancients.requirement).toContain('Large Shield 34 Str')
    expect(ancients.requirement).toContain("Ancient's Pledge requires level 21")
    expect(ancients.statCheck).toContain('At level 21 your planned stats are 25 Strength')
    expect(ancients.statCheck).toContain('short of 34 Strength')

    const teleport = resolvedMilestone(24, 'Staff of Teleportation')
    expect(teleport.requiredStrength).toBe(0)
    expect(teleport.requirement).toContain('Teleport charges require level 24')
    expect(teleport.statCheck).toContain('no Strength or Dexterity requirement')

    const spirit = resolvedMilestone(25, 'Spirit')
    expect(spirit.runewordId).toBe('spirit')
    expect(spirit.sockets).toBe(4)
    expect(spirit.requiredStrength).toBe(43)
    expect(spirit.requirement).toContain('Crystal Sword 43 Str')
    expect(spirit.requirement).toContain('Spirit requires level 25')
    expect(spirit.statCheck).toContain('At level 25 your planned stats are 25 Strength')
    expect(spirit.statCheck).toContain('short of 43 Strength')

    const lore = resolvedMilestone(27, 'Lore')
    expect(lore.runewordId).toBe('lore')
    expect(lore.sockets).toBe(2)
    expect(lore.requiredStrength).toBe(0)
    expect(lore.requirement).toContain('Lore requires level 27')
    expect(lore.statCheck).toContain('no Strength or Dexterity requirement')

    const rhyme = resolvedMilestone(29, 'Rhyme')
    expect(rhyme.runewordId).toBe('rhyme')
    expect(rhyme.sockets).toBe(2)
    expect(rhyme.requiredStrength).toBe(12)
    expect(rhyme.requirement).toContain('Rhyme requires level 29')
    expect(rhyme.statCheck).toContain('At level 29 your planned stats are 45 Strength')
    expect(rhyme.statCheck).toContain('meets 12 Strength')

    const white = resolvedMilestone(35, 'White')
    expect(white.requiredStrength).toBe(0)
    expect(white.sockets).toBe(2)
    expect(white.requirement).toContain('Bone Wand 0 Str / level 0')
    expect(white.requirement).toContain('White requires level 35')
    expect(white.statCheck).toContain('no Strength or Dexterity requirement')

    const bulwark = resolvedMilestone(35, 'Bulwark')
    expect(bulwark.runewordId).toBe('bulwark')
    expect(bulwark.sockets).toBe(3)
    expect(bulwark.runes).toBe('Shael + Io + Sol')
    expect(bulwark.requirement).toContain('Bulwark requires level 35')
    expect(bulwark.statCheck).toContain('Mercenary item')

    const splendor = resolvedMilestone(37, 'Splendor')
    expect(splendor.sockets).toBe(2)
    expect(splendor.requiredStrength).toBe(12)
    expect(splendor.requirement).toContain('Splendor requires level 37')
    expect(splendor.statCheck).toContain('At level 37 your planned stats are 48 Strength')
    expect(splendor.statCheck).toContain('meets 12 Strength')

    const hustle = resolvedMilestone(39, 'Hustle')
    expect(hustle.runewordId).toBe('hustle')
    expect(hustle.sockets).toBe(3)
    expect(hustle.requirement).toContain('Hustle requires level 39')
    expect(hustle.statCheck).toContain('Mercenary item')

    const homunculus = resolvedMilestone(42, 'Homunculus')
    expect(homunculus.requiredStrength).toBe(58)
    expect(homunculus.requirement).toContain('Heirophant Trophy 58 Str / level 40')
    expect(homunculus.requirement).toContain('Homunculus requires level 42')
    expect(homunculus.statCheck).toContain('At level 42 your planned stats are 48 Strength')
    expect(homunculus.statCheck).toContain('short of 58 Strength')

    const treachery = resolvedMilestone(43, 'Treachery')
    expect(treachery.runewordId).toBe('treachery')
    expect(treachery.sockets).toBe(3)
    expect(treachery.requirement).toContain('Treachery requires level 43')
    expect(treachery.statCheck).toContain('Mercenary item')

    const bone = resolvedMilestone(47, 'Bone')
    expect(bone.sockets).toBe(3)
    expect(bone.requirement).toContain('Breast Plate 30 Str')
    expect(bone.requirement).toContain('Bone requires level 47')
    expect(bone.statCheck).toContain('At level 47 you have 48 Strength')
    expect(bone.statCheck).toContain('fits Breast Plate')
    expect(bone.statCheck).toContain('Mage Plate needs 55 Strength')

    const monarch = resolvedMilestone(54, 'Spirit Monarch')
    expect(monarch.runewordId).toBe('spirit')
    expect(monarch.sockets).toBe(4)
    expect(monarch.requiredStrength).toBe(156)
    expect(monarch.requirement).toContain('Monarch 156 Str / level 54')
    expect(monarch.requirement).toContain('Spirit requires level 25')
    expect(monarch.statCheck).toContain('At level 54 your planned stats are 48 Strength')
    expect(monarch.statCheck).toContain('short of 156 Strength')
  })

  it('resolves the key late milestones with expected bases and stat checks', () => {
    const hoto = resolvedMilestone(55, 'Heart of the Oak')
    expect(hoto.runewordId).toBe('heart-of-the-oak')
    expect(hoto.sockets).toBe(4)
    expect(hoto.requiredStrength).toBe(41)
    expect(hoto.requiredDexterity).toBe(35)
    expect(hoto.requirement).toContain('Flail 41 Str / 35 Dex / level 0')
    expect(hoto.requirement).toContain('Heart of the Oak requires level 55')
    expect(hoto.statCheck).toContain('At level 55 your planned stats are 48 Strength')
    expect(hoto.statCheck).toContain('25 Dexterity')
    expect(hoto.statCheck).toContain('Move 10 points from Vitality into Dexterity')

    const cta = resolvedMilestone(57, 'Call to Arms')
    expect(cta.runewordId).toBe('call-to-arms')
    expect(cta.sockets).toBe(5)
    expect(cta.requiredStrength).toBe(43)
    expect(cta.requirement).toContain('Call to Arms requires level 57')
    expect(cta.statCheck).toContain('meets 43 Strength')

    const shako = resolvedMilestone(62, 'Harlequin Crest')
    expect(shako.requiredStrength).toBe(50)
    expect(shako.requirement).toContain('Shako 50 Str / level 43')
    expect(shako.requirement).toContain('Harlequin Crest requires level 62')
    expect(shako.statCheck).toContain('At level 62 your planned stats are 48 Strength')
    expect(shako.statCheck).toContain('short of 50 Strength')

    const hands = resolvedMilestone(63, 'Laying of Hands')
    expect(hands.requiredStrength).toBe(50)
    expect(hands.requirement).toContain('Bramble Mitts 50 Str / level 42')
    expect(hands.requirement).toContain('Laying of Hands requires level 63')
    expect(hands.statCheck).toContain('short of 50 Strength')

    const trek = resolvedMilestone(64, 'Sandstorm Trek')
    expect(trek.requiredStrength).toBe(91)
    expect(trek.requirement).toContain('Scarabshell Boots 91 Str / level 49')
    expect(trek.requirement).toContain('Sandstorm Trek requires level 64')
    expect(trek.statCheck).toContain('short of 91 Strength')

    const enigma = resolvedMilestone(65, 'Enigma')
    expect(enigma.runewordId).toBe('enigma')
    expect(enigma.sockets).toBe(3)
    expect(enigma.requiredStrength).toBe(55)
    expect(enigma.requirement).toContain('Mage Plate 55 Str / level 25')
    expect(enigma.requirement).toContain('Enigma requires level 65')
    expect(enigma.statCheck).toContain('short of 55 Strength')

    const marrowwalk = resolvedMilestone(66, 'Marrowwalk')
    expect(marrowwalk.requiredStrength).toBe(118)
    expect(marrowwalk.requirement).toContain('Boneweave Boots 118 Str / level 54')
    expect(marrowwalk.requirement).toContain('Marrowwalk requires level 66')
    expect(marrowwalk.statCheck).toContain('short of 118 Strength')

    const mara = resolvedMilestone(67, "Mara's Kaleidoscope")
    expect(mara.requirement).toContain('no Strength or Dexterity requirement')
    expect(mara.requirement).toContain("Mara's Kaleidoscope requires level 67")
    expect(mara.statCheck).toContain('no Strength or Dexterity requirement')

    const boneflame = resolvedMilestone(72, 'Boneflame')
    expect(boneflame.requiredStrength).toBe(95)
    expect(boneflame.requirement).toContain('Succubus Skull 95 Str / level 60')
    expect(boneflame.requirement).toContain('Boneflame requires level 72')
    expect(boneflame.statCheck).toContain('short of 95 Strength')

    const charms = resolvedMilestone(75, 'Sunder charms and unique charms')
    expect(charms.requirement).toContain('Bone Break and Flame Rift require level 75')
    expect(charms.requirement).toContain('Hellfire Torch requires level 75')
    expect(charms.requirement).toContain('Annihilus requires level 70')
    expect(charms.requirement).toContain("Gheed's Fortune requires level 62")
    expect(charms.statCheck).toBe('Charms have no Strength or Dexterity requirement.')
  })

  it('reports only the unmet stat on the Heart of the Oak stat check', () => {
    const hoto = resolvedMilestone(55, 'Heart of the Oak')
    expect(hoto.statCheck).toContain('short of 35 Dexterity')
    expect(hoto.statCheck).not.toContain('short of 41 Strength')
    expect(hoto.statCheck).toContain('Move 10 points from Vitality into Dexterity')
  })

  it('lists the sourced shop windows and farm stops', () => {
    const shops = build.milestones.shops
    expect(shops.map((shop) => shop.id)).toEqual([
      'shop-akara-wands',
      'shop-charsi-bases',
      'shop-farah-belt-shield',
      'shop-drognan-bone-wand',
      'shop-ormus-teleport-staff',
      'shop-nightmare-resists',
      'shop-hell-lower-resist-wand',
    ])
    for (const shop of shops) {
      const context = `shop ${shop.id}`
      expect(shop.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.fromLevel, `${context} range`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim(), `${context} npc`).not.toBe('')
      expect(shop.location.trim(), `${context} location`).not.toBe('')
      expect(shop.what.trim(), `${context} what`).not.toBe('')
      expect(['normal', 'nightmare', 'hell'], `${context} difficulty`).toContain(shop.difficulty)
      assertResolvedRefs(
        pages[shop.fromLevel - 1].shops.flatMap((entry) =>
          entry.id === shop.id ? entry.sources : [],
        ),
        context,
      )
    }
    const ormus = shops.find((shop) => shop.id === 'shop-ormus-teleport-staff')
    expect(ormus).toMatchObject({ fromLevel: 20, toLevel: 24, npc: 'Ormus' })
    expect(ormus?.what).toContain('Teleport charges require character level 24')
    const nightmare = shops.find((shop) => shop.id === 'shop-nightmare-resists')
    expect(nightmare).toMatchObject({ fromLevel: 30, toLevel: 60, difficulty: 'nightmare' })
    const hellVendor = shops.find((shop) => shop.id === 'shop-hell-lower-resist-wand')
    expect(hellVendor).toMatchObject({ fromLevel: 60, toLevel: 75, difficulty: 'hell' })
    expect(hellVendor?.what).toContain('+Lower Resist')

    const farms = build.milestones.farms
    expect(farms.length).toBeGreaterThan(0)
    expect(new Set(farms.map((farm) => farm.id)).size).toBe(farms.length)
    for (const farm of farms) {
      const context = `farm ${farm.id}`
      expect(farm.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.fromLevel, `${context} range`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.name.trim(), `${context} name`).not.toBe('')
      expect(farm.target.trim(), `${context} target`).not.toBe('')
      expect(farm.why.trim(), `${context} why`).not.toBe('')
      expect(['normal', 'nightmare', 'hell'], `${context} difficulty`).toContain(farm.difficulty)
      expect(farm.act, `${context} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${context} act`).toBeLessThanOrEqual(5)
      const page = pages[farm.fromLevel - 1]
      const resolved = page.farms.find((entry) => entry.id === farm.id)
      expect(resolved, `${context} resolved on level ${farm.fromLevel}`).toBeDefined()
      if (resolved) assertResolvedRefs(resolved.sources, context)
    }
    const normalCountess = farms.find((farm) => farm.id === 'farm-normal-countess')
    expect(normalCountess).toMatchObject({
      fromLevel: 8,
      toLevel: 17,
      difficulty: 'normal',
      act: 1,
    })
    expect(normalCountess?.target).toContain('Tal, Eth, Ral and Tir')
    const nightmareCountess = farms.find((farm) => farm.id === 'farm-nightmare-countess')
    expect(nightmareCountess).toMatchObject({
      fromLevel: 30,
      toLevel: 50,
      difficulty: 'nightmare',
    })
    const hellCountess = farms.find((farm) => farm.id === 'farm-hell-countess')
    expect(hellCountess).toMatchObject({
      fromLevel: 60,
      toLevel: 75,
      difficulty: 'hell',
      starter: true,
    })
    const revives = farms.find((farm) => farm.id === 'farm-hell-cold-mage-revives')
    expect(revives?.target).toContain('Cold-variant skeleton mages')
    expect(revives?.note).toContain('You cannot revive Oblivion or Chaos Knights.')
    const burningSouls = farms.find((farm) => farm.id === 'farm-hell-burning-souls')
    expect(burningSouls?.name).toContain('Burning Souls')
  })

  it('includes the required quest reminders with sourced rewards and no placeholders', () => {
    const quests = build.milestones.quests
    expect(quests.map((quest) => quest.id)).toEqual([
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-lam-esen',
      'early-izual',
      'early-larzuk-socket',
      'mid-anya',
      'late-hell-ancients',
      'late-akara-respec',
    ])
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const quest of quests) {
      const context = `quest ${quest.id}`
      expect(quest.level, `${context} level`).toBeGreaterThanOrEqual(1)
      expect(quest.level, `${context} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest.name.trim(), `${context} name`).not.toBe('')
      expect(quest.action.trim(), `${context} action`).not.toBe('')
      expect(quest.reward.trim(), `${context} reward`).not.toBe('')
      expect(quest.act, `${context} act`).toBeGreaterThanOrEqual(1)
      expect(quest.act, `${context} act`).toBeLessThanOrEqual(5)
      const page = pages[quest.level - 1]
      const resolved = page.quests.find((entry) => entry.id === quest.id)
      expect(resolved, `${context} resolved on level ${quest.level}`).toBeDefined()
      if (resolved) assertResolvedRefs(resolved.sources, context)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(20)
    expect(radament?.reward).toBe('+1 skill point.')
    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/)
    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(30)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/two skill points/i)
    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(30)
    expect(`${larzuk?.action}`).toMatch(/socket/i)
    const anya = byId.get('mid-anya')
    expect(anya?.level).toBe(33)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10.*all resistances/i)
    const ancients = byId.get('late-hell-ancients')
    expect(ancients?.level).toBe(63)
    expect(ancients?.action).toMatch(/level 60/)
    const akara = byId.get('late-akara-respec')
    expect(akara?.level).toBe(75)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/needs no respec/i)
    expect(`${akara?.action}`).toMatch(/same 78-point tree/i)
  })

  it('includes the sourced level notes with the expected key facts', () => {
    const notes = build.milestones.notes
    expect(notes).toHaveLength(18)
    const byTitle = new Map(notes.map((note) => [note.title, note]))
    for (const title of [
      'Mage unlock',
      'Random elements',
      'Attack speed, not cast speed',
      'Mastery beats Mage per point',
      'Mage count',
      'Amplify Damage does nothing',
      'Teleport staff',
      'Mercenary is mandatory',
      'Bosses smash summons',
      'Damage cap',
      'Baal slow-lock',
      'Spirit Monarch trade-off',
      'Hell resistances',
      'Sunder charms work on mages',
      'Ubers are not possible',
      'Mana is the real limiter',
      'No Maxroll mage guide',
      'Level 75 and the Endgame page',
    ]) {
      const note = byTitle.get(title)
      expect(note, `note ${title}`).toBeDefined()
      expect(note?.text.trim(), `${title} text`).not.toBe('')
      expect(note?.text, `${title} em-dash`).not.toContain('\u2014')
      expect(note?.level, `${title} level`).toBeGreaterThanOrEqual(1)
      expect(note?.level, `${title} level`).toBeLessThanOrEqual(build.lastLevel)
      if (note) {
        const resolved = pages[note.level - 1].notes.find((entry) => entry.title === title)
        expect(resolved, `resolved note ${title}`).toBeDefined()
        if (resolved) assertResolvedRefs(resolved.sources, `note ${title}`)
      }
    }
    expect(byTitle.get('Mage unlock')?.text).toMatch(/level 12/)
    expect(byTitle.get('Mastery beats Mage per point')?.text).toMatch(/\+1 hidden mage missile level/)
    expect(byTitle.get('Mage count')?.text).toMatch(/8 at slvl 20, 9 at 21-23 and 10 at 24-26/)
    expect(byTitle.get('Amplify Damage does nothing')?.text).toMatch(/Lower Resist/)
    expect(byTitle.get('Damage cap')?.text).toMatch(/41 points|Skeleton Mastery 20/)
    expect(byTitle.get('Baal slow-lock')?.text).toMatch(/Decrepify/)
    expect(byTitle.get('Hell resistances')?.text).toMatch(/75%/)
    expect(byTitle.get('Mana is the real limiter')?.text).toMatch(/8\+ mana per cast/)
    const handoff = byTitle.get('Level 75 and the Endgame page')
    expect(handoff?.text).toMatch(/78 skill points and 375 stat points/)
    expect(handoff?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(handoff?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
  })
})

describe('mage-summon-necromancer-sc gear guide config', () => {
  it('uses the wands and gear keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which wands, heads and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities).toHaveLength(13)
    expect(guide.keep).toHaveLength(13)
    expect(guide.keepSources).toHaveLength(12)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+skills first',
      'Skeleton Mastery beats Raise Skeletal Mage per point',
      'Lower Resist levels or charges',
      'Resistances at 75% before Hell',
      'Mana and mana per kill',
      'Faster Hit Recovery before Faster Cast Rate',
      'Faster run/walk is comfort only',
      'Magic find is free',
      'Strength is a tax, not a stat',
      'Dexterity is a tax you can skip',
      'Attack-speed auras are almost worthless',
      'Lightning and Hydra spawns are the real gear check',
      'Sunder charms upgrade the whole pack',
    ])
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
      expect(line, `placeholder in keep line ${line}`).not.toMatch(/check the item tooltip/i)
    }
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toContain('Preserved Head 12 Strength and level 3')
    expect(keepText).toContain('Crystal Sword 43 Strength')
    expect(keepText).toContain('Monarch 156 Strength and level 54')
    expect(keepText).toContain('Scythe 41 Strength and 41 Dexterity')
    expect(keepText).toContain('Mancatcher 132/134 are not valid bases')
    expect(keepText).toContain('Tal 17, Eth 15, Ral 19')
    expect(keepText).toContain('Um 47')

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
    assertResolvedRefs(resolved.gearGuide.keepSources, 'resolved keep')
    expect(resolved.scepters).toEqual(guide.keep)
    assertResolvedRefs(resolved.scepterSources, 'resolved scepters')

    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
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

describe('mage-summon-necromancer-sc endgame completeness', () => {
  it('fills the endgame skill plan, stat targets, summary and sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore/)
    expect(endgame.summary).toMatch(/no respec/)
    expect(endgame.summary).toMatch(/Raise Skeletal Mage/)
    expect(endgame.summary).toMatch(/Skeleton Mastery/)
    expect(endgame.summary).toMatch(/Lower Resist/)
    assertResolvedRefs(endgame.summarySources, 'endgame summary')

    expect(endgame.skillPlan.currentAt75).toMatch(/20 Skeleton Mastery/)
    expect(endgame.skillPlan.currentAt75).toMatch(/20 Raise Skeletal Mage/)
    expect(endgame.skillPlan.currentAt75).toMatch(/15 Lower Resist/)
    expect(endgame.skillPlan.currentAt75).toMatch(/7 Revive/)
    expect(endgame.skillPlan.currentAt75).toMatch(/4 Summon Resist/)
    expect(endgame.skillPlan.currentAt75).toMatch(/1 Dim Vision/)
    expect(endgame.skillPlan.currentAt75).toMatch(/for 78 spendable on-page points/)
    expect(endgame.skillPlan.currentAt75).toMatch(
      /The free starting Raise Skeleton adds 1 rank for 79 total ranks and 79 allocated including the free start/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/Max Raise Skeletal Mage, Skeleton Mastery and Lower Resist/)
    expect(endgame.skillPlan.finalTarget).toMatch(/41 points/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Dim Vision/)
    expect(endgame.skillPlan.finalTarget).toMatch(
      /the free starting Raise Skeleton gives 1 rank without spending a point/,
    )
    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(/8 further skill points/)
    expect(remaining).toMatch(/4 per difficulty/)
    expect(remaining).toMatch(/Den of Evil, Radament and Izual/)
    expect(remaining).toMatch(/5 into Lower Resist to reach 20/)
    expect(remaining).toMatch(/3 into Revive to reach 10/)
    expect(remaining).toMatch(/10 more stat points \(5 per difficulty\)/)
    expect(remaining).toMatch(/Vitality/)
    expect(endgame.skillPlan.differenceNote).toMatch(/no-respec mage tree/)
    expect(endgame.skillPlan.differenceNote).toMatch(/level pages/)
    expect(endgame.skillPlan.differenceNote).toMatch(/skeleton warrior build/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Corpse Explosion and Bone Prison/)
    assertResolvedRefs(endgame.skillPlan.sources, 'endgame skill plan')

    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    const targets = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(targets.get('Strength')?.target).toMatch(/48 total \(33 points\)/)
    expect(targets.get('Strength')?.target).toMatch(/58 \(43 points\) for Homunculus/)
    expect(targets.get('Strength')?.target).toMatch(/156 \(141 points\) for a Spirit Monarch/)
    expect(targets.get('Dexterity')?.target).toMatch(/Base 25 with 0 points at level 75/)
    expect(targets.get('Dexterity')?.target).toMatch(/39 only for a Long Sword and 136 for a Phase Blade/)
    expect(targets.get('Dexterity')?.note).toMatch(/128 Dexterity by level 99/)
    expect(targets.get('Vitality')?.target).toMatch(/357 total \(342 points\) at level 75/)
    expect(targets.get('Vitality')?.target).toMatch(/347 \(332 points\) with Homunculus/)
    expect(targets.get('Vitality')?.target).toMatch(/249 \(234 points\) with a Spirit Monarch/)
    expect(targets.get('Vitality')?.note).toMatch(/856 life/)
    expect(targets.get('Vitality')?.note).toMatch(/5 Normal Lam Esen points/)
    expect(targets.get('Energy')?.target).toMatch(/Base 25 with 0 points at level 75/)
    expect(targets.get('Energy')?.note).toMatch(/8\+ mana per cast/)
    for (const target of endgame.statTargets) {
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      assertResolvedRefs(target.sources, `${target.stat} target`)
    }
  })

  it('fills every endgame gear slot with budget, mid and best options with concrete requirements', () => {
    const slots = endgamePage.endgame.gear
    expect(slots.map((slot) => slot.slot)).toEqual([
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
    for (const slot of slots) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      expect(new Set(slot.options.map((option) => option.tier)), `${slot.slot} tiers`).toEqual(
        new Set(['budget', 'mid', 'best']),
      )
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(hasConcreteRequirement(option.requirement), `${context} concrete requirement`).toBe(
          true,
        )
        expect(option.requirement, `${context} placeholder`).not.toMatch(/check the item tooltip/i)
        expect(option.requirement, `${context} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        assertResolvedRefs(option.sources, context)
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
        if (option.runewordId) assertRunewordAvailable(option.runewordId, context)
      }
    }
  })

  it('keeps each endgame option base Strength consistent with the named base', () => {
    const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
    for (const slot of slots) {
      for (const option of slot.options) {
        if (option.requiredStrength === undefined || !option.base) continue
        const match = option.base.match(/^(?:\d+-socket )(.+)$/)
        if (!match) continue
        const baseName = match[1]
        if (
          baseName === 'body armor' ||
          baseName === 'helm' ||
          baseName === 'weapon' ||
          baseName.includes('necromancer head') ||
          baseName.includes(' and ') ||
          baseName === 'staff with Teleport charges'
        ) {
          continue
        }
        const requirement = ITEM_REQUIREMENTS[baseName]
        if (!requirement) continue
        expect(
          option.requiredStrength,
          `${slot.slot} ${option.item} ${option.base} required Strength`,
        ).toBe(requirement.reqstr)
        if (option.requiredDexterity !== undefined) {
          expect(
            option.requiredDexterity,
            `${slot.slot} ${option.item} ${option.base} required Dexterity`,
          ).toBe(requirement.reqdex)
        }
      }
    }
  })

  it('uses the expected unique, base and runeword numbers on key endgame options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      tier: 'budget',
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      sockets: 4,
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Spirit')?.requirement).toContain('Spirit requires level 25')
    expect(endgameOption('weapon', 'White')).toMatchObject({
      tier: 'budget',
      base: 'Bone Wand',
      sockets: 2,
      requiredStrength: 0,
    })
    expect(endgameOption('weapon', 'White')?.requirement).toContain('White requires level 35')
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      tier: 'mid',
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      sockets: 4,
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')?.requirement).toContain(
      'Heart of the Oak requires level 55',
    )
    expect(endgameOption('weapon', 'Arm of King Leoric')).toMatchObject({
      tier: 'best',
      base: 'Tomb Wand',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Arm of King Leoric')?.requirement).toContain(
      'Arm of King Leoric requires level 36',
    )

    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      tier: 'budget',
      runewordId: 'rhyme',
      sockets: 2,
      requiredStrength: 12,
    })
    expect(endgameOption('offhand', 'Rhyme')?.requirement).toContain('Rhyme requires level 29')
    expect(endgameOption('offhand', 'Splendor')).toMatchObject({
      tier: 'mid',
      base: '2-socket necromancer head',
      sockets: 2,
      requiredStrength: 12,
    })
    expect(endgameOption('offhand', 'Splendor')?.requirement).toContain('Splendor requires level 37')
    expect(endgameOption('offhand', "Trang-Oul's Wing")).toMatchObject({
      tier: 'mid',
      base: 'Cantor Trophy',
      requiredStrength: 50,
    })
    expect(endgameOption('offhand', 'Homunculus')).toMatchObject({
      tier: 'best',
      base: 'Heirophant Trophy',
      requiredStrength: 58,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      tier: 'best',
      base: '4-socket Monarch',
      runewordId: 'spirit',
      sockets: 4,
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Boneflame')).toMatchObject({
      tier: 'best',
      base: 'Succubus Skull',
      requiredStrength: 95,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      tier: 'budget',
      base: '2-socket Cap',
      runewordId: 'lore',
      sockets: 2,
      requiredStrength: 0,
    })
    expect(endgameOption('helm', 'Lore')?.requirement).toContain('Lore requires level 27')
    expect(endgameOption('helm', 'Tarnhelm')).toMatchObject({
      tier: 'budget',
      base: 'Skull Cap',
      requiredStrength: 15,
    })
    expect(endgameOption('helm', 'Wormskull')).toMatchObject({
      tier: 'mid',
      base: 'Bone Helm',
      requiredStrength: 25,
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      tier: 'best',
      base: 'Shako',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Harlequin Crest')?.requirement).toBe(
      'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    )

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      tier: 'budget',
      base: '2-socket body armor',
      runewordId: 'stealth',
      sockets: 2,
      requiredStrength: 12,
    })
    expect(endgameOption('body', 'Stealth')?.requirement).toContain('Stealth requires level 17')
    expect(endgameOption('body', 'Bone')).toMatchObject({
      tier: 'mid',
      sockets: 3,
    })
    expect(endgameOption('body', 'Bone')?.requirement).toContain('Bone requires level 47')
    expect(endgameOption('body', 'Skin of the Vipermagi')).toMatchObject({
      tier: 'mid',
      base: 'Serpentskin Armor',
      requiredStrength: 43,
    })
    expect(endgameOption('body', "Trang-Oul's Scales")).toMatchObject({
      tier: 'mid',
      base: 'Chaos Armor',
      requiredStrength: 140,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      tier: 'best',
      base: '3-socket Mage Plate',
      runewordId: 'enigma',
      sockets: 3,
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Enigma')?.requirement).toContain('Enigma requires level 65')

    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      tier: 'mid',
      base: 'Light Gauntlets',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      tier: 'mid',
      base: 'Heavy Bracers',
      requiredStrength: 58,
    })
    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      tier: 'best',
      base: 'Bramble Mitts',
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Laying of Hands')?.requirement).toContain(
      'Laying of Hands requires level 63',
    )
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      tier: 'mid',
      base: 'Demonhide Sash',
      requiredStrength: 20,
    })
    expect(endgameOption('belt', "Trang-Oul's Girth")).toMatchObject({
      tier: 'mid',
      base: 'Troll Belt',
      requiredStrength: 151,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      tier: 'best',
      base: 'Spiderweb Sash',
      requiredStrength: 50,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')?.requirement).toContain(
      'Arachnid Mesh requires level 80',
    )
    expect(endgameOption('boots', 'Silkweave')).toMatchObject({
      tier: 'mid',
      base: 'Mesh Boots',
      requiredStrength: 65,
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      tier: 'best',
      base: 'Scarabshell Boots',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Marrowwalk')).toMatchObject({
      tier: 'best',
      base: 'Boneweave Boots',
      requiredStrength: 118,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe(
      "Amulet: no Strength or Dexterity requirement; Mara's Kaleidoscope requires level 67",
    )
    expect(endgameOption('amulet', 'The Eye of Etlich')?.requirement).toContain(
      'The Eye of Etlich requires level 15',
    )
    expect(endgameOption('ring', 'Nagelring')?.requirement).toContain('Nagelring requires level 7')
    expect(endgameOption('ring', 'The Stone of Jordan')?.requirement).toContain(
      'The Stone of Jordan requires level 29',
    )
    expect(endgameOption('ring', "Bul-Kathos' Wedding Band")?.requirement).toContain(
      "Bul-Kathos' Wedding Band requires level 58",
    )
    expect(endgameOption('charms', "Gheed's Fortune")?.requirement).toContain(
      "Gheed's Fortune requires level 62",
    )
    expect(endgameOption('charms', 'Hellfire Torch, Annihilus and sunder charms')?.requirement).toBe(
      'Hellfire Torch requires level 75; Annihilus requires level 70; Bone Break and Flame Rift require level 75',
    )
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')).toMatchObject({
      tier: 'budget',
      base: 'staff with Teleport charges',
      requiredStrength: 0,
    })
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toContain(
      'Teleport charges require level 24',
    )
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      tier: 'mid',
      base: '5-socket Crystal Sword',
      runewordId: 'call-to-arms',
      sockets: 5,
      requiredStrength: 43,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')?.requirement).toContain(
      'Call to Arms requires level 57',
    )
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch')).toMatchObject({
      tier: 'best',
      base: '5-socket Crystal Sword and 4-socket Monarch',
      runewordId: 'call-to-arms',
      sockets: 5,
      requiredStrength: 43,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch')?.requirement).toContain(
      'Monarch 156 Str / level 54',
    )
  })

  it('fills the mercenary section with all three tiers and sourced gear options', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice).toBe(
      'Hire Act 2 Prayer in Normal, then an Act 2 Nightmare Holy Freeze mercenary for safety, and use an Act 2 Might mercenary with Infinity for endgame damage.',
    )
    expect(mercenary.note).toMatch(/first corpse/)
    expect(mercenary.note).toMatch(/Might only boosts the mercenary/)
    expect(mercenary.note).toMatch(/Holy Freeze/)
    expect(mercenary.note).toMatch(/Conviction/)
    expect(mercenary.differenceNote).toMatch(/forbids Act 2 mercenaries after Normal/)
    expect(mercenary.differenceNote).toMatch(/Act 3 Lightning/)
    expect(mercenary.differenceNote).toMatch(/50%/)
    assertResolvedRefs(mercenary.sources, 'mercenary')

    expect(mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    for (const slot of mercenary.gear) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      expect(new Set(slot.options.map((option) => option.tier)), `${slot.slot} tiers`).toEqual(
        new Set(['budget', 'mid', 'best']),
      )
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(hasConcreteRequirement(option.requirement), `${context} concrete requirement`).toBe(
          true,
        )
        expect(option.requirement, `${context} placeholder`).not.toMatch(/check the item tooltip/i)
        assertResolvedRefs(option.sources, context)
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
        if (option.runewordId) assertRunewordAvailable(option.runewordId, context)
      }
    }

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      tier: 'budget',
      base: '4-socket Scythe',
      runewordId: 'insight',
      sockets: 4,
      requiredStrength: 41,
      requiredDexterity: 41,
    })
    expect(endgameOption('merc-weapon', 'Insight')?.requirement).toContain(
      'Insight requires level 27',
    )
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      tier: 'mid',
      base: '5-socket Thresher',
      runewordId: 'obedience',
      sockets: 5,
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Hustle')).toMatchObject({
      tier: 'mid',
      base: '3-socket weapon',
      runewordId: 'hustle',
      sockets: 3,
    })
    expect(endgameOption('merc-weapon', 'Hustle')?.requirement).toContain(
      'Hustle requires level 39',
    )
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      tier: 'best',
      base: '4-socket Thresher',
      runewordId: 'infinity',
      sockets: 4,
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Infinity')?.requirement).toContain(
      'Infinity requires level 63',
    )
    expect(endgameOption('merc-armor', 'Smoke')).toMatchObject({
      tier: 'budget',
      base: '2-socket body armor',
      runewordId: 'smoke',
      sockets: 2,
    })
    expect(endgameOption('merc-armor', 'Smoke')?.requirement).toContain('Smoke requires level 37')
    expect(endgameOption('merc-armor', 'Treachery')).toMatchObject({
      tier: 'mid',
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Hustle')).toMatchObject({
      tier: 'mid',
      base: '3-socket body armor',
      runewordId: 'hustle',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Bramble')).toMatchObject({
      tier: 'best',
      base: '4-socket body armor',
      sockets: 4,
    })
    expect(endgameOption('merc-armor', 'Bramble')?.requirement).toContain(
      'Bramble requires level 61',
    )
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      tier: 'best',
      base: '4-socket Dusk Shroud',
      runewordId: 'fortitude',
      sockets: 4,
      requiredStrength: 77,
    })
    expect(endgameOption('merc-armor', 'Fortitude')?.requirement).toContain(
      'Fortitude requires level 59',
    )
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      tier: 'budget',
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
    })
    expect(endgameOption('merc-helm', 'Bulwark')?.requirement).toContain(
      'Bulwark requires level 35',
    )
    expect(endgameOption('merc-helm', 'Cure')).toMatchObject({
      tier: 'budget',
      base: '3-socket helm',
      runewordId: 'cure',
      sockets: 3,
    })
    expect(endgameOption('merc-helm', 'Cure')?.requirement).toContain('Cure requires level 35')
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest")).toMatchObject({
      tier: 'mid',
      base: 'Death Mask',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', "Guillaume's Face")).toMatchObject({
      tier: 'mid',
      base: 'Winged Helm',
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', 'Vampire Gaze')).toMatchObject({
      tier: 'mid',
      base: 'Grim Helm',
      requiredStrength: 58,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      tier: 'best',
      base: 'Demonhead',
      requiredStrength: 102,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")?.requirement).toContain(
      "Andariel's Visage requires level 83",
    )
  })

  it('documents sourced breakpoints, farming spots, notes and resolved endgame sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Mage count and hidden missile level',
      'Act 3 mercenary FCR and FHR',
    ])
    const byName = new Map(endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]))
    const fcr = byName.get('Faster Cast Rate (FCR)')
    expect(fcr?.target).toBe('75% for realistic Softcore; 125% for endgame.')
    expect(fcr?.note).toContain('0, 9, 18, 30, 48, 75 and 125 FCR')
    expect(fcr?.note).toContain('Mages use attack speed, not cast speed')
    const fhr = byName.get('Faster Hit Recovery (FHR)')
    expect(fhr?.target).toBe('56% first, then 86% for endgame.')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56 and 86 FHR')
    const fbr = byName.get('Faster Block Rate (FBR)')
    expect(fbr?.target).toBe('No Softcore target; early breakpoints are optional.')
    const mageCount = byName.get('Mage count and hidden missile level')
    expect(mageCount?.target).toContain('8 mages at slvl 20, 9 at 21-23, 10 at 24-26')
    expect(mageCount?.target).toContain('Mastery +1 and Mage +0.5')
    expect(mageCount?.note).toContain('hidden missile level 29')
    const act3 = byName.get('Act 3 mercenary FCR and FHR')
    expect(act3?.target).toBe('63% FCR and 86% FHR if you use an Act 3 Lightning mercenary.')
    expect(act3?.note).toContain('0, 8, 15, 20, 26, 39, 58, 63, 86, 138 and 200')
    expect(act3?.note).toContain('0, 5, 8, 13, 18, 24, 32, 46, 63, 86, 133 and 232')
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      assertResolvedRefs(breakpoint.sources, `${breakpoint.name} breakpoint`)
    }

    expect(endgame.farmingSpots).toHaveLength(16)
    expect(new Set(endgame.farmingSpots.map((farm) => farm.id)).size).toBe(
      endgame.farmingSpots.length,
    )
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), 'farm name').not.toBe('')
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.difficulty, `${farm.name} difficulty`).toBe('hell')
      expect(farm.fromLevel, `${farm.name} fromLevel`).toBe(75)
      expect(farm.toLevel, `${farm.name} toLevel`).toBe(99)
      assertResolvedRefs(farm.sources, `${farm.name} farm`)
    }
    const starterNames = endgame.farmingSpots
      .filter((farm) => farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'The Pit',
      'Mausoleum',
      'Stony Tombs',
      'Lower Kurast',
      'Mephisto',
      'The Secret Cow Level',
      'The Summoner',
      'The Countess',
    ]) {
      expect(starterNames, `starter spot ${name}`).toContain(name)
    }
    const nonStarterNames = endgame.farmingSpots
      .filter((farm) => !farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'Travincal',
      'Ancient Tunnels',
      'Nihlathak',
      'Chaos Sanctuary and Diablo',
      'Baal and the Waves',
    ]) {
      expect(nonStarterNames, `non-starter spot ${name}`).toContain(name)
    }

    expect(endgame.notes).toHaveLength(13)
    const notesByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    for (const title of [
      'No Maxroll mage guide',
      'Variant rules',
      'Leveling route conflict',
      'Amplify Damage and Lower Resist conflict',
      'Mercenary conflict',
      'Golem difference',
      'Breakpoint conflict',
      'Energy conflict',
      'End-of-Hell level conflict',
      'Ubers are not possible',
      'Softcore and Hardcore differences',
      'Damage cap after level 45',
      'Version differences',
    ]) {
      const note = notesByTitle.get(title)
      expect(note, `endgame note ${title}`).toBeDefined()
      expect(note?.text.trim(), `${title} text`).not.toBe('')
      assertResolvedRefs(note?.sources ?? [], `endgame note ${title}`)
    }
    expect(notesByTitle.get('Variant rules')?.text).toMatch(/Corpse Explosion/)
    expect(notesByTitle.get('Amplify Damage and Lower Resist conflict')?.text).toMatch(
      /Lower Resist is the mage damage curse/,
    )
    expect(notesByTitle.get('Breakpoint conflict')?.text).toMatch(/75% FCR and 56% FHR/)
    expect(notesByTitle.get('Damage cap after level 45')?.text).toMatch(/41 points/)
    expect(notesByTitle.get('Version differences')?.text).toMatch(/Hustle/)
    expect(notesByTitle.get('Version differences')?.text).toMatch(/d2runes/i)

    const pageKeys = new Set(endgamePage.sources.map(refKey))
    const refs = collectRefs(endgamePage)
    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame ref source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
