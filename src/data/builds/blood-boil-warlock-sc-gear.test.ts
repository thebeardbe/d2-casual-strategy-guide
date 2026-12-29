import { describe, expect, it } from 'vitest'
import {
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

function requireBloodBoil(): CharacterBuild {
  const build = findBuildById('blood-boil-warlock-sc')
  if (!build) throw new Error('Missing blood-boil-warlock-sc build')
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

const build = requireBloodBoil()
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const endgame = endgamePage.endgame
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const rotwRunewordIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
const d2rRunewordIds = new Set(runewordsForVersion('d2r').map((word) => word.id))

function assertRawRefs(refs: Array<{ sourceId: string; at?: number }>, context: string): void {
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
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} timestamp url ${ref.url}`).toBe(true)
    }
  }
}

function assertRunewordVersion(runewordId: string, context: string): void {
  const runeword = findRunewordById(runewordId)
  expect(runeword, `${context} runeword ${runewordId}`).toBeDefined()
  expect(runeword?.versions, `${context} runeword ${runewordId} versions`).toContain('d2r-rotw')
  expect(rotwRunewordIds.has(runewordId), `${context} ${runewordId} in d2r-rotw list`).toBe(true)
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgame.gear, ...endgame.mercenary.gear]
  return slots.find((slot) => slot.slot === slotId)?.options.find((option) => option.item === item)
}

function milestoneAt(level: number, item: string) {
  return pages[level - 1].gear.find((entry) => entry.item === item)
}

describe('blood-boil-warlock-sc quests and milestones', () => {
  it('lists the Den, Radament, Charsi, Lam Esen, Larzuk, Izual, Anya and level 75 Akara quests', () => {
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
      'late-akara-respec',
    ]
    expect(quests.map((quest) => quest.id)).toEqual(expectedIds)
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.name.trim(), `${id} name`).not.toBe('')
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      assertRawRefs(quest?.sources ?? [], `quest ${id}`)
      expect(quest?.action, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.reward, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.action, `${id} quest-log placeholder`).not.toMatch(/quest log/i)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(7)
    expect(den?.reward).toBe("+1 skill point and unlocks Akara's free respec.")
    expect(den?.action).toMatch(/Den of Evil in Act 1 Normal/)
    expect(den?.action).not.toMatch(/vendor|discount/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(18)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/Radament/)
    expect(radament?.action).toMatch(/Sewers/)
    expect(radament?.action).toMatch(/Act 2 Normal/)

    const charsi = byId.get('early-charsi-imbue')
    expect(charsi?.level).toBe(19)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/Sharkskin Belt \(20 Strength, level 25\)/)
    expect(charsi?.action).toMatch(/four potion rows/)
    expect(charsi?.action).toMatch(/Normal Charsi imbue/)
    expect(charsi?.action).not.toMatch(/Nightmare/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(lamEsen?.action).toMatch(/Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple/)
    expect(lamEsen?.action).toMatch(/put them into Vitality/)
    expect(lamEsen?.note).toBe(
      "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
    )
    expect(lamEsen?.action).not.toMatch(/Sewers/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(25)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/white Broad or Crystal Sword base, or a 2-socket Book/)
    expect(larzuk?.note).toMatch(/socketed its Book with the cube recipe/)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(31)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.action).toMatch(/Izual/)
    expect(izual?.action).toMatch(/Plains of Despair/)
    expect(izual?.action).toMatch(/Act 4 Normal/)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(29)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/Book/i)
    expect(anya?.action).toMatch(/Frozen River/)

    const akara = byId.get('late-akara-respec')
    expect(akara?.level).toBe(75)
    expect(akara?.derived).toBe(true)
    expect(akara?.reward).toBe('Free respec unlocked by Den of Evil, one per difficulty.')
    expect(akara?.action).toBe(
      "Keep Akara's free respec unused; the Demon leveling tree reaches the 78-point plan without a respec.",
    )
    expect(akara?.note).toBe('All three respec charges stay available as a safety net.')
  })

  it('gives every gear milestone a concrete requirement, stat check and valid sources', () => {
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
      expect(resolved.requirement, `${context} em-dash`).not.toContain('\u2014')
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /No single base is pinned|check the item tooltip|quest log/i,
      )
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      assertValidRefs(resolved.sources, context)
      if (resolved.runewordId) {
        assertRunewordVersion(resolved.runewordId, context)
        const word = findRunewordById(resolved.runewordId)
        if (resolved.sockets !== undefined) {
          expect(resolved.sockets, `${context} ${resolved.runewordId} sockets`).toBe(word?.sockets)
        }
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
      expect(resolved.note ?? '', `${context} em-dash`).not.toContain('\u2014')
      expect(resolved.action ?? '', `${context} em-dash`).not.toContain('\u2014')
    }
  })

  it('resolves the key leveling gear milestones with d2data requirements', () => {
    const dagger = milestoneAt(2, '+Warlock skill dagger')
    expect(dagger?.requirement).toBe(
      'Dagger base: no Strength or Dexterity requirement / level 0',
    )
    expect(dagger?.statCheck).toBe('At level 2 a Dagger has no Strength or Dexterity requirement.')

    const stealth = milestoneAt(17, 'Stealth')
    expect(stealth?.requirement).toBe(
      '2-socket Leather Armor base: 15 Str; Stealth requires level 17',
    )
    expect(stealth?.requiredStrength).toBe(15)
    expect(stealth?.sockets).toBe(2)
    expect(stealth?.statCheck).toMatch(/At level 17 your planned stats are 25 Strength and 20 Dexterity, which meets 15 Strength\./)

    const leaf = milestoneAt(19, 'Leaf')
    expect(leaf?.requirement).toBe(
      'Battle Staff base: No Str or Dex requirement; Leaf requires level 19',
    )
    expect(leaf?.note).toMatch(/Any 2-socket gray staff works/)
    expect(leaf?.note).toMatch(/\+3 Fire skills boosts both Summon Tainted and Blood Boil/)

    const ancients = milestoneAt(21, "Ancient's Pledge")
    expect(ancients?.requirement).toBe(
      "3-socket Large Shield base: 34 Str; Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(34)
    expect(ancients?.sockets).toBe(3)
    expect(ancients?.action).toBe(
      "Make Ancients' Pledge in a 3-socket Large Shield or Kite Shield and equip it when your Strength reaches 34 around level 28.",
    )

    const magefist = milestoneAt(23, 'Magefist')
    expect(magefist?.requirement).toBe('45 Str / level 23')
    expect(magefist?.requiredStrength).toBe(45)
    expect(magefist?.optional).toBe(true)
    expect(magefist?.statCheck).toMatch(
      /At level 23 your planned stats are 25 Strength and 20 Dexterity, short of 45 Strength\. Move 20 points from Vitality into Strength\./,
    )

    const lowerResist = milestoneAt(24, 'Lower resist wand')
    expect(lowerResist?.requirement).toBe(
      'Wand base: no Strength or Dexterity requirement / level 0; magic affix with Lower Resist charges',
    )
    expect(lowerResist?.statCheck).toBe(
      'At level 24 a Wand has no Strength or Dexterity requirement.',
    )

    const spirit = milestoneAt(25, 'Spirit')
    expect(spirit?.requirement).toBe(
      '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
    )
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.sockets).toBe(4)
    expect(spirit?.action).toMatch(/Make Spirit in a 4-socket Crystal Sword or Broad Sword/)

    const lore = milestoneAt(27, 'Lore')
    expect(lore?.requirement).toBe('2-socket Skull Cap base: 15 Str; Lore requires level 27')
    expect(lore?.requiredStrength).toBe(15)

    const insight = milestoneAt(27, 'Insight')
    expect(insight?.requirement).toBe(
      'Partizan base: 113 Str / 67 Dex / level 23; Insight requires level 27',
    )
    expect(insight?.requiredStrength).toBe(113)
    expect(insight?.requiredDexterity).toBe(67)
    expect(insight?.statCheck).toBe(
      'Mercenary item: the Partizan base needs 113 Strength and 67 Dexterity at level 23 on the mercenary, not on your Warlock.',
    )

    const rhyme = milestoneAt(29, 'Rhyme')
    expect(rhyme?.requirement).toBe('Compendium base: 20 Str / level 15; Rhyme requires level 29')
    expect(rhyme?.requiredStrength).toBe(20)
    expect(rhyme?.sockets).toBe(2)

    const authority = milestoneAt(33, 'Authority')
    expect(authority?.requirement).toBe(
      '3-socket Breast Plate base: 30 Str; Authority requires level 29',
    )
    expect(authority?.requiredStrength).toBe(30)
    expect(authority?.sockets).toBe(3)

    const mercHelm = milestoneAt(35, 'Bulwark, Cure, Temper or Ground')
    expect(mercHelm?.requirement).toBe(
      '3-socket helm: Mask 23 Str or Crown 55 Str / level 0; Winged Helm 115 Str / level 25; Bulwark, Cure, Temper and Ground require level 35',
    )
    expect(mercHelm?.statCheck).toMatch(/Mercenary item: a 3-socket Mask needs 23 Strength/)

    const splendor = milestoneAt(37, 'Splendor')
    expect(splendor?.requirement).toBe(
      '2-socket Book base: Compendium 20 Str / level 15; Splendor requires level 37',
    )
    expect(splendor?.requiredStrength).toBe(20)

    const smoke = milestoneAt(37, 'Smoke')
    expect(smoke?.requirement).toBe(
      '2-socket Leather Armor base: 15 Str; Smoke requires level 37',
    )
    expect(smoke?.requiredStrength).toBe(15)
    expect(smoke?.sockets).toBe(2)

    const duriel = milestoneAt(41, "Duriel's Shell")
    expect(duriel?.requirement).toBe(
      'Templar Coat base: 65 Str / level 25; unique requires level 41',
    )
    expect(duriel?.requiredStrength).toBe(65)

    const treachery = milestoneAt(43, 'Treachery')
    expect(treachery?.requirement).toBe(
      'Mage Plate base: 55 Str / level 25; Treachery requires level 43',
    )
    expect(treachery?.requiredStrength).toBe(55)
    expect(treachery?.sockets).toBe(3)

    const coven = milestoneAt(51, 'Coven')
    expect(coven?.requirement).toBe(
      '3-socket Diadem base: no Strength or Dexterity requirement / level 64; Coven requires level 51',
    )
    expect(coven?.base).toBe('3-socket Diadem')
    expect(coven?.statCheck).toMatch(/no Strength or Dexterity requirement/)
    expect(coven?.optional).toBe(true)

    const vigilance = milestoneAt(53, 'Vigilance')
    expect(vigilance?.requirement).toBe(
      'Codex base: 18 Str / level 12; Vigilance requires level 53',
    )
    expect(vigilance?.base).toBe('Codex')
    expect(vigilance?.note).toMatch(/2-socket Codex/)
    expect(vigilance?.requiredStrength).toBe(18)

    const entropy = milestoneAt(54, 'Entropy Locket')
    expect(entropy?.requirement).toBe(
      'Amulet: no Strength or Dexterity requirement; unique requires level 54',
    )

    const secrets = milestoneAt(57, "Horazon's Secrets")
    expect(secrets?.requirement).toBe(
      'Occult Codex base: 91 Str / level 50; set item requires level 57',
    )
    expect(secrets?.requiredStrength).toBe(91)

    const fortitude = milestoneAt(59, 'Fortitude')
    expect(fortitude?.requirement).toBe(
      'Archon Plate base: 103 Str / level 63; Fortitude requires level 59',
    )
    expect(fortitude?.requiredStrength).toBe(103)
    expect(fortitude?.sockets).toBe(4)

    const harlequin = milestoneAt(62, 'Harlequin Crest')
    expect(harlequin?.requirement).toBe('50 Str / level 62')
    expect(harlequin?.requiredStrength).toBe(50)

    const countenance = milestoneAt(62, "Horazon's Countenance")
    expect(countenance?.requirement).toBe(
      'Demonhead base: 102 Str / level 55; set item requires level 62',
    )
    expect(countenance?.requiredStrength).toBe(102)
    expect(countenance?.optional).toBe(true)

    const enigma = milestoneAt(65, 'Enigma')
    expect(enigma?.requirement).toBe(
      'Mage Plate base: 55 Str / level 25; Enigma requires level 65',
    )
    expect(enigma?.requiredStrength).toBe(55)
    expect(enigma?.sockets).toBe(3)

    const boots = milestoneAt(67, "Wraithstep or Horazon's Legacy")
    expect(boots?.requirement).toBe(
      'Mirrored Boots base: 163 Str / level 60; unique or set requires level 67',
    )
    expect(boots?.requiredStrength).toBe(163)
    expect(boots?.optional).toBe(true)

    const maras = milestoneAt(67, "Mara's Kaleidoscope")
    expect(maras?.requirement).toBe('level 67')

    const voidWeapon = milestoneAt(69, 'Void')
    expect(voidWeapon?.requirement).toBe(
      'Kriss base: 45 Dex / level 0; Void requires level 69',
    )
    expect(voidWeapon?.requiredDexterity).toBe(45)
    expect(voidWeapon?.sockets).toBe(3)
    expect(voidWeapon?.optional).toBe(true)

    const obsession = milestoneAt(69, 'Obsession')
    expect(obsession?.requirement).toBe(
      'Archon Staff base: 34 Str / level 66; Obsession requires level 69',
    )
    expect(obsession?.requiredStrength).toBe(34)
    expect(obsession?.sockets).toBe(6)

    const gheedsWager = milestoneAt(71, "Gheed's Wager")
    expect(gheedsWager?.requirement).toBe(
      'Troll Belt base: 151 Str / level 62; unique requires level 71',
    )
    expect(gheedsWager?.requiredStrength).toBe(151)
    expect(gheedsWager?.note).toMatch(/out of reach for a 48 Strength Softcore build/)

    const arsTor = milestoneAt(73, "Ars Tor'Baalos")
    expect(arsTor?.requirement).toBe(
      'Blasphemous Compendium base: 95 Str / level 60; unique requires level 73',
    )
    expect(arsTor?.requiredStrength).toBe(95)

    const sunder = milestoneAt(75, 'Crafted Flame Rift (fire sunder)')
    expect(sunder?.requirement).toBe(
      'Charm: no Strength or Dexterity requirement; fire sunder unique requires level 75',
    )
    expect(sunder?.note).toMatch(/Monster fire immunity is sundered to 95%/)

    const torches = milestoneAt(75, 'Hellfire Torch and Annihilus')
    expect(torches?.requirement).toBe(
      'Charms: no Strength or Dexterity requirement; Hellfire Torch requires level 75 and Annihilus requires level 70',
    )
  })

  it('keeps shops, farms and level notes clean and sourced', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    for (const shop of build.milestones.shops) {
      expect(shop.id.trim(), 'shop id').not.toBe('')
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.fromLevel).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      assertRawRefs(shop.sources, `shop ${shop.id}`)
      expect(shop.what, `${shop.id} em-dash`).not.toContain('\u2014')
      expect(shop.note ?? '', `${shop.id} em-dash`).not.toContain('\u2014')
    }
    expect(build.milestones.shops.map((shop) => shop.id)).toEqual([
      'early-akara-charsi',
      'early-charsi-imbue',
      'early-farah-shield',
      'early-ormus-teleport',
      'early-anya-book',
      'mid-farah-normal-bases',
      'mid-nightmare-vendors',
      'mid-hell-vendors',
    ])

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertRawRefs(farm.sources, `farm ${farm.id}`)
      expect(farm.why, `${farm.id} em-dash`).not.toContain('\u2014')
    }
    const farmIds = build.milestones.farms.map((farm) => farm.id)
    expect(new Set(farmIds).size, 'unique farm ids').toBe(farmIds.length)
    const farmNames = build.milestones.farms.map((farm) => farm.name)
    for (const expectedName of [
      'The Countess and Forgotten Tower',
      'Rakanishu and Stony Field',
      'The Countess (Forgotten Tower)',
      'Maggot Lair',
      'Lower Kurast super chests',
      'Frozen Tundra and Eldritch',
      'Andariel',
      'Mephisto',
    ]) {
      expect(farmNames, `farm ${expectedName}`).toContain(expectedName)
    }

    expect(build.milestones.notes.length).toBeGreaterThan(0)
    for (const note of build.milestones.notes) {
      expect(note.level, `${note.title} level`).toBeGreaterThanOrEqual(1)
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertRawRefs(note.sources, `note ${note.title}`)
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
    }
    const noteTitles = build.milestones.notes.map((note) => note.title)
    for (const title of [
      'Miasma Bolt from the start',
      '25 Strength belt',
      'Summon Tainted damage snapshots',
      'Stealth then Leaf are the first spikes',
      'Blood Boil without Engorge',
      'Engorge unlocks the loop',
      'Normal Lam Esen points go into Vitality',
      'Baal waves and Decrepify',
      'Demonic Mastery demon cap',
      'Tainted are the boss killers',
      'Synergies use hard points',
      'FCR and Blood Boil',
      'Hell fire immunes and sunder',
      'Pure Blood Boil alternative',
      'Level 75 and the Endgame page',
    ]) {
      expect(noteTitles, `level note ${title}`).toContain(title)
    }
    const noteByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))
    expect(noteByTitle.get('Synergies use hard points')?.text).toBe(
      'Blood Boil synergies scale with hard points in Engorge and Blood Oath only; +skills still raise the base skill and the demon passives.',
    )
    expect(noteByTitle.get('Level 75 and the Endgame page')?.text).toMatch(/78 skill points spent and 375 stat points/)
    expect(noteByTitle.get('Level 75 and the Endgame page')?.text).toMatch(/8 Nightmare and Hell quest skill points/)

    const strings = collectStrings({
      milestones: build.milestones,
      endgame,
    })
    for (const value of strings) {
      expect(value, `em-dash in ${JSON.stringify(value)}`).not.toContain('\u2014')
      expect(value, `quest-log placeholder in ${JSON.stringify(value)}`).not.toMatch(/quest log/i)
      expect(value, `tooltip placeholder in ${JSON.stringify(value)}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(value, `curated runeword wording in ${JSON.stringify(value)}`).not.toMatch(
        /curated runeword list/i,
      )
    }
  })
})

