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

function requireJavazon(): CharacterBuild {
  const build = findBuildById('javazon-sc')
  if (!build) throw new Error('Missing javazon-sc build')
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

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireJavazon()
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

describe('javazon-sc gear milestones and requirements', () => {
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
      expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
      expect(
        resolved.requirement,
        `${context} zero-requirement wording`,
      ).not.toMatch(/^\s*$/u)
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
    }
  })

  it('resolves key milestone requirements from the dossier numbers', () => {
    const byLevelAndItem = (level: number, item: string) =>
      pages[level - 1].gear.find((entry) => entry.item === item)

    expect(byLevelAndItem(17, 'Stealth')?.requirement).toBe(
      'Studded Leather 27 Str; Stealth requires level 17',
    )
    expect(byLevelAndItem(21, "Ancient's Pledge")?.requirement).toBe(
      "Bone Shield 25 Str; Ancient's Pledge requires level 21",
    )
    expect(byLevelAndItem(27, 'Lore')?.requirement).toBe('Cap 0 Str; Lore requires level 27')
    expect(byLevelAndItem(29, 'Rhyme')?.requirement).toBe(
      'Bone Shield 25 Str; Rhyme requires level 29',
    )
    expect(byLevelAndItem(29, 'Peace')?.requirement).toBe(
      'Breast Plate 30 Str; Peace requires level 29',
    )
    expect(byLevelAndItem(42, "Titan's Revenge")?.requirement).toBe(
      "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42",
    )
    expect(byLevelAndItem(42, "Titan's Revenge")).toMatchObject({
      requiredStrength: 25,
      requiredDexterity: 109,
    })
    expect(byLevelAndItem(54, 'Spirit')?.requirement).toBe(
      'Monarch 156 Str / level 54; Spirit requires level 25',
    )
    expect(byLevelAndItem(54, 'Spirit')?.requiredStrength).toBe(156)
    expect(byLevelAndItem(63, 'Chains of Honor')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(byLevelAndItem(63, 'Infinity')?.requirement).toBe(
      'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63',
    )
    expect(byLevelAndItem(63, 'Infinity')).toMatchObject({
      requiredStrength: 188,
      requiredDexterity: 140,
    })
    expect(byLevelAndItem(69, 'Thunderstroke')?.requirement).toBe(
      'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69',
    )
    expect(byLevelAndItem(69, 'Thunderstroke')).toMatchObject({
      requiredStrength: 107,
      requiredDexterity: 151,
    })
  })

  it('gives every resolved gear milestone a concrete stat check', () => {
    for (const page of pages) {
      for (const item of [...page.gear, ...page.currentGear, ...page.nextGear]) {
        const context = `level ${page.level} ${item.slot} ${item.item}`
        expect(item.statCheck?.trim(), `${context} statCheck`).not.toBe('')
        expect(item.statCheck, `${context} placeholder statCheck`).not.toMatch(
          /No single base is pinned|check the item tooltip/i,
        )
      }
    }
  })

  it('keeps the Moser\'s Blessed Circle Strength cost arithmetic accurate', () => {
    const moser = build.milestones.gear.find((item) => item.item === "Moser's Blessed Circle")
    expect(moser, 'Moser milestone').toBeDefined()
    expect(moser?.note).toMatch(/needs 53 Strength/)
    const match = moser?.note?.match(
      /costs (\d+) points over the post-respec (\d+) Strength baseline/,
    )
    expect(match, 'Moser cost arithmetic wording').not.toBeNull()
    const cost = Number(match?.[1])
    const baseline = Number(match?.[2])
    expect(cost).toBe(6)
    expect(baseline).toBe(47)
    expect(53 - baseline, `53 Strength minus ${baseline} baseline Strength`).toBe(cost)
  })

  it('includes every gear milestone on its level page and carries sources onto current and next gear', () => {
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      expect(
        page.gear.some(
          (item) => item.item === milestone.item && item.slot === milestone.slot,
        ),
        `level ${milestone.level} gear milestone ${milestone.item}`,
      ).toBe(true)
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

  it('only references runewords that exist in both d2r and d2r-rotw', () => {
    const ids = gearRunewordIds(build)
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) {
      expect(d2rRunewordIds.has(id), `runeword ${id} exists in d2r`).toBe(true)
      expect(rotwRunewordIds.has(id), `runeword ${id} exists in d2r-rotw`).toBe(true)
    }
  })

  it('gives shop windows and farm stops non-empty guidance with valid ranges and sources', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    for (const shop of build.milestones.shops) {
      expect(shop.id.trim(), 'shop id').not.toBe('')
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.fromLevel, `${shop.id} from`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.fromLevel, `${shop.id} min`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${shop.id} max`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} from`).toBeLessThanOrEqual(farm.toLevel)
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
  })
})

