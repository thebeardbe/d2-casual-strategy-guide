import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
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

function requireSummonerWarlock(): CharacterBuild {
  const build = findBuildById('summoner-warlock-sc')
  if (!build) throw new Error('Missing summoner-warlock-sc build')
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

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
  }
  return []
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireSummonerWarlock()
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const endgame = endgamePage.endgame
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

function assertRawRefs(
  refs: Array<{ sourceId: string; at?: number }>,
  context: string,
): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    if (ref.at !== undefined) {
      expect(source.kind, `${context} timestamped source`).toBe('video')
    }
  }
}

function assertValidRefs(refs: ResolvedRefLike[], context: string): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    expect(ref.label, `${context} label`).toBe(source.label)
    expect(ref.url, `${context} url`).toMatch(/^https?:\/\//)
    expect(() => new URL(ref.url), `${context} url parses`).not.toThrow()
    if (ref.at !== undefined) {
      expect(source.kind, `${context} timestamped source`).toBe('video')
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} timestamp url`).toBe(true)
    }
  }
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgame.gear, ...endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

const EXPECTED_OPTION_REQUIREMENTS: Array<[string, string, string]> = [
  ['weapon', 'Spirit', runewordRequirement('4-socket Crystal Sword', 'spirit', 4).requirement],
  ['weapon', 'Heart of the Oak', runewordRequirement('Flail', 'heart-of-the-oak').requirement],
  ['weapon', 'Wizardspike', uniqueSetRequirement('Wizardspike').requirement],
  ['weapon', "Ondal's Wisdom", "Elder Staff base: 44 Str / 37 Dex / level 55; unique requires level 66"],
  ['weapon', "Mang Song's Lesson", 'Archon Staff base: 34 Str / level 66; unique requires level 82'],
  ['weapon', 'Obsession', 'Archon Staff base: 34 Str / level 66; Obsession requires level 69'],
  ['offhand', "Ancient's Pledge", runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3).requirement],
  ['offhand', 'Rhyme', 'Compendium base: 20 Str / level 15; Rhyme requires level 29'],
  ['offhand', 'Splendor', 'Grimoire base: 25 Str / level 18; Splendor requires level 37'],
  ['offhand', 'Lidless Wall', uniqueSetRequirement('Lidless Wall').requirement],
  ['offhand', "Ars Dul'Mephistos", "Occult Tome base: 82 Str / level 49; unique requires level 78"],
  ['offhand', "Ars Tor'Baalos", "Blasphemous Compendium base: 95 Str / level 60; unique requires level 73"],
  ['helm', 'Lore', runewordRequirement('2-socket Skull Cap', 'lore', 2).requirement],
  ['helm', 'Peasant Crown', uniqueSetRequirement('Peasant Crown').requirement],
  ['helm', 'Tarnhelm', uniqueSetRequirement('Tarnhelm').requirement],
  ['helm', "Horazon's Countenance", 'Demonhead base: 102 Str / level 55; set item requires level 62'],
  ['helm', 'Rare Diadem with skills and FCR', 'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes require level 64'],
  ['helm', 'Harlequin Crest', uniqueSetRequirement('Harlequin Crest').requirement],
  ['helm', 'Crown of Ages', uniqueSetRequirement('Crown of Ages').requirement],
  ['body', 'Stealth', runewordRequirement('2-socket body armor', 'stealth', 2).requirement],
  ['body', 'Authority', 'Mage Plate base: 55 Str / level 25; Authority requires level 29'],
  ['body', 'Skin of the Vipermagi', uniqueSetRequirement('Skin of the Vipermagi').requirement],
  ['body', "Skullder's Ire", uniqueSetRequirement("Skullder's Ire").requirement],
  ['body', "Que-Hegan's Wisdom", 'Mage Plate base: 55 Str / level 25; unique requires level 51'],
  ['body', "Tal Rasha's Guardianship", 'Lacquered Plate base: 208 Str / level 62; set item requires level 71'],
  ['body', 'Enigma', 'Mage Plate base: 55 Str / level 25; Enigma requires level 65'],
  ['body', 'Chains of Honor', 'Archon Plate base: 103 Str / level 63; Chains of Honor requires level 63'],
  ['gloves', 'Magic or rare gloves with resistances and life', 'Heavy Gloves base: no Strength or Dexterity requirement / level 0'],
  ['gloves', 'Magefist', uniqueSetRequirement('Magefist').requirement],
  ['gloves', "Trang-Oul's Claws", uniqueSetRequirement("Trang-Oul's Claws").requirement],
  ['gloves', 'Chance Guards', uniqueSetRequirement('Chance Guards').requirement],
  ['gloves', "Horazon's Hold", 'Demonhide Gloves base: 20 Str / level 21; set item requires level 48'],
  ['belt', 'Crafted caster belt', 'Sharkskin Belt base: 20 Str / level 25; crafted caster belt'],
  ['belt', 'Goldwrap', uniqueSetRequirement('Goldwrap').requirement],
  ['belt', "Gheed's Wager", 'Troll Belt base: 151 Str / level 62; unique requires level 71'],
  ['belt', 'Arachnid Mesh', uniqueSetRequirement('Arachnid Mesh').requirement],
  ['boots', 'Rare or magic boots with FRW and resistances', 'Heavy Boots base: 18 Str / level 0; rare or magic boots'],
  ['boots', 'Waterwalk', uniqueSetRequirement('Waterwalk').requirement],
  ['boots', 'Silkweave', 'Mesh Boots base: 65 Str / level 25; unique requires level 36'],
  ['boots', 'War Traveler', uniqueSetRequirement('War Traveler').requirement],
  ['boots', "Aldur's Advance", uniqueSetRequirement("Aldur's Advance").requirement],
  ['boots', 'Wraithstep', 'Mirrored Boots base: 163 Str / level 60; unique requires level 67'],
  ['boots', "Horazon's Legacy", 'Mirrored Boots base: 163 Str / level 60; set item requires level 67'],
  ['boots', 'Sandstorm Trek', 'Scarabshell Boots base: 91 Str / level 49; unique requires level 64'],
  ['amulet', 'The Eye of Etlich', 'Amulet: no Strength or Dexterity requirement; unique requires level 15'],
  ['amulet', 'Entropy Locket', 'Amulet: no Strength or Dexterity requirement; unique requires level 54'],
  ['amulet', 'Rare +2 Warlock skills amulet', 'Rare amulet: no Strength or Dexterity requirement.'],
  ['amulet', "Mara's Kaleidoscope", uniqueSetRequirement("Mara's Kaleidoscope").requirement],
  ['amulet', 'Rare +3 Demon skills amulet', 'Rare or crafted amulet: no Strength or Dexterity requirement.'],
  ['ring', 'Rare resistance or life ring', 'Ring: no Strength or Dexterity requirement.'],
  ['ring', 'Rare 10% FCR ring', 'Rare ring: no Strength or Dexterity requirement.'],
  ['ring', "Bul-Kathos' Wedding Band", uniqueSetRequirement("Bul-Kathos' Wedding Band").requirement],
  ['ring', 'Stone of Jordan', uniqueSetRequirement('Stone of Jordan').requirement],
  ['ring', 'Rare 10% FCR, Strength and resistance ring', 'Rare ring: no Strength or Dexterity requirement.'],
  ['ring', 'Sling', 'Ring: no Strength or Dexterity requirement; unique requires level 50'],
  ['ring', 'Opalvein', 'Ring: no Strength or Dexterity requirement; unique requires level 50'],
  ['charms', 'Life and resistance small charms', 'Charm: no Strength or Dexterity requirement.'],
  ['charms', 'Demon skiller Grand Charms', 'Charm: +Demon skiller grand charms have no Strength or Dexterity requirement.'],
  ['charms', "Gheed's Fortune", uniqueSetRequirement("Gheed's Fortune").requirement],
  ['charms', 'Hellfire Torch', uniqueSetRequirement('Hellfire Torch').requirement],
  ['charms', 'Annihilus', uniqueSetRequirement('Annihilus').requirement],
  ['charms', 'Crafted Bone Break (physical sunder)', 'Charm: no Strength or Dexterity requirement; physical sunder charm requires level 75'],
  ['weapon-swap', 'Staff of Teleportation', baseRequirement('staff with Teleport charges').requirement],
  ['weapon-swap', 'Call to Arms', runewordRequirement('Crystal Sword', 'call-to-arms').requirement],
  ['weapon-swap', 'Call to Arms plus Spirit Monarch', runewordRequirement('4-socket Monarch', 'spirit', 4).requirement],
  ['merc-weapon', 'Insight', 'Partizan base: 113 Str / 67 Dex / level 23; Insight requires level 27'],
  ['merc-weapon', 'Insight (elite polearm)', 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Insight requires level 27'],
  ['merc-weapon', "The Reaper's Toll", "Thresher base: 152 Str / 118 Dex / level 53; unique requires level 75"],
  ['merc-weapon', 'Infinity', 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63'],
  ['merc-weapon', 'Pride', 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Pride requires level 67'],
  ['merc-armor', 'Smoke', runewordRequirement('2-socket body armor', 'smoke', 2).requirement],
  ['merc-armor', 'Treachery', 'Mage Plate base: 55 Str / level 25; Treachery requires level 43'],
  ['merc-armor', 'Fortitude', 'Archon Plate base: 103 Str / level 63; Fortitude requires level 59'],
  ['merc-helm', 'Bulwark', runewordRequirement('3-socket Crown', 'bulwark', 3).requirement],
  ['merc-helm', "Tal Rasha's Horadric Crest", uniqueSetRequirement("Tal Rasha's Horadric Crest").requirement],
  ['merc-helm', 'Vampire Gaze', 'Grim Helm base: 58 Str / level 25; unique requires level 41'],
  ['merc-helm', "Andariel's Visage", uniqueSetRequirement("Andariel's Visage").requirement],
]

const EXPECTED_MILESTONE_REQUIREMENTS: Array<[number, string, string, string]> = [
  [2, 'weapon', '+skill dagger', 'Dagger base: no Strength or Dexterity requirement / level 0'],
  [2, 'body', '2-socket white body armor', baseRequirement('2-socket body armor').requirement],
  [12, 'belt', '25 Strength belt', 'Belt base: 25 Str / level 0'],
  [17, 'body', 'Stealth', runewordRequirement('2-socket Hard Leather Armor', 'stealth', 2).requirement],
  [18, 'merc-weapon', 'Act 2 mercenary (Blessed Aim)', 'Scythe base: 41 Str / 41 Dex / level 0'],
  [19, 'boots', 'Imbued Boots (Charsi)', 'Boots base: no Strength or Dexterity requirement / level 0'],
  [21, 'offhand', "Ancient's Pledge", runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3).requirement],
  [24, 'weapon-swap', 'Teleport-charge staff', baseRequirement('staff with Teleport charges').requirement],
  [24, 'offhand', 'Sigil Death Book (optional)', 'Grimoire base: 25 Str / level 18; magic Book with +Sigil Death'],
  [25, 'weapon', 'Spirit', runewordRequirement('4-socket Crystal Sword', 'spirit', 4).requirement],
  [27, 'helm', 'Lore', runewordRequirement('2-socket Skull Cap', 'lore', 2).requirement],
  [27, 'merc-weapon', 'Insight', 'Partizan base: 113 Str / 67 Dex / level 23; Insight requires level 27'],
  [29, 'body', 'Authority', runewordRequirement('3-socket body armor', 'authority', 3).requirement],
  [29, 'offhand', 'Rhyme', 'Compendium base: 20 Str / level 15; Rhyme requires level 29'],
  [32, 'boots', 'Waterwalk', uniqueSetRequirement('Waterwalk').requirement],
  [35, 'merc-helm', 'Bulwark', runewordRequirement('3-socket Crown', 'bulwark', 3).requirement],
  [36, 'boots', 'Silkweave', 'Mesh Boots base: 65 Str / level 25; unique requires level 36'],
  [37, 'offhand', 'Splendor', 'Grimoire base: 25 Str / level 18; Splendor requires level 37'],
  [42, 'boots', 'War Traveler', uniqueSetRequirement('War Traveler').requirement],
  [43, 'merc-armor', 'Treachery', runewordRequirement('3-socket body armor', 'treachery', 3).requirement],
  [45, 'gloves', "Trang-Oul's Claws", uniqueSetRequirement("Trang-Oul's Claws").requirement],
  [48, 'gloves', "Horazon's Hold", 'Demonhide Gloves base: 20 Str / level 21; set item requires level 48'],
  [52, 'offhand', 'Measured Wrath', 'Burnt Text base: 38 Str / level 24; unique requires level 52'],
  [54, 'weapon-swap', 'Spirit Monarch (swap)', runewordRequirement('4-socket Monarch', 'spirit', 4).requirement],
  [57, 'weapon-swap', 'Call to Arms', runewordRequirement('Crystal Sword', 'call-to-arms').requirement],
  [62, 'helm', 'Harlequin Crest', uniqueSetRequirement('Harlequin Crest').requirement],
  [62, 'charms', "Gheed's Fortune", uniqueSetRequirement("Gheed's Fortune").requirement],
  [63, 'merc-armor', 'Fortitude', 'Archon Plate base: 103 Str / level 63; Fortitude requires level 59'],
  [65, 'body', 'Enigma', runewordRequirement('Mage Plate', 'enigma').requirement],
  [67, 'amulet', "Mara's Kaleidoscope", uniqueSetRequirement("Mara's Kaleidoscope").requirement],
  [67, 'boots', 'Wraithstep', 'Mirrored Boots base: 163 Str / level 60; unique requires level 67'],
  [69, 'weapon', 'Obsession', 'Archon Staff base: 34 Str / level 66; Obsession requires level 69'],
  [70, 'charms', 'Annihilus', uniqueSetRequirement('Annihilus').requirement],
  [71, 'belt', "Gheed's Wager", 'Troll Belt base: 151 Str / level 62; unique requires level 71'],
  [73, 'offhand', "Ars Tor'Baalos", "Blasphemous Compendium base: 95 Str / level 60; unique requires level 73"],
  [75, 'charms', 'Bone Break (physical sunder)', 'Charm: no Strength or Dexterity requirement; physical sunder charm requires level 75'],
  [75, 'charms', 'Hellfire Torch', uniqueSetRequirement('Hellfire Torch').requirement],
]

describe('summoner-warlock-sc quests and milestones', () => {
  it('lists Den, Radament, Izual, Anya, Lam Esen, Charsi, Larzuk, Hellforge and respec rewards', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedIds = [
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-izual',
      'early-anya',
      'mid-hellforge-nightmare',
      'late-hellforge-hell',
      'late-akara-respec',
    ]
    expect(quests.map((quest) => quest.id)).toEqual(expectedIds)
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      assertRawRefs(quest?.sources ?? [], `quest ${id}`)
      expect(quest?.action, `${id} quest-log placeholder`).not.toMatch(/quest log/i)
      expect(quest?.action, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.reward, `${id} em-dash`).not.toContain('\u2014')
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Akara/)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/)
    expect(`${radament?.action}`).toMatch(/Sewers/)
    expect(`${radament?.action}`).not.toMatch(/vendor|discount/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(28)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/)
    expect(`${izual?.action}`).toMatch(/Plains of Despair/)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(29)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/Book/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(`${lamEsen?.action}`).toMatch(/Alkor/)
    expect(`${lamEsen?.action}`).toMatch(/Ruined Temple/)
    expect(`${lamEsen?.action}`).toMatch(/Strength/)
    expect(`${lamEsen?.note}`).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)

    const charsi = byId.get('early-charsi-imbue')
    expect(charsi?.level).toBe(19)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/Boots/)
    expect(`${charsi?.action}`).toMatch(/20% faster run\/walk/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal or Broad Sword/)

    const nmHellforge = byId.get('mid-hellforge-nightmare')
    expect(nmHellforge?.level).toBe(44)
    expect(`${nmHellforge?.reward} ${nmHellforge?.action}`).toMatch(/Hellforge/)
    expect(`${nmHellforge?.action}`).toMatch(/Lum/)
    expect(`${nmHellforge?.action}`).toMatch(/Lem/)

    const hellHellforge = byId.get('late-hellforge-hell')
    expect(hellHellforge?.level).toBe(70)
    expect(`${hellHellforge?.action}`).toMatch(/Hellforge/)
    expect(`${hellHellforge?.action}`).toMatch(/Gul/)

    const akara = byId.get('late-akara-respec')
    expect(akara?.level).toBe(75)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Abyss/)
    expect(`${akara?.note}`).toMatch(/Bound demons are lost on respec/)
  })

  it('gives every gear milestone a concrete numeric requirement, stat check and valid sources', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    const levels = build.milestones.gear.map((entry) => entry.level)
    expect(levels, 'gear milestone order').toEqual([...levels].sort((a, b) => a - b))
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
      expect(resolved.requirement, `${context} numeric or zero requirement`).toMatch(
        /\d|no Strength or Dexterity requirement/i,
      )
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      assertValidRefs(resolved.sources, context)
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
      expect(resolved.requirement, `${context} em-dash`).not.toContain('\u2014')
      expect(resolved.note ?? '', `${context} em-dash`).not.toContain('\u2014')
    }
  })

  it('resolves every key gear milestone with the expected d2data requirement', () => {
    for (const [level, slot, item, expected] of EXPECTED_MILESTONE_REQUIREMENTS) {
      const milestone = build.milestones.gear.find(
        (entry) => entry.level === level && entry.slot === slot && entry.item === item,
      )
      expect(milestone, `level ${level} ${item} exists`).toBeDefined()
      const page = pages[level - 1]
      const resolved = page.gear.find(
        (entry) => entry.slot === slot && entry.item === item,
      )
      expect(resolved, `level ${level} ${item} resolves`).toBeDefined()
      expect(resolved?.requirement, `level ${level} ${item} requirement`).toBe(expected)
    }
  })

  it('checks the key requirement milestones and early stat checks', () => {
    const level1 = pages[0]
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      '+skill dagger',
      '2-socket white body armor',
    ])

    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.requirement).toBe(
      '2-socket Hard Leather Armor base: 20 Str; Stealth requires level 17',
    )
    expect(stealth?.requiredStrength).toBe(20)
    expect(stealth?.statCheck).toContain('20 Strength')

    const level21 = pages[20]
    const ancients = level21.gear.find((item) => item.item === "Ancient's Pledge")
    expect(ancients?.requirement).toBe(
      "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(47)
    expect(ancients?.statCheck).toContain('short of 47 Strength')

    const level25 = pages[24]
    const spirit = level25.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.requirement).toBe(
      '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
    )
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.statCheck).toContain('short of 43 Strength')
    expect(spirit?.statCheck).toContain('Move 8 points from Vitality into Strength')

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe('2-socket Skull Cap base: 15 Str; Lore requires level 27')
    expect(lore?.statCheck).toContain('meets 15 Strength')

    const level45 = pages[44]
    const claws = level45.gear.find((item) => item.item === "Trang-Oul's Claws")
    expect(claws?.requirement).toBe('58 Str / level 45')
    expect(claws?.requiredStrength).toBe(58)

    const level65 = pages[64]
    const enigma = level65.gear.find((item) => item.item === 'Enigma')
    expect(enigma?.requirement).toBe('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(enigma?.requiredStrength).toBe(55)
    expect(enigma?.statCheck).toContain('short of 55 Strength')
    expect(enigma?.statCheck).toContain('Move 8 points from Vitality into Strength')

    const level75 = pages[74]
    const boneBreak = level75.gear.find((item) => item.item === 'Bone Break (physical sunder)')
    expect(boneBreak?.requirement).toBe(
      'Charm: no Strength or Dexterity requirement; physical sunder charm requires level 75',
    )
    expect(boneBreak?.statCheck).toBe(
      'At level 75 a Charm has no Strength or Dexterity requirement, only level 75.',
    )
    const torch = level75.gear.find((item) => item.item === 'Hellfire Torch')
    expect(torch?.requirement).toBe('level 75')
    expect(torch?.note).toMatch(/Warlock Hellfire Torch/)
    expect(torch?.note).toMatch(/Paladin/)
  })

  it('keeps shops, farms, notes and quest windows inside levels 1 to 75 with valid wording', () => {
    for (const shop of build.milestones.shops) {
      expect(shop.id.trim()).not.toBe('')
      expect(shop.fromLevel).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel).toBeLessThanOrEqual(75)
      expect(shop.fromLevel).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim()).not.toBe('')
      expect(shop.location.trim()).not.toBe('')
      expect(shop.what.trim()).not.toBe('')
      expect(shop.sources.length).toBeGreaterThan(0)
      assertRawRefs(shop.sources, `shop ${shop.id}`)
      expect(shop.what, `shop ${shop.id} em-dash`).not.toContain('\u2014')
    }
    const shopById = new Map(build.milestones.shops.map((shop) => [shop.id, shop]))
    expect(shopById.get('early-akara-daggers')?.fromLevel).toBe(1)
    expect(shopById.get('early-akara-daggers')?.toLevel).toBe(14)
    expect(shopById.get('early-ormus-teleport')?.toLevel).toBe(23)
    expect(`${shopById.get('early-ormus-teleport')?.what}`).toMatch(/Teleport charges/)
    expect(`${shopById.get('early-ormus-teleport')?.note}`).toMatch(/not \+Teleport skill/)

    for (const farm of build.milestones.farms) {
      expect(farm.id.trim()).not.toBe('')
      expect(farm.fromLevel).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel).toBeLessThanOrEqual(75)
      expect(farm.fromLevel).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.name.trim()).not.toBe('')
      expect(farm.target.trim()).not.toBe('')
      expect(farm.why.trim()).not.toBe('')
      expect(farm.act).toBeGreaterThanOrEqual(1)
      expect(farm.act).toBeLessThanOrEqual(5)
      expect(['normal', 'nightmare', 'hell']).toContain(farm.difficulty)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertRawRefs(farm.sources, `farm ${farm.id}`)
      expect(farm.why, `farm ${farm.id} em-dash`).not.toContain('\u2014')
    }
    expect(build.milestones.farms.some((farm) => farm.id === 'early-normal-countess')).toBe(true)
    expect(build.milestones.farms.some((farm) => farm.id === 'mid-nm-countess')).toBe(true)
    expect(build.milestones.farms.some((farm) => farm.id === 'mid-hell-lower-kurast')).toBe(true)
    expect(build.milestones.farms.some((farm) => farm.id === 'late-hell-eldritch')).toBe(true)

    for (const note of build.milestones.notes) {
      expect(note.level).toBeGreaterThanOrEqual(1)
      expect(note.level).toBeLessThanOrEqual(75)
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertRawRefs(note.sources, `note ${note.title}`)
      expect(note.text, `note ${note.title} em-dash`).not.toContain('\u2014')
    }
    const noteByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))
    expect(noteByTitle.get('Your first demon carries the early game')?.text).toMatch(
      /15 Strength, 20 Dexterity, 25 Vitality and 20 Energy/,
    )
    expect(noteByTitle.get('Your first demon carries the early game')?.text).toMatch(
      /3 life/,
    )
    expect(noteByTitle.get('Goatman rank snapshots at summon time')?.text).toMatch(
      /Stun at 2, Berserk at 3, Frenzy at 4 and Cleave at 5/,
    )
    expect(noteByTitle.get('Goatman rank snapshots at summon time')?.text).toMatch(
      /Re-summon him after every new rank/,
    )
    expect(noteByTitle.get('Blood Boil is a one-point tool')?.text).toMatch(/15% of a demon life/)
    expect(noteByTitle.get('Teleport-charge staff timing')?.text).toMatch(/Ormus/)
    expect(noteByTitle.get('Teleport-charge staff timing')?.text).toMatch(/level 24/)
    expect(noteByTitle.get('Normal Lam Esen points go into Strength')?.text).toMatch(
      /5 stat points at level 25/,
    )
    expect(noteByTitle.get('Normal Lam Esen points go into Strength')?.text).toMatch(
      /47 total/,
    )
    expect(noteByTitle.get('Bind Demon pet rules')?.text).toMatch(
      /persists between games/,
    )
    expect(noteByTitle.get('Bind Demon pet rules')?.text).toMatch(
      /lose it if it dies or you respec/,
    )
    expect(noteByTitle.get('Demon cap conflict')?.text).toMatch(/5 and 10/)
    expect(noteByTitle.get('Demon cap conflict')?.text).toMatch(/10 and 20/)
    expect(noteByTitle.get('Demon cap conflict')?.text).toMatch(/February video/)
    expect(noteByTitle.get('Books hold two sockets')?.text).toMatch(/2 sockets/)
    expect(noteByTitle.get('Books hold two sockets')?.text).toMatch(/Rhyme, Splendor and Vigilance/)
    expect(noteByTitle.get('Bind Demon hard-point gates')?.text).toMatch(
      /10 hard points for Champions, 15 for Uniques and 20 for Super Uniques/,
    )
    expect(noteByTitle.get('Bind Demon hard-point gates')?.text).toMatch(/Hephasto/)
    expect(noteByTitle.get('A Cursed bound demon is the top prize')?.text).toMatch(
      /Amplify Damage/,
    )
    expect(noteByTitle.get('A Cursed bound demon is the top prize')?.text).toMatch(
      /physical immunes/,
    )
    expect(noteByTitle.get('Demon composition by target')?.text).toMatch(/Lister the Tormentor/)
    expect(noteByTitle.get('Demon composition by target')?.text).toMatch(/two Goatmen/)
    expect(noteByTitle.get('Demon composition by target')?.text).toMatch(/Flare Shaman/)
    expect(noteByTitle.get('Leave the mercenary home when he cannot leech')?.text).toMatch(
      /players 8/,
    )
    expect(noteByTitle.get('Books from bookshelves')?.text).toMatch(/Jail/)
    expect(noteByTitle.get('Sigil Death is optional')?.text).toMatch(/Sigil Rancor/)
    expect(noteByTitle.get('Sigil Death is optional')?.text).toMatch(/two-point swap/)
    expect(noteByTitle.get('Top up to 75 after Hell')?.text).toMatch(/level 71/)
    expect(noteByTitle.get('Level 75 and the Endgame page')?.text).toMatch(
      /78 skill points spent/,
    )
    expect(noteByTitle.get('Level 75 and the Endgame page')?.text).toMatch(
      /375 stat points/,
    )
    expect(noteByTitle.get('Level 75 and the Endgame page')?.text).toMatch(
      /8 Nightmare and Hell quest skill points/,
    )
    expect(noteByTitle.get('Level 75 and the Endgame page')?.text).toMatch(
      /10 Nightmare and Hell Lam Esen stat points/,
    )
  })
})

describe('summoner-warlock-sc gear guide config', () => {
  it('configures priorities, keep bullets and sources that resolve on every page', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which daggers, books and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+ to Warlock and Demon skills above everything',
      'Hard points in Bind Demon for the best pets',
      'Attack speed and FCR do not scale demon damage',
      'FCR to 75% or 125%',
      'FHR toward 86%',
      'All resistances first',
      'Life and Vitality',
      'Strength for gear only and zero Dexterity in Softcore',
      '+Demon skill charms and +skill jewelry',
      'A Cursed pet plus an aura for physical immunes',
      'Mana from potions and Insight, never Energy',
      'Crushing Blow comes from Death Mark points',
      'Magic Find only on the Magic Find variant',
    ])
    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      assertRawRefs(priority.sources, `priority ${priority.name}`)
    }
    const priorityText = guide.priorities.map((item) => `${item.name} ${item.why}`).join(' ')
    expect(priorityText).toMatch(/Ten hard points bind Champions, 15 bind Uniques and 20 bind Super Uniques/)
    expect(priorityText).toMatch(/75% on Starter and Magic Find setups and 125% on the Standard setup/)
    expect(priorityText).toMatch(/86%/)
    expect(priorityText).toMatch(/3 life per point/)
    expect(priorityText).toMatch(/Crushing Blow/)
    expect(priorityText).toMatch(/Bone Break/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `placeholder in keep line ${line}`).not.toMatch(
        /check the item tooltip|quest log|curated runeword list/i,
      )
    }
    assertRawRefs(guide.keepSources, 'keep')
    const keepText = guide.keep.join(' ')
    expect(keepText).toMatch(/Daggers: keep white and magic daggers/)
    expect(keepText).toMatch(/\+2 Warlock skills/)
    expect(keepText).toMatch(/Kriss \(45 Dexterity\)/)
    expect(keepText).toMatch(/Books: keep every white 2-socket Book/)
    expect(keepText).toMatch(/Occult Tome \(82 Strength, level 49\)/)
    expect(keepText).toMatch(/Blasphemous Compendium \(95 Strength, level 60\)/)
    expect(keepText).toMatch(/Crystal Sword \(43 Strength\)/)
    expect(keepText).toMatch(/Broad Sword \(48 Strength\)/)
    expect(keepText).toMatch(/Long Sword \(55 Strength, 39 Dexterity\)/)
    expect(keepText).toMatch(/Archon Staff \(34 Strength, level 66, 6 sockets\)/)
    expect(keepText).toMatch(/Kite \(47 Strength\) or Large \(34 Strength\)/)
    expect(keepText).toMatch(/Monarch \(156 Strength, level 54\)/)
    expect(keepText).toMatch(/Quilted 12, Leather 15, Hard Leather 20, Studded 27 or Ring Mail 36/)
    expect(keepText).toMatch(/Mage Plate 55 Strength level 25/)
    expect(keepText).toMatch(/Archon Plate 103 Strength level 63/)
    expect(keepText).toMatch(/Skull Cap 15 Strength for Lore/)
    expect(keepText).toMatch(/Mask 23, Crown 55, Death Mask 55 or Great Helm 63/)
    expect(keepText).toMatch(/Partizan \(113 Strength, 67 Dexterity, level 23\)/)
    expect(keepText).toMatch(/Giant Thresher \(188 Strength, 140 Dexterity, level 66\)/)
    expect(keepText).toMatch(/Cryptic Axe \(165 Strength, 103 Dexterity, level 59\)/)
    expect(keepText).toMatch(/Tal and Eth for Stealth/)
    expect(keepText).toMatch(/Ort and Sol for Lore/)
    expect(keepText).toMatch(/Tal, Thul, Ort and Amn for Spirit/)
    expect(keepText).toMatch(/Shael and Eth for Rhyme/)
    expect(keepText).toMatch(/Hel, Shael and Ral for Authority/)
    expect(keepText).toMatch(/Shael, Io and Sol for Bulwark/)
    expect(keepText).toMatch(/Jah, Ith and Ber for Enigma/)
    expect(keepText).toMatch(/Amn, Ral, Mal, Ist and Ohm for Call to Arms/)
    expect(keepText).toMatch(/Zod, Ist, Lem, Lum, Io and Nef for Obsession/)
    expect(keepText).toMatch(/Ko, Vex, Pul and Thul for Heart of the Oak/)
    expect(keepText).toMatch(/Cham, Sur, Io and Lo for Pride/)
    expect(keepText).toMatch(/Dol and Gul for Vigilance/)
    expect(keepText).toMatch(/3 chipped gems reroll a magic item/)
    expect(keepText).toMatch(/2 skulls plus a Spiked Club/)
    expect(keepText).toMatch(/Ral plus a perfect sapphire and a white helm/)
    expect(keepText).toMatch(/Perfect Amethyst for caster belt, amulet or boot crafts/)
    expect(keepText).toMatch(/Charms: keep \+Demon skiller grand charms/)
    expect(keepText).toMatch(/Warlock Hellfire Torch, Annihilus and a Bone Break physical sunder charm/)
    expect(keepText).toMatch(/Horazon's Splendor pieces/)
    expect(keepText).toMatch(/Bane's Garments at level 8/)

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
      assertValidRefs(priority.sources, `resolved priority ${priority.name}`)
    }
    assertValidRefs(resolved.gearGuide.keepSources, 'resolved keep')

    for (const page of [pages[0], pages[24], pages[74]]) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
      const pageKeys = new Set(page.sources.map(refKey))
      for (const ref of [
        ...page.gearGuide.priorities.flatMap((item) => item.sources),
        ...page.gearGuide.keepSources,
      ]) {
        expect(pageKeys.has(refKey(ref)), `level ${page.level} guide source ${refKey(ref)}`).toBe(
          true,
        )
      }
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)

    const guideStrings = collectStrings({
      gearGuide: guide,
      gearPriorities: build.gearPriorities,
      scepters: build.scepters,
      scepterSources: build.scepterSources,
    })
    for (const value of guideStrings) {
      expect(value, `em-dash in ${JSON.stringify(value)}`).not.toContain('\u2014')
      expect(value, `placeholder in ${JSON.stringify(value)}`).not.toMatch(/quest log/i)
    }
  })
})

describe('summoner-warlock-sc endgame content', () => {
  it('fills the skill plan with 78 points at 75, the 8 quest points and 10 Lam Esen stat points', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore Summoner Warlock/)
    expect(endgame.summary).toMatch(/Goatman/)
    expect(endgame.summary).toMatch(/Bind Demon/)
    expect(endgame.summary).toMatch(/Obsession/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    assertValidRefs(endgame.summarySources, 'endgame summary')

    expect(endgame.skillPlan.currentAt75).toContain('20 Summon Goatman')
    expect(endgame.skillPlan.currentAt75).toContain('20 Demonic Mastery')
    expect(endgame.skillPlan.currentAt75).toContain('20 Bind Demon')
    expect(endgame.skillPlan.currentAt75).toContain('9 Engorge')
    expect(endgame.skillPlan.currentAt75).toContain('1 Death Mark')
    expect(endgame.skillPlan.currentAt75).toContain('1 Sigil Lethargy')
    expect(endgame.skillPlan.currentAt75).toContain('1 Blade Warp')
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')

    expect(endgame.skillPlan.finalTarget).toContain('86 points')
    expect(endgame.skillPlan.finalTarget).toContain('10 Engorge')
    expect(endgame.skillPlan.finalTarget).toContain('8 Death Mark')
    expect(endgame.skillPlan.finalTarget).toContain('110 points')
    expect(endgame.skillPlan.finalTarget).toContain('Death Mark 20')
    expect(endgame.skillPlan.finalTarget).toContain('Engorge 20')
    expect(endgame.skillPlan.finalTarget).toContain('Summon Defiler 12')
    expect(endgame.skillPlan.finalTarget).toContain('Blood Oath 12')
    expect(endgame.skillPlan.finalTarget).toContain('Sigil Rancor 1')
    expect(endgame.skillPlan.finalTarget).toContain('Sigil Death 1')

    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('Den of Evil, Radament and Izual')
    expect(endgame.skillPlan.remaining).toContain('4 per difficulty')
    expect(endgame.skillPlan.remaining).toContain('1 into Engorge (9 to 10)')
    expect(endgame.skillPlan.remaining).toContain('7 into Death Mark (1 to 8)')
    expect(endgame.skillPlan.remaining).toContain('86-point Starter tree')
    expect(endgame.skillPlan.remaining).toContain('10 more stat points')
    expect(endgame.skillPlan.remaining).toContain('Vitality')

    expect(endgame.skillPlan.differenceNote).toContain('86 points')
    expect(endgame.skillPlan.differenceNote).toContain('78 with only the 4 Normal quest points')
    expect(endgame.skillPlan.differenceNote).toContain('Sigil Death')
    expect(endgame.skillPlan.differenceNote).toContain('Sigil Rancor')
    expect(endgame.skillPlan.differenceNote).toContain('two-point swap')
    assertValidRefs(endgame.skillPlan.sources, 'endgame skill plan')
  })

  it('lists all four stat targets in order with sourced facts', () => {
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.target, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.note, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      assertValidRefs(target.sources, `stat target ${target.stat}`)
    }
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toMatch(/47 total at 75/)
    expect(byStat.get('Strength')?.target).toMatch(/32 allocated with Normal Lam Esen/)
    expect(byStat.get('Strength')?.target).toMatch(/Crystal Sword and Kite Shield/)
    expect(byStat.get('Strength')?.target).toMatch(/48 for a Broad Sword/)
    expect(byStat.get('Strength')?.target).toMatch(/55 for Mage Plate/)
    expect(byStat.get('Strength')?.target).toMatch(/82 for an Occult Tome/)
    expect(byStat.get('Strength')?.target).toMatch(/95 for a Blasphemous Compendium/)
    expect(byStat.get('Strength')?.note).toMatch(/Strength never raises demon damage/)
    expect(byStat.get('Dexterity')?.target).toMatch(/Base 20 with 0 allocated points/)
    expect(byStat.get('Dexterity')?.target).toMatch(/39 for a Long Sword/)
    expect(byStat.get('Dexterity')?.target).toMatch(/45 for a Kriss/)
    expect(byStat.get('Dexterity')?.target).toMatch(/75 for a Wizardspike/)
    expect(byStat.get('Dexterity')?.target).toMatch(/136 for a Phase Blade/)
    expect(byStat.get('Dexterity')?.target).toMatch(/no Softcore block target/)
    expect(byStat.get('Vitality')?.target).toMatch(
      /343 allocated points at 75 for 368 total Vitality/,
    )
    expect(byStat.get('Vitality')?.target).toMatch(
      /10 Nightmare and Hell Lam Esen points for 378 total/,
    )
    expect(byStat.get('Vitality')?.note).toMatch(/3 life per point/)
    expect(byStat.get('Energy')?.target).toBe('Base 20 with 0 allocated points.')
    expect(byStat.get('Energy')?.note).toMatch(/No leveling source puts points into Energy/)
  })

  it('provides complete budget, mid and best gear slots for the player and mercenary', () => {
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
        expect(option.why, `${context} em-dash`).not.toContain('\u2014')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} tooltip placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(option.requirement, `${context} numeric or zero requirement`).toMatch(
          /\d|no Strength or Dexterity requirement/i,
        )
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        assertValidRefs(option.sources, context)
        if (option.requiredStrength !== undefined && option.requiredStrength > 0) {
          expect(option.requirement, `${context} Strength requirement`).toContain(
            String(option.requiredStrength),
          )
        }
        if (option.requiredDexterity !== undefined && option.requiredDexterity > 0) {
          expect(option.requirement, `${context} Dexterity requirement`).toContain(
            String(option.requiredDexterity),
          )
        }
      }
    }
  })

  it('uses the expected numeric requirement for every endgame gear option', () => {
    for (const [slotId, item, requirement] of EXPECTED_OPTION_REQUIREMENTS) {
      const option = endgameOption(slotId, item)
      expect(option, `${slotId} ${item} exists`).toBeDefined()
      expect(option?.requirement, `${slotId} ${item} requirement`).toBe(requirement)
    }
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Wizardspike')).toMatchObject({
      requirement: '38 Str / 75 Dex / level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      base: '3-socket Kite Shield',
      runewordId: 'ancients-pledge',
      requiredStrength: 47,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      base: '2-socket Compendium',
      runewordId: 'rhyme',
      requiredStrength: 20,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Stealth')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
    })
    expect(endgameOption('boots', 'Wraithstep')).toMatchObject({
      base: 'Mirrored Boots',
      requiredStrength: 163,
    })
    expect(endgameOption('belt', "Gheed's Wager")).toMatchObject({
      base: 'Troll Belt',
      requiredStrength: 151,
    })
    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      base: 'Partizan',
      requiredStrength: 113,
      requiredDexterity: 67,
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      base: 'Giant Thresher',
      runewordId: 'infinity',
      sockets: 4,
      requiredStrength: 188,
      requiredDexterity: 140,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      base: 'Archon Plate',
      runewordId: 'fortitude',
      requiredStrength: 103,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: "102 Str / level 83",
      requiredStrength: 102,
    })
  })

  it('only references runewords valid in d2r-rotw and keeps milestone socket counts', () => {
    const ids: Array<{ id: string; sockets?: number }> = []
    for (const milestone of build.milestones.gear) {
      if (milestone.runewordId) {
        ids.push({ id: milestone.runewordId, sockets: milestone.sockets })
      }
    }
    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.push({ id: option.runewordId, sockets: option.sockets })
      }
    }
    expect(ids.length).toBeGreaterThan(0)
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    for (const entry of ids) {
      const word = findRunewordById(entry.id)
      expect(word, `runeword ${entry.id} exists`).toBeDefined()
      expect(word?.versions, `${entry.id} supports d2r-rotw`).toContain('d2r-rotw')
      expect(rotwIds.has(entry.id), `${entry.id} in d2r-rotw list`).toBe(true)
      if (entry.sockets !== undefined) {
        expect(word?.sockets, `${entry.id} socket count`).toBe(entry.sockets)
      }
    }
    expect(ids.some((entry) => entry.id === 'authority')).toBe(true)
    expect(rotwIds.has('authority')).toBe(true)
    expect(d2rIds.has('authority')).toBe(false)
    expect(ids.some((entry) => entry.id === 'obsession')).toBe(true)
    expect(ids.some((entry) => entry.id === 'spirit')).toBe(true)
    expect(ids.some((entry) => entry.id === 'enigma')).toBe(true)
  })

  it('documents the mercenary, FCR/FHR breakpoints, farming spots and conflict notes', () => {
    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary/)
    expect(endgame.mercenary.choice).toMatch(/Might aura/)
    expect(endgame.mercenary.choice).toMatch(/Blessed Aim early/)
    expect(endgame.mercenary.note).toMatch(/Blessed Aim/)
    expect(endgame.mercenary.note).toMatch(/Might mercenary/)
    expect(endgame.mercenary.note).toMatch(/Insight, Treachery and Bulwark/)
    expect(endgame.mercenary.note).toMatch(/Infinity, Fortitude and Andariel's Visage/)
    expect(endgame.mercenary.note).toMatch(/Thawing and Antidote potions/)
    expect(endgame.mercenary.differenceNote).toMatch(/without a mercenary on players 8/)
    expect(endgame.mercenary.differenceNote).toMatch(/Talic and Maddok/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    assertValidRefs(endgame.mercenary.sources, 'mercenary')

    expect(endgame.breakpoints).toHaveLength(3)
    const byName = new Map(endgame.breakpoints.map((entry) => [entry.name, entry]))
    expect(endgame.breakpoints.map((entry) => entry.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
    ])
    const fcr = byName.get('Faster Cast Rate (FCR)')
    expect(fcr?.target).toBe(
      '125% on the Standard setup; 75% on the Starter and Magic Find setups.',
    )
    expect(fcr?.note).toContain('0, 9, 18, 30, 48, 75 and 125%')
    expect(fcr?.note).toContain('15 down to 9 frames')
    expect(fcr?.note).toMatch(/not demon damage/)
    expect(fcr?.note).toMatch(/teleports, sigils and Death Mark/)
    const fhr = byName.get('Faster Hit Recovery (FHR)')
    expect(fhr?.target).toBe('At least 86% Faster Hit Recovery.')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56, 86 and 152%')
    expect(fhr?.note).toContain('13 down to 5 frames')
    expect(fhr?.note).toMatch(/Aim for 86% once damage and resistances are set/)
    const fbr = byName.get('Faster Block Rate (FBR)')
    expect(fbr?.target).toBe('No Softcore target; only matters on Hardcore with a block setup.')
    expect(fbr?.note).toContain('0, 6, 13, 20, 32, 52, 86 and 174%')
    expect(fbr?.note).toMatch(/Softcore has no block plan/)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.note, `${breakpoint.name} em-dash`).not.toContain('\u2014')
      expect(breakpoint.sources.length).toBeGreaterThan(0)
      assertValidRefs(breakpoint.sources, `breakpoint ${breakpoint.name}`)
    }
    expect(fcr?.sources.some((ref) => ref.label.includes('Icy Veins'))).toBe(true)
    expect(fhr?.sources.some((ref) => ref.label.includes('Icy Veins'))).toBe(true)

    expect(endgame.farmingSpots).toHaveLength(18)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.why, `${farm.id} em-dash`).not.toContain('\u2014')
      expect(farm.difficulty).toBe('hell')
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      expect(farm.act).toBeGreaterThanOrEqual(1)
      expect(farm.act).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertValidRefs(farm.sources, `farm ${farm.id}`)
    }
    expect(
      endgame.farmingSpots.filter((farm) => farm.starter).map((farm) => farm.id),
    ).toEqual([
      'endgame-mausoleum',
      'endgame-countess',
      'endgame-pit',
      'endgame-andariel',
      'endgame-summoner',
      'endgame-mephisto',
      'endgame-eldritch',
      'endgame-shenk',
      'endgame-pindleskin',
    ])
    for (const farmId of [
      'endgame-ancient-tunnels',
      'endgame-lower-kurast',
      'endgame-travincal',
      'endgame-river-of-flame',
      'endgame-chaos',
      'endgame-diablo',
      'endgame-nihlathak',
      'endgame-worldstone',
      'endgame-baal',
    ]) {
      expect(
        endgame.farmingSpots.find((farm) => farm.id === farmId)?.starter,
        `${farmId} is endgame only`,
      ).not.toBe(true)
    }

    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Demon cap conflict',
      'Bind Demon gates conflict',
      'Hardcore tooltip conflict',
      'No Summoner leveling guide',
      'Softcore vs Hardcore',
      'Hellfire Torch placeholder',
      "Trang-Oul's Claws skill tab",
      'Magic Find variant text',
      'FCR conflict',
      'Mercenary conflict',
      'Blood Oath vs Engorge and Death Mark',
      'Best weapon tradeoff',
      'Two-handed weapons and Books',
      'Physical immunes and sunder',
      'Starter stat point gap',
    ])
    for (const note of endgame.notes) {
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertValidRefs(note.sources, `note ${note.title}`)
    }
    const noteByTitle = new Map(endgame.notes.map((note) => [note.title, note.text]))
    expect(noteByTitle.get('Demon cap conflict')).toMatch(/5 and 10/)
    expect(noteByTitle.get('Demon cap conflict')).toMatch(/10 and 20/)
    expect(noteByTitle.get('Demon cap conflict')).toMatch(/Newest data wins/)
    expect(noteByTitle.get('Bind Demon gates conflict')).toMatch(
      /10 hard points for Champions, 15 for Uniques and 20 for Super Uniques/,
    )
    expect(noteByTitle.get('Bind Demon gates conflict')).toMatch(/Hephasto with one point/)
    expect(noteByTitle.get('Bind Demon gates conflict')).toMatch(/four at level 20/)
    expect(noteByTitle.get('Hardcore tooltip conflict')).toMatch(/954dk0o2/)
    expect(noteByTitle.get('Hardcore tooltip conflict')).toMatch(/Blood Boil planner/)
    expect(noteByTitle.get('Hardcore tooltip conflict')).toMatch(/item 95/)
    expect(noteByTitle.get('Hardcore tooltip conflict')).toMatch(/item 75 is missing/)
    expect(noteByTitle.get('Hardcore tooltip conflict')).toMatch(/Vigilance, Stormshield and Crown of Ages/)
    expect(noteByTitle.get('No Summoner leveling guide')).toMatch(/Abyss leveling build/)
    expect(noteByTitle.get('No Summoner leveling guide')).toMatch(/respecs at 40 and again at 75/)
    expect(noteByTitle.get('No Summoner leveling guide')).toMatch(/rebind after/)
    expect(noteByTitle.get('Softcore vs Hardcore')).toMatch(/no block target/)
    expect(noteByTitle.get('Softcore vs Hardcore')).toMatch(/75% block/)
    expect(noteByTitle.get('Softcore vs Hardcore')).toMatch(/Blood Oath/)
    expect(noteByTitle.get('Softcore vs Hardcore')).toMatch(/Vigilance, Stormshield or Crown of Ages/)
    expect(noteByTitle.get('Hellfire Torch placeholder')).toMatch(/Paladin Hellfire Torch/)
    expect(noteByTitle.get('Hellfire Torch placeholder')).toMatch(/Warlock Hellfire Torch/)
    expect(noteByTitle.get("Trang-Oul's Claws skill tab")).toMatch(/non-Warlock skill tab/)
    expect(noteByTitle.get("Trang-Oul's Claws skill tab")).toMatch(/20% Faster Cast Rate/)
    expect(noteByTitle.get('Magic Find variant text')).toMatch(/copy-paste error/)
    expect(noteByTitle.get('Magic Find variant text')).toMatch(/Blood Boil/)
    expect(noteByTitle.get('Magic Find variant text')).toMatch(/Harlequin Crest/)
    expect(noteByTitle.get('FCR conflict')).toMatch(/125% FCR on Standard and 75% on Starter/)
    expect(noteByTitle.get('FCR conflict')).toMatch(/does not care about FCR/)
    expect(noteByTitle.get('FCR conflict')).toMatch(/Teleport, Blade Warp, sigils and Death Mark/)
    expect(noteByTitle.get('Mercenary conflict')).toMatch(/Might plus Infinity/)
    expect(noteByTitle.get('Mercenary conflict')).toMatch(/skipped the mercenary on players 8/)
    expect(noteByTitle.get('Blood Oath vs Engorge and Death Mark')).toMatch(
      /Engorge 10, Death Mark 8 and Blood Oath 1/,
    )
    expect(noteByTitle.get('Blood Oath vs Engorge and Death Mark')).toMatch(/Newest wins/)
    expect(noteByTitle.get('Best weapon tradeoff')).toMatch(/Mang Song's Lesson/)
    expect(noteByTitle.get('Best weapon tradeoff')).toMatch(/Obsession/)
    expect(noteByTitle.get('Two-handed weapons and Books')).toMatch(/Archon Staff with an Occult Tome/)
    expect(noteByTitle.get('Two-handed weapons and Books')).toMatch(/verify/)
    expect(noteByTitle.get('Physical immunes and sunder')).toMatch(/Amplify Damage/)
    expect(noteByTitle.get('Physical immunes and sunder')).toMatch(/Bone Break/)
    expect(noteByTitle.get('Starter stat point gap')).toMatch(/384 of 385 stat points/)
    expect(noteByTitle.get('Starter stat point gap')).toMatch(/one unspent/)
    expect(noteByTitle.get('Starter stat point gap')).toMatch(/375 on-page points/)
    expect(noteByTitle.get('Starter stat point gap')).toMatch(/32 in Strength and 343 in Vitality/)
  })

  it('resolves the endgame page sources and clean howToUse', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    const pageRefs = collectRefs(endgamePage)
    expect(pageRefs.length).toBeGreaterThan(0)
    assertValidRefs(pageRefs, 'endgame page')
    const pageUrls = endgamePage.sources.map((ref) => ref.url)
    expect(pageUrls.some((url) => url.includes('maxroll.gg'))).toBe(true)
    expect(pageUrls.some((url) => url.includes('icy-veins.com'))).toBe(true)
    expect(pageUrls.some((url) => url.includes('youtube.com'))).toBe(true)
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
