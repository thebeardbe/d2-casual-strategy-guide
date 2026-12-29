import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireAbyssWarlock(): CharacterBuild {
  const build = findBuildById('abyss-warlock-sc')
  if (!build) throw new Error('Missing abyss-warlock-sc build')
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

const build = requireAbyssWarlock()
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
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} timestamp url`).toBe(true)
    }
  }
}

describe('abyss-warlock-sc quests and milestones', () => {
  it('lists the Den, Radament, Izual, Lam Esen, Charsi, Larzuk, Anya and Akara rewards', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedIds = [
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'mid-akara-respec',
    ]
    expect(quests.map((quest) => quest.id)).toEqual(expectedIds)
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      assertRawRefs(quest?.sources ?? [], `quest ${id}`)
    }

    const den = byId.get('early-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.action}`).not.toMatch(/vendor|discount/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/)
    expect(`${radament?.action}`).toMatch(/Sewers/)
    expect(`${radament?.note}`).toMatch(/Magic Immune/)

    const izual = byId.get('early-izual')
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/)
    expect(`${izual?.action}`).toMatch(/Plains of Despair/)

    const lamEsen = byId.get('early-lam-esen')
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Alkor/)
    expect(`${lamEsen?.action}`).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(`${lamEsen?.action}`).toMatch(/put them into Strength for 48 total/)
    expect(`${lamEsen?.action}`).not.toMatch(/Kurast Sewers|Sewers/i)
    expect(`${lamEsen?.action}`).toMatch(/Strength/)
    expect(`${lamEsen?.action}`).toMatch(/48 total/)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/boots/i)
    expect(charsi?.level).toBe(19)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal, Broad or Long Sword/)
    expect(`${larzuk?.action}`).toMatch(/Cow Level/)

    const anya = byId.get('early-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/Book/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(40)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Chaos, Demon and Sigil/)
    expect(`${akara?.note}`).toMatch(/43 points/)
    expect(`${akara?.note}`).toMatch(/four Nightmare quest points/)

    for (const quest of quests) {
      expect(quest.action, `${quest.id} quest-log placeholder`).not.toMatch(/quest log/i)
      expect(quest.action, `${quest.id} em-dash`).not.toContain('\u2014')
      expect(quest.reward, `${quest.id} em-dash`).not.toContain('\u2014')
    }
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

  it('describes Wraithstep with Chaos Skills, Strength and Dexterity rather than Energy', () => {
    const milestone = build.milestones.gear.find((entry) =>
      entry.item.includes('Wraithstep'),
    )
    expect(milestone?.note).toMatch(
      /Wraithstep adds \+1 Chaos Skills, \+15 Strength, \+15 Dexterity/,
    )
    expect(milestone?.note).not.toMatch(/Wraithstep[^.]*Energy/i)
  })

  it('resolves the key Warlock gear milestones with d2data requirements', () => {
    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.requirement).toBe(
      '2-socket Hard Leather Armor base: 20 Str; Stealth requires level 17',
    )
    expect(stealth?.requiredStrength).toBe(20)
    expect(stealth?.statCheck).toContain('At level 17')
    expect(stealth?.statCheck).toContain('meets 20 Strength')

    const level21 = pages[20]
    const ancients = level21.gear.find((item) => item.item === "Ancient's Pledge")
    expect(ancients?.requirement).toBe(
      "3-socket Large Shield base: 34 Str; Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(34)
    expect(ancients?.statCheck).toContain('meets 34 Strength')

    const level24 = pages[23]
    const staff = level24.gear.find(
      (item) => item.item === 'Battle Staff or Gnarled Staff of Teleportation',
    )
    expect(staff?.requirement).toBe(
      'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    )
    expect(staff?.statCheck).toContain('character level 24')

    const level25 = pages[24]
    const spirit = level25.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.requirement).toBe(
      '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
    )
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.statCheck).toContain('48 Strength')
    expect(spirit?.statCheck).toContain('meets 43 Strength')

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe('2-socket Skull Cap base: 15 Str; Lore requires level 27')
    expect(lore?.statCheck).toContain('meets 15 Strength')

    const level29 = pages[28]
    const rhyme = level29.gear.find((item) => item.item === 'Rhyme')
    expect(rhyme?.requirement).toBe('Grimoire base: 25 Str / level 18; Rhyme requires level 29')
    expect(rhyme?.requiredStrength).toBe(25)

    const level37 = pages[36]
    const smoke = level37.gear.find((item) => item.item === 'Smoke')
    expect(smoke?.requirement).toBe(
      runewordRequirement('2-socket body armor', 'smoke', 2).requirement,
    )
    expect(smoke?.requirement).toContain('Smoke requires level 37')

    const level50 = pages[49]
    const hellwarden = level50.gear.find((item) => item.item === "Hellwarden's Will")
    expect(hellwarden?.requirement).toBe(
      'Death Mask base: 55 Str / level 25; unique requires level 50',
    )
    expect(hellwarden?.requiredStrength).toBe(55)
    expect(hellwarden?.statCheck).toContain('short of 55 Strength')
    expect(hellwarden?.statCheck).toContain('Move 7 points')

    const level54 = pages[53]
    const spiritMonarch = level54.gear.find((item) => item.item === 'Spirit Monarch (swap)')
    expect(spiritMonarch?.requirement).toBe(
      '4-socket Monarch base: 156 Str; Spirit requires level 25',
    )
    expect(spiritMonarch?.requiredStrength).toBe(156)
    expect(spiritMonarch?.statCheck).toContain('short of 156 Strength')

    const level62 = pages[61]
    const shako = level62.gear.find((item) => item.item === 'Harlequin Crest')
    expect(shako?.requirement).toBe('50 Str / level 62')
    expect(shako?.requiredStrength).toBe(50)
    expect(shako?.statCheck).toContain('short of 50 Strength')
    expect(shako?.statCheck).toContain('Move 2 points')

    const level65 = pages[64]
    const enigma = level65.gear.find((item) => item.item === 'Enigma')
    expect(enigma?.requirement).toBe('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(enigma?.requiredStrength).toBe(55)
    expect(enigma?.statCheck).toContain('short of 55 Strength')

    const level67 = pages[66]
    const maras = level67.gear.find((item) => item.item === "Mara's Kaleidoscope")
    expect(maras?.requirement).toBe(uniqueSetRequirement("Mara's Kaleidoscope").requirement)
    expect(maras?.requirement).toBe('level 67')

    const level75 = pages[74]
    const charm = level75.gear.find(
      (item) => item.item === 'Hellfire Torch and Black Cleft (Magic Sunder)',
    )
    expect(charm?.requirement).toBe(
      'Charm: no Strength or Dexterity requirement; Hellfire Torch and Magic Sunder charms require level 75',
    )
    expect(charm?.statCheck).toBe(
      'At level 75 a Hellfire Torch and Black Cleft have no Strength or Dexterity requirement, only level 75.',
    )
  })
})

