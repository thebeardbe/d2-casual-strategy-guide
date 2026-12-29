import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { runewordsForVersion } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireElementalBowazon(): CharacterBuild {
  const build = findBuildById('elemental-bowazon-sc')
  if (!build) throw new Error('Missing elemental-bowazon-sc build')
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

const build = requireElementalBowazon()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const d2rRunewordIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
const rotwRunewordIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))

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

describe('elemental-bowazon-sc gear milestones and requirements', () => {
  it('gives every gear milestone concrete numeric requirement text and sourcing', () => {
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

      const pageKeys = new Set(page.sources.map(refKey))
      for (const item of [...page.gear, ...page.currentGear, ...page.nextGear]) {
        for (const ref of item.sources) {
          expect(
            pageKeys.has(refKey(ref)),
            `level ${page.level} page source for ${item.item} ${refKey(ref)}`,
          ).toBe(true)
        }
      }
    }
  })

  it('resolves a non-placeholder stat check for every gear milestone and gear card', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === milestone.item && item.slot === milestone.slot,
      )
      expect(resolved, `level ${milestone.level} ${milestone.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${milestone.level} ${milestone.item}`
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder statCheck`).not.toMatch(
        /No single base is pinned|check the item tooltip/i,
      )
    }
    for (const page of pages) {
      for (const item of [...page.gear, ...page.currentGear, ...page.nextGear]) {
        const itemContext = `level ${page.level} ${item.slot} ${item.item}`
        expect(item.statCheck?.trim(), `${itemContext} statCheck`).not.toBe('')
        expect(item.statCheck, `${itemContext} placeholder statCheck`).not.toMatch(
          /No single base is pinned|check the item tooltip/i,
        )
      }
    }
  })

  it('resolves key milestone requirements from the dossier numbers', () => {
    const byLevelAndItem = (level: number, item: string) =>
      pages[level - 1].gear.find((entry) => entry.item === item)

    expect(byLevelAndItem(2, "Hunter's Bow or any bow")).toMatchObject({
      requirement: "Hunter's Bow 28 Dex / base level 5; 4 sockets",
      requiredDexterity: 28,
    })
    expect(byLevelAndItem(5, 'Gemmed bow with rubies')?.requirement).toBe(
      "Any open-socket bow; Hunter's Bow 28 Dex / base level 5; socket with rubies",
    )
    expect(byLevelAndItem(12, 'Faster shopped bow')).toMatchObject({
      requirement: "Hunter's Bow 0 Str / 28 Dex / level 5; Composite Bow 25 Str / 35 Dex / level 12; any bow base you can hold",
    })
    expect(byLevelAndItem(12, '3-row belt (12 potion slots)')).toMatchObject({
      requirement: 'Belt 25 Str / base level 12; 3 potion rows',
      requiredStrength: 25,
    })
    expect(byLevelAndItem(17, 'Stealth')).toMatchObject({
      requirement: 'Studded Leather 27 Str; Stealth requires level 17',
      requiredStrength: 27,
      runewordId: 'stealth',
    })
    expect(byLevelAndItem(21, 'Zephyr')).toMatchObject({
      requirement: 'Any 2-socket bow; Zephyr requires level 21',
      statCheck:
        "Any 2-socket bow works; Hunter's Bow needs 28 Dexterity and Composite Bow needs 25 Strength and 35 Dexterity.",
    })
    expect(byLevelAndItem(24, 'Teleport staff (shopped)')).toMatchObject({
      requirement: 'Battle Staff 0 Str / 0 Dex; Teleport charges require level 24',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(25, 'Edge')?.requirement).toBe(
      'Any 3-socket bow; Edge requires level 25',
    )
    expect(byLevelAndItem(27, 'Lore')).toMatchObject({
      requirement: 'Cap 0 Str; Lore requires level 27',
      requiredStrength: 0,
      runewordId: 'lore',
    })
    expect(byLevelAndItem(27, 'Insight')).toMatchObject({
      requirement: 'Partizan 113 Str / 67 Dex / level 23; Insight requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
      runewordId: 'insight',
    })
    expect(byLevelAndItem(28, 'Peasant Crown or Tarnhelm')).toMatchObject({
      requirement:
        'War Hat 20 Str / level 22 (Peasant Crown level 28); Skull Cap 15 Str (Tarnhelm level 15)',
      requiredStrength: 20,
    })
    expect(byLevelAndItem(29, 'Peace')).toMatchObject({
      requirement: 'Breast Plate 30 Str; Peace requires level 29',
      requiredStrength: 30,
    })
    expect(byLevelAndItem(32, 'Razortail')).toMatchObject({
      requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32',
      requiredStrength: 20,
    })
    expect(byLevelAndItem(35, 'Hearth')).toMatchObject({
      requirement:
        '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Hearth requires level 35',
      runewordId: 'hearth',
    })
    expect(byLevelAndItem(35, 'Bulwark')).toMatchObject({
      requirement:
        '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
      runewordId: 'bulwark',
    })
    expect(byLevelAndItem(36, 'Silkweave')).toMatchObject({
      requirement: 'Mesh Boots 65 Str / level 25; Silkweave requires level 36',
      requiredStrength: 65,
    })
    expect(byLevelAndItem(37, 'Smoke')).toMatchObject({
      requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
      requiredStrength: 12,
      runewordId: 'smoke',
    })
    expect(byLevelAndItem(39, 'Melody')?.requirement).toBe(
      'Any 3-socket bow; Melody requires level 39',
    )
    expect(byLevelAndItem(39, 'Harmony')?.requirement).toBe(
      'Any 4-socket bow; Harmony requires level 39',
    )
    expect(byLevelAndItem(39, 'Witchwild String')).toMatchObject({
      requirement: 'Short Siege Bow 65 Str / 80 Dex / level 25; Witchwild String requires level 39',
      requiredStrength: 65,
      requiredDexterity: 80,
    })
    expect(byLevelAndItem(41, 'Buriza-Do Kyanon')).toMatchObject({
      requirement: 'Ballista 110 Str / 80 Dex / level 25; Buriza-Do Kyanon requires level 41',
      requiredStrength: 110,
      requiredDexterity: 80,
    })
    expect(byLevelAndItem(42, "Lycander's Aim")).toMatchObject({
      requirement: "Ceremonial Bow 73 Str / 110 Dex / level 35; Lycander's Aim requires level 42",
      requiredStrength: 73,
      requiredDexterity: 110,
    })
    expect(byLevelAndItem(43, 'Treachery')).toMatchObject({
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
      runewordId: 'treachery',
    })
    expect(byLevelAndItem(45, 'Wisdom')).toMatchObject({
      requirement:
        '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45',
      runewordId: 'wisdom',
    })
    expect(byLevelAndItem(45, 'Raven Frost')).toMatchObject({
      requirement: 'Raven Frost requires level 45; no Strength or Dexterity requirement',
    })
    expect(byLevelAndItem(48, "Horazon's Hold")).toMatchObject({
      requirement: "Demonhide Gloves 20 Str / level 21; Horazon's Hold requires level 48",
      requiredStrength: 20,
    })
    expect(byLevelAndItem(50, "The Cat's Eye")?.requirement).toBe(
      "The Cat's Eye requires level 50; no Strength or Dexterity requirement",
    )
    expect(byLevelAndItem(51, "Nosferatu's Coil")).toMatchObject({
      requirement: "Vampirefang Belt 50 Str / level 51; Nosferatu's Coil requires level 51",
      requiredStrength: 50,
    })
    expect(byLevelAndItem(55, 'Flickering Flame')).toMatchObject({
      requirement: 'Diadem 0 Str / level 64; Flickering Flame requires level 55',
      requiredStrength: 0,
      runewordId: 'flickering-flame',
    })
    expect(byLevelAndItem(59, 'Fortitude')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
      runewordId: 'fortitude',
    })
    expect(byLevelAndItem(60, "Atma's Scarab")?.requirement).toBe(
      "Atma's Scarab requires level 60; no Strength or Dexterity requirement",
    )
    expect(byLevelAndItem(62, 'Harlequin Crest (Shako)')).toMatchObject({
      requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(byLevelAndItem(63, 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(byLevelAndItem(65, 'Ice')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Ice requires level 65',
      requiredStrength: 87,
      requiredDexterity: 187,
    })
    expect(byLevelAndItem(65, 'Faith')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Faith requires level 65',
      requiredStrength: 87,
      requiredDexterity: 187,
    })
    expect(byLevelAndItem(65, "Highlord's Wrath")?.requirement).toBe(
      "Highlord's Wrath requires level 65; no Strength or Dexterity requirement",
    )
    expect(byLevelAndItem(67, "Nightwing's Veil")).toMatchObject({
      requirement: "Spired Helm 192 Str / level 59; Nightwing's Veil requires level 67",
      requiredStrength: 192,
    })
    expect(byLevelAndItem(67, 'Mist')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Mist requires level 67',
      requiredStrength: 87,
      requiredDexterity: 187,
      runewordId: 'mist',
    })
    expect(byLevelAndItem(67, "Horazon's Legacy")).toMatchObject({
      requirement: "Mirrored Boots 163 Str / level 60; Horazon's Legacy requires level 67",
      requiredStrength: 163,
    })
    expect(byLevelAndItem(70, "M'avina's Caster")).toMatchObject({
      requirement:
        "Grand Matron Bow 108 Str / 152 Dex / level 58; M'avina's Caster requires level 70",
      requiredStrength: 108,
      requiredDexterity: 152,
    })
    expect(byLevelAndItem(73, 'Veil of Steel')).toMatchObject({
      requirement: 'Spired Helm 192 Str / level 59; Veil of Steel requires level 73',
      requiredStrength: 192,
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
    for (const expected of [
      'stealth',
      'lore',
      'insight',
      'hearth',
      'bulwark',
      'smoke',
      'treachery',
      'wisdom',
      'flickering-flame',
      'fortitude',
      'mist',
      'spirit',
      "ancients-pledge",
      'ground',
      'temper',
      'duress',
      'chains-of-honor',
      'enigma',
      'call-to-arms',
      'obedience',
      'infinity',
    ]) {
      expect(ids, `uses runeword ${expected}`).toContain(expected)
    }
  })

  it('gives shop windows and farm stops non-empty guidance with valid ranges and sources', () => {
    const shops = build.milestones.shops
    expect(shops.map((shop) => shop.id)).toEqual([
      'early-charsi',
      'early-akara-javelins',
      'early-farah-belt',
      'early-ormus-teleport',
      'mid-lower-resist-wand',
      'mid-nightmare-vendor-gear',
      'mid-nightmare-alacrity',
      'mid-hell-vendor-gear',
    ])
    for (const shop of shops) {
      expect(shop.id.trim(), 'shop id').not.toBe('')
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.note?.trim(), `${shop.id} note`).not.toBe('')
      expect(shop.fromLevel, `${shop.id} from`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.fromLevel, `${shop.id} min`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${shop.id} max`).toBeLessThanOrEqual(build.lastLevel)
      expect(['normal', 'nightmare', 'hell'], `${shop.id} difficulty`).toContain(
        shop.difficulty,
      )
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(shops.find((shop) => shop.id === 'early-ormus-teleport')).toMatchObject({
      npc: 'Ormus',
      fromLevel: 20,
      toLevel: 23,
    })
    expect(shops.find((shop) => shop.id === 'mid-hell-vendor-gear')).toMatchObject({
      fromLevel: 55,
      toLevel: 75,
      difficulty: 'hell',
    })

    const farms = build.milestones.farms
    expect(farms.map((farm) => farm.id)).toEqual([
      'early-normal-countess',
      'early-normal-eldritch',
      'early-normal-cows',
      'mid-nightmare-countess',
      'mid-nightmare-mephisto',
      'mid-nightmare-lower-kurast',
      'mid-nightmare-cows',
      'late-hell-countess',
      'late-hell-lower-kurast',
      'late-terror-zones',
      'late-hell-ancient-tunnels',
      'late-hell-mausoleum-andariel',
      'late-hell-cows-stony-tomb',
      'late-hell-eldritch-shenk',
      'late-hell-travincal-chaos',
      'late-hell-worldstone-baal',
    ])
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
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(farms.find((farm) => farm.id === 'early-normal-countess')?.players).toMatch(
      /players 1/,
    )
    expect(farms.find((farm) => farm.id === 'early-normal-eldritch')?.players).toMatch(
      /players 8/,
    )
    expect(farms.find((farm) => farm.id === 'mid-nightmare-lower-kurast')?.players).toMatch(
      /players 7/,
    )
    expect(farms.find((farm) => farm.id === 'late-hell-lower-kurast')?.players).toMatch(
      /players 7/,
    )
    const terrorZones = farms.find((farm) => farm.id === 'late-terror-zones')
    expect(terrorZones?.players).toMatch(/players 8/)
    expect(terrorZones?.why).toMatch(/2026 run levels them at players 8/)
    expect(farms.filter((farm) => farm.starter === true).length).toBeGreaterThan(0)
    expect(farms.some((farm) => farm.starter !== true)).toBe(true)
  })
})

