import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { runewordsForVersion } from '../runes/runewords'
import type { CharacterBuild, SourceRef } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireThrowBarbarian(): CharacterBuild {
  const build = findBuildById('throw-barbarian-sc')
  if (!build) throw new Error('Missing throw-barbarian-sc build')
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

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireThrowBarbarian()
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const d2rRunewordIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
const rotwRunewordIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))

function assertRawRefs(refs: SourceRef[], context: string): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (ref.at !== undefined) {
      expect(source?.kind, `${context} ${ref.sourceId} timestamped source`).toBe('video')
    }
  }
}

function assertResolvedRefs(refs: ResolvedRefLike[], context: string): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    expect(ref.label, `${context} ${ref.sourceId} label`).toBe(source.label)
    expect(ref.url, `${context} ${ref.sourceId} url`).toMatch(/^https?:\/\//)
    expect(() => new URL(ref.url), `${context} ${ref.sourceId} url parses`).not.toThrow()
    if (ref.at !== undefined) {
      expect(source.kind, `${context} ${ref.sourceId} timestamped source`).toBe('video')
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} ${ref.url}`).toBe(true)
    }
  }
}

function gearRunewordIds(value: CharacterBuild): string[] {
  const ids: string[] = []
  for (const milestone of value.milestones.gear) {
    if (milestone.runewordId) ids.push(milestone.runewordId)
  }
  for (const slot of value.endgame.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  for (const slot of value.endgame.mercenary.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  return ids
}

function byLevelAndItem(level: number, item: string) {
  return pages[level - 1].gear.find((entry) => entry.item === item)
}

describe('throw-barbarian-sc gear milestones and requirements', () => {
  it('gives every gear milestone concrete requirement text, stat check and sourcing', () => {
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
        /check the item tooltip|No single base is pinned/i,
      )
      expect(resolved.requirement, `${context} numeric or zero requirement`).toMatch(
        /\d|No Strength or Dexterity requirement/i,
      )
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of resolved.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      if (resolved.requiredStrength !== undefined && resolved.requiredStrength > 0) {
        expect(resolved.requirement, `${context} Strength`).toContain(
          String(resolved.requiredStrength),
        )
      }
      if (resolved.requiredDexterity !== undefined && resolved.requiredDexterity > 0) {
        expect(resolved.requirement, `${context} Dexterity`).toContain(
          String(resolved.requiredDexterity),
        )
      }
      for (const item of [...page.gear, ...page.currentGear, ...page.nextGear]) {
        const itemContext = `level ${page.level} ${item.slot} ${item.item}`
        expect(item.statCheck?.trim(), `${itemContext} statCheck`).not.toBe('')
        expect(item.statCheck, `${itemContext} placeholder statCheck`).not.toMatch(
          /No single base is pinned|check the item tooltip/i,
        )
        assertRawRefs(item.sources, itemContext)
      }
    }
  })

  it('resolves the key gear milestone numbers across the leveling plan', () => {
    for (const [level, item] of [
      [2, 'Javelin'],
      [9, 'Bloodfist'],
      [17, 'Stealth'],
      [18, 'War Javelin'],
      [21, 'Throwing Spear'],
      [24, "Sigon's Gage and Sigon's Wrap (2-piece)"],
      [24, 'Blood gloves (crafted)'],
      [27, 'Lore'],
      [29, 'Peace'],
      [32, 'Razortail'],
      [35, 'Hearth'],
      [35, 'Bulwark'],
      [40, 'Insight'],
      [43, 'Treachery'],
      [44, 'Deathbit'],
      [45, 'Raven Frost'],
      [46, 'Ethereal Harpoon'],
      [47, 'Duress'],
      [57, 'The Scalper'],
      [59, 'Fortitude'],
      [60, "Atma's Scarab"],
      [62, 'Harlequin Crest'],
      [63, 'Laying of Hands'],
      [63, "Verdungo's Hearty Cord"],
      [65, "Highlord's Wrath"],
      [68, "Arreat's Face"],
      [68, 'Lacerator'],
      [70, 'Gore Rider'],
      [70, 'Gimmershred'],
      [75, 'Warshrike'],
      [75, 'Bone Break'],
    ] as const) {
      expect(byLevelAndItem(level, item), `level ${level} ${item}`).toBeDefined()
    }

    expect(byLevelAndItem(2, 'Javelin')).toMatchObject({
      requirement: 'No Str or Dex requirement; throw damage 6-14',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(9, 'Bloodfist')).toMatchObject({
      base: 'Heavy Gloves',
      requirement: 'level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(17, 'Stealth')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      runes: 'Tal + Eth',
    })
    expect(byLevelAndItem(17, 'Stealth')?.requirement).toContain('Quilted 12')
    expect(byLevelAndItem(17, 'Stealth')?.requirement).toContain('Stealth requires level 17')
    expect(byLevelAndItem(18, 'War Javelin')).toMatchObject({
      requirement: 'War Javelin: 25 Str / 25 Dex / level 18',
      requiredStrength: 25,
      requiredDexterity: 25,
    })
    expect(byLevelAndItem(21, 'Throwing Spear')).toMatchObject({
      requirement: 'Throwing Spear: 0 Str / 65 Dex / level 0',
      requiredStrength: 0,
      requiredDexterity: 65,
    })
    expect(byLevelAndItem(24, "Sigon's Gage and Sigon's Wrap (2-piece)")).toMatchObject({
      requirement:
        "Sigon's Gage Gauntlets 60 Str / level 6; Sigon's Wrap Plated Belt 60 Str / level 6",
      requiredStrength: 60,
    })
    expect(byLevelAndItem(24, 'Blood gloves (crafted)')).toMatchObject({
      base: 'Heavy Gloves',
      requirement: 'Crafted item: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
      statCheck: 'At level 24 crafted Heavy Gloves need no Strength or Dexterity.',
    })
    expect(byLevelAndItem(24, 'Blood gloves (crafted)')?.requirement).not.toMatch(
      /check the item tooltip|No single base is pinned/i,
    )
    expect(byLevelAndItem(27, 'Lore')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
    })
    expect(byLevelAndItem(27, 'Lore')?.requirement).toContain('Cap 0')
    expect(byLevelAndItem(27, 'Lore')?.requirement).toContain('Lore requires level 27')
    expect(byLevelAndItem(29, 'Peace')).toMatchObject({
      base: '3-socket body armor',
      runes: 'Shael + Thul + Amn',
      sockets: 3,
      requirement:
        'Base varies for 3 sockets: Breast Plate 30 Str, Ring Mail 36 Str, Light Plate 41 Str, Mage Plate 55 Str; Peace requires level 29',
    })
    expect(byLevelAndItem(32, 'Razortail')).toMatchObject({
      base: 'Sharkskin Belt',
      requirement: 'Sharkskin Belt 20 Str / level 32',
      requiredStrength: 20,
    })
    expect(byLevelAndItem(35, 'Hearth')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'hearth',
      runes: 'Shael + Io + Thul',
    })
    expect(byLevelAndItem(35, 'Hearth')?.requirement).toContain('Hearth requires level 35')
    expect(byLevelAndItem(35, 'Bulwark')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'bulwark',
      runes: 'Shael + Io + Sol',
    })
    expect(byLevelAndItem(35, 'Bulwark')?.statCheck).toMatch(/Mercenary item/)
    expect(byLevelAndItem(40, 'Insight')).toMatchObject({
      base: '4-socket Bill',
      runewordId: 'insight',
      runes: 'Ral + Tir + Tal + Sol',
      sockets: 4,
      requirement: 'Bill 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(byLevelAndItem(40, 'Insight')?.statCheck).toMatch(/Mercenary item/)
    expect(byLevelAndItem(43, 'Treachery')?.requirement).toContain('Treachery requires level 43')
    expect(byLevelAndItem(44, 'Deathbit')).toMatchObject({
      base: 'Battle Dart',
      requirement: 'Battle Dart 25 Str / 52 Dex / level 44',
      requiredStrength: 25,
      requiredDexterity: 52,
    })
    expect(byLevelAndItem(45, 'Raven Frost')).toMatchObject({
      base: 'Ring',
      requirement: 'level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(46, 'Ethereal Harpoon')).toMatchObject({
      base: 'Harpoon',
      requirement: 'Harpoon: 25 Str / 118 Dex / level 25',
      requiredStrength: 25,
      requiredDexterity: 118,
    })
    expect(byLevelAndItem(47, 'Duress')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'duress',
      runes: 'Shael + Um + Thul',
    })
    expect(byLevelAndItem(47, 'Duress')?.requirement).toContain('Duress requires level 47')
    expect(byLevelAndItem(47, 'Duress')?.statCheck).toMatch(/Mercenary item/)
    expect(byLevelAndItem(57, 'The Scalper')).toMatchObject({
      base: 'Francisca',
      requirement: 'Francisca 25 Str / 80 Dex / level 57',
      requiredStrength: 25,
      requiredDexterity: 80,
    })
    expect(byLevelAndItem(59, 'Fortitude')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'fortitude',
      runes: 'El + Sol + Dol + Lo',
      sockets: 4,
      requirement:
        'Dusk Shroud 77 Str / level 49, Wyrmhide 84 Str / level 50, Scarab Husk 95 Str / level 51, Wire Fleece 111 Str / level 53, Archon Plate 103 Str / level 63; Fortitude requires level 59',
    })
    expect(byLevelAndItem(60, "Atma's Scarab")).toMatchObject({
      requirement: 'level 60',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(62, 'Harlequin Crest')).toMatchObject({
      base: 'Shako',
      requirement: '50 Str / level 62',
      requiredStrength: 50,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(63, 'Laying of Hands')).toMatchObject({
      base: 'Bramble Mitts',
      requirement: '50 Str / level 63',
      requiredStrength: 50,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(63, "Verdungo's Hearty Cord")).toMatchObject({
      base: 'Mithril Coil',
      requirement: '106 Str / level 63',
      requiredStrength: 106,
      requiredDexterity: 0,
      optional: true,
    })
    expect(byLevelAndItem(65, "Highlord's Wrath")).toMatchObject({
      requirement: 'level 65',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(68, "Arreat's Face")).toMatchObject({
      base: 'Slayer Guard',
      requirement: 'Slayer Guard 118 Str / level 42',
      requiredStrength: 118,
    })
    expect(byLevelAndItem(68, 'Lacerator')).toMatchObject({
      base: 'Winged Axe',
      requirement: 'Winged Axe 96 Str / 122 Dex / level 68',
      requiredStrength: 96,
      requiredDexterity: 122,
    })
    expect(byLevelAndItem(70, 'Gore Rider')).toMatchObject({
      base: 'War Boots',
      requirement: 'War Boots 125 Str / level 47',
      requiredStrength: 125,
    })
    expect(byLevelAndItem(70, 'Gimmershred')).toMatchObject({
      base: 'Flying Axe',
      requirement: 'Flying Axe 88 Str / 108 Dex / level 70',
      requiredStrength: 88,
      requiredDexterity: 108,
    })
    expect(byLevelAndItem(75, 'Warshrike')).toMatchObject({
      base: 'Winged Knife',
      requirement: 'Winged Knife 45 Str / 142 Dex / level 75',
      requiredStrength: 45,
      requiredDexterity: 142,
    })
    expect(byLevelAndItem(75, 'Bone Break')).toMatchObject({
      requirement: 'level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
  })

  it('only references runewords that exist in both d2r and d2r-rotw', () => {
    const ids = gearRunewordIds(build)
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) {
      expect(id.trim(), 'runeword id').not.toBe('')
      expect(d2rRunewordIds.has(id), `runeword ${id} exists in d2r`).toBe(true)
      expect(rotwRunewordIds.has(id), `runeword ${id} exists in d2r-rotw`).toBe(true)
    }
    for (const expected of ['stealth', 'lore', 'hearth', 'bulwark', 'insight', 'treachery', 'duress', 'fortitude', 'hustle', 'cure']) {
      expect(ids, `runeword ${expected}`).toContain(expected)
    }
  })

  it('gives shop windows and farm stops non-empty guidance with valid ranges and sources', () => {
    const shops = build.milestones.shops
    const shopIds = shops.map((shop) => shop.id)
    expect(new Set(shopIds).size).toBe(shopIds.length)
    for (const id of [
      'early-akara-javelins',
      'early-charsi-sockets',
      'early-charsi-imbue',
      'early-ormus-staff',
      'early-gas-potions',
      'mid-nightmare-vendors',
      'mid-malah-throwing-weapons',
      'mid-elzix-boots',
      'mid-gambling',
      'late-hell-vendors',
    ]) {
      expect(shopIds, `shop window ${id}`).toContain(id)
    }
    for (const shop of shops) {
      expect(shop.id.trim(), 'shop id').not.toBe('')
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.fromLevel, `${shop.id} from`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.fromLevel, `${shop.id} min`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${shop.id} max`).toBeLessThanOrEqual(build.lastLevel)
      expect(['normal', 'nightmare', 'hell'], `${shop.id} difficulty`).toContain(
        shop.difficulty,
      )
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      assertRawRefs(shop.sources, `shop ${shop.id}`)
    }

    const farms = build.milestones.farms
    const farmIds = farms.map((farm) => farm.id)
    expect(new Set(farmIds).size).toBe(farmIds.length)
    for (const id of [
      'early-normal-countess',
      'early-stony-tristram',
      'early-normal-act5',
      'mid-nm-countess',
      'mid-nm-lower-kurast',
      'mid-nm-eldritch-pindle',
      'mid-nm-baal-waves',
      'late-hell-countess',
      'late-hell-eldritch',
      'late-hell-pindleskin',
      'late-hell-keys',
      'late-hell-pit',
      'late-hell-travincal',
    ]) {
      expect(farmIds, `farm stop ${id}`).toContain(id)
    }
    for (const farm of farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} from`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.fromLevel, `${farm.id} min`).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel, `${farm.id} max`).toBeLessThanOrEqual(build.lastLevel)
      expect(['normal', 'nightmare', 'hell'], `${farm.id} difficulty`).toContain(
        farm.difficulty,
      )
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertRawRefs(farm.sources, `farm ${farm.id}`)
    }
    expect(farms.find((farm) => farm.id === 'early-normal-countess')?.players).toBe(
      'players 1 for the kill',
    )
    expect(farms.find((farm) => farm.id === 'early-normal-act5')?.players).toBe(
      'players 5 then 8',
    )
    expect(farms.find((farm) => farm.id === 'late-hell-eldritch')?.players).toBe('players 7')
  })
})

describe('throw-barbarian-sc gear guide config', () => {
  it('uses the throwing weapon and gear keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which throwing weapons and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    expect(build.scepters).toEqual(guide.keep)
    expect(build.scepterSources).toEqual(guide.keepSources)
    expect(build.gearPriorities).toEqual(guide.priorities)
    expect(resolveGearGuide(build).gearGuide.title).toBe(guide.title)

    const expectedPriorityNames = [
      'Weapon damage first, speed as the tie-break',
      'Amplify Damage access',
      'Pierce to 100%',
      'Increased Attack Speed and Frenzy stacks',
      'Attack Rating and Dexterity',
      'Replenish quantity and no-consume',
      'Cannot Be Frozen',
      'Life and Vitality multiplied by Battle Orders',
      'Damage reduction and resistances for late Hell',
      'Crushing Blow and Open Wounds for bosses',
      'Deadly Strike stacks with the crit package',
      'Magic find on swap and Find Item, with zero cold damage',
      '+Skills for the one-point wonders',
    ]
    expect(guide.priorities.map((item) => item.name)).toEqual(expectedPriorityNames)
    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      assertRawRefs(priority.sources, `priority ${priority.name}`)
    }
    const priorityText = guide.priorities.map((item) => `${item.name} ${item.why}`).join(' ')
    for (const expected of [
      /Weapon damage first/i,
      /Amplify Damage/i,
      /Pierce to 100%/i,
      /Razortail 33%, Wisdom 33% and Warshrike 50%/i,
      /Attack Rating and Dexterity/i,
      /5 attack rating per point plus 75% throw damage scaling/i,
      /Replenish quantity and no-consume/i,
      /Cannot Be Frozen/i,
      /4 life per point/i,
      /Crushing Blow and Open Wounds/i,
      /Deadly Strike stacks/i,
      /zero cold damage/i,
      /\+Skills for the one-point wonders/i,
    ]) {
      expect(priorityText, `gear priorities cover ${expected}`).toMatch(expected)
    }

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `placeholder in keep line ${line}`).not.toMatch(
        /check the item tooltip|No single base is pinned|quest log/i,
      )
    }
    const keepText = guide.keep.join('\n')
    for (const expected of [
      /Throwing Spear \(0 Str \/ 65 Dex, -10\)/,
      /War Javelin \(25\/25, level 18, -10\)/,
      /Flying Axe \(88\/108, level 42, \+10\)/,
      /Winged Axe \(96\/122, level 60, -10\)/,
      /Winged Knife \(45\/142, level 57, -20\)/,
      /Winged Harpoon \(76\/145, level 65, -10\)/,
      /Balrog Spear \(127\/95, level 53, \+10\)/,
      /2-socket Quilted to Ring Mail for Stealth or Smoke/,
      /3-socket Breast Plate to Mage Plate for Peace/,
      /4-socket Dusk Shroud 77 Str/,
      /Archon Plate 103 Str/,
      /Razortail \(Sharkskin Belt 20 Str, level 32\)/,
      /Gore Rider \(War Boots 125 Str, level 47\)/,
      /Laying of Hands \(Bramble Mitts 50 Str, level 63\)/,
      /Phase Blade \(25 Str \/ 136 Dex, level 54\)/,
      /Monarch \(156 Str, level 54\) for Spirit/,
      /Bone Break at level 75/,
      /Tal and Eth for Stealth/,
      /Ohm Jah Lem Eld for Faith/,
    ]) {
      expect(keepText, `keep guidance covers ${expected}`).toMatch(expected)
    }
    for (const ref of guide.keepSources) {
      assertRawRefs([ref], 'gear guide keep')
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
      assertResolvedRefs(priority.sources, `resolved priority ${priority.name}`)
    }
    assertResolvedRefs(resolved.gearGuide.keepSources, 'resolved keep sources')

    for (const page of [pages[0], pages[29], pages[74]]) {
      expect(page.gearGuide.title, `level ${page.level} guide title`).toBe(guide.title)
      expect(page.gearGuide.keepTitle, `level ${page.level} keep title`).toBe(guide.keepTitle)
      expect(page.gearGuide.keep, `level ${page.level} keep`).toEqual(guide.keep)
      const pageKeys = new Set(page.sources.map(refKey))
      for (const ref of [
        ...page.gearGuide.priorities.flatMap((item) => item.sources),
        ...page.gearGuide.keepSources,
      ]) {
        expect(
          pageKeys.has(refKey(ref)),
          `level ${page.level} gear guide source ${refKey(ref)}`,
        ).toBe(true)
      }
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('throw-barbarian-sc endgame skill plan, stats and sources', () => {
  it('fills the endgame skill plan and covers the 8 Nightmare and Hell quest skill points', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore Double Throw Barbarian/)
    expect(endgame.summary).toMatch(/Throwing Mastery, Double Throw and Double Swing/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    assertRawRefs(build.endgame.summarySources, 'endgame summary')

    const current = endgame.skillPlan.currentAt75
    expect(current).toContain('78 points spent')
    expect(current).toContain('20 Throwing Mastery')
    expect(current).toContain('20 Double Throw')
    expect(current).toContain('19 Double Swing')
    expect(current).toContain('10 Battle Orders')
    for (const skill of [
      'Bash',
      'Leap',
      'Howl',
      'Shout',
      'Battle Command',
      'Iron Skin',
      'Natural Resistance',
      'Increased Stamina',
      'Increased Speed',
    ]) {
      expect(current, `currentAt75 ${skill}`).toContain(`1 ${skill}`)
    }

    expect(endgame.skillPlan.finalTarget).toMatch(
      /Max Throwing Mastery, Double Swing, Double Throw and Find Potion/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/keep Battle Orders at 10/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Find Item to 9 or 10/)
    for (const skill of [
      'Bash',
      'Leap',
      'Howl',
      'Shout',
      'Battle Command',
      'Iron Skin',
      'Natural Resistance',
      'Increased Stamina',
      'Increased Speed',
      'Frenzy',
      'Find Potion',
      'Find Item',
      'Grim Ward',
    ]) {
      expect(endgame.skillPlan.finalTarget, `finalTarget ${skill}`).toContain(skill)
    }

    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(
      /8 Nightmare and Hell quest skill points \(4 per difficulty from Den of Evil, Radament and Izual\)/,
    )
    expect(remaining).toMatch(
      /put 1 in Double Swing to finish 20, 1 in Find Potion, 4 in Find Item, 1 in Grim Ward and 1 in Frenzy/,
    )
    expect(remaining).toMatch(
      /The 10 Nightmare and Hell Lam Esen stat points \(5 per difficulty\) go into Vitality/,
    )
    expect(remaining).toMatch(/levels 76\+ max Find Potion then finish Find Item to 9 or 10/)

    expect(endgame.skillPlan.differenceNote).toMatch(
      /The level pages stop at 78 points: 74 level-up points plus the four Normal quest points/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/8 Nightmare and Hell quest points/)
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Find Item, Find Potion, Grim Ward, Frenzy and last Double Swing ranks live on this page/,
    )
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    assertRawRefs(build.endgame.skillPlan.sources, 'endgame skill plan')
  })

  it('defines complete stat targets with the level 75 totals and Dexterity damage rationale', () => {
    const targets = endgamePage.endgame.statTargets
    expect(targets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of targets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      assertResolvedRefs(target.sources, `endgame stat target ${target.stat}`)
    }
    const byStat = new Map(targets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toBe(
      "125 at level 75; raise more only for heavier bases such as 151 for Gheed's Wager, Coven or a Troll Belt and 156 for a Spirit Monarch.",
    )
    expect(byStat.get('Strength')?.note).toMatch(
      /Strength scales throw damage at 75% per point, the same as Dexterity/,
    )
    expect(byStat.get('Strength')?.note).toMatch(
      /every throwing base has 75% Strength and 75% Dexterity scaling/,
    )
    expect(byStat.get('Strength')?.note).toMatch(/Arreat's Face at 118 and Gore Rider at 125/)
    expect(byStat.get('Strength')?.note).toMatch(
      /heavier bases cost points moved from Vitality, and spare points go into Dexterity because it also adds attack rating/,
    )
    expect(byStat.get('Strength')?.note).not.toMatch(/Strength only unlocks gear/)
    expect(byStat.get('Strength')?.target).toMatch(/151 for Gheed's Wager/)
    expect(byStat.get('Strength')?.target).toMatch(/156 for a Spirit Monarch/)

    expect(byStat.get('Dexterity')?.target).toBe(
      '200 at level 75 (180 allocated); 220 to 320 total (200 to 300 stat points) for endgame damage.',
    )
    const dexterity = byStat.get('Dexterity')?.note ?? ''
    expect(dexterity).toMatch(/Throwing bases scale 75% with Dexterity/)
    expect(dexterity).toMatch(/adds throw damage and attack rating/)
    expect(dexterity).toMatch(/Lacerator at 122/)
    expect(dexterity).toMatch(/Warshrike at 142/)
    expect(dexterity).toMatch(/Gargoyle's Bite at 145/)
    expect(dexterity).toMatch(/200 to 300 stat points/)
    expect(dexterity).toMatch(/move spare points from Vitality for more damage/)

    expect(byStat.get('Vitality')?.target).toBe(
      '125 at level 75, all remaining points, plus the 10 Nightmare and Hell Lam Esen points into Vitality.',
    )
    expect(byStat.get('Vitality')?.note).toMatch(/Vitality gives 4 life per point/)
    expect(byStat.get('Vitality')?.note).toMatch(/Battle Orders multiplies it/)
    expect(byStat.get('Vitality')?.note).toMatch(/no shield or block target in softcore/)

    expect(byStat.get('Energy')?.target).toBe('Base 10; no points.')
    expect(byStat.get('Energy')?.note).toMatch(/Energy gives 1 mana per point/)
    expect(byStat.get('Energy')?.note).toMatch(/Insight's Meditation aura/)
  })

  it('resolves endgame sources, keeps the shared howToUse and omits questPointScope', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    assertResolvedRefs(collectRefs(endgamePage), 'endgame page')
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})

describe('throw-barbarian-sc endgame gear, mercenary, breakpoints, farms and notes', () => {
  it('fills every player gear slot with budget, mid and best options and numeric requirements', () => {
    const gear = endgamePage.endgame.gear
    expect(gear.map((slot) => slot.slot)).toEqual([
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
    for (const slot of gear) {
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
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip|No single base is pinned/i,
        )
        expect(option.requirement, `${context} numeric or zero requirement`).toMatch(
          /\d|No Strength or Dexterity requirement/i,
        )
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
        if (option.runewordId) {
          expect(d2rRunewordIds.has(option.runewordId), `${context} d2r runeword`).toBe(true)
          expect(rotwRunewordIds.has(option.runewordId), `${context} rotw runeword`).toBe(true)
        }
      }
    }

    const findOption = (slotId: string, item: string) =>
      gear.find((slot) => slot.slot === slotId)?.options.find((option) => option.item === item)
    expect(findOption('weapon', 'Deathbit')).toMatchObject({
      base: 'Battle Dart',
      requirement: 'Battle Dart 25 Str / 52 Dex / level 44',
    })
    expect(findOption('weapon', 'Deathbit (Upgraded)')).toBeUndefined()
    expect(findOption('weapon', 'The Scalper')).toMatchObject({
      base: 'Francisca',
      requirement: 'Francisca 25 Str / 80 Dex / level 57',
    })
    expect(findOption('weapon', 'Gimmershred')).toMatchObject({
      base: 'Flying Axe',
      requirement: 'Flying Axe 88 Str / 108 Dex / level 70',
    })
    expect(findOption('weapon', "Demon's Arch")).toMatchObject({
      base: 'Balrog Spear',
      requirement: 'Balrog Spear 127 Str / 95 Dex / level 68',
    })
    expect(findOption('weapon', "Gargoyle's Bite")).toMatchObject({
      base: 'Winged Harpoon',
      requirement: 'Winged Harpoon 76 Str / 145 Dex / level 70',
    })
    expect(findOption('weapon', 'Wraith Flight')).toMatchObject({
      base: 'Ghost Glaive',
      requirement: 'Ghost Glaive 89 Str / 137 Dex / level 76',
    })
    expect(findOption('weapon', 'Wraithflight')).toBeUndefined()
    expect(findOption('weapon', 'Ethereal Lacerator')).toMatchObject({
      base: 'Winged Axe',
      requirement: 'Winged Axe 96 Str / 122 Dex / level 68',
    })
    expect(findOption('weapon', 'Ethereal Warshrike')).toMatchObject({
      base: 'Winged Knife',
      requirement: 'Winged Knife 45 Str / 142 Dex / level 75',
    })
    expect(findOption('offhand', 'Ethereal Lacerator (off-hand)')?.requirement).toBe(
      'Winged Axe 96 Str / 122 Dex / level 68',
    )
    expect(findOption('offhand', 'Ethereal Warshrike (off-hand)')?.requirement).toBe(
      'Winged Knife 45 Str / 142 Dex / level 75',
    )

    expect(findOption('helm', 'Lore')?.requirement).toContain('Lore requires level 27')
    expect(findOption('helm', 'Hearth')?.requirement).toContain('Hearth requires level 35')
    expect(findOption('helm', 'Wisdom')?.requirement).toContain('Wisdom requires level 45')
    expect(findOption('helm', 'Rockstopper')).toMatchObject({
      requirement: '43 Str / level 31',
    })
    expect(findOption('helm', 'Immortal King\'s Will')?.requirement).toBe(
      'Avenger Guard 65 Str / level 47',
    )
    expect(findOption('helm', 'Coven')?.requirement).toBe(
      'Destroyer Helm 151 Str / level 54; Coven requires level 51',
    )
    expect(findOption('helm', "Arreat's Face")).toMatchObject({
      base: 'Slayer Guard',
      requirement: 'Slayer Guard 118 Str / level 42',
    })
    expect(findOption('helm', "Guillaume's Face")?.requirement).toBe(
      'Winged Helm 115 Str / level 34',
    )
    expect(findOption('helm', 'Crown of Ages')?.requirement).toBe('174 Str / level 82')
    expect(findOption('helm', 'Harlequin Crest')?.requirement).toBe('50 Str / level 62')
    expect(findOption('helm', "Artisan's Diadem of Speed")?.requirement).toBe(
      'Diadem 0 Str / 0 Dex / level 64',
    )

    expect(findOption('body', 'Stealth')?.requirement).toContain('Stealth requires level 17')
    expect(findOption('body', 'Peace')?.requirement).toBe(
      'Base varies for 3 sockets: Breast Plate 30 Str, Ring Mail 36 Str, Light Plate 41 Str, Mage Plate 55 Str; Peace requires level 29',
    )
    expect(findOption('body', 'Myth')?.requirement).toContain('Myth requires level 25')
    expect(findOption('body', 'Smoke')?.requirement).toContain('Smoke requires level 37')
    expect(findOption('body', 'Treachery')?.requirement).toContain('Treachery requires level 43')
    expect(findOption('body', 'Hustle')?.requirement).toContain('Hustle requires level 39')
    expect(findOption('body', 'Skin of the Vipermagi')?.requirement).toBe('43 Str / level 29')
    expect(findOption('body', 'Fortitude')?.requirement).toContain('Dusk Shroud 77')
    expect(findOption('body', 'Fortitude')?.requirement).toContain('Archon Plate 103')
    expect(findOption('body', 'Fortitude')?.requirement).toContain('Fortitude requires level 59')
    expect(findOption('body', 'Enigma')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
      requiredDexterity: 0,
    })
    expect(findOption('body', 'Chains of Honor')).toMatchObject({
      base: 'Dusk Shroud',
      runewordId: 'chains-of-honor',
      requirement: 'Dusk Shroud base: 77 Str; Chains of Honor requires level 63',
    })
    expect(findOption('body', "Skullder's Ire")?.requirement).toBe('97 Str / level 42')

    expect(findOption('gloves', 'Bloodfist')?.requirement).toBe('level 9')
    expect(findOption('gloves', "Sigon's Gage")?.requirement).toBe('Gauntlets 60 Str / level 6')
    expect(findOption('gloves', "Death's Hand")?.requirement).toBe(
      'Leather Gloves 0 Str / level 6',
    )
    expect(findOption('gloves', 'Blood crafted gloves')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )
    expect(findOption('gloves', 'Rare IAS gloves')?.requirement).toBe(
      'No Strength or Dexterity requirement.',
    )
    expect(findOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: '50 Str / level 63',
      requiredStrength: 50,
    })
    expect(findOption('gloves', "Immortal King's Forge")?.requirement).toBe(
      'War Gauntlets 110 Str / level 30',
    )

    expect(findOption('belt', 'Shopped life and resistance belt')?.requirement).toBe(
      'Plated Belt 60 Str / level 0',
    )
    expect(findOption('belt', 'Goldwrap')?.requirement).toBe('45 Str / level 27')
    expect(findOption('belt', 'String of Ears')?.requirement).toBe('20 Str / level 29')
    expect(findOption('belt', "Nosferatu's Coil")?.requirement).toBe(
      'Vampirefang Belt 50 Str / level 51',
    )
    expect(findOption('belt', "Thundergod's Vigor")?.requirement).toBe(
      'War Belt 110 Str / level 47',
    )
    expect(findOption('belt', "Verdungo's Hearty Cord")?.requirement).toBe(
      '106 Str / level 63',
    )
    expect(findOption('belt', "Gheed's Wager")?.requirement).toBe('Troll Belt 151 Str / level 71')
    expect(findOption('belt', 'Razortail')?.requirement).toBe(
      'Sharkskin Belt 20 Str / level 32',
    )
    expect(findOption('belt', 'Arachnid Mesh')?.requirement).toBe('50 Str / level 80')

    expect(findOption('boots', 'Shopped FRW and resistance boots')?.requirement).toBe(
      'Heavy Boots 18 Str / level 0',
    )
    expect(findOption('boots', "Hsarus' Iron Heel")?.requirement).toBe('30 Str / level 3')
    expect(findOption('boots', 'Goblin Toe')?.requirement).toBe(
      'Light Plated Boots 50 Str / level 22',
    )
    expect(findOption('boots', "Natalya's Soul")?.requirement).toBe('65 Str / level 25')
    expect(findOption('boots', 'War Traveler')?.requirement).toBe('95 Str / level 42')
    expect(findOption('boots', 'Gore Rider')?.requirement).toBe(
      'War Boots 125 Str / level 47',
    )
    expect(findOption('boots', "Aldur's Advance")?.requirement).toBe('95 Str / level 45')
    expect(findOption('boots', "Immortal King's Pillar")?.requirement).toBe(
      'War Boots 125 Str / level 31',
    )

    expect(findOption('amulet', 'Rare skills and resistance amulet')?.requirement).toBe(
      'No Strength or Dexterity requirement.',
    )
    expect(findOption('amulet', 'The Mahim-Oak Curio')?.requirement).toBe('level 25')
    expect(findOption('amulet', "Saracen's Chance")?.requirement).toBe('level 47')
    expect(findOption('amulet', "Atma's Scarab")?.requirement).toBe('level 60')
    expect(findOption('amulet', "The Cat's Eye")?.requirement).toBe('level 50')
    expect(findOption('amulet', "Seraph's Hymn")?.requirement).toBe('level 65')
    expect(findOption('amulet', "Highlord's Wrath")?.requirement).toBe('level 65')
    expect(findOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe('level 67')
    expect(findOption('amulet', 'Metalgrid')?.requirement).toBe('level 81')

    expect(findOption('ring', 'Rare attack rating ring')?.requirement).toBe(
      'No Strength or Dexterity requirement.',
    )
    expect(findOption('ring', 'Angelic Halo and Angelic Wings (2-piece)')?.requirement).toBe(
      'level 12 for both pieces',
    )
    expect(findOption('ring', 'Nagelring or Manald Heal')?.requirement).toBe(
      'Nagelring level 7; Manald Heal level 15',
    )
    expect(findOption('ring', 'Dwarf Star')?.requirement).toBe('level 45')
    expect(findOption('ring', "Nature's Peace")?.requirement).toBe('level 69')
    expect(findOption('ring', 'Raven Frost')).toMatchObject({
      requirement: 'level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(findOption('ring', "Bul-Kathos' Wedding Band")?.requirement).toBe('level 58')
    expect(findOption('ring', 'Wisp')?.requirement).toBe('level 76')

    expect(findOption('charms', "Gheed's Fortune")?.requirement).toBe('level 62')
    expect(findOption('charms', 'Hellfire Torch and Annihilus')?.requirement).toBe(
      'Hellfire Torch: level 75; Annihilus: level 70',
    )
    expect(findOption('charms', 'Bone Break')?.requirement).toBe('level 75')

    expect(findOption('weapon-swap', 'Staff of Teleportation')?.requirement).toContain(
      'shop staves need level 24 for Teleport charges',
    )
    expect(findOption('weapon-swap', '2x Hustle Phase Blade')).toMatchObject({
      base: 'Phase Blade',
      runewordId: 'hustle',
      requirement: 'Phase Blade base: 25 Str / 136 Dex; Hustle requires level 39',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(findOption('weapon-swap', 'Harmony bow')?.requirement).toBe(
      'Ward Bow 72 Str / 146 Dex / level 60; Harmony requires level 39',
    )
    expect(findOption('weapon-swap', "Naj's Puzzler")?.requirement).toBe('level 78')
    expect(findOption('weapon-swap', 'Wizardspike')?.requirement).toBe(
      '38 Str / 75 Dex / level 61',
    )
    expect(findOption('weapon-swap', 'Enigma and Spirit Monarch')?.requirement).toBe(
      'Mage Plate 55 Str / level 25; Enigma requires level 65; Spirit Monarch 156 Str / level 54; Spirit requires level 25',
    )
    expect(findOption('weapon-swap', 'Heart of the Oak')?.requirement).toBe(
      'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
    )
  })

  it('fills the mercenary plan with budget, mid and best gear and complete notes', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice.trim()).not.toBe('')
    expect(mercenary.choice).toMatch(/Act 1 Fire Rogue with Faith/)
    expect(mercenary.choice).toMatch(/Act 2 Might with Hustle and Insight/)
    expect(mercenary.note).toMatch(/avoids cold damage that would shatter corpses/)
    expect(mercenary.note).toMatch(/Act 5 Frenzy mercenary/)
    expect(mercenary.differenceNote).toMatch(/Act 1 Fire with Faith/)
    expect(mercenary.differenceNote).toMatch(/The Reaper's Toll/)
    expect(mercenary.differenceNote).toMatch(/Avoid Pride because its Freezes Target/)
    expect(mercenary.sources.length).toBeGreaterThan(0)
    assertRawRefs(build.endgame.mercenary.sources, 'mercenary')
    expect(mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    for (const slot of mercenary.gear) {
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
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip|No single base is pinned/i,
        )
        expect(option.requirement, `${context} numeric or zero requirement`).toMatch(
          /\d|No Strength or Dexterity requirement/i,
        )
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
        if (option.runewordId) {
          expect(d2rRunewordIds.has(option.runewordId), `${context} d2r runeword`).toBe(true)
          expect(rotwRunewordIds.has(option.runewordId), `${context} rotw runeword`).toBe(true)
        }
      }
    }
    const findMercOption = (slotId: string, item: string) =>
      mercenary.gear
        .find((slot) => slot.slot === slotId)
        ?.options.find((option) => option.item === item)
    expect(findMercOption('merc-weapon', 'Insight')).toMatchObject({
      base: '4-socket Bill',
      runewordId: 'insight',
      requirement: 'Bill 95 Str / level 25; Insight requires level 27',
    })
    expect(findMercOption('merc-weapon', 'Hustle')).toMatchObject({
      base: 'Phase Blade',
      runewordId: 'hustle',
      requirement: 'Phase Blade base: 25 Str / 136 Dex; Hustle requires level 39',
    })
    expect(findMercOption('merc-weapon', 'Lawbringer')?.requirement).toBe(
      'Flail 41 Str / 35 Dex / level 0; Lawbringer requires level 43',
    )
    expect(findMercOption('merc-weapon', 'Obedience')?.requirement).toContain(
      'Obedience requires level 41',
    )
    expect(findMercOption('merc-weapon', 'Faith')?.requirement).toBe(
      'Ward Bow 72 Str / 146 Dex / level 60; Faith requires level 65',
    )
    expect(findMercOption('merc-weapon', "The Reaper's Toll")?.requirement).toBe(
      'Thresher 152 Str / 118 Dex / level 75',
    )
    expect(findMercOption('merc-weapon', 'Pride')?.requirement).toBe(
      'Thresher 152 Str / 118 Dex / level 53; Pride requires level 67',
    )
    expect(findMercOption('merc-armor', 'Smoke')?.requirement).toContain(
      'Smoke requires level 37',
    )
    expect(findMercOption('merc-armor', 'Duress')?.requirement).toContain(
      'Duress requires level 47',
    )
    expect(findMercOption('merc-armor', 'Treachery')?.requirement).toContain(
      'Treachery requires level 43',
    )
    expect(findMercOption('merc-armor', 'Shaftstop')?.requirement).toBe(
      'Mesh Armor 92 Str / level 38',
    )
    expect(findMercOption('merc-armor', 'Fortitude')?.requirement).toContain(
      'Fortitude requires level 59',
    )
    expect(findMercOption('merc-helm', 'Bulwark')?.requirement).toContain(
      'Bulwark requires level 35',
    )
    expect(findMercOption('merc-helm', 'Cure')?.requirement).toContain('Cure requires level 35')
    expect(
      findMercOption('merc-helm', "Rockstopper or Tal Rasha's Horadric Crest")?.requirement,
    ).toBe("Rockstopper: 43 Str / level 31; Tal Rasha's Horadric Crest: 55 Str / level 66")
    expect(findMercOption('merc-helm', 'Vampire Gaze')?.requirement).toBe(
      'Grim Helm 58 Str / level 41',
    )
    expect(findMercOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: '102 Str / level 83',
      requiredStrength: 102,
      requiredDexterity: 0,
    })
  })

  it('lists sourced breakpoints with the wave-3 values', () => {
    const breakpoints = endgamePage.endgame.breakpoints
    expect(breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Double Throw attack speed',
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
    ])
    for (const breakpoint of breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      assertResolvedRefs(breakpoint.sources, `breakpoint ${breakpoint.name}`)
    }
    const byName = (name: string) => {
      const breakpoint = breakpoints.find((entry) => entry.name === name)
      expect(breakpoint, `breakpoint ${name}`).toBeDefined()
      return breakpoint
    }
    expect(byName('Double Throw attack speed')?.target).toBe(
      'About 7.14 frames per attack with dual Lacerator and 30% IAS on the primary, dropping to about 4.48 frames with a full 50% Frenzy stack.',
    )
    expect(byName('Double Throw attack speed')?.note).toMatch(/averages both weapon speeds/)
    expect(byName('Double Throw attack speed')?.note).toMatch(/Frenzy/)
    expect(byName('Double Throw attack speed')?.note).toMatch(/D2Planner/)
    expect(byName('Faster Cast Rate (FCR)')?.target).toBe(
      '105% on weapon swap for 8-frame Teleport; barbarian FCR is 63% and 86% for 9 frames, 105% for 8 frames and 200% for 7 frames.',
    )
    expect(byName('Faster Cast Rate (FCR)')?.note).toMatch(/never Double Throw/)
    expect(byName('Faster Hit Recovery (FHR)')?.target).toBe(
      '27% FHR on the Standard setup; barbarian FHR is 7% for 8 frames, 15% for 7, 27% for 6, 48% for 5, 86% for 4 and 200% for 3.',
    )
    expect(byName('Faster Hit Recovery (FHR)')?.note).toMatch(/not required for survivability/)
    expect(byName('Faster Block Rate (FBR)')?.target).toBe(
      '42% FBR only if you add a hardcore-style Stormshield swap; barbarian FBR is 9% for 6 frames, 20% for 5, 42% for 4 and 86% for 3.',
    )
    expect(byName('Faster Block Rate (FBR)')?.note).toMatch(/Softcore carries no shield and no block target/)
    expect(byName('Faster Block Rate (FBR)')?.note).toMatch(/Stormshield/)
  })

  it('lists endgame farming spots and notes with sourcing and complete copy', () => {
    const farms = endgamePage.endgame.farmingSpots
    expect(farms.map((farm) => farm.name)).toEqual([
      'The Countess',
      'The Pit',
      'Andariel',
      'Stony Tomb',
      'Ancient Tunnels',
      'The Summoner',
      'Arachnid Lair',
      'Lower Kurast',
      'Ruined Temple',
      'Travincal',
      'City of the Damned and River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ])
    for (const farm of farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBe(99)
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertResolvedRefs(farm.sources, `endgame farm ${farm.id}`)
    }
    expect(farms.some((farm) => farm.starter === true)).toBe(true)
    expect(farms.some((farm) => farm.starter !== true)).toBe(true)
    expect(farms.find((farm) => farm.id === 'endgame-countess')?.starter).toBe(true)
    expect(farms.find((farm) => farm.id === 'endgame-chaos')?.why).toMatch(
      /physical immunes and Diablo make it slower without Amplify Damage/,
    )
    expect(farms.find((farm) => farm.id === 'endgame-nihlathak')?.why).toMatch(
      /corpse explosion danger/,
    )

    const notes = endgamePage.endgame.notes
    expect(notes.map((note) => note.title)).toEqual([
      'Battle Cry is optional',
      'Find Item ranks',
      'Mercenary choice',
      'Cold damage versus Find Item',
      'Physical immunes',
      'Respecs',
      'Softcore versus Hardcore',
      'Attack speed and Frenzy',
      'Levelling expectation',
      'Breakpoint caveat',
    ])
    for (const note of notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertResolvedRefs(note.sources, `endgame note ${note.title}`)
    }
    const noteText = new Map(notes.map((note) => [note.title, note.text]))
    expect(noteText.get('Battle Cry is optional')).toMatch(/Taunt and Battle Cry/)
    expect(noteText.get('Find Item ranks')).toMatch(/Find Item at 10/)
    expect(noteText.get('Find Item ranks')).toMatch(/78 points/)
    expect(noteText.get('Find Item ranks')).toMatch(/8 quest points/)
    expect(noteText.get('Mercenary choice')).toMatch(/Act 1 Fire with Faith/)
    expect(noteText.get('Mercenary choice')).toMatch(/Pride can override Find Item/)
    expect(noteText.get('Mercenary choice')).toMatch(/The Reaper's Toll overwrites Amplify Damage/)
    expect(noteText.get('Cold damage versus Find Item')).toMatch(/Even 1 cold damage/)
    expect(noteText.get('Cold damage versus Find Item')).toMatch(/Gimmershred/)
    expect(noteText.get('Cold damage versus Find Item')).toMatch(/Raven Frost/)
    expect(noteText.get('Physical immunes')).toMatch(/Lacerator or Atma's Scarab/)
    expect(noteText.get('Physical immunes')).toMatch(/Bone Break at level 75/)
    expect(noteText.get('Physical immunes')).toMatch(/Grim Ward does not work on elites/)
    expect(noteText.get('Respecs')).toMatch(/level 30 respec is optional/)
    expect(noteText.get('Respecs')).toMatch(/two respecs banked for Nightmare and Hell/)
    expect(noteText.get('Respecs')).toMatch(/Howl respec is only for Nihlathak farming/)
    expect(noteText.get('Softcore versus Hardcore')).toMatch(/no shield or block target/)
    expect(noteText.get('Softcore versus Hardcore')).toMatch(/Stormshield with Shael on swap/)
    expect(noteText.get('Softcore versus Hardcore')).toMatch(/75% block/)
    expect(noteText.get('Softcore versus Hardcore')).toMatch(/42% FBR/)
    expect(noteText.get('Attack speed and Frenzy')).toMatch(/Frenzy stacks up to 9 times/)
    expect(noteText.get('Attack speed and Frenzy')).toMatch(/0 to 50% skill IAS/)
    expect(noteText.get('Attack speed and Frenzy')).toMatch(
      /Flying Axe throws slower than Winged Axe/,
    )
    expect(noteText.get('Levelling expectation')).toMatch(/weapon dependent/)
    expect(noteText.get('Levelling expectation')).toMatch(/no throwing weapon runewords/)
    expect(noteText.get('Breakpoint caveat')).toMatch(
      /No published numeric Double Throw IAS table/,
    )
    expect(noteText.get('Breakpoint caveat')).toMatch(/D2Planner/)
  })

  it('keeps endgame copy free of em-dashes and placeholder wording', () => {
    const strings = collectStrings({ endgame: endgamePage, build: build.endgame })
    for (const text of new Set(strings)) {
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      expect(text, `placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip|No single base is pinned|quest log|no source mentions it|dossier|\bplaceholder\b|\bTODO\b/i,
      )
    }
  })
})