describe('abyss-warlock-sc gear guide config', () => {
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

    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const expectedName of [
      '+Warlock, Chaos and all skills',
      '+% Magic Skill Damage and -% Enemy Magic Resistance',
      'Faster Cast Rate to 75% or 125%',
      'All Resistances, lightning and fire first',
      'Life and Vitality',
      'Strength and Dexterity for gear only',
      'Faster Hit Recovery toward 56%',
      'Teleport',
      'Magic Find only on the Magic Find variant',
      'Magic Sunder charm',
      'Caster-crafted fillers',
      'Cheap runewords first while leveling',
    ]) {
      expect(priorityNames, `gear priority ${expectedName}`).toContain(expectedName)
    }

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
    expect(priorityText).toMatch(/75% or 125%|75%.*125%/)
    expect(priorityText).toMatch(/56%/)
    expect(priorityText).toMatch(/Black Cleft/)
    expect(priorityText).toMatch(/Perfect Amethyst/)
    const keepText = guide.keep.join(' ')
    expect(keepText).toMatch(/Crystal Sword 43 Strength/)
    expect(keepText).toMatch(/Kriss \(45 Dexterity\)/)
    expect(keepText).toMatch(/Occult Tome 82 Str level 49/)
    expect(keepText).toMatch(/Monarch 156 Str/)
    expect(keepText).toMatch(/Mage Plate 55 Str/)
    expect(keepText).toMatch(/Partizan 113 Str and 67 Dex/)
    expect(keepText).toMatch(/Tal and Eth for Stealth/)
    expect(keepText).toMatch(/Thul and Zod and Ist for Void/)

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(priorityNames)
    for (const priority of resolved.gearGuide.priorities) {
      assertValidRefs(priority.sources, `resolved priority ${priority.name}`)
    }
    assertValidRefs(resolved.gearGuide.keepSources, 'resolved keep')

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