describe('elemental-bowazon-sc gear guide config', () => {
  it('uses the bow and gear keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which bows and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.map((item) => item.name)).toEqual([
      'Plus to bow and crossbow skills',
      'Increased attack speed',
      'Attack rating for piercing',
      'Mana sustain',
      'Piercing attack and Pierce percentage',
      'Added fire damage',
      'Cannot Be Frozen',
      'Resistances, fire and lightning first',
      'Cold skill damage and enemy cold resistance',
      'Faster run/walk',
      'Life and Vitality',
      'Magic find is a nice extra while leveling',
      'Bow base speed over bow damage',
    ])
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    expect(build.scepters).toEqual(guide.keep)
    expect(build.scepterSources).toEqual(guide.keepSources)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
    const priorityText = guide.priorities.map((item) => `${item.name} ${item.why}`).join(' ')
    for (const expected of [
      /\+\d bow and crossbow skills base/,
      /Freezing Arrow and Immolation Arrow/,
      /shoot faster with more plus skills/,
      /arrow still rolls a hit check to pierce/i,
      /Freezing Arrow costs 36 plus 1 per level and Exploding Arrow 20 plus 1 per level/,
      /Six base points reach 67% with Peace and 69% with Peace plus Lore/,
      /Razortail adds 33%/,
      /Flat fire damage/,
      /140 to 270 fire damage/,
      /no shield slot to cover Cannot Be Frozen/,
      /Hearth, Wisdom, Raven Frost, Horazon's Legacy and Duriel's Shell/,
      /fire and lightning resistance first/,
      /Nightwing's Veil, Ice and Cold Rupture/,
      /25% to 40% faster run\/walk/,
      /3 life per point/,
      /Magic find pieces help while you level and farm/,
      /Lower bases like Hunter's Bow and Stag Bow/,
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
      /Hunter's Bow \(28 Dex, 4 sockets, -10 speed\)/,
      /Stag Bow \(30 Str \/ 45 Dex, 5 sockets\)/,
      /Reflex Bow \(35 \/ 60, 5 sockets\)/,
      /Razor Bow \(25 \/ 62\)/,
      /Double Bow \(58 \/ 73\)/,
      /Blade Bow \(76 \/ 119\)/,
      /Matriarchal Bow \(87 \/ 187, 5 sockets, -10\)/,
      /Grand Matron Bow \(108 \/ 152, 5 sockets\)/,
      /2-socket Studded Leather 27 Str for Stealth/,
      /3-socket Breast Plate 30 Str for Peace/,
      /3-socket Mage Plate 55 Str for Treachery/,
      /4-socket Dusk Shroud 77 Str or Wire Fleece 111 Str/,
      /Sharkskin Belt 20 Str for Razortail/,
      /Plated Belt 60 Str/,
      /Vampirefang Belt 50 Str for Nosferatu's Coil/,
      /Mesh Boots 65 Str, Battle Boots 95 Str and Mirrored Boots 163 Str/,
      /Demonhide Gloves 20 Str for Horazon's Hold/,
      /Bramble Mitts 50 Str for Laying of Hands/,
      /Battle Gauntlets 88 Str for Lava Gout/,
      /4-socket Partizan 113 Str \/ 67 Dex/,
      /Bill 95 Str, Scythe 41 \/ 41, 5-socket Thresher 152 \/ 118 and Cryptic Axe 165 \/ 103/,
      /Scepters and claws are not relevant/,
      /one chipped gem plus one Ort/,
      /Ral plus amethyst plus a white weapon rolls random sockets/,
      /Larzuk's socket quest guarantees the maximum sockets/,
      /Cold Rupture or Renewed Flame Rift/,
    ]) {
      expect(keepText, `keep guidance covers ${expected}`).toMatch(expected)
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
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved source`).toBe(true)
        expect(ref.label.trim()).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
      }
    }
    for (const ref of resolved.gearGuide.keepSources) {
      expect(sourceById.has(ref.sourceId), `resolved keep source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    for (const page of [pages[0], pages[48], pages[74]]) {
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
    const endgameKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(endgameKeys.has(refKey(ref)), `endgame gear guide source ${refKey(ref)}`).toBe(true)
    }
  })
})

