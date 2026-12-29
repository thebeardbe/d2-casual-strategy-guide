import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { findRunewordById, runewordsForVersion } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requirePoisonNova(): CharacterBuild {
  const build = findBuildById('poison-nova-necromancer-sc')
  if (!build) throw new Error('Missing poison-nova-necromancer-sc build')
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

const build = requirePoisonNova()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const d2rRunewordIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
const rotwRunewordIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function milestone(level: number, item: string, slot?: string) {
  return pages[level - 1].gear.find(
    (entry) => entry.item === item && (slot === undefined || entry.slot === slot),
  )
}

describe('poison-nova-necromancer-sc item requirements and gear milestones', () => {
  it('holds the d2data numbers for the wands, swords, shields, armor and polearms used by the build', () => {
    expect(ITEM_REQUIREMENTS['Bone Wand']).toMatchObject({ reqstr: 0, reqdex: 0, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Crystal Sword']).toMatchObject({
      reqstr: 43,
      reqdex: 0,
      levelreq: 0,
    })
    expect(ITEM_REQUIREMENTS['Broad Sword']).toMatchObject({
      reqstr: 48,
      reqdex: 0,
      levelreq: 0,
    })
    expect(ITEM_REQUIREMENTS['Long Sword']).toMatchObject({
      reqstr: 55,
      reqdex: 39,
      levelreq: 0,
    })
    expect(ITEM_REQUIREMENTS.Flail).toMatchObject({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Kite Shield']).toMatchObject({ reqstr: 47, reqdex: 0, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Large Shield']).toMatchObject({
      reqstr: 34,
      reqdex: 0,
      levelreq: 0,
    })
    expect(ITEM_REQUIREMENTS['Grim Shield']).toMatchObject({
      reqstr: 58,
      reqdex: 0,
      levelreq: 25,
    })
    expect(ITEM_REQUIREMENTS.Monarch).toMatchObject({ reqstr: 156, reqdex: 0, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({
      reqstr: 55,
      reqdex: 0,
      levelreq: 25,
    })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({
      reqstr: 77,
      reqdex: 0,
      levelreq: 49,
    })
    expect(ITEM_REQUIREMENTS['Archon Plate']).toMatchObject({
      reqstr: 103,
      reqdex: 0,
      levelreq: 63,
    })
    expect(ITEM_REQUIREMENTS.Shako).toMatchObject({ reqstr: 50, reqdex: 0, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Scarabshell Boots']).toMatchObject({
      reqstr: 91,
      reqdex: 0,
      levelreq: 49,
    })
    expect(ITEM_REQUIREMENTS.Bill).toMatchObject({ reqstr: 95, reqdex: 0, levelreq: 25 })
    expect(ITEM_REQUIREMENTS.Partizan).toMatchObject({ reqstr: 113, reqdex: 67, levelreq: 23 })
    expect(ITEM_REQUIREMENTS.Thresher).toMatchObject({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Colossus Voulge']).toMatchObject({
      reqstr: 210,
      reqdex: 55,
      levelreq: 48,
    })
    expect(ITEM_REQUIREMENTS['Cryptic Axe']).toMatchObject({
      reqstr: 165,
      reqdex: 103,
      levelreq: 59,
    })
  })

  it('gives every gear milestone concrete requirements, a real stat check, sources and valid runewords', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const entry of build.milestones.gear) {
      const page = pages[entry.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === entry.item && item.slot === entry.slot,
      )
      expect(resolved, `level ${entry.level} ${entry.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${entry.level} ${entry.item}`
      expect(entry.level, `${context} level range`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${context} level range`).toBeLessThanOrEqual(build.lastLevel)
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
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /No single base is pinned|check the item tooltip/i,
      )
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
      if (resolved.runewordId) {
        expect(d2rRunewordIds.has(resolved.runewordId), `${context} d2r runeword`).toBe(true)
        expect(rotwRunewordIds.has(resolved.runewordId), `${context} rotw runeword`).toBe(true)
        expect(findRunewordById(resolved.runewordId), `${context} runeword lookup`).toBeDefined()
        if (resolved.sockets !== undefined) {
          expect(
            findRunewordById(resolved.runewordId)?.sockets,
            `${context} socket count`,
          ).toBe(resolved.sockets)
        }
      }
    }
  })

  it('resolves key milestones with the expected d2data numbers and actions', () => {
    const dagger = milestone(2, 'Fast dagger', 'weapon')
    expect(dagger?.requiredStrength).toBe(0)
    expect(dagger?.requirement).toMatch(/Any dagger base: 0 Strength/)
    const armorBase = milestone(6, '2-socket gray body armor', 'body')
    expect(armorBase?.optional).toBe(true)
    expect(armorBase?.requirement).toMatch(/Quilted 12 Str/)
    expect(armorBase?.requirement).toMatch(/2 sockets/)
    const belt = milestone(13, 'Belt with 12 potion slots', 'belt')
    expect(belt?.requiredStrength).toBe(25)
    expect(belt?.requirement).toMatch(/Belt 25 Str/)
    expect(belt?.action).toMatch(/25 Strength belt/)

    const stealth = milestone(17, 'Stealth', 'body')
    expect(stealth?.runewordId).toBe('stealth')
    expect(stealth?.runes).toBe('Tal + Eth')
    expect(stealth?.sockets).toBe(2)
    expect(stealth?.requirement).toMatch(/Stealth requires level 17/)
    expect(stealth?.note).toMatch(/25 FCR, 25 FRW, 25 FHR/)
    expect(stealth?.statCheck).toMatch(/At level 17/)

    const ancients = milestone(21, "Ancient's Pledge", 'offhand')
    expect(ancients?.runewordId).toBe('ancients-pledge')
    expect(ancients?.requiredStrength).toBe(47)
    expect(ancients?.runes).toBe('Ral + Ort + Tal')
    expect(ancients?.requirement).toMatch(/Kite Shield 47 Str/)
    expect(ancients?.requirement).toMatch(/requires level 21/)
    expect(ancients?.statCheck).toMatch(/short of 47 Strength/)

    const teleport = milestone(24, 'Staff of Teleportation', 'weapon-swap')
    expect(teleport?.requiredStrength).toBe(0)
    expect(teleport?.requirement).toMatch(/Teleport charges require level 24/)
    expect(teleport?.action).toMatch(/Ormus/)

    const spirit = milestone(25, 'Spirit', 'weapon')
    expect(spirit?.runewordId).toBe('spirit')
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.sockets).toBe(4)
    expect(spirit?.runes).toBe('Tal + Thul + Ort + Amn')
    expect(spirit?.requirement).toMatch(
      /Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str \/ 39 Dex/,
    )
    expect(spirit?.requirement).toMatch(/Spirit requires level 25/)
    expect(spirit?.note).toMatch(/55 FHR/)

    const lore = milestone(27, 'Lore', 'helm')
    expect(lore?.runewordId).toBe('lore')
    expect(lore?.requiredStrength).toBe(0)
    expect(lore?.requirement).toMatch(/Lore requires level 27/)
    const insight = milestone(27, 'Insight', 'merc-weapon')
    expect(insight?.runewordId).toBe('insight')
    expect(insight?.requiredStrength).toBe(95)
    expect(insight?.requirement).toMatch(/Bill 95 Str \/ level 25/)
    expect(insight?.requirement).toMatch(/Insight requires level 27/)
    expect(insight?.statCheck).toMatch(/Mercenary item/)

    const rhyme = milestone(29, 'Rhyme', 'offhand')
    expect(rhyme?.optional).toBe(true)
    expect(rhyme?.runewordId).toBe('rhyme')
    expect(rhyme?.requiredStrength).toBe(12)
    expect(rhyme?.requirement).toMatch(/Rhyme requires level 29/)

    const white = milestone(35, 'White', 'weapon')
    expect(white?.optional).toBe(true)
    expect(white?.requiredStrength).toBe(0)
    expect(white?.requirement).toMatch(/White requires level 35/)
    const bulwark = milestone(35, 'Bulwark', 'merc-helm')
    expect(bulwark?.runewordId).toBe('bulwark')
    expect(bulwark?.requirement).toMatch(/Bulwark requires level 35/)
    expect(bulwark?.statCheck).toMatch(/Mercenary item/)
    const smoke = milestone(37, 'Smoke', 'body')
    expect(smoke?.optional).toBe(true)
    expect(smoke?.runewordId).toBe('smoke')
    expect(smoke?.requirement).toMatch(/Smoke requires level 37/)
    const splendor = milestone(37, 'Splendor', 'offhand')
    expect(splendor?.optional).toBe(true)
    expect(splendor?.requirement).toMatch(/Splendor requires level 37/)

    const homunculus = milestone(42, 'Homunculus', 'offhand')
    expect(homunculus?.requiredStrength).toBe(58)
    expect(homunculus?.requirement).toBe(
      'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42',
    )
    expect(homunculus?.note).toMatch(/move 11 points/)
    expect(homunculus?.statCheck).toMatch(/short of 58 Strength/)
    const claws = milestone(45, "Trang-Oul's Claws", 'gloves')
    expect(claws?.requirement).toBe(
      "Heavy Bracers 58 Str / level 25; Trang-Oul's Claws requires level 45",
    )
    expect(claws?.note).toMatch(/\+25% poison skill damage/)
    const boots = milestone(45, 'Resistance or FRW boots', 'boots')
    expect(boots?.requiredStrength).toBe(47)
    expect(boots?.note).toMatch(/30% to 40% faster run\/walk/)
    const vipermagi = milestone(47, 'Skin of the Vipermagi', 'body')
    expect(vipermagi?.requirement).toBe(
      'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29',
    )
    const coven = milestone(51, 'Coven', 'helm')
    expect(coven?.optional).toBe(true)
    expect(coven?.requirement).toMatch(/Coven requires level 51/)
    expect(coven?.note).toMatch(/RotW/)

    const cta = milestone(57, 'Call to Arms', 'weapon-swap')
    expect(cta?.optional).toBe(true)
    expect(cta?.requiredStrength).toBe(43)
    expect(cta?.requirement).toMatch(/Call to Arms requires level 57/)
    const lidless = milestone(58, 'Lidless Wall', 'offhand')
    expect(lidless?.requiredStrength).toBe(58)
    expect(lidless?.requirement).toBe('Grim Shield 58 Str / level 25; Lidless Wall requires level 41')
    const bramble = milestone(61, 'Bramble', 'body')
    expect(bramble?.requiredStrength).toBe(55)
    expect(bramble?.requirement).toMatch(/Bramble requires level 61/)
    const harlequin = milestone(62, 'Harlequin Crest', 'helm')
    expect(harlequin?.requiredStrength).toBe(50)
    expect(harlequin?.requirement).toBe('Shako 50 Str / level 43; Harlequin Crest requires level 62')
    const darkforce = milestone(64, 'Darkforce Spawn', 'offhand')
    expect(darkforce?.optional).toBe(true)
    expect(darkforce?.requiredStrength).toBe(106)
    expect(darkforce?.requirement).toMatch(/Darkforce Spawn requires level 64/)
    const enigma = milestone(65, 'Enigma', 'body')
    expect(enigma?.runewordId).toBe('enigma')
    expect(enigma?.requiredStrength).toBe(55)
    expect(enigma?.requirement).toMatch(/Mage Plate 55 Str \/ level 25/)
    expect(enigma?.requirement).toMatch(/Enigma requires level 65/)
    const deathsWeb = milestone(66, "Death's Web", 'weapon')
    expect(deathsWeb?.requiredStrength).toBe(25)
    expect(deathsWeb?.requirement).toBe(
      "Unearthed Wand 25 Str / level 64, 2 sockets; Death's Web requires level 66",
    )
    expect(deathsWeb?.note).toMatch(/-40 to -50% enemy poison resistance/)
    const plague = milestone(67, 'Plague', 'weapon')
    expect(plague?.optional).toBe(true)
    expect(plague?.requiredStrength).toBe(43)
    expect(plague?.requirement).toMatch(/Plague requires level 67/)
    const veil = milestone(73, 'Veil of Steel', 'helm')
    expect(veil?.optional).toBe(true)
    expect(veil?.requiredStrength).toBe(192)
    expect(veil?.requirement).toBe('Spired Helm 192 Str / level 59; Veil of Steel requires level 73')
    expect(veil?.note).toMatch(/RotW/)

    const charms = milestone(75, 'Sunder and unique charms', 'charms')
    expect(charms?.requirement).toMatch(/no Strength or Dexterity requirement/)
    expect(charms?.requirement).toMatch(/Rotting Fissure, Flame Rift and Bone Break require level 75/)
    expect(charms?.requirement).toMatch(/Hellfire Torch level 75/)
    expect(charms?.requiredStrength).toBe(0)
    expect(charms?.requiredDexterity).toBe(0)
    expect(charms?.action).toMatch(/Rotting Fissure, Flame Rift, Bone Break/)
    expect(charms?.action).toMatch(/Gheed's Fortune, Hellfire Torch and Annihilus/)
    expect(charms?.statCheck).toMatch(/no Strength or Dexterity requirement/i)
    expect(charms?.statCheck).toMatch(/sunder charms require level 75/)
  })
})

describe('poison-nova-necromancer-sc endgame gear', () => {
  it('fills every player and mercenary slot with budget, mid and best options and concrete requirements', () => {
    const endgame = endgamePage.endgame
    expect(endgame.gear.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBeGreaterThan(0)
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
        expect(option.requirement, `${context} tooltip placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        if (!/\d/.test(option.requirement)) {
          expect(option.requirement, `${context} zero requirement wording`).toMatch(
            /no Strength or Dexterity requirement/i,
          )
        }
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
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
        if (option.runewordId) {
          expect(d2rRunewordIds.has(option.runewordId), `${context} d2r runeword`).toBe(true)
          expect(rotwRunewordIds.has(option.runewordId), `${context} rotw runeword`).toBe(true)
          expect(findRunewordById(option.runewordId), `${context} runeword lookup`).toBeDefined()
          expect(option.sockets, `${context} sockets`).toBeDefined()
        }
      }
    }
    expect(endgame.gear.map((slot) => slot.label)).toEqual([
      'Weapon',
      'Shield or necromancer head',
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
  })

  it('uses the expected key option requirements for weapons, off-hands, armor and jewellery', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      tier: 'budget',
      runewordId: 'spirit',
      base: '4-socket Crystal Sword',
      sockets: 4,
      requiredStrength: 43,
      requirement:
        'Crystal Sword 43 Str / level 0, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25',
    })
    expect(endgameOption('weapon', 'White')).toMatchObject({
      tier: 'budget',
      base: 'Bone Wand',
      sockets: 2,
      requiredStrength: 0,
      requirement: 'Bone Wand 0 Str / level 0; 2 sockets; Dol + Io; White requires level 35',
    })
    expect(endgameOption('weapon', "Ume's Lament")?.requiredStrength).toBe(0)
    expect(endgameOption('weapon', 'Suicide Branch')?.requirement).toBe(
      'Burnt Wand 25 Str / level 19; Suicide Branch requires level 33',
    )
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      tier: 'mid',
      runewordId: 'heart-of-the-oak',
      requiredStrength: 41,
      requiredDexterity: 35,
      requirement: 'Flail 41 Str / 35 Dex / level 0; 4 sockets; Heart of the Oak requires level 55',
    })
    expect(endgameOption('weapon', 'Plague')).toMatchObject({
      tier: 'mid',
      requiredStrength: 43,
      requirement:
        'Crystal Sword 43 Str / level 0 or Fanged Knife 42 Str / 86 Dex / level 62; 3 sockets; Cham + Shael + Um; Plague requires level 67',
    })
    expect(endgameOption('weapon', "Death's Web")).toMatchObject({
      tier: 'best',
      base: 'Unearthed Wand',
      sockets: 2,
      requiredStrength: 25,
      requirement:
        "Unearthed Wand 25 Str / level 64, 2 sockets; Death's Web requires level 66",
    })
    expect(endgameOption('weapon', "Death's Web")?.why).toMatch(/-40 to -50% enemy poison resistance/)
    expect(endgameOption('weapon', 'Gemmed Crystal Sword')).toMatchObject({
      tier: 'best',
      sockets: 6,
      requiredStrength: 43,
    })

    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      tier: 'budget',
      runewordId: 'ancients-pledge',
      requiredStrength: 47,
      requirement:
        "Kite Shield 47 Str, Large Shield 34 Str or Gothic Shield 60 Str; 3 sockets; Ral + Ort + Tal; Ancient's Pledge requires level 21",
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      runewordId: 'rhyme',
      requiredStrength: 12,
    })
    expect(endgameOption('offhand', 'Splendor')).toMatchObject({
      tier: 'budget',
      requiredStrength: 12,
      requirement:
        'Any 2-socket necromancer head (Preserved Head 12 Str / level 3 to Demon Head 25 Str / level 18) or 2-socket shield; Eth + Lum; Splendor requires level 37',
    })
    expect(endgameOption('offhand', 'Venomous Demon Head')?.requiredStrength).toBe(25)
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      tier: 'mid',
      requiredStrength: 58,
      requirement: 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41',
    })
    expect(endgameOption('offhand', 'Homunculus')).toMatchObject({
      tier: 'mid',
      requiredStrength: 58,
      requirement: 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42',
    })
    expect(endgameOption('offhand', "Trang-Oul's Wing")).toMatchObject({
      tier: 'mid',
      requiredStrength: 50,
      requirement: "Cantor Trophy 50 Str / level 36, 2 sockets; Trang-Oul's Wing requires level 54",
    })
    expect(endgameOption('offhand', "Moser's Blessed Circle")).toMatchObject({
      tier: 'mid',
      requiredStrength: 53,
      requirement:
        "Round Shield 53 Str / level 25, 2 sockets; Moser's Blessed Circle requires level 31",
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      tier: 'best',
      runewordId: 'spirit',
      requiredStrength: 156,
      requirement:
        'Monarch 156 Str / level 54; 4 sockets; Tal + Thul + Ort + Amn; Spirit requires level 25',
    })
    expect(endgameOption('offhand', 'Darkforce Spawn')).toMatchObject({
      tier: 'best',
      requiredStrength: 106,
      requirement: 'Bloodlord Skull 106 Str / level 65, 2 sockets; Darkforce Spawn requires level 64',
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      tier: 'best',
      requiredStrength: 156,
      requirement: 'Monarch 156 Str / level 54; Stormshield requires level 73',
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      tier: 'budget',
      runewordId: 'lore',
      requiredStrength: 0,
    })
    expect(endgameOption('helm', 'Peasant Crown')?.requirement).toBe(
      'War Hat 20 Str / level 22; Peasant Crown requires level 28',
    )
    expect(endgameOption('helm', 'Tarnhelm')?.requirement).toBe(
      'Skull Cap 15 Str / level 0; Tarnhelm requires level 15',
    )
    expect(endgameOption('helm', 'Venomous Circlet of the Magus')?.requiredStrength).toBe(0)
    expect(endgameOption('helm', 'Rare circlet')?.requiredStrength).toBe(0)
    expect(endgameOption('helm', "Hellwarden's Will")).toMatchObject({
      tier: 'mid',
      requiredStrength: 55,
      requirement: "Death Mask 55 Str / level 25; Hellwarden's Will requires level 50",
    })
    expect(endgameOption('helm', 'Cure')).toMatchObject({ tier: 'mid', sockets: 3 })
    expect(endgameOption('helm', "Trang-Oul's Guise")).toMatchObject({
      tier: 'best',
      requiredStrength: 106,
      requirement: "Bone Visage 106 Str / level 63; Trang-Oul's Guise requires level 65",
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      tier: 'best',
      requiredStrength: 50,
      requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    })
    expect(endgameOption('helm', 'Coven')).toMatchObject({ tier: 'best', sockets: 3 })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      tier: 'best',
      requiredStrength: 174,
      requirement: 'Corona 174 Str / level 66, 2 sockets; Crown of Ages requires level 82',
    })
    expect(endgameOption('helm', 'Veil of Steel')).toMatchObject({
      tier: 'best',
      requiredStrength: 192,
      requirement: 'Spired Helm 192 Str / level 59; Veil of Steel requires level 73',
    })

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      tier: 'budget',
      runewordId: 'stealth',
      sockets: 2,
    })
    expect(endgameOption('body', 'Smoke')).toMatchObject({
      tier: 'budget',
      runewordId: 'smoke',
      sockets: 2,
    })
    expect(endgameOption('body', 'Skin of the Vipermagi')).toMatchObject({
      tier: 'budget',
      requiredStrength: 43,
      requirement: 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29',
    })
    expect(endgameOption('body', "Trang-Oul's Scales")).toMatchObject({
      tier: 'mid',
      requiredStrength: 140,
      requirement: "Chaos Armor 140 Str / level 25; Trang-Oul's Scales requires level 49",
    })
    expect(endgameOption('body', "Skullder's Ire")).toMatchObject({
      tier: 'mid',
      requiredStrength: 97,
      requirement: "Russet Armor 97 Str / level 25; Skullder's Ire requires level 42",
    })
    expect(endgameOption('body', 'Silks of the Victor')).toMatchObject({
      tier: 'mid',
      requiredStrength: 100,
      requirement: 'Ancient Armor 100 Str / level 0; Silks of the Victor requires level 28',
    })
    expect(endgameOption('body', 'Bone')).toMatchObject({
      tier: 'mid',
      sockets: 3,
      requirement:
        'Any 3-socket body armor such as Breast Plate 30 Str, Light Plate 41 Str or Mage Plate 55 Str / level 25; Sol + Um + Um; Bone requires level 47',
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      tier: 'best',
      runewordId: 'enigma',
      requiredStrength: 55,
      requirement:
        'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Jah + Ith + Ber; Enigma requires level 65',
    })
    expect(endgameOption('body', 'Bramble')).toMatchObject({
      tier: 'best',
      requiredStrength: 55,
      requirement:
        'Any 4-socket body armor such as Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 4 sockets; Ral + Ohm + Sur + Eth; Bramble requires level 61',
    })

    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      tier: 'budget',
      requiredStrength: 45,
      requirement: 'Light Gauntlets 45 Str / level 0; Magefist requires level 23',
    })
    expect(endgameOption('gloves', 'Frostburn')?.requiredStrength).toBe(60)
    expect(endgameOption('gloves', 'Chance Guards')?.requiredStrength).toBe(25)
    expect(endgameOption('gloves', 'Rare FCR gloves')?.requiredStrength).toBe(25)
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      tier: 'best',
      requiredStrength: 58,
      requirement: "Heavy Bracers 58 Str / level 25; Trang-Oul's Claws requires level 45",
    })

    expect(endgameOption('belt', 'Belt with 12 potion slots')?.requirement).toBe(
      'Belt 25 Str; holds 12 potions',
    )
    expect(endgameOption('belt', 'Goldwrap')).toMatchObject({
      requiredStrength: 45,
      requirement: 'Heavy Belt 45 Str / level 0; Goldwrap requires level 27',
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requiredStrength: 20,
      requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29',
    })
    expect(endgameOption('belt', 'Crafted caster belt')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requiredStrength: 106,
      requirement: "Mithril Coil 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
    })
    expect(endgameOption('belt', "Thundergod's Vigor")).toMatchObject({
      requiredStrength: 110,
      requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47",
    })
    expect(endgameOption('belt', "Gheed's Wager")).toMatchObject({
      requiredStrength: 151,
      requirement: "Troll Belt 151 Str / level 62; Gheed's Wager requires level 71",
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      tier: 'best',
      requiredStrength: 50,
      requirement: 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80',
    })
    expect(endgameOption('belt', "Trang-Oul's Girth")).toMatchObject({
      tier: 'best',
      requiredStrength: 151,
      requirement: "Troll Belt 151 Str / level 62; Trang-Oul's Girth requires level 47",
    })

    expect(endgameOption('boots', 'Rare FRW boots with resistances')?.requiredStrength).toBe(18)
    expect(endgameOption('boots', "Hsarus' Iron Heel")?.requirement).toBe(
      "Chain Boots 30 Str / level 0; Hsarus' Iron Heel requires level 3",
    )
    expect(endgameOption('boots', "Sander's Riprap")?.requirement).toBe(
      "Heavy Boots 18 Str / level 0; Sander's Riprap requires level 20",
    )
    expect(endgameOption('boots', 'Waterwalk')).toMatchObject({
      tier: 'mid',
      requiredStrength: 47,
      requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32',
    })
    expect(endgameOption('boots', "Natalya's Soul")).toMatchObject({
      requiredStrength: 65,
      requirement: "Mesh Boots 65 Str / level 25; Natalya's Soul requires level 25",
    })
    expect(endgameOption('boots', 'Rite of Passage')).toMatchObject({
      requiredStrength: 20,
      requirement: 'Demonhide Boots 20 Str / level 24; Rite of Passage requires level 29',
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      tier: 'best',
      requiredStrength: 95,
      requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42',
    })
    expect(endgameOption('boots', "Aldur's Advance")).toMatchObject({
      tier: 'best',
      requiredStrength: 95,
      requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45",
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      tier: 'best',
      requiredStrength: 91,
      requirement: 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64',
    })
    expect(endgameOption('boots', 'Sapphire Chain Boots of Acceleration')?.requiredStrength).toBe(30)

    expect(endgameOption('amulet', 'Telling of Beads')?.requirement).toBe(
      'Amulet: no Strength or Dexterity requirement; Telling of Beads requires level 30',
    )
    expect(endgameOption('amulet', 'The Eye of Etlich')?.requirement).toBe(
      'Amulet: no Strength or Dexterity requirement; The Eye of Etlich requires level 15',
    )
    expect(endgameOption('amulet', 'Rare +1 skills amulet')?.requirement).toMatch(
      /no Strength or Dexterity requirement/,
    )
    expect(endgameOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe(
      "Amulet: no Strength or Dexterity requirement; Mara's Kaleidoscope requires level 67",
    )
    expect(endgameOption('amulet', 'Venomous Amulet of the Apprentice')?.requirement).toMatch(
      /10 FCR/,
    )
    expect(endgameOption('amulet', 'Caster Crafted Amulet')?.requirement).toMatch(
      /crafted caster amulet/,
    )
    expect(endgameOption('amulet', 'Rare +2 Necromancer amulet')?.requirement).toMatch(
      /10 to 20 FCR/,
    )
    expect(endgameOption('amulet', 'Venomous Amulet of Teleportation')?.why).toMatch(
      /pre-Enigma/,
    )

    expect(endgameOption('ring', '10% FCR ring with resistances')?.requirement).toMatch(/10 FCR/)
    expect(endgameOption('ring', 'Nagelring')?.requirement).toBe(
      'Ring: no Strength or Dexterity requirement; Nagelring requires level 7',
    )
    expect(endgameOption('ring', 'Rare FCR and dual resistance ring')?.requirement).toMatch(
      /10 FCR and dual resistances/,
    )
    expect(endgameOption('ring', 'Blood Crafted Ring')?.requirement).toMatch(/crafted Blood ring/)
    expect(endgameOption('ring', 'Fortuitous Ring of Fortune')?.requirement).toMatch(
      /magic find/,
    )
    expect(endgameOption('ring', 'Wisp Projector')?.requirement).toMatch(/requires level 76/)
    expect(endgameOption('ring', 'Opalvein or Sling')?.requirement).toMatch(/level 50/)
    expect(endgameOption('ring', 'The Stone of Jordan')?.requirement).toBe(
      'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29',
    )
    expect(endgameOption('ring', "Bul-Kathos' Wedding Band")?.requirement).toBe(
      "Ring: no Strength or Dexterity requirement; Bul-Kathos' Wedding Band requires level 58",
    )
    expect(endgameOption('ring', 'The Stone of Jordan plus 10 FCR ring')).toMatchObject({
      tier: 'best',
    })

    expect(endgameOption('charms', 'Fungal grand charms and resistance small charms')?.requirement).toMatch(
      /no Strength or Dexterity requirement/,
    )
    expect(endgameOption('charms', "Gheed's Fortune")?.requirement).toMatch(/requires level 62/)
    expect(endgameOption('charms', 'Hellfire Torch and Annihilus')?.requirement).toMatch(
      /Torch requires level 75; Annihilus requires level 70/,
    )
    expect(endgameOption('charms', 'Rotting Fissure, Flame Rift and Bone Break')).toMatchObject({
      tier: 'best',
    })

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')).toMatchObject({
      tier: 'budget',
      requiredStrength: 0,
      requirement:
        'Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24',
    })
    expect(endgameOption('weapon-swap', "Naj's Puzzler")).toMatchObject({
      tier: 'mid',
      requiredStrength: 44,
      requiredDexterity: 37,
      requirement: "Elder Staff 44 Str / 37 Dex / level 55; Naj's Puzzler requires level 78",
    })
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch or Lidless Wall')).toMatchObject({
      tier: 'best',
      sockets: 5,
      requiredStrength: 43,
    })
  })

  it('uses the expected key mercenary option requirements', () => {
    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      tier: 'budget',
      runewordId: 'insight',
      base: '4-socket Bill',
      sockets: 4,
      requiredStrength: 95,
      requirement:
        'Bill 95 Str / level 25, Scythe 41 Str / 41 Dex / level 0, Battle Scythe 82/82 / level 25, Partizan 113 Str / 67 Dex / level 23 or Thresher 152 Str / 118 Dex / level 53; 4 sockets; Ral + Tir + Tal + Sol; Insight requires level 27',
    })
    expect(endgameOption('merc-weapon', 'Hustle')).toMatchObject({ tier: 'budget', sockets: 3 })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      tier: 'mid',
      requiredStrength: 152,
      requiredDexterity: 118,
      requirement:
        'Thresher 152 Str / 118 Dex / level 53 or Colossus Voulge 210 Str / 55 Dex / level 48; 5 sockets; Hel + Ko + Thul + Eth + Fal; Obedience requires level 41',
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requiredStrength: 152,
      requiredDexterity: 118,
      requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    })
    expect(endgameOption('merc-weapon', 'Bonehew')).toMatchObject({
      requiredStrength: 195,
      requiredDexterity: 75,
      requirement: 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64',
    })
    expect(endgameOption('merc-weapon', 'Tomb Reaver')).toMatchObject({
      requiredStrength: 165,
      requiredDexterity: 103,
      requirement: 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      tier: 'best',
      runewordId: 'infinity',
      requiredStrength: 152,
      requiredDexterity: 118,
      requirement:
        'Thresher 152 Str / 118 Dex / level 53 or Colossus Voulge 210 Str / 55 Dex / level 48; 4 sockets; Ber + Mal + Ber + Ist; Infinity requires level 63',
    })
    expect(endgameOption('merc-weapon', 'Infinity')?.why).toMatch(/never lowers poison resistance/)

    expect(endgameOption('merc-armor', 'Smoke')).toMatchObject({
      tier: 'budget',
      runewordId: 'smoke',
    })
    expect(endgameOption('merc-armor', 'Lionheart')).toMatchObject({ tier: 'budget', sockets: 3 })
    expect(endgameOption('merc-armor', 'Skin of the Flayed One')).toMatchObject({
      requiredStrength: 50,
      requirement: 'Demonhide Armor 50 Str / level 25; Skin of the Flayed One requires level 31',
    })
    expect(endgameOption('merc-armor', 'Goldskin')).toMatchObject({
      requiredStrength: 80,
      requirement: 'Full Plate Mail 80 Str / level 0; Goldskin requires level 28',
    })
    expect(endgameOption('merc-armor', 'Rockfleece')).toMatchObject({
      requiredStrength: 55,
      requirement: 'Field Plate 55 Str / level 0; Rockfleece requires level 28',
    })
    expect(endgameOption('merc-armor', 'Treachery')).toMatchObject({
      tier: 'mid',
      runewordId: 'treachery',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Duress')).toMatchObject({
      tier: 'mid',
      runewordId: 'duress',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Shaftstop')).toMatchObject({
      requiredStrength: 92,
      requirement: 'Mesh Armor 92 Str / level 25; Shaftstop requires level 38',
    })
    expect(endgameOption('merc-armor', "The Gladiator's Bane")).toMatchObject({
      requiredStrength: 111,
      requirement: "Wire Fleece 111 Str / level 53; The Gladiator's Bane requires level 85",
    })
    expect(endgameOption('merc-armor', "Duriel's Shell")).toMatchObject({
      requiredStrength: 65,
      requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41",
    })
    expect(endgameOption('merc-armor', 'Guardian Angel')).toMatchObject({
      requiredStrength: 118,
      requirement: 'Templar Coat 118 Str / level 25; Guardian Angel requires level 45',
    })
    expect(endgameOption('merc-armor', 'Gemmed Dusk Shroud')).toMatchObject({
      requiredStrength: 77,
      requirement: 'Dusk Shroud 77 Str / level 49; 4 sockets',
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      tier: 'best',
      runewordId: 'fortitude',
      requiredStrength: 77,
      requirement:
        'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; El + Sol + Dol + Lo; Fortitude requires level 59',
    })
    expect(endgameOption('merc-armor', 'Chains of Honor')).toMatchObject({ tier: 'best', sockets: 4 })

    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      tier: 'budget',
      runewordId: 'bulwark',
      sockets: 3,
    })
    expect(endgameOption('merc-helm', 'Cure')).toMatchObject({ tier: 'budget', sockets: 3 })
    expect(endgameOption('merc-helm', 'Temper')).toMatchObject({ tier: 'budget', sockets: 3 })
    expect(endgameOption('merc-helm', 'Undead Crown')).toMatchObject({
      requiredStrength: 55,
      requirement: 'Crown 55 Str / level 0; Undead Crown requires level 29',
    })
    expect(endgameOption('merc-helm', 'The Face of Horror')).toMatchObject({
      requiredStrength: 23,
      requirement: 'Mask 23 Str / level 0; The Face of Horror requires level 20',
    })
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest")).toMatchObject({
      requiredStrength: 55,
      requirement:
        "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
    })
    expect(endgameOption('merc-helm', "Guillaume's Face")).toMatchObject({
      requiredStrength: 115,
      requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34",
    })
    expect(endgameOption('merc-helm', 'Vampire Gaze')).toMatchObject({
      requiredStrength: 58,
      requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41',
    })
    expect(endgameOption('merc-helm', 'Crown of Thieves')).toMatchObject({
      requiredStrength: 103,
      requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49',
    })
    expect(endgameOption('merc-helm', 'Stealskull')).toMatchObject({
      requiredStrength: 59,
      requirement: 'Casque 59 Str / level 25; Stealskull requires level 35',
    })
    expect(endgameOption('merc-helm', "Kira's Guardian")).toMatchObject({
      requiredStrength: 0,
      requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77",
    })
    expect(endgameOption('merc-helm', 'Rockstopper')).toMatchObject({
      requiredStrength: 43,
      requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31',
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      tier: 'best',
      requiredStrength: 102,
      requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")?.why).toMatch(/Ruby Jewel of Fervor/)
  })
})

