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

function requireBowazon(): CharacterBuild {
  const build = findBuildById('bowazon-sc')
  if (!build) throw new Error('Missing bowazon-sc build')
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

const build = requireBowazon()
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

describe('bowazon-sc gear milestones and requirements', () => {
  it('gives every gear milestone concrete numeric requirement text, stat check and sourcing', () => {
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
      expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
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
        const itemContext = `level ${page.level} ${item.slot} ${item.item}`
        expect(item.statCheck?.trim(), `${itemContext} statCheck`).not.toBe('')
        expect(item.statCheck, `${itemContext} placeholder statCheck`).not.toMatch(
          /No single base is pinned|check the item tooltip/i,
        )
        for (const ref of item.sources) {
          expect(
            pageKeys.has(refKey(ref)),
            `level ${page.level} page source for ${item.item} ${refKey(ref)}`,
          ).toBe(true)
        }
      }
    }
  })

  it('resolves key milestone requirements from the dossier numbers', () => {
    const byLevelAndItem = (level: number, item: string) =>
      pages[level - 1].gear.find((entry) => entry.item === item)

    expect(byLevelAndItem(17, 'Stealth')).toMatchObject({
      requirement: 'Studded Leather 27 Str; Stealth requires level 17',
      requiredStrength: 27,
    })
    expect(byLevelAndItem(21, 'Zephyr')?.requirement).toBe(
      'Any 2-socket bow; Zephyr requires level 21',
    )
    expect(byLevelAndItem(20, 'Angelic Halo and Angelic Wings')?.requirement).toBe(
      'Angelic Halo and Angelic Wings require level 12; no Strength or Dexterity requirement',
    )
    expect(byLevelAndItem(21, "Death's Hand and Death's Guard")?.requirement).toBe(
      'Leather Gloves 0 Str and Sash 0 Str; both require level 6',
    )
    expect(byLevelAndItem(24, 'Razor Bow or Double Bow')).toMatchObject({
      requirement: 'Razor Bow 25 Str / 62 Dex / level 21; Double Bow 58 Str / 73 Dex / level 25',
      requiredStrength: 25,
      requiredDexterity: 62,
    })
    expect(byLevelAndItem(24, 'Teleport staff (shopped)')).toMatchObject({
      requirement: 'Battle Staff 0 Str / 0 Dex; Teleport charges require level 24',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(byLevelAndItem(27, 'Lore')).toMatchObject({
      requirement: 'Cap 0 Str; Lore requires level 27',
      requiredStrength: 0,
    })
    expect(byLevelAndItem(27, 'Insight')).toMatchObject({
      requirement:
        'Razor Bow 25 Str / 62 Dex / level 21 or Double Bow 58 Str / 73 Dex / level 25; Insight requires level 27',
      requiredStrength: 25,
      requiredDexterity: 62,
    })
    expect(byLevelAndItem(29, 'Peace')).toMatchObject({
      requirement: 'Breast Plate 30 Str; Peace requires level 29',
      requiredStrength: 30,
    })
    expect(byLevelAndItem(32, 'Razortail')).toMatchObject({
      requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32',
      requiredStrength: 20,
    })
    expect(byLevelAndItem(34, "Guillaume's Face")).toMatchObject({
      requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    })
    expect(byLevelAndItem(35, 'Hearth')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Hearth requires level 35',
    )
    expect(byLevelAndItem(35, 'Bulwark')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
    )
    expect(byLevelAndItem(37, 'Smoke')).toMatchObject({
      requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
      requiredStrength: 12,
    })
    expect(byLevelAndItem(39, 'Witchwild String')).toMatchObject({
      requirement:
        'Short Siege Bow 65 Str / 80 Dex / level 25; Witchwild String requires level 39',
      requiredStrength: 65,
      requiredDexterity: 80,
    })
    expect(byLevelAndItem(41, 'Cliffkiller')).toMatchObject({
      requirement: 'Long Siege Bow 80 Str / 95 Dex / level 25; Cliffkiller requires level 41',
      requiredStrength: 80,
      requiredDexterity: 95,
    })
    expect(byLevelAndItem(41, 'Buriza-Do Kyanon')).toMatchObject({
      requirement: 'Ballista 110 Str / 80 Dex / level 25; Buriza-Do Kyanon requires level 41',
      requiredStrength: 110,
      requiredDexterity: 80,
    })
    expect(byLevelAndItem(42, "Lycander's Aim")).toMatchObject({
      requirement:
        "Ceremonial Bow 73 Str / 110 Dex / level 35; Lycander's Aim requires level 42",
      requiredStrength: 73,
      requiredDexterity: 110,
    })
    expect(byLevelAndItem(43, 'Treachery')).toMatchObject({
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
    })
    expect(byLevelAndItem(45, 'Wisdom')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45',
    )
    expect(byLevelAndItem(45, 'Raven Frost')?.requirement).toBe(
      'Raven Frost requires level 45; no Strength or Dexterity requirement',
    )
    expect(byLevelAndItem(47, 'Gore Rider')).toMatchObject({
      requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47',
      requiredStrength: 125,
    })
    expect(byLevelAndItem(48, "Horazon's Hold")).toMatchObject({
      requirement: "Demonhide Gloves 20 Str / level 21; Horazon's Hold requires level 48",
      requiredStrength: 20,
    })
    expect(byLevelAndItem(51, "Nosferatu's Coil")).toMatchObject({
      requirement: "Vampirefang Belt 50 Str / level 51; Nosferatu's Coil requires level 51",
      requiredStrength: 50,
    })
    expect(byLevelAndItem(59, 'Fortitude')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
    })
    expect(byLevelAndItem(60, "Atma's Scarab")?.requirement).toBe(
      "Atma's Scarab requires level 60; no Strength or Dexterity requirement",
    )
    expect(byLevelAndItem(62, 'Harlequin Crest (Shako)')).toMatchObject({
      requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(byLevelAndItem(65, "Highlord's Wrath")?.requirement).toBe(
      "Highlord's Wrath requires level 65; no Strength or Dexterity requirement",
    )
    expect(byLevelAndItem(65, 'Faith')).toMatchObject({
      requirement: 'Grand Matron Bow 108 Str / 152 Dex / level 58; Faith requires level 65',
      requiredStrength: 108,
      requiredDexterity: 152,
    })
    expect(byLevelAndItem(69, 'Eaglehorn')).toMatchObject({
      requirement: 'Crusader Bow 97 Str / 121 Dex / level 57; Eaglehorn requires level 69',
      requiredStrength: 97,
      requiredDexterity: 121,
    })
    expect(byLevelAndItem(70, "M'avina's Caster")).toMatchObject({
      requirement:
        "Grand Matron Bow 108 Str / 152 Dex / level 58; M'avina's Caster requires level 70",
      requiredStrength: 108,
      requiredDexterity: 152,
    })
    expect(byLevelAndItem(73, 'Windforce')).toMatchObject({
      requirement: 'Hydra Bow 134 Str / 167 Dex / level 63; Windforce requires level 73',
      requiredStrength: 134,
      requiredDexterity: 167,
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
  })

  it('gives shop windows and farm stops non-empty guidance with valid ranges and sources', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    const shopIds = build.milestones.shops.map((shop) => shop.id)
    for (const id of [
      'early-charsi-bases',
      'early-elzix-belt-gloves',
      'early-ormus-teleport-staff',
      'mid-nightmare-resistance-gear',
      'mid-nightmare-frw-boots',
      'mid-nightmare-mf-gear',
      'mid-elzix-mf',
    ]) {
      expect(shopIds, `shop window ${id}`).toContain(id)
    }
    for (const shop of build.milestones.shops) {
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
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    const farmIds = build.milestones.farms.map((farm) => farm.id)
    for (const id of [
      'early-rakinishu',
      'early-normal-countess',
      'early-normal-mephisto',
      'early-normal-cows',
      'early-normal-eldritch',
      'mid-nightmare-countess',
      'mid-nightmare-mephisto',
      'mid-nightmare-lower-kurast',
      'mid-nightmare-cows',
      'late-hell-countess',
      'late-hell-lower-kurast',
      'late-hell-mausoleum-pit',
      'late-hell-travincal',
      'late-hell-eldritch-shenk-pindle',
      'late-hell-chaos',
      'late-hell-worldstone',
    ]) {
      expect(farmIds, `farm stop ${id}`).toContain(id)
    }
    for (const farm of build.milestones.farms) {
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
    const earlyCountess = build.milestones.farms.find((farm) => farm.id === 'early-normal-countess')
    expect(earlyCountess?.players).toMatch(/players 1/)
    const rakinishu = build.milestones.farms.find((farm) => farm.id === 'early-rakinishu')
    expect(rakinishu?.target).toMatch(/level 14/)
    expect(rakinishu?.why).toMatch(/500% experience/)
    const hellLowerKurast = build.milestones.farms.find(
      (farm) => farm.id === 'late-hell-lower-kurast',
    )
    expect(hellLowerKurast?.players).toMatch(/players 7 or 8/)
  })
})

describe('bowazon-sc gear guide config', () => {
  it('uses the bow and gear keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which bows and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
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
      /Attack rating/i,
      /Increased attack speed/i,
      /Flat damage, not plus skills/i,
      /Chance to pierce/i,
      /Mana sustain/i,
      /Cannot Be Frozen/i,
      /Resistances, fire and lightning first/i,
      /Faster run\/walk/i,
      /Crushing blow and open wounds/i,
      /Knockback/i,
      /Life and Vitality/i,
      /Faster hit recovery at 32%/i,
      /Magic find is a late, low priority/i,
    ]) {
      expect(priorityText, `gear priorities cover ${expected}`).toMatch(expected)
    }
    expect(priorityText).toMatch(/4\/2\/6/)
    expect(priorityText).toMatch(/level 12 Fanaticism/)
    expect(priorityText).toMatch(/19% off-weapon IAS/)
    expect(priorityText).toMatch(/69%/)
    expect(priorityText).toMatch(/33%/)
    expect(priorityText).toMatch(/100%/)
    expect(priorityText).toMatch(/32% faster hit recovery/)
    expect(priorityText).toMatch(/3 life per point/)
    expect(priorityText).toMatch(/75% before Nightmare and Hell/)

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
      /Razor Bow \(25\/62\)/,
      /Double Bow \(58\/73\)/,
      /Blade Bow \(76\/119\)/,
      /Diamond Bow \(89\/132\)/,
      /Hydra Bow \(134\/167\)/,
      /Grand Matron Bow \(108\/152\)/,
      /Matriarchal Bow \(87\/187\)/,
      /2-socket Studded Leather 27 Str for Stealth/,
      /3-socket Breast Plate 30 Str for Peace/,
      /3-socket Mage Plate 55 Str or Dusk Shroud 77 Str/,
      /Archon Plate 103 Str/,
      /2-socket Grim Shield 58 Str for Rhyme/,
      /Kite 47 Str or Large 34 Str or Bone 25 Str/,
      /4-socket Monarch 156 Str for Spirit/,
      /4-socket Crystal Sword 43 Str for Call to Arms/,
      /4-socket Partizan 113 Str \/ 67 Dex and level 23/,
      /Thresher 152 Str \/ 118 Dex and level 53/,
      /Cryptic Axe 165 Str \/ 103 Dex and level 59/,
      /Giant Thresher 188 Str \/ 140 Dex and level 66/,
      /Scepters and claws are not relevant to this build/,
      /one chipped gem plus one Ort rune/,
      /three Ort runes plus a chipped gem/,
      /66% chance of three sockets/,
      /Socket pure enhanced damage jewels before enhanced damage jewels/,
      /17 runewords/,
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

    for (const page of [pages[0], pages[36], pages[74]]) {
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

describe('bowazon-sc endgame skill plan, stats and sources', () => {
  it('fills the skill plan facts and covers the 8 Nightmare and Hell quest skill points', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/level 37 respec/)
    expect(endgame.summary).toMatch(/Strafe and Guided Arrow/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    expect(endgame.skillPlan.currentAt75).toContain('78 points')
    expect(endgame.skillPlan.currentAt75).toContain('20 Guided Arrow')
    expect(endgame.skillPlan.currentAt75).toContain('20 Penetrate')
    expect(endgame.skillPlan.currentAt75).toContain('14 Strafe')
    expect(endgame.skillPlan.currentAt75).toContain('8 Multiple Shot')
    expect(endgame.skillPlan.currentAt75).toContain('6 Pierce')
    expect(endgame.skillPlan.currentAt75).toContain('4 Critical Strike')
    for (const skill of [
      'Magic Arrow',
      'Cold Arrow',
      'Dodge',
      'Avoid',
      'Evade',
      'Inner Sight',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${skill}`).toContain(skill)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Strafe, Guided Arrow, Multiple Shot to 24 arrows, Critical Strike and Penetrate/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /multiple shot line maxes Pierce to 69%, Multiple Shot to 24 arrows, Critical Strike, Penetrate to 95% chance to hit, Guided Arrow, Magic Arrow and Strafe to proc Mania/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/Valkyrie to 15 base/)
    expect(endgame.skillPlan.finalTarget).toMatch(/slvl 17 with Peace/)
    expect(endgame.skillPlan.finalTarget).toMatch(/War Pike/)
    expect(endgame.skillPlan.differenceNote).toMatch(/2023 softcore run/)
    expect(endgame.skillPlan.differenceNote).toMatch(/2026 Hardcore run/)
    expect(endgame.skillPlan.differenceNote).toMatch(/86-point spread here is derived/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(
      /8 Nightmare and Hell quest skill points \(4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual\)/,
    )
    expect(remaining).toMatch(/saved for this page/)
    expect(remaining).toMatch(/86 points/)
    expect(remaining).toMatch(/one Pierce \(to 7\), Slow Missiles 1, Decoy 1 and five Valkyrie \(to 5\)/)
    expect(remaining).toMatch(/planned 86-point allocation/)
    expect(remaining).toMatch(
      /The 10 Nightmare and Hell Lam Esen stat points \(5 in each difficulty\) go into Vitality/,
    )
    expect(remaining).toMatch(/Valkyrie to 15 base/)
    expect(remaining).toMatch(/slvl 17 War Pike tier/)
    expect(remaining).toMatch(/Multiple Shot toward 24 arrows/)
    expect(remaining).toMatch(/Pierce for 71% or more if you drop Peace/)
  })

  it('keeps the level 75 Peace-adjusted Pierce value consistent with the 6 base points on the page', () => {
    const current = endgamePage.endgame.skillPlan.currentAt75
    expect(current).toContain('6 Pierce')
    expect(
      current,
      'Peace adds +2 skills, so 6 base points in Pierce is slvl 8 for 67%',
    ).toMatch(/With Peace equipped, Pierce is slvl 8 for 67% and Multiple Shot is slvl 10 for 11 arrows\./)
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
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byStat = new Map(targets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toBe(
      "94 total at level 75 (74 allocated); 76 for Blade Bow, 89 for Diamond Bow, 97 for Crusader Bow with Insight's +5, 134 only for Windforce.",
    )
    expect(byStat.get('Strength')?.note).toMatch(/Strength only unlocks gear/)
    expect(byStat.get('Strength')?.note).toMatch(/Crusader Bow with Insight/)
    expect(byStat.get('Strength')?.note).toMatch(/134 Strength commitment/)
    expect(byStat.get('Dexterity')?.target).toBe(
      '132 total at level 75 (107 allocated); 119 for Blade Bow, 121 for Crusader Bow, 132 for Diamond Bow, 167 only for Windforce.',
    )
    expect(byStat.get('Dexterity')?.note).toMatch(/raises bow damage and attack rating/)
    expect(byStat.get('Dexterity')?.note).toMatch(/no shield and no block plan/)
    expect(byStat.get('Vitality')?.target).toBe(
      "194 total at level 75 (174 allocated), plus 10 from Nightmare and Hell Lam Esen's Tome.",
    )
    expect(byStat.get('Vitality')?.note).toMatch(/3 life per point/)
    expect(byStat.get('Vitality')?.note).toMatch(/glass cannon with no shield/)
    expect(byStat.get('Energy')?.target).toBe(
      '35 total at level 75 (20 allocated); keep 10 to 20 points for mana quality of life.',
    )
    expect(byStat.get('Energy')?.note).toMatch(/1\.5 mana per point/)
    expect(byStat.get('Energy')?.note).toMatch(/10 to 20 points/)
  })

  it('resolves all endgame source references and includes gear guide sources on the page', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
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

describe('bowazon-sc endgame gear, mercenary, breakpoints, farms and notes', () => {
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
    expect(findOption('weapon', 'Faith')).toMatchObject({
      requirement: 'Grand Matron Bow 108 Str / 152 Dex / level 58; Faith requires level 65',
      requiredStrength: 108,
      requiredDexterity: 152,
    })
    expect(findOption('weapon', 'Windforce')).toMatchObject({
      requirement: 'Hydra Bow 134 Str / 167 Dex / level 63; Windforce requires level 73',
      requiredStrength: 134,
      requiredDexterity: 167,
    })
    expect(findOption('weapon', 'Insight')).toMatchObject({
      requirement: 'Double Bow 58 Str / 73 Dex / level 25; Insight requires level 27',
      requiredStrength: 58,
      requiredDexterity: 73,
      runewordId: 'insight',
    })
    expect(findOption('weapon', 'Mist')).toMatchObject({
      requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Mist requires level 67',
      requiredStrength: 87,
      requiredDexterity: 187,
      runewordId: 'mist',
    })
    expect(findOption('weapon', 'Eternity')?.requirement).toBe(
      'Grand Matron Bow 108 Str / 152 Dex / level 58; Eternity requires level 63',
    )
    expect(findOption('weapon', "M'avina's Caster")?.requirement).toBe(
      "Grand Matron Bow 108 Str / 152 Dex / level 58; M'avina's Caster requires level 70",
    )
    expect(findOption('offhand', 'Spirit')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
      runewordId: 'spirit',
    })
    expect(findOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41',
      requiredStrength: 58,
    })
    expect(findOption('helm', 'Hearth')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Hearth requires level 35',
    )
    expect(findOption('helm', 'Lore')).toMatchObject({
      requirement: 'Cap 0 Str; Lore requires level 27',
      requiredStrength: 0,
    })
    expect(findOption('helm', 'Harlequin Crest (Shako)')).toMatchObject({
      requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(findOption('body', 'Fortitude')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
      runewordId: 'fortitude',
    })
    expect(findOption('body', 'Treachery')).toMatchObject({
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
      runewordId: 'treachery',
    })
    expect(findOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(findOption('belt', 'Razortail')).toMatchObject({
      requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32',
      requiredStrength: 20,
    })
    expect(findOption('boots', 'Gore Rider')).toMatchObject({
      requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47',
      requiredStrength: 125,
    })
    expect(findOption('amulet', "Atma's Scarab")?.requirement).toBe(
      "Atma's Scarab requires level 60; no Strength or Dexterity requirement",
    )
    expect(findOption('ring', 'Raven Frost')?.requirement).toBe(
      'Raven Frost requires level 45; no Strength or Dexterity requirement',
    )
    expect(findOption('charms', 'Bone Break')?.requirement).toBe(
      'Bone Break requires level 75; no Strength or Dexterity requirement',
    )
    expect(findOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
      runewordId: 'call-to-arms',
    })
    expect(findOption('weapon-swap', 'Spirit Monarch swap')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
      runewordId: 'spirit',
    })
  })

  it('fills the mercenary plan with budget, mid and best gear and complete notes', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice.trim()).not.toBe('')
    expect(mercenary.choice).toMatch(/Act 2 Desert Mercenary with Might aura/)
    expect(mercenary.note.trim()).not.toBe('')
    expect(mercenary.note).toMatch(/Hire from Greiz/)
    expect(mercenary.note).toMatch(/Blessed Aim or Holy Freeze/)
    expect(mercenary.note).toMatch(/Shift plus 1 to 4/)
    expect(mercenary.note).toMatch(/thawing and antidote potions/)
    expect(mercenary.note).toMatch(/50,000 gold/)
    expect(mercenary.differenceNote?.trim()).not.toBe('')
    expect(mercenary.differenceNote).toMatch(/Maxroll uses Might with Insight then Pride/)
    expect(mercenary.differenceNote).toMatch(/2026 Hardcore run hired Blessed Aim/)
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
    expect(findMercOption('merc-weapon', 'Honor')).toMatchObject({
      requirement: 'Partizan 113 Str / 67 Dex / level 23; Honor requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
    })
    expect(findMercOption('merc-weapon', 'Obedience')).toMatchObject({
      requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
      runewordId: 'obedience',
    })
    expect(findMercOption('merc-weapon', 'Pride')).toMatchObject({
      requirement: 'Great Poleaxe 179 Str / 99 Dex / level 63; Pride requires level 67',
      requiredStrength: 179,
      requiredDexterity: 99,
    })
    expect(findMercOption('merc-armor', 'Fortitude')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
    )
    expect(findMercOption('merc-helm', 'Bulwark')?.requirement).toBe(
      '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
    )
    expect(findMercOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
      requiredStrength: 102,
    })
  })

  it('lists sourced breakpoints with the dossier values', () => {
    const breakpoints = endgamePage.endgame.breakpoints
    expect(breakpoints.length).toBeGreaterThan(0)
    for (const breakpoint of breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source`).toBe(true)
      }
    }
    const byName = (pattern: RegExp) => {
      const breakpoint = breakpoints.find((entry) => pattern.test(entry.name))
      expect(breakpoint, `breakpoint ${pattern}`).toBeDefined()
      return breakpoint
    }
    expect(byName(/Increased Attack Speed \(Strafe\)/)?.target).toBe(
      '4/2/6 maximum frame breakpoint with level 12 Fanaticism, Hustle buff and 19% off-weapon IAS.',
    )
    expect(byName(/Observed bow speed reads/)?.target).toBe(
      'Double Bow (-10 speed) reads 11 frame Strafe; a 0 speed siege bow reads 13 frame Strafe.',
    )
    expect(byName(/Faster Hit Recovery/)?.target).toBe('32% minimum.')
    expect(byName(/Faster Cast Rate/)?.target).toBe('Not required.')
    expect(byName(/Chance to Pierce/)?.target).toBe(
      "69% at slvl 9, 100% with Razortail's 33% piercing attack.",
    )
    expect(byName(/Chance to Pierce/)?.note).toMatch(
      /With Peace's \+2 skills, 7 base points in Pierce is slvl 9 and 69%/,
    )
    expect(byName(/Chance to Hit/)?.target).toBe(
      '95% against Act 5 Hell super uniques on the starter setup and 95% chance to hit as the Penetrate target.',
    )
  })

  it('lists endgame farming spots and notes with sourcing and complete endgame copy', () => {
    const farms = endgamePage.endgame.farmingSpots
    expect(farms.map((farm) => farm.name)).toEqual([
      'The Countess',
      'Mausoleum',
      'The Pit',
      'Travincal',
      'Lower Kurast',
      'Chaos Sanctuary',
      'The Secret Cow Level',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ])
    for (const farm of farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBeGreaterThanOrEqual(75)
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
    expect(farms.find((farm) => farm.id === 'endgame-lower-kurast')?.players).toBe(
      'players 7 or 8',
    )
    expect(farms.find((farm) => farm.id === 'endgame-cows')?.players).toBe('players 3 and up')

    const notes = endgamePage.endgame.notes
    expect(notes.map((note) => note.title)).toEqual([
      'Bow hierarchy conflict',
      'Amulet conflict',
      'Mercenary aura conflict',
      'Cheap armor versus currency armor',
      'Strafe versus Multiple Shot',
      'Insight in bows',
      'Physical immunes',
      'Multiple Shot mechanics',
      'Strafe and Guided Arrow mechanics',
      'Tooltip and Peace bonuses',
      'Valkyrie and Peace',
      'Imbue target',
      'Level 99 point budget',
      'Hardcore differences',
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
    expect(noteText.get('Bow hierarchy conflict')).toMatch(/Eternity/)
    expect(noteText.get('Bow hierarchy conflict')).toMatch(/Windforce/)
    expect(noteText.get('Bow hierarchy conflict')).toMatch(/Faith/)
    expect(noteText.get('Amulet conflict')).toMatch(/Atma's Scarab/)
    expect(noteText.get('Amulet conflict')).toMatch(/Highlord's Wrath/)
    expect(noteText.get('Mercenary aura conflict')).toMatch(/Blessed Aim, Might or Holy Freeze/)
    expect(noteText.get('Cheap armor versus currency armor')).toMatch(/Peace and Treachery/)
    expect(noteText.get('Strafe versus Multiple Shot')).toMatch(/2023 softcore run/)
    expect(noteText.get('Strafe versus Multiple Shot')).toMatch(/2026 Hardcore run/)
    expect(noteText.get('Insight in bows')).toMatch(/D2R allows Insight in bows/)
    expect(noteText.get('Insight in bows')).toMatch(/Double Bow/)
    expect(noteText.get('Physical immunes')).toMatch(/Amplify Damage/)
    expect(noteText.get('Physical immunes')).toMatch(/Magic Arrow/)
    expect(noteText.get('Multiple Shot mechanics')).toMatch(/75% of weapon damage/)
    expect(noteText.get('Multiple Shot mechanics')).toMatch(/24 arrows/)
    expect(noteText.get('Multiple Shot mechanics')).toMatch(/two central arrows/)
    expect(noteText.get('Multiple Shot mechanics')).toMatch(/4 frame next hit delay/)
    expect(noteText.get('Multiple Shot mechanics')).toMatch(/cannot shotgun one target/)
    expect(noteText.get('Strafe and Guided Arrow mechanics')).toMatch(/200% attack rating/)
    expect(noteText.get('Strafe and Guided Arrow mechanics')).toMatch(/100% damage/)
    expect(noteText.get('Strafe and Guided Arrow mechanics')).toMatch(/roots you in place/)
    expect(noteText.get('Strafe and Guided Arrow mechanics')).toMatch(/always hits/)
    expect(noteText.get('Strafe and Guided Arrow mechanics')).toMatch(/blocked/)
    expect(noteText.get('Strafe and Guided Arrow mechanics')).toMatch(/slvl 32/)
    expect(noteText.get('Tooltip and Peace bonuses')).toMatch(/Pierce at 7 base points is slvl 9 and 69%/)
    expect(noteText.get('Tooltip and Peace bonuses')).toMatch(/two base points plus Peace/)
    expect(noteText.get('Tooltip and Peace bonuses')).toMatch(/175% attack rating/)
    expect(noteText.get('Valkyrie and Peace')).toMatch(/level 15 Valkyrie/)
    expect(noteText.get('Valkyrie and Peace')).toMatch(/War Pike at slvl 17/)
    expect(noteText.get('Imbue target')).toMatch(/Diadem/)
    expect(noteText.get('Imbue target')).toMatch(/helm or boots/)
    expect(noteText.get('Level 99 point budget')).toMatch(/110 skill points/)
    expect(noteText.get('Hardcore differences')).toMatch(/75%/)
    expect(noteText.get('Hardcore differences')).toMatch(/38 to 40/)
    expect(noteText.get('Hardcore differences')).toMatch(/65 or more/)
    expect(noteText.get('Hardcore differences')).toMatch(/enters Hell at 64 and finishes at 79/)
  })

  it('keeps all user-facing strings free of em-dashes, placeholders and internal meta wording', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the quest log|quest log/i,
      )
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"]softcore['"]/i,
      )
      expect(text, `separate build entry wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry/i,
      )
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
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })
})