describe('elemental-bowazon-sc endgame skill plan and stats', () => {
  it('fills the skill plan facts and covers the 8 Nightmare and Hell quest skill points', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/respec at level 49/)
    expect(endgame.summary).toMatch(/Freezing Arrow with Immolation Arrow/)
    expect(endgame.summary).toMatch(/Faith or Ice bows/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of endgame.summarySources) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75).toBe(
      'At level 75 the level page spends 78 points: 20 Immolation Arrow, 16 Freezing Arrow, 16 Cold Arrow, 7 Exploding Arrow, 6 Pierce, and 1 point each in Fire Arrow, Magic Arrow, Multiple Shot, Ice Arrow, Critical Strike, Penetrate, Dodge, Avoid, Evade, Inner Sight, Slow Missiles, Decoy and Valkyrie.',
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /At 75 with all quests the build has 86 points: Freezing Arrow 20, Cold Arrow 20, Immolation Arrow 20, Exploding Arrow 7, Pierce 6, and the same 13 one-point skills\./,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/Exploding Arrow to 20/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Pierce to base 9 for 69% with no plus skills/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Fire Arrow toward 20/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Dodge, Avoid and Evade evenly/)
    expect(endgame.skillPlan.finalTarget).toMatch(/add Guided Arrow and Strafe if you build Hustle/)

    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(
      /The 8 Nightmare and Hell quest skill points \(4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual\) go to Freezing Arrow 16 to 20 and Cold Arrow 16 to 20, reaching 86 points at 75\./,
    )
    expect(remaining).toMatch(
      /The 10 Nightmare and Hell Lam Esen stat points \(5 per difficulty\) go into Vitality\./,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/2022 softcore run maxed Exploding Arrow and Fire Arrow/)
    expect(endgame.skillPlan.differenceNote).toMatch(/skipped Immolation Arrow/)
    expect(endgame.skillPlan.differenceNote).toMatch(/2026 hardcore run and both Maxroll pages max Immolation Arrow/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }
  })

  it('defines complete stat targets with the level 75 production totals', () => {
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
      expect(target.note, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byStat = new Map(targets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toBe(
      '60 total at level 75 (40 allocated); 30 for Breast Plate, 55 for Mage Plate, 60 for Plated Belt and 87 for a Matriarchal Bow.',
    )
    expect(byStat.get('Strength')?.note).toMatch(/Strength only unlocks gear/)
    expect(byStat.get('Strength')?.note).toMatch(/stops at 60 for Plated Belts/)
    expect(byStat.get('Strength')?.note).toMatch(/top-end bows need 87 to 134/)
    expect(byStat.get('Dexterity')?.target).toBe(
      "60 total at level 75 (35 allocated); 28 for Hunter's Bow, 45 for Stag Bow, 60 for Reflex Bow and 187 for a Matriarchal Bow.",
    )
    expect(byStat.get('Dexterity')?.note).toMatch(/Dexterity meets bow bases/)
    expect(byStat.get('Dexterity')?.note).toMatch(/explosions ignore attack rating/)
    expect(byStat.get('Dexterity')?.note).toMatch(/No shield means no block target/)
    expect(byStat.get('Vitality')?.target).toBe(
      "310 total at level 75 (290 allocated), plus 10 from Nightmare and Hell Lam Esen's Tome.",
    )
    expect(byStat.get('Vitality')?.note).toMatch(/3 life per point/)
    expect(byStat.get('Vitality')?.note).toMatch(/glass cannon with no shield/)
    expect(byStat.get('Energy')?.target).toBe(
      "25 total at level 75 (10 allocated); keep 10 to 25 points for mana comfort or copy Maxroll's 100+ Energy target.",
    )
    expect(byStat.get('Energy')?.note).toMatch(/1\.5 mana per point/)
    expect(byStat.get('Energy')?.note).toMatch(/Freezing Arrow costs 36 plus 1 per level/)
    expect(byStat.get('Energy')?.note).toMatch(/Maxroll wants 124 points in Energy/)
    expect(byStat.get('Energy')?.note).toMatch(/comes out of Vitality/)
  })

  it('resolves all endgame references and includes the gear guide sources on the page', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.buildId).toBe('elemental-bowazon-sc')
    expect(endgamePage.buildName).toBe('Elemental Bowazon')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgamePage)) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame ref ${ref.sourceId}`).toBeDefined()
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
  })
})

describe('elemental-bowazon-sc endgame gear, mercenary, breakpoints, farms and notes', () => {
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
    expect(findOption('weapon', "Gemmed Hunter's Bow")).toMatchObject({
      requirement: "Hunter's Bow 28 Dex / base level 5; 4 sockets",
      requiredDexterity: 28,
    })
    expect(findOption('weapon', 'Zephyr')?.requirement).toBe(
      'Any 2-socket bow; Zephyr requires level 21',
    )
    expect(findOption('weapon', 'Edge')?.requirement).toBe('Any 3-socket bow; Edge requires level 25')
    expect(findOption('weapon', 'Melody')?.requirement).toBe(
      'Any 3-socket bow; Melody requires level 39',
    )
    expect(findOption('weapon', 'Harmony')?.requirement).toBe(
      'Any 4-socket bow; Harmony requires level 39',
    )
    expect(findOption('weapon', 'Wizendraw')).toMatchObject({
      requirement: 'Long Battle Bow 40 Str / 50 Dex; Wizendraw requires level 26',
      requiredStrength: 40,
      requiredDexterity: 50,
    })
    expect(findOption('weapon', 'Witchwild String')).toMatchObject({
      requirement: 'Short Siege Bow 65 Str / 80 Dex / level 25; Witchwild String requires level 39',
      requiredStrength: 65,
      requiredDexterity: 80,
    })
    expect(findOption('weapon', 'Cliffkiller')).toMatchObject({
      requirement: 'Long Siege Bow 80 Str / 95 Dex / level 25; Cliffkiller requires level 41',
      requiredStrength: 80,
      requiredDexterity: 95,
    })
    expect(findOption('weapon', 'Buriza-Do Kyanon')).toMatchObject({
      requirement: 'Ballista 110 Str / 80 Dex / level 25; Buriza-Do Kyanon requires level 41',
      requiredStrength: 110,
      requiredDexterity: 80,
    })
    expect(findOption('weapon', "Lycander's Aim")).toMatchObject({
      requirement: "Ceremonial Bow 73 Str / 110 Dex / level 35; Lycander's Aim requires level 42",
      requiredStrength: 73,
      requiredDexterity: 110,
    })
    expect(findOption('weapon', 'Reflex Bow with +3 bow skills')).toMatchObject({
      requirement: 'Reflex Bow 35 Str / 60 Dex / level 20; +3 bow and crossbow skills',
      requiredStrength: 35,
      requiredDexterity: 60,
    })
    expect(findOption('weapon', "M'avina's Caster")).toMatchObject({
      requirement:
        "Grand Matron Bow 108 Str / 152 Dex / level 58; M'avina's Caster requires level 70",
      requiredStrength: 108,
      requiredDexterity: 152,
    })
    expect(findOption('weapon', 'Ice')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Ice requires level 65',
      requiredStrength: 87,
      requiredDexterity: 187,
    })
    expect(findOption('weapon', 'Faith')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Faith requires level 65',
      requiredStrength: 87,
      requiredDexterity: 187,
    })
    expect(findOption('weapon', 'Mist')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Mist requires level 67',
      requiredStrength: 87,
      requiredDexterity: 187,
      runewordId: 'mist',
    })
    expect(findOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41',
      requiredStrength: 58,
    })
    expect(findOption('offhand', "Ancient's Pledge")).toMatchObject({
      requirement: "Kite Shield 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
      runewordId: 'ancients-pledge',
    })
    expect(findOption('offhand', 'Spirit')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
      runewordId: 'spirit',
    })
    expect(findOption('helm', 'Lore')).toMatchObject({
      requirement: 'Cap 0 Str; Lore requires level 27',
      requiredStrength: 0,
      runewordId: 'lore',
    })
    expect(findOption('helm', 'Hearth')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Hearth requires level 35',
    )
    expect(findOption('helm', 'Wisdom')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45',
    )
    expect(findOption('helm', 'Harlequin Crest (Shako)')).toMatchObject({
      requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(findOption('helm', 'Flickering Flame')).toMatchObject({
      requirement: 'Diadem 0 Str / level 64; Flickering Flame requires level 55',
      requiredStrength: 0,
      runewordId: 'flickering-flame',
    })
    expect(findOption('body', 'Stealth')).toMatchObject({
      requirement: 'Studded Leather 27 Str; Stealth requires level 17',
      requiredStrength: 27,
      runewordId: 'stealth',
    })
    expect(findOption('body', 'Peace')).toMatchObject({
      requirement: 'Breast Plate 30 Str; Peace requires level 29',
      requiredStrength: 30,
    })
    expect(findOption('body', 'Smoke')).toMatchObject({
      requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
      requiredStrength: 12,
      runewordId: 'smoke',
    })
    expect(findOption('body', 'Treachery')).toMatchObject({
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
      runewordId: 'treachery',
    })
    expect(findOption('body', 'Fortitude')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
      runewordId: 'fortitude',
    })
    expect(findOption('body', 'Chains of Honor')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
      requiredStrength: 77,
      runewordId: 'chains-of-honor',
    })
    expect(findOption('gloves', "Horazon's Hold")).toMatchObject({
      requirement: "Demonhide Gloves 20 Str / level 21; Horazon's Hold requires level 48",
      requiredStrength: 20,
    })
    expect(findOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(findOption('gloves', 'Lava Gout')).toMatchObject({
      requirement: 'Battle Gauntlets 88 Str / level 25; Lava Gout requires level 42',
      requiredStrength: 88,
    })
    expect(findOption('belt', 'Razortail')).toMatchObject({
      requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32',
      requiredStrength: 20,
    })
    expect(findOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80',
      requiredStrength: 50,
    })
    expect(findOption('belt', 'Garnet Belt of the Whale')).toMatchObject({
      requirement: 'Plated Belt 60 Str; magic belt',
      requiredStrength: 60,
    })
    expect(findOption('boots', "Aldur's Advance")).toMatchObject({
      requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45",
      requiredStrength: 95,
    })
    expect(findOption('boots', "Horazon's Legacy")).toMatchObject({
      requirement: "Mirrored Boots 163 Str / level 60; Horazon's Legacy requires level 67",
      requiredStrength: 163,
    })
    expect(findOption('amulet', "Atma's Scarab")?.requirement).toBe(
      "Atma's Scarab requires level 60; no Strength or Dexterity requirement",
    )
    expect(findOption('amulet', "Highlord's Wrath")?.requirement).toBe(
      "Highlord's Wrath requires level 65; no Strength or Dexterity requirement",
    )
    expect(findOption('ring', 'Raven Frost')?.requirement).toBe(
      'Raven Frost requires level 45; no Strength or Dexterity requirement',
    )
    expect(findOption('charms', 'Hellfire Torch and Annihilus')?.requirement).toBe(
      'Hellfire Torch requires level 75; Annihilus requires level 70; no Strength or Dexterity requirement',
    )
    expect(findOption('charms', 'Cold Rupture or Renewed Flame Rift')?.requirement).toBe(
      'Sunder charm requires level 75; no Strength or Dexterity requirement',
    )
    expect(findOption('weapon-swap', 'Teleport staff')).toMatchObject({
      requirement: 'Battle Staff 0 Str / 0 Dex; Teleport charges require level 24',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(findOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
      runewordId: 'call-to-arms',
    })
  })

  it('fills the mercenary plan with budget, mid and best gear and complete notes', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice.trim()).not.toBe('')
    expect(mercenary.choice).toBe('Act 2 Desert Mercenary with Might or Holy Freeze aura.')
    expect(mercenary.note.trim()).not.toBe('')
    expect(mercenary.note).toMatch(/Hire from Greiz/)
    expect(mercenary.note).toMatch(/Might is the cold page pick/)
    expect(mercenary.note).toMatch(/Holy Freeze is what both playthroughs finished on/)
    expect(mercenary.note).toMatch(/Shift plus 1 to 4/)
    expect(mercenary.note).toMatch(/thawing and antidote potions/)
    expect(mercenary.note).toMatch(/50,000 gold/)
    expect(mercenary.differenceNote?.trim()).not.toBe('')
    expect(mercenary.differenceNote).toMatch(/Freezing Arrow page takes Might/)
    expect(mercenary.differenceNote).toMatch(/Exploding Arrow page takes Holy Freeze/)
    expect(mercenary.differenceNote).toMatch(/2026 hardcore run also ran Holy Freeze/)
    expect(mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of mercenary.sources) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }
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
        expect(option.requirement, `${context} numeric requirement`).toMatch(/\d/)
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
      mercenary.gear.find((slot) => slot.slot === slotId)?.options.find((option) => option.item === item)
    expect(findMercOption('merc-weapon', 'Insight')).toMatchObject({
      requirement: 'Partizan 113 Str / 67 Dex / level 23; Insight requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
      runewordId: 'insight',
    })
    expect(findMercOption('merc-weapon', 'Obedience')).toMatchObject({
      requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
      runewordId: 'obedience',
    })
    expect(findMercOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(findMercOption('merc-weapon', 'Infinity')).toMatchObject({
      requirement: 'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63',
      requiredStrength: 188,
      requiredDexterity: 140,
      runewordId: 'infinity',
    })
    expect(findMercOption('merc-armor', 'Smoke')).toMatchObject({
      requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
      requiredStrength: 12,
      runewordId: 'smoke',
    })
    expect(findMercOption('merc-armor', 'Treachery')).toMatchObject({
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
      runewordId: 'treachery',
    })
    expect(findMercOption('merc-armor', 'Fortitude')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
    )
    expect(findMercOption('merc-armor', 'Chains of Honor')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(findMercOption('merc-helm', 'Bulwark')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
    )
    expect(findMercOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
      requiredStrength: 102,
    })
    expect(findMercOption('merc-helm', 'Flickering Flame')).toMatchObject({
      requirement: 'Diadem 0 Str / level 64; Flickering Flame requires level 55',
      requiredStrength: 0,
      runewordId: 'flickering-flame',
    })
  })

  it('lists sourced breakpoints with the production values', () => {
    const breakpoints = endgamePage.endgame.breakpoints
    expect(breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Increased Attack Speed (IAS)',
      'Observed bow speed reads',
      'Chance to Pierce',
      'Faster Hit Recovery (FHR)',
      'Faster Cast Rate (FCR)',
      'Cold immunity breaking',
      'Freeze in Hell',
    ])
    for (const breakpoint of breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.note, `${breakpoint.name} em-dash`).not.toContain('\u2014')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source`).toBe(true)
      }
    }
    const byName = (name: string) => {
      const breakpoint = breakpoints.find((entry) => entry.name === name)
      expect(breakpoint, `breakpoint ${name}`).toBeDefined()
      return breakpoint
    }
    expect(byName('Increased Attack Speed (IAS)')?.target).toBe(
      '75% total IAS with a Faith Matriarchal Bow and Hustle prebuff; the Ice Matriarchal Bow swap maxes out at the 8 frame breakpoint.',
    )
    expect(byName('Observed bow speed reads')?.target).toBe(
      'Two Shaels read 35 IAS on a Reflex Bow and three read 56; five Shaels beat a Zephyr on a 5-socket bow.',
    )
    expect(byName('Observed bow speed reads')?.note).toMatch(
      /an Edge bow's 35% IAS reaches the next breakpoint/,
    )
    expect(byName('Chance to Pierce')?.target).toBe(
      '6 base points for 67% with Peace and 69% with Peace plus Lore; Razortail adds 33%.',
    )
    expect(byName('Chance to Pierce')?.note).toMatch(
      /slvl 1 24%, 2 35%, 3 43%, 4 50%, 5 55%, 6 60%, 7 63%, 8 67%, 9 69%, 10 72%/,
    )
    expect(byName('Faster Hit Recovery (FHR)')?.target).toBe(
      'Early breakpoints only; the source guides give no numeric target.',
    )
    expect(byName('Faster Hit Recovery (FHR)')?.note).toMatch(/FHR is not required/)
    expect(byName('Faster Cast Rate (FCR)')?.target).toBe(
      'Not required for bow attacks; Teleport is for travel only.',
    )
    expect(byName('Cold immunity breaking')?.target).toBe(
      'Cold Rupture brings cold immunes to 95% resistance; pair it with -enemy cold resistance.',
    )
    expect(byName('Freeze in Hell')?.target).toBe(
      'Freezing Arrow still freezes monsters in Hell.',
    )
  })

  it('lists endgame farming spots and notes with sourcing and complete copy', () => {
    const farms = endgamePage.endgame.farmingSpots
    expect(farms.map((farm) => farm.name)).toEqual([
      'Mausoleum',
      'Andariel',
      'The Secret Cow Level',
      'Stony Tomb',
      'Ancient Tunnels',
      'Arachnid Lair',
      'Pindleskin',
      'Nihlathak',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'The Countess',
      'The Pit',
      'Travincal',
      'Chaos Sanctuary and Diablo',
      'Worldstone Keep, Throne and Baal',
      'Terror zones',
    ])
    for (const farm of farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.why, `${farm.id} em-dash`).not.toContain('\u2014')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBe(99)
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source`).toBe(true)
      }
    }
    expect(farms.some((farm) => farm.starter === true)).toBe(true)
    expect(farms.some((farm) => farm.starter !== true)).toBe(true)
    expect(farms.find((farm) => farm.id === 'endgame-countess')?.players).toBe('players 1')
    expect(farms.find((farm) => farm.id === 'endgame-countess')?.target).toMatch(
      /cold and fire immune/,
    )
    expect(farms.find((farm) => farm.id === 'endgame-terror-zones')?.players).toBe(
      'players 8 in the 2026 run',
    )
    expect(farms.find((farm) => farm.id === 'endgame-terror-zones')?.note).toMatch(
      /terror zone/i,
    )

    const notes = endgamePage.endgame.notes
    expect(notes.map((note) => note.title)).toEqual([
      'Best bow conflict',
      'Mercenary aura conflict',
      'Energy conflict',
      'Fire skill conflict',
      'Pierce amount conflict',
      'Valkyrie conflict',
      'Stat priority conflict',
      'Hardcore differences',
      'RotW runewords not in the rune data',
      'Level 75 endpoint',
    ])
    for (const note of notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteText = new Map(notes.map((note) => [note.title, note.text]))
    expect(noteText.get('Best bow conflict')).toMatch(/Ice first for cold/)
    expect(noteText.get('Best bow conflict')).toMatch(/Faith for the fire hybrid/)
    expect(noteText.get('Best bow conflict')).toMatch(/Matriarchal Bow base/)
    expect(noteText.get('Mercenary aura conflict')).toMatch(/Might on the cold page/)
    expect(noteText.get('Mercenary aura conflict')).toMatch(/Holy Freeze on the fire page/)
    expect(noteText.get('Mercenary aura conflict')).toMatch(/Both playthroughs finished on Holy Freeze/)
    expect(noteText.get('Energy conflict')).toMatch(/124 Energy on the cold page and 50 on the fire page/)
    expect(noteText.get('Energy conflict')).toMatch(/10 to 25/)
    expect(noteText.get('Fire skill conflict')).toMatch(/2022 softcore run/)
    expect(noteText.get('Fire skill conflict')).toMatch(/2026 hardcore run/)
    expect(noteText.get('Fire skill conflict')).toMatch(/Immolation Arrow first/)
    expect(noteText.get('Pierce amount conflict')).toMatch(/one point/)
    expect(noteText.get('Pierce amount conflict')).toMatch(/Razortail/)
    expect(noteText.get('Pierce amount conflict')).toMatch(/67% to 69%/)
    expect(noteText.get('Valkyrie conflict')).toMatch(/four-point chain/)
    expect(noteText.get('Stat priority conflict')).toMatch(/100\+ into Energy/)
    expect(noteText.get('Stat priority conflict')).toMatch(/28 early and 60 by Hell/)
    expect(noteText.get('Hardcore differences')).toMatch(/75%/)
    expect(noteText.get('Hardcore differences')).toMatch(/38 to 40/)
    expect(noteText.get('Hardcore differences')).toMatch(/65 or more/)
    expect(noteText.get('Hardcore differences')).toMatch(/leaves Nightmare at 63/)
    expect(noteText.get('Hardcore differences')).toMatch(/Hell at 77/)
    expect(noteText.get('RotW runewords not in the rune data')).toMatch(
      /Hustle, Hysteria and Mania/,
    )
    expect(noteText.get('RotW runewords not in the rune data')).toMatch(
      /Peace, Lore, Treachery and a \+3 bow skills base/,
    )
    expect(noteText.get('Level 75 endpoint')).toMatch(/78 skill points and 375 stat points/)
    expect(noteText.get('Level 75 endpoint')).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(noteText.get('Level 75 endpoint')).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
  })

  it('keeps endgame user-facing strings free of em-dashes, placeholders and meta wording', () => {
    const strings = collectStrings({
      gearGuide: endgamePage.gearGuide,
      endgame: endgamePage.endgame,
      pages: [pages[0], pages[48], pages[74]],
    })
    for (const text of new Set(strings)) {
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `tooltip placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(text, `unpinned base placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(text, `source-gap wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it|dossier/i,
      )
      expect(text, `placeholder wording in ${JSON.stringify(text)}`).not.toMatch(
        /\bplaceholder\b|\bTODO\b/i,
      )
    }
  })
})