describe('poison-nova-necromancer-sc endgame completeness and gear guide', () => {
  it('fills the summary, skill plan, stat targets, mercenary, breakpoints, farms and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of endgame.summarySources) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('20 Poison Nova')
    expect(endgame.skillPlan.currentAt75).toContain('19 Poison Dagger')
    expect(endgame.skillPlan.finalTarget).toMatch(/98 points/)
    expect(endgame.skillPlan.finalTarget).toMatch(/level 87/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toMatch(/10 more stat points/)
    expect(endgame.skillPlan.remaining).toMatch(/levels 76-99 add 24 more skill points/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Starter uses Clay Golem 1 instead of Iron Golem 1/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Revive/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Lower Resist and Corpse Explosion/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }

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
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toBe(
      '58 total at level 75 (43 points); 156 total for a Spirit Monarch or Stormshield (141 points).',
    )
    expect(byStat.get('Strength')?.note).toMatch(/98 points from Vitality/)
    expect(byStat.get('Dexterity')?.target).toBe(
      'Base 25 with 0 points at level 75; 39 only for a Long Sword.',
    )
    expect(byStat.get('Dexterity')?.note).toMatch(/no block target/)
    expect(byStat.get('Dexterity')?.note).toMatch(/keeps base 25/)
    expect(byStat.get('Vitality')?.target).toBe(
      '332 points (347 total) at level 75; 123 points (138 total) at the level 31 respec. 234 points (249 total) if you move 98 to Strength for a Spirit Monarch.',
    )
    expect(byStat.get('Vitality')?.note).toMatch(
      /375 points at 75 are 43 Strength, 0 Dexterity, 332 Vitality and 0 Energy/,
    )
    expect(byStat.get('Vitality')?.note).toMatch(/including the 5 Normal Lam Esen points/)
    expect(byStat.get('Vitality')?.note).toMatch(/Nightmare and Hell Lam Esen add 10 more/)
    expect(byStat.get('Energy')?.target).toBe('Base 25 with 0 points at level 75.')
    expect(byStat.get('Energy')?.note).toMatch(/Spirit, Lore and an Insight mercenary/)

    expect(endgame.mercenary.choice.trim()).toMatch(
      /Act 2 Nightmare Offensive mercenary with Might/,
    )
    expect(endgame.mercenary.note).toMatch(/Might boosts/)
    expect(endgame.mercenary.note).toMatch(/Insight/)
    expect(endgame.mercenary.differenceNote).toMatch(
      /Infinity, Fortitude and Andariel's Visage/,
    )
    expect(endgame.mercenary.differenceNote).toMatch(/Obedience/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.mercenary.sources) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }

    const breakpoints = endgame.breakpoints
    expect(breakpoints.length).toBeGreaterThanOrEqual(5)
    for (const breakpoint of breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
    const fcr = breakpoints.find((entry) => /Faster Cast Rate/.test(entry.name))
    expect(fcr?.target).toBe('75% for Starter; 125% for Standard and Magic Find.')
    expect(fcr?.note).toMatch(/0, 9, 18, 30, 48, 75 and 125 FCR/)
    expect(fcr?.note).toMatch(/15 to 9 frames/)
    expect(fcr?.note).toMatch(/78%/)
    expect(fcr?.sources.some((ref) => ref.sourceId === 'mr-breakpoints')).toBe(true)
    const fhr = breakpoints.find((entry) => /Faster Hit Recovery/.test(entry.name))
    expect(fhr?.target).toBe('At least 39% FHR.')
    expect(fhr?.note).toMatch(/0, 5, 10, 16, 26, 39, 56 and 86 FHR/)
    expect(fhr?.note).toMatch(/13 to 6 frames/)
    expect(fhr?.note).toMatch(/Spirit sword alone gives 55 FHR/)
    const fbr = breakpoints.find((entry) => /Faster Block Rate/.test(entry.name))
    expect(fbr?.target).toBe('No Softcore target; optional breakpoints only.')
    expect(fbr?.note).toMatch(/0, 6, 13, 20 and 32 FBR/)
    expect(fbr?.note).toMatch(/11 to 7 frames/)
    const lowerResist = breakpoints.find((entry) => /Lower Resist/.test(entry.name))
    expect(lowerResist?.target).toBe(
      '1 point plus +skills; about -31% at level 1 and -37% at level 2.',
    )
    expect(lowerResist?.note).toMatch(/about 3%/)
    expect(lowerResist?.note).toMatch(/caps at -70%/)
    expect(lowerResist?.note).toMatch(/one fifth effective/)
    const corpseRadius = breakpoints.find((entry) => /Corpse Explosion radius/.test(entry.name))
    expect(corpseRadius?.target).toBe('Baseline 8 yards, +1 yard per skill level.')
    expect(corpseRadius?.note).toMatch(/3\.6 yards/)
    expect(corpseRadius?.note).toMatch(/70 to 120%/)
    expect(corpseRadius?.note).toMatch(/50\/50 fire and physical/)

    const farms = endgame.farmingSpots
    expect(farms.length).toBeGreaterThan(0)
    for (const farm of farms) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const starterFarms = farms.filter((farm) => farm.starter).map((farm) => farm.name)
    expect(starterFarms).toEqual([
      'The Pit',
      'The Secret Cow Level',
      'Ruined Temple',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
    ])
    expect(farms.find((farm) => farm.name === 'The Countess')?.starter).not.toBe(true)
    expect(farms.find((farm) => farm.name === 'The Pit')?.players).toMatch(/3 to 8 players/)
    expect(farms.find((farm) => farm.name === 'The Pit')?.why).toMatch(/zero poison immunes/)

    const notes = endgame.notes
    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      expect(note.title.trim(), 'endgame note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteByTitle = new Map(notes.map((note) => [note.title, note.text]))
    for (const title of [
      'Leveling route conflict',
      'Final tree one-pointers',
      'Lower Resist investment',
      'Bone Armor formula conflict',
      'Mercenary conflict',
      'Enigma vs Bramble',
      'Off-hand conflict',
      'Iron Maiden in Hell',
      'Magic find gloves',
      'Corpse Explosion priority',
      'Softcore and Hardcore differences',
      'Version differences',
    ]) {
      expect(noteByTitle.has(title), `endgame note ${title}`).toBe(true)
    }
    expect(noteByTitle.get('Bone Armor formula conflict')).toMatch(/agree only at skill level 1/)
    expect(noteByTitle.get('Bone Armor formula conflict')).toMatch(/no absorb numbers are printed/)
    expect(noteByTitle.get('Softcore and Hardcore differences')).toMatch(/no block target/)
    expect(noteByTitle.get('Version differences')).toMatch(/optional on d2r and available on d2r-rotw/)
    expect(noteByTitle.get('Enigma vs Bramble')).toMatch(/25 to 50% poison skill damage/)

    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })

  it('uses the wands, heads and gear keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which wands, heads and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+Skills first',
      '-x% to enemy poison resistance',
      '+% poison skill damage',
      'Faster Cast Rate to a breakpoint',
      'Resistances before Hell',
      'Faster Hit Recovery',
      'Life and Vitality',
      'Mana sustain from gear',
      'Teleport before Enigma',
      'Corpse Explosion is fire and physical',
      'Sunder charms for immunes',
      'Magic Find is a late luxury',
      'Mercenary survival stats',
    ])
    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(guide.priorities[0].why).toMatch(/Every \+1 skill raises Poison Nova/)
    expect(guide.priorities[1].why).toMatch(/-40 to -50%/)
    expect(guide.priorities[1].why).toMatch(/-25% on the helm/)
    expect(guide.priorities[2].why).toMatch(/Bramble gives 25 to 50%/)
    expect(guide.priorities[3].why).toMatch(/75% FCR on the Starter setup and 125% on the Standard/)
    expect(guide.priorities[4].why).toMatch(/Ancient's Pledge/)
    expect(guide.priorities[5].why).toMatch(/39% FHR breakpoint/)
    expect(guide.priorities[7].why).toMatch(/Insight mercenary or Insight Iron Golem/)
    expect(guide.priorities[8].why).toMatch(/teleport staff on swap/)
    expect(guide.priorities[9].why).toMatch(/Conviction never lowers poison resistance/)
    expect(guide.priorities[10].why).toMatch(/Rotting Fissure/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `tooltip in keep line ${line}`).not.toMatch(/check the item tooltip/i)
    }
    expect(guide.keep).toHaveLength(14)
    expect(guide.keep[0]).toMatch(/Crystal Sword 43 Str/)
    expect(guide.keep[0]).toMatch(/Broad Sword 48 Str/)
    expect(guide.keep[0]).toMatch(/Long Sword 55 Str \/ 39 Dex/)
    expect(guide.keep[0]).toMatch(/136 Dexterity/)
    expect(guide.keep[3]).toMatch(/Preserved Head 12 Str \/ level 3/)
    expect(guide.keep[3]).toMatch(/Demon Head 25 \/ level 18/)
    expect(guide.keep[4]).toMatch(/Kite Shield 47 Str/)
    expect(guide.keep[4]).toMatch(/Monarch 156 Str \/ level 54/)
    expect(guide.keep[5]).toMatch(/Scythe 41\/41/)
    expect(guide.keep[5]).toMatch(/Bill 95 Str \/ level 25/)
    expect(guide.keep[5]).toMatch(/Thresher 152\/118 \/ level 53/)
    expect(guide.keep[7]).toMatch(/Mage Plate 55 Str \/ level 25/)
    expect(guide.keep[7]).toMatch(/Archon Plate 103 \/ level 63/)
    expect(guide.keep[9]).toMatch(/required level 24/)
    expect(guide.keep[10]).toMatch(/Heavy Bracers 58 Str, set 45/)
    expect(guide.keep[10]).toMatch(/-25% enemy poison resistance/)
    expect(guide.keep[11]).toMatch(/5\/5 poison Rainbow Facets/)
    expect(guide.keep[11]).toMatch(/76,000 gold/)
    expect(guide.keep[12]).toMatch(/Tal, Eth, Ral/)
    expect(guide.keep[12]).toMatch(/Sur, Ber, Jah and Cham/)
    expect(guide.keep[13]).toMatch(/Rotting Fissure, Flame Rift and Bone Break/)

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
      expect(page.gearGuide.priorities.map((item) => item.name)).toEqual(
        guide.priorities.map((item) => item.name),
      )
      expect(collectRefs(page.gearGuide.keepSources).length).toBeGreaterThan(0)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})