describe('blood-boil-warlock-sc endgame gear and plan', () => {
  it('completes every player gear slot with budget, mid and best options and numeric requirements', () => {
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
    expect(endgame.gear.map((slot) => slot.label)).toEqual([
      'Weapon',
      'Book or shield',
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
    for (const slot of endgame.gear) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      expect(tiers, `${slot.slot} tiers`).toEqual(new Set(['budget', 'mid', 'best']))
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.tier} ${option.item}`
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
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
        expect(option.requirement, `${context} em-dash`).not.toContain('\u2014')
        expect(option.why, `${context} em-dash`).not.toContain('\u2014')
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        assertValidRefs(option.sources, context)
        if (option.runewordId) {
          assertRunewordVersion(option.runewordId, context)
          const word = findRunewordById(option.runewordId)
          if (option.sockets !== undefined) {
            expect(option.sockets, `${context} ${option.runewordId} sockets`).toBe(word?.sockets)
          }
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

  it('resolves the key endgame player gear requirements', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      tier: 'budget',
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      runewordId: 'spirit',
      sockets: 4,
    })
    expect(endgameOption('weapon', 'Leaf')).toMatchObject({
      tier: 'budget',
      base: '2-socket Battle Staff',
      requirement:
        'Battle Staff base: no Strength or Dexterity requirement / level 0; Leaf requires level 19',
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      tier: 'mid',
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
      runewordId: 'heart-of-the-oak',
    })
    expect(endgameOption('weapon', "Mang Song's Lesson")).toMatchObject({
      tier: 'best',
      requirement: 'Archon Staff base: 34 Str / level 66; unique requires level 82',
      requiredStrength: 34,
    })
    expect(endgameOption('weapon', 'Obsession')).toMatchObject({
      tier: 'best',
      requirement: 'Archon Staff base: 34 Str / level 66; Obsession requires level 69',
      requiredStrength: 34,
      runewordId: 'obsession',
      sockets: 6,
    })
    expect(endgameOption('weapon', 'Void')).toMatchObject({
      tier: 'best',
      requirement: 'Kriss base: 45 Dex / level 0; Void requires level 69',
      requiredDexterity: 45,
      runewordId: 'void',
      sockets: 3,
    })

    expect(endgameOption('offhand', "Ancient's Pledge")?.requirement).toMatch(
      /3-socket Kite Shield base: 47 Str; Ancients?'? Pledge requires level 21/,
    )
    expect(endgameOption('offhand', "Ancient's Pledge")?.requiredStrength).toBe(47)
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      requirement: 'Compendium base: 20 Str / level 15; Rhyme requires level 29',
      requiredStrength: 20,
      runewordId: 'rhyme',
      sockets: 2,
    })
    expect(endgameOption('offhand', 'Splendor')).toMatchObject({
      requirement: 'Compendium base: 20 Str / level 15; Splendor requires level 37',
      requiredStrength: 20,
    })
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: 'Grim Shield base: 58 Str / level 25; unique requires level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('offhand', 'Vigilance')).toMatchObject({
      requirement: 'Codex base: 18 Str / level 12; Vigilance requires level 53',
      requiredStrength: 18,
      runewordId: 'vigilance',
      sockets: 2,
    })
    expect(endgameOption('offhand', "Horazon's Secrets")).toMatchObject({
      requirement: 'Occult Codex base: 91 Str / level 50; set item requires level 57',
      requiredStrength: 91,
    })
    expect(endgameOption('offhand', "Ars Tor'Baalos")).toMatchObject({
      tier: 'best',
      requirement: 'Blasphemous Compendium base: 95 Str / level 60; unique requires level 73',
      requiredStrength: 95,
    })
    expect(endgameOption('offhand', "Ars Dul'Mephistos")).toMatchObject({
      tier: 'best',
      requirement: 'Occult Tome base: 82 Str / level 49; unique requires level 78',
      requiredStrength: 82,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      requirement: '2-socket Skull Cap base: 15 Str; Lore requires level 27',
      requiredStrength: 15,
      runewordId: 'lore',
      sockets: 2,
    })
    expect(endgameOption('helm', 'Peasant Crown')).toMatchObject({
      requirement: 'War Hat base: 20 Str / level 22; unique requires level 28',
      requiredStrength: 20,
    })
    expect(endgameOption('helm', 'Coven')).toMatchObject({
      requirement:
        '3-socket Diadem base: no Strength or Dexterity requirement / level 64; Coven requires level 51',
      runewordId: 'coven',
      sockets: 3,
    })
    expect(endgameOption('helm', "Hellwarden's Will")).toMatchObject({
      requirement: 'Death Mask base: 55 Str / level 25; unique requires level 50',
      requiredStrength: 55,
    })
    expect(endgameOption('helm', "Horazon's Countenance")).toMatchObject({
      requirement: 'Demonhead base: 102 Str / level 55; set item requires level 62',
      requiredStrength: 102,
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      tier: 'best',
      requirement: 'Shako base: 50 Str / level 43; unique requires level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Rare Diadem with skills and FCR')).toMatchObject({
      requirement:
        'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes require level 64',
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: 'Corona base: 174 Str / level 66; unique requires level 82',
      requiredStrength: 174,
    })

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      tier: 'budget',
      requirement: '2-socket Leather Armor base: 15 Str; Stealth requires level 17',
      requiredStrength: 15,
      runewordId: 'stealth',
      sockets: 2,
    })
    expect(endgameOption('body', 'Smoke')).toMatchObject({
      requirement: '2-socket Leather Armor base: 15 Str; Smoke requires level 37',
      requiredStrength: 15,
    })
    expect(endgameOption('body', 'Authority')).toMatchObject({
      requirement: '3-socket Breast Plate base: 30 Str; Authority requires level 29',
      requiredStrength: 30,
      runewordId: 'authority',
      sockets: 3,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      tier: 'best',
      requirement: 'Mage Plate base: 55 Str / level 25; Enigma requires level 65',
      requiredStrength: 55,
      runewordId: 'enigma',
      sockets: 3,
    })
    expect(endgameOption('body', 'Chains of Honor')).toMatchObject({
      requirement: 'Archon Plate base: 103 Str / level 63; Chains of Honor requires level 63',
      requiredStrength: 103,
      runewordId: 'chains-of-honor',
      sockets: 4,
    })
    expect(endgameOption('body', "Tal Rasha's Guardianship")).toMatchObject({
      requirement: 'Lacquered Plate base: 208 Str / level 62; set item requires level 71',
      requiredStrength: 208,
    })

    expect(endgameOption('gloves', 'Chance Guards')).toMatchObject({
      requirement: 'Chain Gloves base: 25 Str / level 0; unique requires level 15',
      requiredStrength: 25,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: 'Heavy Bracers base: 58 Str / level 25; set item requires level 45',
      requiredStrength: 58,
    })
    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      tier: 'best',
      requirement: 'Light Gauntlets base: 45 Str / level 0; unique requires level 23',
      requiredStrength: 45,
    })

    expect(endgameOption('belt', 'Caster crafted belt')).toMatchObject({
      requirement: 'Sharkskin Belt base: 20 Str / level 25; crafted caster belt',
      requiredStrength: 20,
    })
    expect(endgameOption('belt', "Bane's Authority")).toMatchObject({
      requirement:
        'Light Belt base: no Strength or Dexterity requirement / level 0; set item requires level 8',
    })
    expect(endgameOption('belt', 'Gheed\'s Wager')).toMatchObject({
      requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71',
      requiredStrength: 151,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      tier: 'best',
      requirement: 'Spiderweb Sash base: 50 Str / level 46; unique requires level 80',
      requiredStrength: 50,
    })

    expect(endgameOption('boots', 'Waterwalk')).toMatchObject({
      requirement: 'Sharkskin Boots base: 47 Str / level 25; unique requires level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', 'Wraithstep')).toMatchObject({
      tier: 'best',
      requirement: 'Mirrored Boots base: 163 Str / level 60; unique requires level 67',
      requiredStrength: 163,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: 'Battle Boots base: 95 Str / level 25; unique requires level 42',
      requiredStrength: 95,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      tier: 'best',
      requirement: 'level 67',
    })
    expect(endgameOption('ring', 'Opalvein')).toMatchObject({
      tier: 'best',
      requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50',
    })
    expect(endgameOption('ring', 'Stone of Jordan')).toMatchObject({
      tier: 'best',
      requirement: 'level 29',
    })
    expect(endgameOption('charms', 'Crafted Flame Rift (fire sunder)')).toMatchObject({
      tier: 'best',
      requirement:
        'Charm: no Strength or Dexterity requirement; fire sunder unique requires level 75',
    })
    expect(endgameOption('charms', 'Hellfire Torch')).toMatchObject({
      requirement: 'level 75',
    })
    expect(endgameOption('charms', 'Annihilus')).toMatchObject({
      requirement: 'level 70',
    })

    expect(endgameOption('weapon-swap', 'Lower resist wand')).toMatchObject({
      tier: 'budget',
      requirement:
        'Wand base: no Strength or Dexterity requirement / level 0; magic affix with Lower Resist charges',
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      tier: 'mid',
      requirement: 'Crystal Sword base: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
      runewordId: 'call-to-arms',
      sockets: 5,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch')).toMatchObject({
      tier: 'best',
      requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
      runewordId: 'spirit',
      sockets: 4,
    })
  })

  it('completes the mercenary plan, breakpoints, farming spots and notes', () => {
    expect(endgame.mercenary.choice).toBe('Act 2 Desert Mercenary with Might aura.')
    expect(endgame.mercenary.note).toMatch(
      /Might adds physical damage to help with fire immunes and bosses, and Infinity raises fire damage output and adds Crushing Blow\./,
    )
    expect(endgame.mercenary.note).toMatch(
      /Starter gear is Insight, Treachery and Bulwark; endgame is Infinity, Fortitude and Andariel's Visage with a Ral rune\./,
    )
    expect(endgame.mercenary.differenceNote).toMatch(
      /Maxroll runs Might with Infinity, Fortitude and Andariel's Visage; Icy Veins accepts Might or Holy Freeze; the playthrough used Prayer in Normal, Might in Nightmare and Holy Freeze for Hell Ancients\./,
    )
    expect(endgame.mercenary.differenceNote).toMatch(
      /Might is the default and Holy Freeze is the safety swap\./,
    )
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    assertRawRefs(endgame.mercenary.sources, 'mercenary')
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    expect(endgame.mercenary.gear.map((slot) => slot.label)).toEqual([
      'Mercenary weapon',
      'Mercenary armor',
      'Mercenary helmet',
    ])
    for (const slot of endgame.mercenary.gear) {
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      expect(tiers, `${slot.slot} tiers`).toEqual(new Set(['budget', 'mid', 'best']))
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.tier} ${option.item}`
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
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
        expect(option.requirement, `${context} em-dash`).not.toContain('\u2014')
        expect(option.why, `${context} em-dash`).not.toContain('\u2014')
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        assertValidRefs(option.sources, context)
        if (option.runewordId) {
          assertRunewordVersion(option.runewordId, context)
          const word = findRunewordById(option.runewordId)
          if (option.sockets !== undefined) {
            expect(option.sockets, `${context} ${option.runewordId} sockets`).toBe(word?.sockets)
          }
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

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      tier: 'budget',
      requirement: 'Partizan base: 113 Str / 67 Dex / level 23; Insight requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
      runewordId: 'insight',
      sockets: 4,
    })
    expect(endgameOption('merc-weapon', 'Insight (Cryptic Axe)')).toMatchObject({
      tier: 'mid',
      requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Insight requires level 27',
      requiredStrength: 165,
      requiredDexterity: 103,
    })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      tier: 'mid',
      requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
      runewordId: 'obedience',
      sockets: 5,
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      tier: 'best',
      requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Infinity requires level 63',
      requiredStrength: 165,
      requiredDexterity: 103,
      runewordId: 'infinity',
      sockets: 4,
    })
    expect(endgameOption('merc-armor', 'Treachery')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      tier: 'best',
      requirement: 'Archon Plate base: 103 Str / level 63; Fortitude requires level 59',
      requiredStrength: 103,
    })
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      tier: 'budget',
      requirement: '3-socket Crown base: 55 Str; Bulwark requires level 35',
      requiredStrength: 55,
      runewordId: 'bulwark',
      sockets: 3,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      tier: 'best',
      requirement: 'Demonhead base: 102 Str / level 55; unique requires level 83',
      requiredStrength: 102,
    })

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Increased Attack Speed (IAS)',
    ])
    const breakpointByName = new Map(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    const fcr = breakpointByName.get('Faster Cast Rate (FCR)')
    expect(fcr?.target).toBe(
      '75% floor and 125% target on the Standard setup; 100% on the Starter and Magic Find setups.',
    )
    expect(fcr?.note).toContain('0, 9, 18, 30, 48, 75 and 125%')
    expect(fcr?.note).toContain('15 down to 9 frames')
    expect(fcr?.note).toMatch(/Blood Boil has no cast delay and is sped up by FCR/)
    expect(fcr?.note).toMatch(/FCR never changes internal cooldowns/)
    const fhr = breakpointByName.get('Faster Hit Recovery (FHR)')
    expect(fhr?.target).toBe('At least 26% Faster Hit Recovery.')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56, 86 and 152%')
    expect(fhr?.note).toContain('13 down to 5 frames')
    expect(fhr?.note).toMatch(/Spirit, rare boots, a crafted belt and the sunder charm carry the stat/)
    const fbr = breakpointByName.get('Faster Block Rate (FBR)')
    expect(fbr?.target).toBe(
      'No Softcore target; 32% to 52% FBR only matters on Hardcore with a block setup.',
    )
    expect(fbr?.note).toContain('0, 6, 13, 20, 32, 52, 86 and 174%')
    expect(fbr?.note).toMatch(/Softcore has no block plan, so Dexterity stays at base 20/)
    const ias = breakpointByName.get('Increased Attack Speed (IAS)')
    expect(ias?.target).toBe(
      'No player target; IAS only matters on the mercenary and the Tainted demons.',
    )
    expect(ias?.note).toMatch(/The player has no IAS-based attack in this build/)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.note, `${breakpoint.name} em-dash`).not.toContain('\u2014')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      assertRawRefs(breakpoint.sources, `breakpoint ${breakpoint.name}`)
    }

    expect(endgame.farmingSpots).toHaveLength(17)
    expect(endgame.farmingSpots.map((farm) => farm.id)).toEqual([
      'endgame-mausoleum',
      'endgame-andariel',
      'endgame-cows',
      'endgame-stony-tombs',
      'endgame-maggot-lair',
      'endgame-summoner',
      'endgame-lower-kurast',
      'endgame-mephisto',
      'endgame-eldritch',
      'endgame-shenk',
      'endgame-pindleskin',
      'endgame-ancient-tunnels',
      'endgame-arcane-sanctuary',
      'endgame-diablo',
      'endgame-nihlathak',
      'endgame-icy-cellar',
      'endgame-worldstone',
    ])
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty).toBe('hell')
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      expect(farm.act).toBeGreaterThanOrEqual(1)
      expect(farm.act).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertRawRefs(farm.sources, `farm ${farm.id}`)
      expect(farm.why, `${farm.id} em-dash`).not.toContain('\u2014')
    }
    expect(endgame.farmingSpots.filter((farm) => farm.starter === true)).toHaveLength(11)
    expect(endgame.farmingSpots.some((farm) => farm.starter !== true)).toBe(true)
    const farmNames = endgame.farmingSpots.map((farm) => farm.name)
    for (const expectedName of [
      'Mausoleum',
      'Andariel',
      'The Secret Cow Level',
      'Stony Tombs',
      'Maggot Lair',
      'The Summoner',
      'Lower Kurast',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Ancient Tunnels',
      'Arcane Sanctuary',
      'Diablo',
      'Nihlathak',
      'Icy Cellar',
      'Worldstone Keep and Throne of Destruction',
    ]) {
      expect(farmNames, `farm spot ${expectedName}`).toContain(expectedName)
    }

    expect(endgame.notes.map((note) => note.title)).toEqual([
      'No Blood Boil leveling guide',
      'Demonic Mastery cap conflict',
      'Bind Demon and Sigil conflict',
      'Blood Oath level conflict',
      'Weapon conflict',
      'Mercenary aura conflict',
      'FCR target conflict',
      'Bound demon conflict',
      'Fortitude required level',
      'Fire sunder naming',
      'Flickering Flame and demon fireballs',
      'Pure Blood Boil alternative',
      'Starter stat point gap',
      'Hardcore differences',
      'Playthrough final tree',
    ])
    const noteByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    expect(noteByTitle.get('Blood Oath level conflict')?.text).toMatch(
      /Maxroll Standard ends at 16 Blood Oath, Icy Veins at 20 and the playthrough at 1\./,
    )
    expect(noteByTitle.get('Weapon conflict')?.text).toMatch(
      /Maxroll Standard best is Mang Song's Lesson with Obsession or Heart of the Oak as cheaper options, and Icy Veins best is Obsession or Mang Song's Lesson\./,
    )
    expect(noteByTitle.get('Mercenary aura conflict')?.text).toMatch(
      /Maxroll wants Might with Infinity, Fortitude and Andariel's Visage, while Icy Veins accepts Might or Holy Freeze and the playthrough used Prayer in Normal, Might in Nightmare and Holy Freeze for Hell Ancients\./,
    )
    expect(noteByTitle.get('FCR target conflict')?.text).toMatch(
      /Maxroll wants 75% minimum and 125% on Standard, while Icy Veins prints the ladder with no target and the playthrough simply keeps FCR items\./,
    )
    expect(noteByTitle.get('Bound demon conflict')?.text).toMatch(
      /aim for the Cursed plus Fanaticism roll and treat Conviction as the demon's innate aura\./,
    )
    expect(noteByTitle.get('Fortitude required level')?.text).toMatch(
      /The rune-level rule gives Fortitude level 59 because Lo requires level 59, while Maxroll's runeword page prints 47 next to a stat line\. Use level 59\./,
    )
    expect(noteByTitle.get('Fire sunder naming')?.text).toMatch(
      /Maxroll Standard uses Crafted Flame Rift \(unique 433, level 75\), and Icy Veins calls it Renewed Flame Rift\./,
    )
    expect(noteByTitle.get('Flickering Flame and demon fireballs')?.text).toMatch(
      /Flickering Flame and -% enemy fire resistance affect Blood Boil but not the Tainted's fireballs, while sunder charms do work for the Tainted\./,
    )
    expect(noteByTitle.get('Pure Blood Boil alternative')?.text).toMatch(
      /Summoning the third Tainted removes the Consume buff, so treat this as an optional variant rather than the core plan\./,
    )
    expect(noteByTitle.get('Starter stat point gap')?.text).toMatch(
      /The Maxroll Starter planner spends 384 of 385 stat points and leaves one unspent, with 32 hard Strength and 353 Vitality\./,
    )
    expect(noteByTitle.get('Hardcore differences')?.text).toMatch(
      /Softcore keeps 48 Strength, base Dexterity and no block plan\. Hardcore allocates Dexterity for 50 to 75% block with Ars Tor'Baalos, swaps Vigilance or Stormshield and Crown of Ages, and needs 95 to 174 Strength\./,
    )
    for (const note of endgame.notes) {
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertRawRefs(note.sources, `note ${note.title}`)
    }
  })
})