describe('javazon-sc gear guide config', () => {
  it('uses the javelin and gear keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title.trim()).not.toBe('')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which javelins and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const priorityText = guide.priorities.map((item) => `${item.name} ${item.why}`).join(' ')
    for (const expected of [
      /Javelin and Spear/i,
      /Increased Attack Speed/i,
      /Chance to Pierce/i,
      /Enemy Lightning Resistance/i,
      /Cannot Be Frozen/i,
      /Resistances/i,
      /Faster Run\/Walk/i,
      /Mana sustain/i,
      /Life and Vitality/i,
      /Faster Cast Rate and Faster Hit Recovery/i,
      /Quantity and Replenish Quantity/i,
      /Magic find/i,
    ]) {
      expect(priorityText, `gear priorities cover ${expected}`).toMatch(expected)
    }
    expect(priorityText).toMatch(/52%/)
    expect(priorityText).toMatch(/30%/)
    expect(priorityText).toMatch(/33% piercing attack/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `placeholder in keep line ${line}`).not.toMatch(
        /check the item tooltip|No single base is pinned/i,
      )
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Maiden Javelin/)
    expect(keepText).toMatch(/Ceremonial Javelin/)
    expect(keepText).toMatch(/Matriarchal Javelin/)
    expect(keepText).toMatch(/2-socket Bone Shield/)
    expect(keepText).toMatch(/4-socket Monarch/)
    expect(keepText).toMatch(/Giant Thresher/)
    expect(keepText).toMatch(/Wand of Lower Resistance/)
    expect(keepText).toMatch(/Staff of Teleportation/)
    expect(keepText).toMatch(/one chipped gem plus one Ort rune/i)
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

describe('javazon-sc endgame skill plan, stats and sources', () => {
  it('fills the skill plan facts and covers the 8 Nightmare and Hell quest skill points', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    expect(endgame.skillPlan.currentAt75).toContain('20 Lightning Fury')
    expect(endgame.skillPlan.currentAt75).toContain('20 Charged Strike')
    expect(endgame.skillPlan.currentAt75).toContain('20 Lightning Bolt')
    expect(endgame.skillPlan.currentAt75).toContain('5 Power Strike')
    expect(endgame.skillPlan.currentAt75).toContain('5 Pierce')
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.finalTarget).toMatch(/Lightning Fury, Charged Strike, Lightning Strike/)
    expect(endgame.skillPlan.finalTarget).toMatch(
      /one point each in Inner Sight, Slow Missiles, Decoy, Valkyrie/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /After those four one-point skills at levels 76\+, Lightning Strike is the next max/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/at level 99 Power Strike stays at 13/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Lightning Bolt third/i)
    expect(endgame.skillPlan.differenceNote).toMatch(/Lightning Strike third/i)
    expect(endgame.skillPlan.differenceNote).toMatch(/110 points/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(/8 Nightmare and Hell quest skill points/i)
    expect(remaining).toMatch(/4 (?:per difficulty|in Nightmare and 4 in Hell)/i)
    expect(remaining).toMatch(/Den of Evil, Radament and Izual/)
    expect(remaining).toMatch(/not on the level pages/i)
    expect(remaining).toMatch(/86 points/)
    expect(remaining).toMatch(/Put all 8 into Power Strike, taking it from 5 to 13/)
    expect(remaining).toMatch(/Inner Sight, Slow Missiles, Decoy and Valkyrie/)
    expect(remaining).toMatch(/After that, max Lightning Strike next/)
  })

  it('covers the 10 Nightmare and Hell Lam Esen stat points in the remaining endgame text', () => {
    const remaining = endgamePage.endgame.skillPlan.remaining
    expect(remaining).toMatch(
      /The 10 Nightmare and Hell Lam Esen stat points \(5 in each difficulty\) go into Vitality/,
    )
    expect(remaining).toMatch(/(?:Nightmare and Hell|5 in each difficulty)/i)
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
    expect(byStat.get('Strength')?.target).toMatch(/47 for a Kite Shield/)
    expect(byStat.get('Strength')?.target).toMatch(/107 for Matriarchal Javelin/)
    expect(byStat.get('Strength')?.target).toMatch(/156 only for a Monarch/)
    expect(byStat.get('Dexterity')?.target).toMatch(/47 for Maiden Javelin/)
    expect(byStat.get('Dexterity')?.target).toMatch(/109 for Titan's Revenge/)
    expect(byStat.get('Dexterity')?.target).toMatch(/151 for Thunderstroke/)
    expect(byStat.get('Vitality')?.target).toContain('346 Vitality')
    expect(byStat.get('Vitality')?.note).toContain('375 allocated points')
    expect(byStat.get('Vitality')?.note).toContain('47 Strength, 47 Dexterity, 15 Energy and 346 Vitality')
    expect(byStat.get('Energy')?.target).toBe('Base 15; none after the respec.')
    expect(byStat.get('Energy')?.note).toMatch(/15 points in Energy at levels 14-16/)
  })

  it('resolves all endgame source references and includes gear guide sources on the page', () => {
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

describe('javazon-sc endgame gear, mercenary, breakpoints, farms and notes', () => {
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
    expect(findOption('weapon', "Titan's Revenge")?.requirement).toBe(
      "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42",
    )
    expect(findOption('weapon', 'Thunderstroke')?.requirement).toBe(
      'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69',
    )
    expect(findOption('offhand', 'Spirit')?.requirement).toBe(
      'Monarch 156 Str / level 54; Spirit requires level 25',
    )
    expect(findOption('offhand', "Ancient's Pledge")?.requirement).toBe(
      "Kite Shield 47 Str; Ancient's Pledge requires level 21",
    )
    expect(findOption('helm', 'Harlequin Crest (Shako)')?.requirement).toBe(
      'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    )
    expect(findOption('helm', "Griffon's Eye")?.requirement).toBe(
      "Diadem 0 Str / level 64; Griffon's Eye requires level 76",
    )
    expect(findOption('body', 'Chains of Honor')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(findOption('body', 'Enigma')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Enigma requires level 65',
    )
    expect(findOption('belt', 'Razortail')?.requirement).toBe(
      'Sharkskin Belt 20 Str / level 25; Razortail requires level 32',
    )
    expect(findOption('weapon-swap', 'Crescent Moon')?.requirement).toBe(
      'Phase Blade 25 Str / 136 Dex / level 54; Crescent Moon requires level 47',
    )
    expect(findOption('weapon-swap', 'Call to Arms')?.requirement).toBe(
      'Crystal Sword 43 Str; Call to Arms requires level 57',
    )
    expect(findOption('gloves', '2/20 gloves')?.requirement).toMatch(/Heavy Gloves 0 Str/)
    expect(findOption('amulet', 'Rare life and resistance amulet')?.requirement).toMatch(
      /no Strength or Dexterity requirement/i,
    )
  })

  it('fills the mercenary plan with budget, mid and best gear and complete notes', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice.trim()).not.toBe('')
    expect(mercenary.choice).toMatch(/Act 2 Desert Mercenary/)
    expect(mercenary.note.trim()).not.toBe('')
    expect(mercenary.differenceNote?.trim()).not.toBe('')
    expect(mercenary.sources.length).toBeGreaterThan(0)
    expect(mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    for (const slot of mercenary.gear) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      const tiers = new Set(slot.options.map((option) => option.tier))
      for (const tier of ['budget', 'mid', 'best'] as const) {
        expect(tiers.has(tier), `${slot.slot} has ${tier} option`).toBe(true)
      }
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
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
    expect(findMercOption('merc-weapon', 'Insight')?.requirement).toBe(
      'Poleaxe 62 Str; Insight requires level 27',
    )
    expect(findMercOption('merc-weapon', 'Infinity')?.requirement).toBe(
      'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63',
    )
    expect(findMercOption('merc-armor', 'Fortitude')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
    )
    expect(findMercOption('merc-helm', 'Bulwark')?.requirement).toBe(
      'Winged Helm 115 Str / level 25; Bulwark requires level 35',
    )
    expect(findMercOption('merc-helm', "Andariel's Visage")?.requirement).toBe(
      "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
    )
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
    expect(byName(/Increased Attack Speed \(Lightning Fury\)/)?.target).toBe(
      '52% ideal, 30% minimum.',
    )
    expect(byName(/Increased Attack Speed \(Charged Strike\)/)?.target).toBe('50%.')
    const fcr = byName(/Faster Cast Rate/)
    expect(fcr?.target).toMatch(/68% minimum/)
    expect(fcr?.target).toMatch(/99%/)
    expect(fcr?.target).toMatch(/48%/)
    expect(byName(/Faster Hit Recovery/)?.target).toBe('32%.')
    expect(byName(/Faster Block Rate/)?.target).toMatch(/32%/)
    const pierce = byName(/Chance to Pierce/)
    expect(pierce?.target).toMatch(/100% with Razortail/)
    expect(pierce?.target).toMatch(/82% without/)
    const block = byName(/Chance to Block/)
    expect(block?.target).toMatch(/50%/)
    expect(block?.target).toMatch(/75%/)
    expect(byName(/Attack Rating/)?.target).toBe('Not needed.')
  })

  it('lists endgame farming spots and notes with sourcing and complete endgame copy', () => {
    const farms = endgamePage.endgame.farmingSpots
    expect(farms.length).toBeGreaterThan(0)
    for (const farm of farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBeGreaterThanOrEqual(75)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source`).toBe(true)
      }
    }
    const farmNames = farms.map((farm) => farm.name).join(' | ')
    for (const expected of [
      /The Pit/,
      /The Secret Cow Level/,
      /Arcane Sanctuary/,
      /Chaos Sanctuary/,
      /Worldstone Keep and Throne of Destruction/,
      /Baal/,
    ]) {
      expect(farmNames, `farming spots include ${expected}`).toMatch(expected)
    }
    expect(farms.some((farm) => farm.starter === true)).toBe(true)
    expect(farms.some((farm) => farm.starter !== true)).toBe(true)

    const notes = endgamePage.endgame.notes
    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const titles = notes.map((note) => note.title)
    for (const title of [
      'Respec timing conflict',
      'Max-out order conflict',
      'Mercenary aura conflict',
      "Razortail vs Thundergod's Vigor",
      "Spirit vs Rhyme and Ancient's Pledge",
      "Titan's Revenge vs Thunderstroke",
      'Hardcore differences',
      'Teleport while frozen',
      'Patch 2.4 synergy change',
      'Valkyrie option',
      'Lightning immunes and Ancients',
      'Uber option',
      'Mercenary care',
    ]) {
      expect(titles, `endgame note ${title}`).toContain(title)
    }
  })
})
