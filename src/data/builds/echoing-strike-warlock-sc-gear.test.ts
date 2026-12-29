import { describe, expect, it } from 'vitest'
import {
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

function requireEchoingStrike(): CharacterBuild {
  const build = findBuildById('echoing-strike-warlock-sc')
  if (!build) throw new Error('Missing echoing-strike-warlock-sc build')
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

const build = requireEchoingStrike()
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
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
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} timestamp url ${ref.url}`).toBe(true)
    }
  }
}

function assertRunewordVersion(runewordId: string, context: string): void {
  const runeword = findRunewordById(runewordId)
  expect(runeword, `${context} runeword ${runewordId}`).toBeDefined()
  expect(runeword?.versions, `${context} runeword ${runewordId} versions`).toContain('d2r-rotw')
}

describe('echoing-strike-warlock-sc quests and milestones', () => {
  it('lists the Den, Radament, Lam Esen, Charsi, Larzuk, Izual, Anya, Akara and Hellforge rewards', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedIds = [
      'early-den-of-evil',
      'early-radament',
      'early-lam-esen',
      'early-charsi-imbue',
      'early-larzuk-socket',
      'early-izual',
      'early-anya',
      'mid-akara-respec',
      'mid-hellforge',
    ]
    expect(quests.map((quest) => quest.id)).toEqual(expectedIds)
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      assertRawRefs(quest?.sources ?? [], `quest ${id}`)
      expect(quest?.action, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.reward, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.action, `${id} quest-log placeholder`).not.toMatch(/quest log/i)
    }

    const den = byId.get('early-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)
    expect(den?.action).not.toMatch(/vendor|discount/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/)
    expect(`${radament?.action}`).toMatch(/Sewers/)

    const lamEsen = byId.get('early-lam-esen')
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Alkor/)
    expect(`${lamEsen?.action}`).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(`${lamEsen?.action}`).toMatch(/put them into Strength/)
    expect(`${lamEsen?.action}`).toMatch(/return it to Alkor for 5 stat points/)
    expect(`${lamEsen?.action}`).not.toMatch(/Kurast Sewers|Sewers/i)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/Maul, Poleaxe or Partizan/)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/4-socket polearm for Insight or a 4-socket sword for Spirit/)

    const izual = byId.get('early-izual')
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/)
    expect(`${izual?.action}`).toMatch(/Plains of Despair/)

    const anya = byId.get('early-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/Book/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(40)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/level 40/)
    expect(`${akara?.action}`).toMatch(/physical Echoing Strike tree/)
    expect(`${akara?.note}`).toContain('43 points')
    expect(`${akara?.note}`).toMatch(/Nightmare and Hell quest skill points are saved for the Endgame page/)

    const hellforge = byId.get('mid-hellforge')
    expect(hellforge?.level).toBe(54)
    expect(`${hellforge?.reward}`).toMatch(/rune/i)
    expect(`${hellforge?.reward}`).toMatch(/Perfect Gem/)
    expect(`${hellforge?.action}`).toMatch(/Act 4 Nightmare/)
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
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      assertValidRefs(resolved.sources, context)
      if (resolved.runewordId) {
        assertRunewordVersion(resolved.runewordId, context)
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
      expect(resolved.requirement, `${context} em-dash`).not.toContain('\u2014')
      expect(resolved.note ?? '', `${context} em-dash`).not.toContain('\u2014')
    }
  })

  it('resolves the key Echoing Strike gear milestones with d2data requirements', () => {
    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.requirement).toBe(
      '2-socket Hard Leather Armor base: 20 Str; Stealth requires level 17',
    )
    expect(stealth?.requiredStrength).toBe(20)
    expect(stealth?.statCheck).toContain('At level 17')
    expect(stealth?.statCheck).toContain('which meets 20 Strength')

    const level21 = pages[20]
    const ancients = level21.gear.find((item) => item.item === "Ancients' Pledge")
    expect(ancients?.requirement).toBe(
      "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(47)
    expect(ancients?.statCheck).toContain('At level 21')

    const level23 = pages[22]
    const etherealWeapon = level23.gear.find((item) =>
      item.item.includes('Ethereal Poleaxe'),
    )
    expect(etherealWeapon?.requirement).toBe('Poleaxe base: 62 Str / level 0')
    expect(etherealWeapon?.requiredStrength).toBe(62)
    expect(etherealWeapon?.statCheck).toContain('At level 23 you have 60 Strength')
    expect(etherealWeapon?.statCheck).toContain('Levitate 6')

    const level24 = pages[23]
    const staff = level24.gear.find((item) => item.item === 'Battle Staff of Teleportation')
    expect(staff?.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(staff?.statCheck).toContain('character level 24')

    const level29 = pages[28]
    const steeldriver = level29.gear.find((item) => item.item === 'Steeldriver')
    expect(steeldriver?.requirement).toContain('Great Maul base: 99 Str')
    expect(steeldriver?.requiredStrength).toBe(99)
    expect(steeldriver?.statCheck).toContain('At level 29 you have 65 Strength')

    const level40 = pages[39]
    const insight = level40.gear.find((item) => item.item === 'Insight')
    expect(insight?.requirement).toBe('4-socket Bill base: 95 Str; Insight requires level 27')
    expect(insight?.requiredStrength).toBe(95)
    expect(insight?.statCheck).toContain('At level 40 you have 90 Strength')

    const level45 = pages[44]
    const trang = level45.gear.find((item) => item.item === "Trang-Oul's Claws")
    expect(trang?.requirement).toBe("58 Str / level 45")
    expect(trang?.requiredStrength).toBe(58)
    const raven = level45.gear.find((item) => item.item === 'Raven Frost')
    expect(raven?.requirement).toBe('level 45')

    const level50 = pages[49]
    const hellwarden = level50.gear.find((item) => item.item === "Hellwarden's Will")
    expect(hellwarden?.requirement).toBe(
      'Death Mask base: 55 Str / level 25; unique requires level 50',
    )
    expect(hellwarden?.requiredStrength).toBe(55)

    const level54 = pages[53]
    const spiritMonarch = level54.gear.find((item) => item.item === 'Spirit Monarch (swap)')
    expect(spiritMonarch?.requirement).toBe(
      '4-socket Monarch base: 156 Str; Spirit requires level 25',
    )
    expect(spiritMonarch?.requiredStrength).toBe(156)

    const level62 = pages[61]
    const shako = level62.gear.find((item) => item.item === 'Harlequin Crest')
    expect(shako?.requirement).toBe('50 Str / level 62')
    expect(shako?.requiredStrength).toBe(50)

    const level65 = pages[64]
    const enigma = level65.gear.find((item) => item.item === 'Enigma')
    expect(enigma?.requirement).toBe('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(enigma?.requiredStrength).toBe(55)

    const level67 = pages[66]
    const maras = level67.gear.find((item) => item.item === "Mara's Kaleidoscope")
    expect(maras?.requirement).toBe('level 67')
    const wraithstep = level67.gear.find((item) => item.item === 'Wraithstep')
    expect(wraithstep?.requirement).toBe(
      'Mirrored Boots base: 163 Str / level 60; unique requires level 67',
    )
    expect(wraithstep?.requiredStrength).toBe(163)

    const level69 = pages[68]
    const voidItem = level69.gear.find((item) => item.item === 'Void')
    expect(voidItem?.requirement).toBe('Kriss base: 45 Dex / level 0; Void requires level 69')
    expect(voidItem?.requiredDexterity).toBe(45)
    expect(voidItem?.derived).toBe(true)

    const level71 = pages[70]
    const gheeds = level71.gear.find((item) => item.item === "Gheed's Wager")
    expect(gheeds?.requirement).toBe(
      'Troll Belt base: 151 Str / level 62; unique requires level 71',
    )
    expect(gheeds?.requiredStrength).toBe(151)

    const level75 = pages[74]
    const diadem = level75.gear.find((item) =>
      item.item.includes("Rare Diadem with Guardian's Light"),
    )
    expect(diadem?.requirement).toBe(
      "Diadem base: no Strength or Dexterity requirement / level 64; Guardian's Light jewel requires level 75",
    )
    const charm = level75.gear.find((item) =>
      item.item.includes('Hellfire Torch and Black Cleft'),
    )
    expect(charm?.requirement).toBe(
      'Charm: no Strength or Dexterity requirement; Hellfire Torch and Magic Sunder charms require level 75',
    )
  })

  it('keeps shops, farms and level notes clean and sourced', () => {
    for (const shop of build.milestones.shops) {
      expect(shop.id.trim(), 'shop id').not.toBe('')
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      assertRawRefs(shop.sources, `shop ${shop.id}`)
    }
    for (const farm of build.milestones.farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertRawRefs(farm.sources, `farm ${farm.id}`)
    }
    for (const note of build.milestones.notes) {
      expect(note.level, `${note.title} level`).toBeGreaterThanOrEqual(1)
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertRawRefs(note.sources, `note ${note.title}`)
    }
    const noteTitles = build.milestones.notes.map((note) => note.title)
    expect(noteTitles).toContain('Echoing Strike uses Faster Cast Rate')
    expect(noteTitles).toContain('Level 40 respec')
    expect(noteTitles).toContain('Level 75 and the Endgame page')
    const strings = collectStrings({
      milestones: build.milestones,
      endgame: endgamePage.endgame,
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

describe('echoing-strike-warlock-sc endgame', () => {
  it('completes the skill plan, stat targets and source conflict notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary).toBe(build.summary)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    assertRawRefs(endgame.summarySources, 'endgame summary')

    expect(endgame.skillPlan.currentAt75).toMatch(
      /20 Echoing Strike, 20 Mirrored Blades, 20 Blade Warp, 3 Levitate/,
    )
    expect(endgame.skillPlan.currentAt75).toMatch(/78 points spent/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Maxroll Standard 86-point tree at level 75/)
    expect(endgame.skillPlan.finalTarget).toMatch(
      /20 Hex Purge, 20 Hex Bane, 20 Mirrored Blades, 5 Eldritch Blast, 10 Demonic Mastery/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/110 hard points/)
    expect(endgame.skillPlan.remaining).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(endgame.skillPlan.remaining).toMatch(/4 per difficulty/)
    expect(endgame.skillPlan.remaining).toMatch(/10 stat points/)
    expect(endgame.skillPlan.remaining).toMatch(/5 per difficulty/)
    expect(endgame.skillPlan.differenceNote).toMatch(/86 points/)
    expect(endgame.skillPlan.differenceNote).toMatch(/78 points/)
    expect(endgame.skillPlan.differenceNote).toMatch(/optional/)
    expect(endgame.skillPlan.differenceNote).toMatch(/physical tree/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    assertRawRefs(endgame.skillPlan.sources, 'endgame skill plan')

    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    const targetByStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(targetByStat.get('Strength')?.target).toMatch(/95 points at level 75/)
    expect(targetByStat.get('Strength')?.target).toMatch(/110 total Strength/)
    expect(targetByStat.get('Strength')?.target).toMatch(/32 points for 47 total Strength/)
    expect(targetByStat.get('Strength')?.note).toMatch(/only unlocks gear/)
    expect(targetByStat.get('Dexterity')?.target).toMatch(/65 points at level 75/)
    expect(targetByStat.get('Dexterity')?.target).toMatch(/85 total Dexterity/)
    expect(targetByStat.get('Dexterity')?.target).toMatch(/50 points at level 75 and about 100 at level 99/)
    expect(targetByStat.get('Dexterity')?.note).toMatch(/patch 3\.2/)
    expect(targetByStat.get('Dexterity')?.note).toMatch(/no block target/i)
    expect(targetByStat.get('Vitality')?.target).toMatch(/205 points at level 75 for 230 total Vitality/)
    expect(targetByStat.get('Vitality')?.target).toMatch(/215 points and 240 total/)
    expect(targetByStat.get('Vitality')?.target).toMatch(/303 points for the Maxroll respec/)
    expect(targetByStat.get('Vitality')?.note).toMatch(/3 life per point/)
    expect(targetByStat.get('Energy')?.target).toMatch(/10 points at level 75 for 30 total Energy/)
    expect(targetByStat.get('Energy')?.target).toMatch(/0 points after the level 75 respec for base 20 Energy/)
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      assertRawRefs(target.sources, `stat target ${target.stat}`)
    }
  })

  it('completes every gear slot with budget, mid and best options and numeric requirements', () => {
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

    const weapon = endgame.gear.find((slot) => slot.slot === 'weapon')
    const spirit = weapon?.options.find((option) => option.item === 'Spirit')
    expect(spirit?.tier).toBe('budget')
    expect(spirit?.requirement).toBe(
      '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
    )
    expect(spirit?.requiredStrength).toBe(43)
    const voidWeapon = weapon?.options.find((option) => option.item === 'Void')
    expect(voidWeapon?.tier).toBe('best')
    expect(voidWeapon?.requirement).toBe('Kriss base: 45 Dex / level 0; Void requires level 69')
    expect(voidWeapon?.requiredDexterity).toBe(45)

    const offhand = endgame.gear.find((slot) => slot.slot === 'offhand')
    const ars = offhand?.options.find((option) => option.item === "Ars Dul'Mephistos")
    expect(ars?.tier).toBe('best')
    expect(ars?.requirement).toBe(
      'Occult Tome base: 82 Str / level 49; unique requires level 78',
    )
    expect(ars?.requiredStrength).toBe(82)

    const body = endgame.gear.find((slot) => slot.slot === 'body')
    const enigma = body?.options.find((option) => option.item === 'Enigma')
    expect(enigma?.tier).toBe('best')
    expect(enigma?.requirement).toBe('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(enigma?.requiredStrength).toBe(55)

    const gloves = endgame.gear.find((slot) => slot.slot === 'gloves')
    const trang = gloves?.options.find((option) => option.item === "Trang-Oul's Claws")
    expect(trang?.requirement).toBe("58 Str / level 45")
    const belt = endgame.gear.find((slot) => slot.slot === 'belt')
    const arachnid = belt?.options.find((option) => option.item === 'Arachnid Mesh')
    expect(arachnid?.requirement).toBe('50 Str / level 80')
    const boots = endgame.gear.find((slot) => slot.slot === 'boots')
    const wraithstep = boots?.options.find((option) => option.item === 'Wraithstep')
    expect(wraithstep?.requirement).toBe(
      'Mirrored Boots base: 163 Str / level 60; unique requires level 67',
    )
    expect(wraithstep?.requiredStrength).toBe(163)
    const helm = endgame.gear.find((slot) => slot.slot === 'helm')
    const crownOfAges = helm?.options.find((option) => option.item === 'Crown of Ages')
    expect(crownOfAges?.requirement).toBe('174 Str / level 82')
    const amulet = endgame.gear.find((slot) => slot.slot === 'amulet')
    const maras = amulet?.options.find((option) => option.item === "Mara's Kaleidoscope")
    expect(maras?.requirement).toBe('level 67')
  })

  it('completes the mercenary plan, breakpoints, farming spots and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary/)
    expect(endgame.mercenary.choice).toMatch(/Blessed Aim/)
    expect(endgame.mercenary.choice).toMatch(/Prayer/)
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.differenceNote).toMatch(/Might/)
    expect(endgame.mercenary.differenceNote).toMatch(/Holy Freeze/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    assertRawRefs(endgame.mercenary.sources, 'mercenary')
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    for (const slot of endgame.mercenary.gear) {
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      expect(tiers, `${slot.slot} tiers`).toEqual(new Set(['budget', 'mid', 'best']))
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.tier} ${option.item}`
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} numeric or zero requirement`).toMatch(
          /\d|no Strength or Dexterity requirement/i,
        )
        expect(option.requirement, `${context} em-dash`).not.toContain('\u2014')
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        assertValidRefs(option.sources, context)
        if (option.runewordId) {
          assertRunewordVersion(option.runewordId, context)
        }
      }
    }
    const mercWeapon = endgame.mercenary.gear.find((slot) => slot.slot === 'merc-weapon')
    const mercInsight = mercWeapon?.options.find(
      (option) => option.item === 'Insight (Giant Thresher)',
    )
    expect(mercInsight?.tier).toBe('best')
    expect(mercInsight?.requirement).toBe(
      '4-socket Giant Thresher base: 188 Str / 140 Dex; Insight requires level 27',
    )
    const mercHelm = endgame.mercenary.gear.find((slot) => slot.slot === 'merc-helm')
    const cure = mercHelm?.options.find((option) => option.item === 'Cure')
    expect(cure?.requirement).toBe(
      '3-socket Grand Crown base: 103 Str / level 25; Cure requires level 35',
    )

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Levitation Mastery requirement reduction',
    ])
    const breakpointByName = new Map(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    const fcr = breakpointByName.get('Faster Cast Rate (FCR)')
    expect(fcr?.target).toBe('75% minimum; 125% on the Standard and Magic Find setups.')
    expect(fcr?.note).toContain('0, 9, 18, 30, 48, 75 and 125%')
    expect(fcr?.note).toMatch(/Faster Cast Rate, not Increased Attack Speed/)
    expect(fcr?.note).toMatch(/Leveling sits at 30%/)
    expect(fcr?.note).toMatch(/Starter reaches 85%/)
    expect(fcr?.note).toMatch(/Standard reaches 150%/)
    const fhr = breakpointByName.get('Faster Hit Recovery (FHR)')
    expect(fhr?.target).toBe('At least 26% Faster Hit Recovery.')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56, 86 and 152%')
    expect(fhr?.note).toMatch(/Starter has about 35%/)
    expect(fhr?.note).toMatch(/Standard reaches about 74%/)
    const fbr = breakpointByName.get('Faster Block Rate (FBR)')
    expect(fbr?.target).toBe(
      'No Softcore target; 52% FBR only matters on Hardcore with a block setup.',
    )
    expect(fbr?.note).toContain('0, 6, 13, 20, 32, 52, 86 and 174%')
    const levitate = breakpointByName.get('Levitation Mastery requirement reduction')
    expect(levitate?.target).toBe('Levitate 3 for about 6% reduction; the cap is 50% at level 25.')
    expect(levitate?.note).toMatch(/2% per level/)
    expect(levitate?.note).toMatch(/stacks additively with a Hel rune/)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      assertRawRefs(breakpoint.sources, `breakpoint ${breakpoint.name}`)
    }

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    const farmIds = endgame.farmingSpots.map((farm) => farm.id)
    expect(new Set(farmIds).size, 'unique farm ids').toBe(farmIds.length)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty).toBe('hell')
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertRawRefs(farm.sources, `farm ${farm.id}`)
      expect(farm.why, `${farm.id} em-dash`).not.toContain('\u2014')
    }
    const farmNames = endgame.farmingSpots.map((farm) => farm.name)
    for (const expectedName of [
      'The Countess',
      'The Pit',
      'Andariel',
      'The Secret Cow Level',
      'Arcane Sanctuary',
      'Mephisto',
      'Travincal',
      'River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Nihlathak',
      'Worldstone Keep and Throne of Destruction',
    ]) {
      expect(farmNames, `farm spot ${expectedName}`).toContain(expectedName)
    }
    expect(endgame.farmingSpots.some((farm) => farm.starter === true)).toBe(true)
    expect(endgame.farmingSpots.some((farm) => farm.starter !== true)).toBe(true)

    const noteByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Hex Purge hybrid vs physical tree',
      'Echoing Strike uses FCR, not IAS',
      'Attack Rating since patch 3.2',
      'FCR and FHR targets',
      'Mercenary aura',
      'Insight or a big ethereal weapon',
      'Sunder charms and immunities',
      'Consume and the demon package',
      'Current balance',
      'Softcore and Hardcore differences',
    ])
    const conflict = noteByTitle.get('Hex Purge hybrid vs physical tree')
    expect(conflict?.text).toMatch(/Maxroll Season 16 and Icy Veins Hex Purge/)
    expect(conflict?.text).toMatch(/20 points and 1 Echoing Strike/)
    expect(conflict?.text).toMatch(/Icy Veins physical and the March 2026 playthrough/)
    expect(conflict?.text).toMatch(/newest source wins for the endgame target/)
    expect(conflict?.text).toMatch(/physical route/)
    const fcrNote = noteByTitle.get('Echoing Strike uses FCR, not IAS')
    expect(fcrNote?.text).toMatch(/spawns echoes with Faster Cast Rate/i)
    expect(fcrNote?.text).toMatch(/Increased Attack Speed does nothing/)
    expect(fcrNote?.text).toMatch(/Mirrored Blades and Cleave use attack speed/)
    const arNote = noteByTitle.get('Attack Rating since patch 3.2')
    expect(arNote?.text).toMatch(/patch 3\.2/i)
    expect(arNote?.text).toMatch(/50 Dexterity at 75 and about 100 at 99/)
    const targetsNote = noteByTitle.get('FCR and FHR targets')
    expect(targetsNote?.text).toMatch(/75% Faster Cast Rate/)
    expect(targetsNote?.text).toMatch(/26% Faster Hit Recovery/)
    expect(targetsNote?.text).toMatch(/125% FCR on Standard/)
    expect(targetsNote?.text).toMatch(/56% FHR/)
    const scNote = noteByTitle.get('Softcore and Hardcore differences')
    expect(scNote?.text).toMatch(/Softcore has no block target/)
    expect(scNote?.text).toMatch(/75% block with a Book and an Eld rune/)
    expect(scNote?.text).toMatch(/Psychic Ward instead of Levitation Mastery/)
    for (const note of endgame.notes) {
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertRawRefs(note.sources, `note ${note.title}`)
    }
  })
})

describe('echoing-strike-warlock-sc gear guide config', () => {
  it('configures priorities, keep bullets and sources that resolve on every page', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which daggers, two-handers and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      'Weapon raw damage',
      'Faster Cast Rate, not Increased Attack Speed',
      'Attack Rating',
      '+Skills and Echoing Strike or Hex Purge staffmods',
      '+% Magic Skill Damage and -% Enemy Magic Resistance',
      'Life and Mana Leech',
      'Ethereal weapons',
      'Requirement reduction',
      'All Resistances, fire and lightning first',
      'Cannot Be Frozen',
      'Faster Hit Recovery toward 26%',
      'Teleport until Enigma',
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
    expect(priorityText).toMatch(/Faster Cast Rate and never attack speed/)
    expect(priorityText).toMatch(/30% while leveling, 75% on Starter and Magic Find, and 125% on Standard/)
    expect(priorityText).toMatch(/patch 3\.2/)
    expect(priorityText).toMatch(/Ethereal weapon is a straight 50% damage upgrade/i)
    expect(priorityText).toMatch(/50% at level 25/)
    expect(priorityText).toMatch(/Cannot Be Frozen/)
    expect(priorityText).toMatch(/26%/)
    expect(priorityText).toMatch(/Teleport-charge staff/)
    expect(priorityText).toMatch(/Stealth, Ancients' Pledge, Lore, Rhyme and Insight/)

    const keepText = guide.keep.join(' ')
    expect(keepText).toMatch(/Kriss \(45 Dexterity, level 0, 3 sockets\)/)
    expect(keepText).toMatch(/Blade \(35 Strength and 51 Dexterity, 3 sockets\)/)
    expect(keepText).toMatch(/Legend Spike \(65 Strength and 67 Dexterity, level 66, 3 sockets\)/)
    expect(keepText).toMatch(/Maul 69 Strength, Great Maul 99 Strength/)
    expect(keepText).toMatch(/Martel de Fer 169 Strength at level 25/)
    expect(keepText).toMatch(/Thunder Maul 253 Strength at level 65/)
    expect(keepText).toMatch(/Poleaxe 62 Strength, Bardiche 40 Strength, Bill 95 Strength at level 25/)
    expect(keepText).toMatch(/Partizan 113 Strength and 67 Dexterity at level 23/)
    expect(keepText).toMatch(/Colossus Voulge 210 Strength and 55 Dexterity at level 48/)
    expect(keepText).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/)
    expect(keepText).toMatch(/Bastard Sword 62 Strength at level 26/)
    expect(keepText).toMatch(/Codex 18 Strength at level 12, Burnt Text 38 Strength at level 24, Occult Tome 82 Strength at level 49 and Blasphemous Grimoire 106 Strength at level 65/)
    expect(keepText).toMatch(/Kite Shield 47 Strength or Large Shield 34 Strength/)
    expect(keepText).toMatch(/Skull Cap 15 Strength for Lore/)
    expect(keepText).toMatch(/Death Mask 55 Strength at level 25/)
    expect(keepText).toMatch(/Diadem at level 64/)
    expect(keepText).toMatch(/2-socket Hard Leather 20 Strength for Stealth/)
    expect(keepText).toMatch(/3-socket Mage Plate 55 Strength at level 25 for Enigma/)
    expect(keepText).toMatch(/Partizan 113 Strength and 67 Dexterity at level 23 for early Insight/)
    expect(keepText).toMatch(/Thresher 152 Strength and 118 Dexterity at level 53/)
    expect(keepText).toMatch(/Giant Thresher 188 Strength and 140 Dexterity at level 66/)
    expect(keepText).toMatch(/Cryptic Axe 165 Strength and 103 Dexterity at level 59/)
    expect(keepText).toMatch(/Tal and Eth for Stealth/)
    expect(keepText).toMatch(/Thul and Zod and Ist for Void/)
    expect(keepText).toMatch(/Jah and Ith and Ber for Enigma/)
    expect(keepText).toMatch(/Perfect Skull in the weapon gives life and mana leech/)
    expect(keepText).toMatch(/Perfect Amethyst/)
    expect(keepText).toMatch(/chipped gems plus an Ort rune to recharge Teleport charges/)
    expect(keepText).toMatch(/Black Cleft for the Hex Purge hybrid or a physical sunder/)
    expect(keepText).toMatch(/10% Faster Cast Rate rings/)
    expect(keepText).toMatch(/Bane's Garments at level 8/)
    expect(keepText).toMatch(/Horazon's Splendor \(Hold level 48, Dominion 55, Secrets 57, Countenance 62, Legacy 67\)/)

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

    for (const page of [pages[0], pages[39], pages[74]]) {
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

  it('keeps the gear guide sources resolvable on the level and endgame pages', () => {
    const allRefs = collectRefs({
      level: pages[0],
      respec: pages[39],
      endgame: endgamePage,
    })
    expect(allRefs.length).toBeGreaterThan(0)
    assertValidRefs(allRefs, 'gear guide pages')
  })
})