describe('blood-boil-warlock-sc gear guide config and runewords', () => {
  it('configures priorities, keep bullets and sources that resolve on every page', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which daggers, staves, Books and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+ to all skills, Warlock skills and Demon skills',
      '+Fire skill levels',
      'Faster Cast Rate to 75% and later 125%',
      '+% Fire Skill Damage and -% Enemy Fire Resistance',
      'All Resistances, capped before Hell',
      'Life and Vitality',
      'Strength and Dexterity for gear only',
      'Faster Hit Recovery toward 26%',
      'A Book or shield in the off-hand',
      'Mana per kill, mana regen and Insight',
      'Fire sunder plus -% enemy fire resistance at 75',
      'Magic Find only after the FCR floor and resistances',
      'Cheap runewords first while leveling',
    ])
    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      assertRawRefs(priority.sources, `priority ${priority.name}`)
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
    }
    expect(guide.priorities.some((priority) => priority.derived === true)).toBe(true)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `placeholder in keep line ${line}`).not.toMatch(
        /check the item tooltip|quest log|curated runeword list/i,
      )
    }
    assertRawRefs(guide.keepSources, 'keep')

    const priorityText = guide.priorities.map((item) => `${item.name} ${item.why}`).join(' ')
    expect(priorityText).toMatch(/Skill ranks lift Blood Boil, Summon Tainted and every demon passive at once/)
    expect(priorityText).toMatch(/Leaf gives \+3 Fire skills early and Flickering Flame gives \+3 later/)
    expect(priorityText).toMatch(/Blood Boil has no cast delay and scales with FCR/)
    expect(priorityText).toMatch(/Both stats scale Blood Boil, but they do not scale the Tainted's fireballs/)
    expect(priorityText).toMatch(/Cap fire, lightning and cold at 75% before Hell/)
    expect(priorityText).toMatch(/The run ended near 1,500 life at level 74/)
    expect(priorityText).toMatch(/Raise only enough Strength for bases and Dexterity for a Kriss/)
    expect(priorityText).toMatch(/Aim for at least 26% FHR/)
    expect(priorityText).toMatch(/Books are the Warlock class item, work with a two-handed weapon and roll Warlock skills/)
    expect(priorityText).toMatch(/Crafted Flame Rift sunders fire immunes at level 75/)
    expect(priorityText).toMatch(/Keep 75% FCR and capped resistances before adding magic find/)
    expect(priorityText).toMatch(/Stealth, Leaf, Spirit, Lore, Ancients' Pledge, Authority and Rhyme carry the whole run/)

    const keepText = guide.keep.join(' ')
    expect(keepText).toMatch(
      /Swords for Spirit: Crystal Sword 43 Strength, Broad Sword 48 Strength and Long Sword 55 Strength and 39 Dexterity\./,
    )
    expect(keepText).toMatch(/Staves for Leaf and Obsession: any 2-socket gray staff for Leaf/)
    expect(keepText).toMatch(/Daggers: always check your daggers, because white and magic daggers roll Warlock skills from level 1\./)
    expect(keepText).toMatch(/Books and grimoires: any white 2-socket Book for Rhyme or Splendor/)
    expect(keepText).toMatch(/Shields before the Book: 3-socket white Kite Shield 47 Strength or Large Shield 34 Strength/)
    expect(keepText).toMatch(/Helm bases: 2-socket white Skull Cap 15 Strength or any 2-socket helm for Lore/)
    expect(keepText).toMatch(/Body armor bases: 2-socket white or gray Leather Armor 15 Strength for Stealth/)
    expect(keepText).toMatch(/Polearms for the mercenary: 4-socket Partizan 113 Strength and 67 Dexterity at level 23 for early Insight/)
    expect(keepText).toMatch(/Runes to keep: Tal and Eth for Stealth; Tir and Ral for Leaf/)
    expect(keepText).toMatch(/Thul, Zod and Ist for Void/)
    expect(keepText).toMatch(/Jah, Ith and Ber for Enigma/)
    expect(keepText).toMatch(/Gems and crafting: save a Perfect Amethyst for caster crafts\./)
    expect(keepText).toMatch(/Charms: Demon skiller grand charms, life and resistance small charms/)
    expect(keepText).toMatch(/Jewelry keeps: 10% FCR rings with resistances and life/)
    expect(keepText).toMatch(/Set items to watch for: Bane's Garments at level 8/)
    expect(keepText).toMatch(/Horazon's Splendor \(Hold level 48, Dominion level 55, Secrets level 57, Countenance level 62, Legacy level 67\)/)
    expect(keepText).toMatch(/Mercenary gear keeps: any 3-socket helm base for Bulwark, Cure, Temper or Ground/)

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(
      guide.priorities.map((priority) => priority.name),
    )
    for (const priority of resolved.gearGuide.priorities) {
      assertValidRefs(priority.sources, `resolved priority ${priority.name}`)
    }
    assertValidRefs(resolved.gearGuide.keepSources, 'resolved keep')
    expect(resolved.scepters).toEqual(guide.keep)
    assertValidRefs(resolved.scepterSources, 'resolved scepters')

    for (const page of [pages[0], pages[24], pages[39], pages[74]]) {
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
    const endgameKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(endgameKeys.has(refKey(ref)), `endgame guide source ${refKey(ref)}`).toBe(true)
    }

    const guideStrings = collectStrings({
      gearGuide: guide,
      gearPriorities: build.gearPriorities,
      scepters: build.scepters,
      scepterSources: build.scepterSources,
    })
    for (const value of guideStrings) {
      expect(value, `em-dash in ${JSON.stringify(value)}`).not.toContain('\u2014')
      expect(value, `placeholder in ${JSON.stringify(value)}`).not.toMatch(
        /quest log|check the item tooltip|curated runeword list/i,
      )
    }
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
    for (const entry of ids) {
      const word = findRunewordById(entry.id)
      expect(word, `runeword ${entry.id} exists`).toBeDefined()
      expect(word?.versions, `${entry.id} supports d2r-rotw`).toContain('d2r-rotw')
      expect(rotwRunewordIds.has(entry.id), `${entry.id} in d2r-rotw list`).toBe(true)
      if (entry.sockets !== undefined) {
        expect(word?.sockets, `${entry.id} socket count`).toBe(entry.sockets)
      }
    }
    expect(ids.some((entry) => entry.id === 'authority')).toBe(true)
    expect(rotwRunewordIds.has('authority')).toBe(true)
    expect(d2rRunewordIds.has('authority')).toBe(false)
    expect(ids.some((entry) => entry.id === 'void')).toBe(true)
    expect(rotwRunewordIds.has('void')).toBe(true)
    expect(d2rRunewordIds.has('void')).toBe(false)
    expect(ids.some((entry) => entry.id === 'obsession')).toBe(true)
    expect(ids.some((entry) => entry.id === 'spirit')).toBe(true)
    expect(ids.some((entry) => entry.id === 'enigma')).toBe(true)
  })

  it('keeps the gear guide sources resolvable on the level and endgame pages', () => {
    const allRefs = collectRefs({
      start: pages[0],
      lamEsen: pages[24],
      level75: pages[74],
      endgame: endgamePage,
    })
    expect(allRefs.length).toBeGreaterThan(0)
    assertValidRefs(allRefs, 'gear guide pages')
  })
})
