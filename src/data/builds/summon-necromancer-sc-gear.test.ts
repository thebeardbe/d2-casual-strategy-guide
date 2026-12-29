import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, runewordRequirement } from './itemRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label?: string
  url?: string
  at?: number
}

function requireSummonNecromancer(): CharacterBuild {
  const build = findBuildById('summon-necromancer-sc')
  if (!build) throw new Error('Missing summon-necromancer-sc build')
  return build
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}`
}

const build = requireSummonNecromancer()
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
    if (ref.label !== undefined) {
      expect(ref.label).toBe(source.label)
      expect(ref.label.trim(), `${context} label`).not.toBe('')
    }
    if (ref.url !== undefined) {
      expect(ref.url, `${context} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url as string), `${context} url parses`).not.toThrow()
    }
    if (ref.at !== undefined) {
      expect(source.kind, `${context} timestamped video source`).toBe('video')
      if (ref.url !== undefined) {
        expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} url ${ref.url}`).toBe(true)
      }
    }
  }
}

const ZERO_REQUIREMENT = /no (?:Strength or Dexterity|Str or Dex) requirement/i

function assertNumericRequirement(requirement: string, context: string): void {
  expect(requirement.trim(), `${context} requirement`).not.toBe('')
  expect(requirement, `${context} tooltip placeholder`).not.toMatch(/check the item tooltip/i)
  expect(requirement, `${context} unpinned placeholder`).not.toMatch(/No single base is pinned/i)
  if (!ZERO_REQUIREMENT.test(requirement)) {
    expect(requirement, `${context} numeric requirement`).toMatch(/\d/)
  }
}

function assertRunewordValid(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  if (!word) return
  for (const version of build.versions) {
    expect(word.versions, `${context} ${runewordId} available in ${version}`).toContain(version)
  }
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

describe('summon-necromancer-sc item requirements', () => {
  it('holds the d2data numbers for the Necromancer bases and runewords', () => {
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
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Shako']).toMatchObject({ reqstr: 50, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({ reqstr: 77, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Archon Plate']).toMatchObject({ reqstr: 103, levelreq: 63 })
    expect(ITEM_REQUIREMENTS['Thresher']).toMatchObject({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud'].gemsockets).toBe(4)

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
    expect(runewordRequirement('3-socket Mage Plate', 'enigma', 3)).toEqual({
      requirement: '3-socket Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('4-socket Dusk Shroud', 'fortitude', 4)).toEqual({
      requirement: '4-socket Dusk Shroud base: 77 Str; Fortitude requires level 59',
      requiredStrength: 77,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('4-socket Thresher', 'infinity', 4)).toEqual({
      requirement: '4-socket Thresher base: 152 Str / 118 Dex; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(baseRequirement('staff with Teleport charges')).toEqual({
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
  })
})

describe('summon-necromancer-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirements, stat checks, sources and valid runewords', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === milestone.item && item.slot === milestone.slot,
      )
      expect(resolved, `level ${milestone.level} ${milestone.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${milestone.level} ${resolved.item}`
      assertNumericRequirement(resolved.requirement, context)
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder statCheck`).not.toMatch(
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
      if (resolved.runewordId) assertRunewordValid(resolved.runewordId, context)
    }
  })

  it('resolves key milestones from the d2data base values and planned stats', () => {
    const level2 = pages[1]
    const wand = level2.gear.find((item) => item.item === '+Raise Skeleton wand')
    expect(wand?.base).toBe('Wand')
    expect(wand?.requirement).toBe('Any wand: 0 Str / level 0; look for +Raise Skeleton')
    expect(wand?.requiredStrength).toBe(0)
    expect(wand?.statCheck).toContain('no Strength or Dexterity requirement')

    const level3 = pages[2]
    const head = level3.gear.find((item) => item.item === '+Raise Skeleton head')
    expect(head?.requirement).toBe('Preserved Head 12 Str / level 3; Zombie Head 14 Str / level 6')
    expect(head?.requiredStrength).toBe(12)

    const level12 = pages[11]
    expect(level12.gear.map((item) => item.item)).toEqual([
      '2-socket necromancer head',
      'Act 1 fire mercenary bow',
    ])
    const mercBow = level12.gear.find((item) => item.slot === 'merc-weapon')
    expect(mercBow?.statCheck).toContain('Mercenary item')

    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.base).toBe('2-socket body armor')
    expect(stealth?.runes).toBe('Tal + Eth')
    expect(stealth?.requirement).toBe(
      'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Stealth requires level 17',
    )
    expect(stealth?.statCheck).toContain('At level 17 you have 25 Strength')
    expect(stealth?.statCheck).toContain('Studded needs 27 Strength')
    expect(stealth?.statCheck).toContain('move 2 points from Vitality')

    const level21 = pages[20]
    const ancientsPledge = level21.gear.find((item) => item.item === "Ancient's Pledge")
    expect(ancientsPledge?.base).toBe('3-socket Large Shield')
    expect(ancientsPledge?.runewordId).toBe('ancients-pledge')
    expect(ancientsPledge?.runes).toBe('Ral + Ort + Tal')
    expect(ancientsPledge?.requirement).toBe(
      "Large Shield 34 Str or Kite Shield 47 Str (Gothic Shield 60 Str); 3 sockets; Ancient's Pledge requires level 21",
    )
    expect(ancientsPledge?.requiredStrength).toBe(34)
    expect(ancientsPledge?.statCheck).toContain('short of 34 Strength')
    expect(ancientsPledge?.statCheck).toContain('Move 9 points from Vitality into Strength')

    const level24 = pages[23]
    const teleport = level24.gear.find((item) => item.item === 'Staff of Teleportation')
    expect(teleport?.requirement).toBe(
      'Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24',
    )
    expect(teleport?.base).toBe('staff with Teleport charges')
    expect(teleport?.statCheck).toContain('character level 24')
    const grayHelm = level24.gear.find((item) => item.item === '2-socket gray helm')
    expect(grayHelm?.optional).toBe(true)

    const level25 = pages[24]
    const spirit = level25.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.base).toBe('4-socket Crystal Sword')
    expect(spirit?.runewordId).toBe('spirit')
    expect(spirit?.runes).toBe('Tal + Thul + Ort + Amn')
    expect(spirit?.requirement).toBe(
      'Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25',
    )
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.statCheck).toContain('short of 43 Strength')
    expect(spirit?.statCheck).toContain('Move 18 points from Vitality into Strength')

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe(
      'Cap 0 Str, Skull Cap 15 Str, Mask 23 Str or Helm 26 Str; 2 sockets; Lore requires level 27',
    )
    expect(lore?.requiredStrength).toBe(0)
    expect(lore?.statCheck).toBe('At level 27 there is no Strength or Dexterity requirement.')
    expect(lore?.statCheck).not.toMatch(/short of/)
    const insight = level27.gear.find((item) => item.item === 'Insight')
    expect(insight?.runewordId).toBe('insight')
    expect(insight?.runes).toBe('Ral + Tir + Tal + Sol')
    expect(insight?.requiredStrength).toBe(41)
    expect(insight?.requiredDexterity).toBe(41)
    expect(insight?.requirement).toContain('Scythe 41 Str / 41 Dex / level 0')
    expect(insight?.requirement).toContain('Insight requires level 27')
    expect(insight?.statCheck).toContain('Mercenary item')

    const level29 = pages[28]
    const rhyme = level29.gear.find((item) => item.item === 'Rhyme')
    expect(rhyme?.optional).toBe(true)
    expect(rhyme?.runewordId).toBe('rhyme')
    expect(rhyme?.requirement).toContain('Bone Shield 25 Str / Round Shield 53 Str')
    expect(rhyme?.requiredStrength).toBe(12)
    expect(rhyme?.statCheck).toContain('At level 29 base 25 Strength fits')

    const level35 = pages[34]
    const bulwark = level35.gear.find((item) => item.item === 'Bulwark')
    expect(bulwark?.runes).toBe('Shael + Io + Sol')
    expect(bulwark?.requirement).toContain('Bulwark requires level 35')
    expect(bulwark?.statCheck).toContain('Mercenary item')

    const level37 = pages[36]
    const smoke = level37.gear.find((item) => item.item === 'Smoke')
    expect(smoke?.optional).toBe(true)
    expect(smoke?.runewordId).toBe('smoke')
    expect(smoke?.requirement).toContain('Smoke requires level 37')
    const splendor = level37.gear.find((item) => item.item === 'Splendor')
    expect(splendor?.optional).toBe(true)
    expect(splendor?.runes).toBe('Eth + Lum')
    expect(splendor?.requirement).toContain('Splendor requires level 37')

    const level39 = pages[38]
    const hustle = level39.gear.find((item) => item.item === 'Hustle')
    expect(hustle?.runewordId).toBe('hustle')
    expect(hustle?.runes).toBe('Shael + Ko + Eld')
    expect(hustle?.requirement).toContain('Hustle requires level 39')
    expect(hustle?.statCheck).toContain('Mercenary item')

    const level42 = pages[41]
    const homunculus = level42.gear.find((item) => item.item === 'Homunculus')
    expect(homunculus?.requirement).toBe(
      'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42',
    )
    expect(homunculus?.requiredStrength).toBe(58)
    expect(homunculus?.statCheck).toContain('short of 58 Strength')
    expect(homunculus?.statCheck).toContain('Move 11 points from Vitality into Strength')

    const level43 = pages[42]
    const treachery = level43.gear.find((item) => item.item === 'Treachery')
    expect(treachery?.runewordId).toBe('treachery')
    expect(treachery?.requirement).toContain('Treachery requires level 43')
    expect(treachery?.statCheck).toContain('Mercenary item')

    const level45 = pages[44]
    const gloves = level45.gear.find((item) => item.item === "Magefist or Trang-Oul's Claws")
    expect(gloves?.requiredStrength).toBe(45)
    expect(gloves?.requirement).toBe(
      "Light Gauntlets 45 Str; Magefist requires level 23. Heavy Bracers 58 Str / level 25; Trang-Oul's Claws requires level 45",
    )
    expect(gloves?.statCheck).toContain('meets 45 Strength')

    const level47 = pages[46]
    const duress = level47.gear.find((item) => item.item === 'Duress')
    expect(duress?.optional).toBe(true)
    expect(duress?.runewordId).toBe('duress')
    expect(duress?.requirement).toContain('Duress requires level 47')

    const level54 = pages[53]
    const spiritMonarch = level54.gear.find((item) => item.item === 'Spirit Monarch')
    expect(spiritMonarch?.optional).toBe(true)
    expect(spiritMonarch?.requiredStrength).toBe(156)
    expect(spiritMonarch?.requirement).toBe(
      'Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25',
    )
    expect(spiritMonarch?.statCheck).toContain('short of 156 Strength')
    expect(spiritMonarch?.statCheck).toContain('Move 98 points from Vitality into Strength')

    const level55 = pages[54]
    const hoto = level55.gear.find((item) => item.item === 'Heart of the Oak')
    expect(hoto?.runewordId).toBe('heart-of-the-oak')
    expect(hoto?.requirement).toBe(
      'Flail 41 Str / 35 Dex; 4 sockets; Heart of the Oak requires level 55',
    )
    expect(hoto?.requiredStrength).toBe(41)
    expect(hoto?.requiredDexterity).toBe(35)
    expect(hoto?.statCheck).toContain('35 Dexterity')
    expect(hoto?.statCheck).toContain('Move 10 points from Vitality into Dexterity')

    const level57 = pages[56]
    const cta = level57.gear.find((item) => item.item === 'Call to Arms')
    expect(cta?.optional).toBe(true)
    expect(cta?.runewordId).toBe('call-to-arms')
    expect(cta?.requirement).toBe('Crystal Sword 43 Str; 5 sockets; Call to Arms requires level 57')
    expect(cta?.requiredStrength).toBe(43)

    const level59 = pages[58]
    const fortitude = level59.gear.find((item) => item.item === 'Fortitude')
    expect(fortitude?.runewordId).toBe('fortitude')
    expect(fortitude?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; Fortitude requires level 59',
    )
    expect(fortitude?.requiredStrength).toBe(77)
    expect(fortitude?.statCheck).toContain('Mercenary item')

    const level62 = pages[61]
    const shako = level62.gear.find((item) => item.item === 'Harlequin Crest')
    expect(shako?.requirement).toBe('Shako 50 Str / level 43; Harlequin Crest requires level 62')
    expect(shako?.requiredStrength).toBe(50)
    expect(shako?.statCheck).toContain('meets 50 Strength')
    expect(shako?.statCheck).toContain('58 Strength and 25 Dexterity')

    const level63 = pages[62]
    const beast = level63.gear.find((item) => item.item === 'Beast')
    expect(beast?.requirement).toBe(
      'Double Axe 43 Str or Berserker Axe 138 Str / 59 Dex / level 64; 5 sockets; Beast requires level 63',
    )
    expect(beast?.requiredStrength).toBe(43)
    expect(beast?.statCheck).toContain('Double Axe needs 43 Strength')

    const level65 = pages[64]
    const enigma = level65.gear.find((item) => item.item === 'Enigma')
    expect(enigma?.runewordId).toBe('enigma')
    expect(enigma?.requirement).toBe(
      'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Enigma requires level 65',
    )
    expect(enigma?.requiredStrength).toBe(55)
    expect(enigma?.statCheck).toContain('meets 55 Strength')
    expect(enigma?.statCheck).toContain('58 Strength and 25 Dexterity')

    const level75 = pages[74]
    const charms = level75.gear.find((item) => item.item === 'Sunder and unique charms')
    expect(charms?.requirement).toBe(
      "Bone Break and Flame Rift require level 75; Hellfire Torch requires level 75; Annihilus level 70; Gheed's Fortune level 62",
    )
    expect(charms?.statCheck).toBe('Charms have no Strength or Dexterity requirement.')
  })

  it('lists the sourced shop windows and farm stops', () => {
    expect(build.milestones.shops.map((shop) => shop.id)).toEqual([
      'shop-akara-wands',
      'shop-charsi-bases',
      'shop-farah-shield-belt',
      'shop-drognan-white-wand',
      'shop-act3-wands-for-gold',
      'shop-ormus-teleport-staff',
      'shop-iron-maiden-wand',
      'shop-nightmare-resists',
      'shop-elzix-nightmare-resists',
    ])
    for (const shop of build.milestones.shops) {
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.fromLevel, `${shop.id} fromLevel`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.fromLevel, `${shop.id} min level`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${shop.id} max level`).toBeLessThanOrEqual(build.lastLevel)
      assertResolvedRefs(shop.sources, shop.id)
    }
    const shopById = new Map(build.milestones.shops.map((shop) => [shop.id, shop]))
    expect(shopById.get('shop-akara-wands')?.what).toMatch(/Raise Skeleton/)
    expect(shopById.get('shop-farah-shield-belt')?.what).toMatch(/Kite Shield/)
    expect(shopById.get('shop-drognan-white-wand')?.what).toMatch(/Bone Wand/)
    const ormus = shopById.get('shop-ormus-teleport-staff')
    expect(ormus?.npc).toBe('Ormus')
    expect(ormus?.fromLevel).toBe(20)
    expect(ormus?.toLevel).toBe(23)
    expect(ormus?.what).toMatch(/Teleport charges/)
    expect(ormus?.note).toMatch(/16,000 to 17,000 gold/)
    expect(ormus?.difficulty).toBe('normal')
    const elzix = shopById.get('shop-elzix-nightmare-resists')
    expect(elzix?.npc).toBe('Elzix')
    expect(elzix?.difficulty).toBe('nightmare')
    expect(elzix?.note).toMatch(/favorite shop/)

    expect(build.milestones.farms.map((farm) => farm.id)).toEqual([
      'farm-rakinishu',
      'farm-normal-countess',
      'farm-normal-cows',
      'farm-nightmare-countess',
      'farm-nightmare-eldritch',
      'farm-nightmare-cows-flayer-tz',
      'farm-nightmare-pindleskin',
      'farm-hell-pit-mausoleum',
      'farm-hell-stony-tombs',
      'farm-hell-lower-kurast-mephisto',
      'farm-hell-countess',
      'farm-hell-summoner',
      'farm-hell-arcane',
      'farm-hell-nihlathak',
    ])
    for (const farm of build.milestones.farms) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.players?.trim(), `${farm.id} players`).not.toBe('')
      assertResolvedRefs(farm.sources, farm.id)
    }
    const farmById = new Map(build.milestones.farms.map((farm) => [farm.id, farm]))
    expect(farmById.get('farm-rakinishu')?.derived).toBe(true)
    expect(farmById.get('farm-normal-countess')?.players).toBe('players 1 before the kill')
    expect(farmById.get('farm-hell-summoner')?.starter).toBe(true)
    expect(farmById.get('farm-hell-summoner')?.target).toBe('Key of Hate.')
    expect(farmById.get('farm-hell-arcane')?.starter).not.toBe(true)
    expect(farmById.get('farm-hell-nihlathak')?.starter).not.toBe(true)
  })

  it('includes the required quest reminders with sourced rewards and no placeholders', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-lam-esen',
      'early-izual',
      'early-larzuk-socket',
      'mid-anya',
      'late-akara-respec',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.name.trim(), `${id} name`).not.toBe('')
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.action, `${id} placeholder`).not.toMatch(/check the quest log/i)
      assertResolvedRefs(quest?.sources ?? [], id)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(den?.act).toBe(1)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.reward}`).toMatch(/Akara's free respec/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(20)
    expect(radament?.act).toBe(2)
    expect(radament?.reward).toBe('+1 skill point and unlocks the Lost City waypoint.')
    expect(`${radament?.reward} ${radament?.action}`).toMatch(/Radament/i)

    const charsi = byId.get('early-charsi-imbue')
    expect(charsi?.level).toBe(20)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/preserved head or wand/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.act).toBe(3)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/Vitality/i)
    expect(`${lamEsen?.action}`).toMatch(/Ruined Temple/)
    expect(`${lamEsen?.action}`).toMatch(/turn it in for 5 stat points/)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(27)
    expect(izual?.act).toBe(4)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(`${izual?.action}`).toMatch(/Izual/i)
    expect(`${izual?.action}`).toMatch(/before Diablo/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(29)
    expect(larzuk?.act).toBe(5)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Bone Wand/)
    expect(`${larzuk?.action}`).toMatch(/Crystal Sword|sword/)
    expect(`${larzuk?.reward}`).toMatch(/one reward per difficulty/i)

    const anya = byId.get('mid-anya')
    expect(anya?.level).toBe(30)
    expect(anya?.act).toBe(5)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.reward}`).toMatch(/Pindleskin/)
    expect(`${anya?.action}`).toMatch(/Frozen River/)

    const akara = byId.get('late-akara-respec')
    expect(akara?.level).toBe(75)
    expect(akara?.act).toBe(1)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/final summoner tree/)
  })

  it('includes the sourced level notes with the expected key facts', () => {
    const notes = build.milestones.notes
    expect(notes.length).toBe(19)
    for (const note of notes) {
      expect(note.title.trim(), `level ${note.level} note title`).not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.level, `${note.title} level`).toBeGreaterThanOrEqual(2)
      expect(note.level, `${note.title} level`).toBeLessThanOrEqual(build.lastLevel)
      assertResolvedRefs(note.sources, `note ${note.title}`)
    }
    const byTitle = new Map(notes.map((note) => [note.title, note]))
    expect(byTitle.get('Elite packs')?.level).toBe(2)
    expect(byTitle.get('Elite packs')?.text).toMatch(/boss groups only/)
    expect(byTitle.get('Clay Golem role')?.text).toMatch(/blocker and a slow/)
    expect(byTitle.get('Amplify Damage')?.text).toMatch(/cuts physical resistance by 100/)
    expect(byTitle.get('Amplify Damage')?.text).toMatch(/physical half of Corpse Explosion/)
    expect(byTitle.get('Iron Maiden vs wand')?.text).toMatch(/shop a wand with Iron Maiden/)
    expect(byTitle.get('Countess discipline')?.text).toMatch(/players 1/)
    expect(byTitle.get('Stealth')?.text).toMatch(/25 faster cast rate/)
    expect(byTitle.get('Corpse Explosion timing')?.text).toMatch(/wait for Spirit mana/)
    expect(byTitle.get('+skills is the build')?.text).toMatch(/Every \+1 skill is \+1 Raise Skeleton/)
    expect(byTitle.get('Mages')?.text).toMatch(/Do not put points into Skeleton Mages/)
    expect(byTitle.get('Teleport staff')?.text).toMatch(/Tele-stomping/)
    expect(byTitle.get('Revives')?.text).toMatch(/Urdars/)
    expect(byTitle.get('Spirit base choice')?.text).toMatch(/Crystal Sword \(43 Strength\)/)
    expect(byTitle.get('Corpse Explosion numbers')?.text).toMatch(/70 to 120%/)
    expect(byTitle.get('Players count and Corpse Explosion')?.text).toMatch(/players 1 corpse life/)
    expect(byTitle.get('Skeleton counts')?.text).toMatch(/one per 3 skill levels/)
    expect(byTitle.get('Skeleton counts')?.text).toMatch(/9 skeletons at level 28 and 10 after Lore/)
    expect(byTitle.get('Hell resistances')?.text).toMatch(/Fire, cold and lightning at 75 before Hell/)
    expect(byTitle.get('Mercenary damage')?.text).toMatch(/Might from an Act 2 Nightmare Offensive mercenary/)
    expect(byTitle.get('Mercenary damage')?.text).toMatch(/Hustle level 1 Fanaticism/)
    expect(byTitle.get('Minimum gear to farm')?.text).toMatch(/about \+4 to all skills total/)
    expect(byTitle.get('Minimum gear to farm')?.text).toMatch(/75% FCR/)
    expect(byTitle.get('Minimum gear to farm')?.text).toMatch(/Insight plus Treachery/)
    const level75Note = byTitle.get('Level 75 and the Endgame page')
    expect(level75Note?.level).toBe(75)
    expect(level75Note?.text).toMatch(/78 skill points spent and 375 stat points spent/)
    expect(level75Note?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(level75Note?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
  })
})

describe('summon-necromancer-sc gear guide config', () => {
  it('uses the wands, heads and bases keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which wands, heads and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBe(13)
    expect(guide.keep.length).toBe(13)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    expect(build.gearPriorities).toEqual(guide.priorities)
    expect(build.scepters).toEqual(guide.keep)
    expect(build.scepterSources).toEqual(guide.keepSources)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+skills first',
      'Faster Cast Rate to a breakpoint',
      'Resistances before Hell',
      'Life and Vitality',
      'Faster Hit Recovery',
      'Faster Run/Walk while leveling',
      '+Necromancer or +Summoning skills on heads and amulets',
      'Magic Find when clear speed is safe',
      'Teleport moves the army',
      'Mana sustain from gear',
      'Auras and curses carry the damage',
      'Sunder charms for immunes',
      'Mercenary survival stats',
    ])
    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      assertResolvedRefs(priority.sources, `priority ${priority.name}`)
    }
    const priorityByName = new Map(guide.priorities.map((priority) => [priority.name, priority]))
    expect(priorityByName.get('Faster Cast Rate to a breakpoint')?.why).toMatch(/75% FCR/)
    expect(priorityByName.get('Faster Cast Rate to a breakpoint')?.why).toMatch(/125%/)
    expect(priorityByName.get('Faster Hit Recovery')?.why).toMatch(/86% Faster Hit Recovery/)
    expect(priorityByName.get('Resistances before Hell')?.why).toMatch(/75% before Hell/)
    expect(priorityByName.get('Sunder charms for immunes')?.why).toMatch(/Bone Break/)
    expect(priorityByName.get('Sunder charms for immunes')?.why).toMatch(/Flame Rift/)
    expect(priorityByName.get('Auras and curses carry the damage')?.why).toMatch(/Amplify Damage/)
    expect(priorityByName.get('Auras and curses carry the damage')?.why).toMatch(/Might/)
    expect(priorityByName.get('Mana sustain from gear')?.why).toMatch(/Insight/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `tooltip in keep line ${line}`).not.toMatch(/check the item tooltip/i)
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Necromancer heads with \+Raise Skeleton/)
    expect(keepText).toMatch(/Preserved Head 12 Strength and level 3/)
    expect(keepText).toMatch(/Heirophant Trophy 58 and level 40/)
    expect(keepText).toMatch(/Bloodlord Skull 106 and level 65/)
    expect(keepText).toMatch(/Heads have 2 sockets max/)
    expect(keepText).toMatch(/Bone Wands with 0 or 2 sockets/)
    expect(keepText).toMatch(/Dol \+ Io, level 35/)
    expect(keepText).toMatch(/Crystal Sword 43 Strength/)
    expect(keepText).toMatch(/Never Phase Blade unless you have 136 Dexterity/)
    expect(keepText).toMatch(/4-socket polearms for Insight and Infinity/)
    expect(keepText).toMatch(/Monarch 156 Strength and level 54 for Spirit/)
    expect(keepText).toMatch(/Mage Plate 55 and level 25/)
    expect(keepText).toMatch(/Dusk Shroud 77 and level 49/)
    expect(keepText).toMatch(/Staves with Teleport charges at level 24/)
    expect(keepText).toMatch(/3 Tal runes plus a chipped topaz makes an Amn/)
    expect(keepText).toMatch(/Runes to stash: Tal, Eth, Ral/)
    expect(keepText).toMatch(/Bone Break \(physical\) and Flame Rift \(fire\) at level 75/)
    assertResolvedRefs(guide.keepSources, 'keep')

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
      assertResolvedRefs(priority.sources, `resolved priority ${priority.name}`)
    }
    assertResolvedRefs(resolved.gearGuide.keepSources, 'resolved keep')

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

describe('summon-necromancer-sc endgame gear', () => {
  it('lists player and mercenary slots with budget, mid and best options and valid requirements', () => {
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
        assertNumericRequirement(option.requirement, context)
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
        if (option.runewordId) assertRunewordValid(option.runewordId, context)
      }
    }
  })

  it('uses the expected unique, base and runeword numbers on key endgame options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      requirement:
        'Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'White')).toMatchObject({
      requirement: 'Bone Wand 0 Str; 2 sockets; White requires level 35',
      requiredStrength: 0,
    })
    expect(endgameOption('weapon', 'Arm of King Leoric')).toMatchObject({
      requirement: 'Tomb Wand 25 Str / level 25; Arm of King Leoric requires level 36',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', "Ume's Lament")).toMatchObject({
      requirement: "Grim Wand 0 Str; Ume's Lament requires level 28",
      requiredStrength: 0,
    })
    expect(endgameOption('weapon', 'Suicide Branch')).toMatchObject({
      requirement: 'Burnt Wand 25 Str / level 19; Suicide Branch requires level 33',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      requirement: 'Flail 41 Str / 35 Dex; 4 sockets; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Wizardspike')).toMatchObject({
      requirement: 'Bone Knife 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon', 'Blade of Ali Baba')).toMatchObject({
      requirement: 'Tulwar 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35',
      requiredStrength: 70,
      requiredDexterity: 42,
    })
    expect(endgameOption('weapon', 'Beast')).toMatchObject({
      requirement:
        'Double Axe 43 Str or Berserker Axe 138 Str / 59 Dex / level 64; 5 sockets; Beast requires level 63',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Heart of the Oak (125 FCR variant)')).toMatchObject({
      requirement: 'Flail 41 Str / 35 Dex; 4 sockets; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })

    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      requirement:
        "Kite Shield 47 Str, Large Shield 34 Str or Gothic Shield 60 Str; 3 sockets; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      requirement:
        'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str) or shield; Shael + Eth; Rhyme requires level 29',
      requiredStrength: 12,
    })
    expect(endgameOption('offhand', 'Splendor')).toMatchObject({
      requirement:
        'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str) or shield; Eth + Lum; Splendor requires level 37',
      requiredStrength: 12,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Homunculus')).toMatchObject({
      requirement: 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42',
      requiredStrength: 58,
    })
    expect(endgameOption('offhand', "Trang-Oul's Wing")).toMatchObject({
      requirement: "Cantor Trophy 50 Str / level 36; Trang-Oul's Wing requires level 54",
      requiredStrength: 50,
    })
    expect(endgameOption('offhand', 'Boneflame or Darkforge Spawn')).toMatchObject({
      requirement:
        'Succubus Skull 95 Str / level 60; Boneflame requires level 72. Bloodlord Skull 106 Str / level 65; Darkforge Spawn requires level 64',
      requiredStrength: 95,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      requirement:
        'Cap 0 Str, Skull Cap 15 Str, Mask 23 Str or Helm 26 Str; 2 sockets; Lore requires level 27',
      requiredStrength: 0,
    })
    expect(endgameOption('helm', 'Tarnhelm')).toMatchObject({
      requirement: 'Skull Cap 15 Str; Tarnhelm requires level 15',
      requiredStrength: 15,
    })
    expect(endgameOption('helm', 'Wormskull')).toMatchObject({
      requirement: 'Bone Helm 25 Str; Wormskull requires level 21',
      requiredStrength: 25,
    })
    expect(endgameOption('helm', 'Peasant Crown')).toMatchObject({
      requirement: 'War Hat 20 Str / level 22; Peasant Crown requires level 28',
      requiredStrength: 20,
    })
    expect(endgameOption('helm', "Trang-Oul's Guise")).toMatchObject({
      requirement: "Bone Visage 106 Str / level 63; Trang-Oul's Guise requires level 65",
      requiredStrength: 106,
    })
    expect(endgameOption('helm', 'Rare or magic diadem')).toMatchObject({
      requirement:
        'Tiara 0 Str / level 52 or Diadem 0 Str / level 64; no Strength or Dexterity requirement',
      requiredStrength: 0,
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      requirement:
        'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Stealth requires level 17',
    })
    expect(endgameOption('body', 'Smoke')).toMatchObject({
      requirement:
        'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Smoke requires level 37',
    })
    expect(endgameOption('body', 'The Spirit Shroud')).toMatchObject({
      requirement: 'Ghost Armor 38 Str / level 22; The Spirit Shroud requires level 28',
      requiredStrength: 38,
    })
    expect(endgameOption('body', 'Skin of the Vipermagi')).toMatchObject({
      requirement: 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29',
      requiredStrength: 43,
    })
    expect(endgameOption('body', "Trang-Oul's Scales")).toMatchObject({
      requirement: "Chaos Armor 140 Str / level 25; Trang-Oul's Scales requires level 49",
      requiredStrength: 140,
    })
    expect(endgameOption('body', 'Bone')).toMatchObject({
      requirement: 'Any 3-socket body armor; Sol + Um + Um; Bone requires level 47',
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement:
        'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Enigma requires level 65',
      requiredStrength: 55,
    })

    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      requirement: 'Light Gauntlets 45 Str; Magefist requires level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', 'Bloodfist')).toMatchObject({
      requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9',
      requiredStrength: 0,
    })
    expect(endgameOption('gloves', 'Chance Guards')).toMatchObject({
      requirement: 'Chain Gloves 25 Str; Chance Guards requires level 15',
      requiredStrength: 25,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: "Heavy Bracers 58 Str / level 25; Trang-Oul's Claws requires level 45",
      requiredStrength: 58,
    })

    expect(endgameOption('belt', 'Goldwrap')).toMatchObject({
      requirement: 'Heavy Belt 45 Str; Goldwrap requires level 27',
      requiredStrength: 45,
    })
    expect(endgameOption('belt', 'Nightsmoke')).toMatchObject({
      requirement: 'Belt 25 Str; Nightsmoke requires level 20',
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29',
      requiredStrength: 20,
    })
    expect(endgameOption('belt', 'Crafted caster belt')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )
    expect(endgameOption('belt', "Trang-Oul's Girth")).toMatchObject({
      requirement: "Troll Belt 151 Str / level 62; Trang-Oul's Girth requires level 47",
      requiredStrength: 151,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80',
      requiredStrength: 50,
    })

    expect(endgameOption('boots', "Hsarus' Iron Heel")).toMatchObject({
      requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3",
      requiredStrength: 30,
    })
    expect(endgameOption('boots', "Sander's Riprap")).toMatchObject({
      requirement: "Heavy Boots 18 Str; Sander's Riprap requires level 20",
      requiredStrength: 18,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', "Aldur's Advance")).toMatchObject({
      requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45",
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      requirement: 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Marrowwalk')).toMatchObject({
      requirement: 'Boneweave Boots 118 Str / level 54; Marrowwalk requires level 66',
      requiredStrength: 118,
    })

    expect(endgameOption('amulet', 'The Eye of Etlich')).toMatchObject({
      requirement:
        'Amulet: no Strength or Dexterity requirement; The Eye of Etlich requires level 15',
    })
    expect(endgameOption('amulet', "Seraph's Hymn")).toMatchObject({
      requirement: "Amulet: no Strength or Dexterity requirement; Seraph's Hymn requires level 65",
    })
    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: "Amulet: no Strength or Dexterity requirement; Mara's Kaleidoscope requires level 67",
    })
    expect(endgameOption('amulet', 'Magic or rare amulet')?.requirement).toBe(
      'Amulet: no Strength or Dexterity requirement',
    )

    expect(endgameOption('ring', 'Nagelring')).toMatchObject({
      requirement: 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7',
    })
    expect(endgameOption('ring', 'The Stone of Jordan')).toMatchObject({
      requirement: 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29',
    })
    expect(endgameOption('ring', "Bul-Kathos' Wedding Band")).toMatchObject({
      requirement:
        "Ring: no Strength or Dexterity requirement; Bul-Kathos' Wedding Band requires level 58",
    })

    expect(endgameOption('charms', "Gheed's Fortune")).toMatchObject({
      requirement: "Charm: no Strength or Dexterity requirement; Gheed's Fortune requires level 62",
    })
    expect(endgameOption('charms', 'Hellfire Torch and Annihilus')).toMatchObject({
      requirement: 'Hellfire Torch requires level 75; Annihilus requires level 70',
    })
    expect(endgameOption('charms', 'Sunder charms and skillers')).toMatchObject({
      requirement:
        'Bone Break and Flame Rift require level 75; Hellfire Torch requires level 75; Annihilus requires level 70',
    })

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')).toMatchObject({
      requirement:
        'Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24',
      requiredStrength: 0,
    })
    expect(endgameOption('weapon-swap', "Naj's Puzzler")).toMatchObject({
      requirement: "Elder Staff 44 Str / 37 Dex / level 55; Naj's Puzzler requires level 78",
      requiredStrength: 44,
      requiredDexterity: 37,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch')).toMatchObject({
      requirement:
        'Crystal Sword 43 Str; 5 sockets; Call to Arms requires level 57. Spirit Monarch: Monarch 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 43,
    })

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      requirement:
        'Scythe 41 Str / 41 Dex / level 0, Bill 95 Str / level 25 or Partizan 113 Str / 67 Dex / level 23; 4 sockets; Insight requires level 27',
      requiredStrength: 41,
      requiredDexterity: 41,
    })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      requirement:
        'Thresher 152 Str / 118 Dex / level 53 or other 5-socket polearm; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Bonehew')).toMatchObject({
      requirement: 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64',
      requiredStrength: 195,
      requiredDexterity: 75,
    })
    expect(endgameOption('merc-weapon', 'Tomb Reaver')).toMatchObject({
      requirement: 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
      requiredStrength: 165,
      requiredDexterity: 103,
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      requirement: 'Thresher 152 Str / 118 Dex / level 53; 4 sockets; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Hustle')).toMatchObject({
      requirement: 'Any 3-socket weapon or body armor; Shael + Ko + Eld; Hustle requires level 39',
    })

    expect(endgameOption('merc-armor', 'Smoke')).toMatchObject({
      requirement:
        'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Smoke requires level 37',
    })
    expect(endgameOption('merc-armor', 'Lionheart')).toMatchObject({
      requirement: 'Any 3-socket body armor; Hel + Lum + Fal; Lionheart requires level 41',
    })
    expect(endgameOption('merc-armor', 'Skin of the Flayed One')).toMatchObject({
      requirement:
        'Demonhide Armor 50 Str / level 25; Skin of the Flayed One requires level 31',
      requiredStrength: 50,
    })
    expect(endgameOption('merc-armor', 'Goldskin')).toMatchObject({
      requirement: 'Full Plate Mail 80 Str; Goldskin requires level 28',
      requiredStrength: 80,
    })
    expect(endgameOption('merc-armor', 'Treachery')).toMatchObject({
      requirement:
        'Breast Plate 30 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Treachery requires level 43',
    })
    expect(endgameOption('merc-armor', 'Duress')).toMatchObject({
      requirement: 'Any 3-socket body armor; Shael + Um + Thul; Duress requires level 47',
    })
    expect(endgameOption('merc-armor', 'Shaftstop')).toMatchObject({
      requirement: 'Mesh Armor 92 Str / level 25; Shaftstop requires level 38',
      requiredStrength: 92,
    })
    expect(endgameOption('merc-armor', "Duriel's Shell")).toMatchObject({
      requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41",
      requiredStrength: 65,
    })
    expect(endgameOption('merc-armor', 'Guardian Angel')).toMatchObject({
      requirement: 'Templar Coat 118 Str / level 25; Guardian Angel requires level 45',
      requiredStrength: 118,
    })
    expect(endgameOption('merc-armor', 'Wealth')).toMatchObject({
      requirement: 'Any 3-socket body armor; Lem + Ko + Tir; Wealth requires level 43',
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      requirement:
        'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; Fortitude requires level 59',
      requiredStrength: 77,
    })
    expect(endgameOption('merc-armor', 'Bramble')).toMatchObject({
      requirement:
        'Sacred Armor 232 Str / level 66 or 4-socket body armor; Ral + Ohm + Sur + Eth; Bramble requires level 61',
      requiredStrength: 232,
    })

    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      requirement:
        'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Bulwark requires level 35',
    })
    expect(endgameOption('merc-helm', 'Cure, Ground or Temper')).toMatchObject({
      requirement:
        'Cap 0 Str, Mask 23 Str, Crown 55 Str or Death Mask 55 Str; 3 sockets; Cure (Shael Io Tal), Ground (Shael Io Ort), Temper (Shael Io Ral) and Bulwark (Shael Io Sol) require level 35',
    })
    expect(endgameOption('merc-helm', 'Undead Crown')).toMatchObject({
      requirement: 'Crown 55 Str; Undead Crown requires level 29',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', 'The Face of Horror')).toMatchObject({
      requirement: 'Mask 23 Str; The Face of Horror requires level 20',
      requiredStrength: 23,
    })
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest")).toMatchObject({
      requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', 'Vampire Gaze')).toMatchObject({
      requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('merc-helm', 'Crown of Thieves')).toMatchObject({
      requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49',
      requiredStrength: 103,
    })
    expect(endgameOption('merc-helm', 'Stealskull')).toMatchObject({
      requirement: 'Casque 59 Str / level 25; Stealskull requires level 35',
      requiredStrength: 59,
    })
    expect(endgameOption('merc-helm', 'Rockstopper')).toMatchObject({
      requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31',
      requiredStrength: 43,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
      requiredStrength: 102,
    })
    expect(endgameOption('merc-helm', "Guillaume's Face")).toMatchObject({
      requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', "Kira's Guardian")).toMatchObject({
      requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
    })
  })

  it('resolves all endgame gear option sources and runeword links on the endgame page', () => {
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    const refs = [
      ...endgamePage.endgame.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
      ...endgamePage.endgame.mercenary.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
    ]
    for (const ref of refs) {
      expect(pageKeys.has(refKey(ref)), `endgame gear source ${refKey(ref)}`).toBe(true)
    }
    for (const option of endgameOptionList()) {
      assertResolvedRefs(option.sources, `${option.item} endgame`)
    }
  })

  it('names Sander\'s Riprap on Heavy Boots without McAuley\'s or hedge wording', () => {
    const boots = endgamePage.endgame.gear.find((slot) => slot.slot === 'boots')
    expect(boots?.options.map((option) => option.item)).toContain("Sander's Riprap")
    expect(boots?.options.some((option) => /McAuley/i.test(option.item))).toBe(false)
    expect(JSON.stringify(boots)).not.toMatch(/McAuley/i)

    const option = endgameOption('boots', "Sander's Riprap")
    expect(option?.base).toBe('Heavy Boots')
    expect(option?.why).toBe('Faster run/walk and life on Heavy Boots.')
    expect(option?.why).not.toMatch(
      /\b(?:maybe|possibly|probably|likely|perhaps|presumably|apparently|seems?|might|could be|or Sander's|or McAuley's)\b/i,
    )
    expect(option?.requirement).toBe(
      "Heavy Boots 18 Str; Sander's Riprap requires level 20",
    )
  })
})

function endgameOptionList() {
  return [
    ...endgamePage.endgame.gear,
    ...endgamePage.endgame.mercenary.gear,
  ].flatMap((slot) => slot.options)
}
