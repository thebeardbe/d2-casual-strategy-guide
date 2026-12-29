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

function requireBuild(): CharacterBuild {
  const build = findBuildById('charged-strike-javazon-sc')
  if (!build) throw new Error('Missing charged-strike-javazon-sc build')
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

const build = requireBuild()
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

function findOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function milestoneAt(level: number, item: string) {
  return pages[level - 1].gear.find((entry) => entry.item === item)
}

describe('charged-strike-javazon-sc gear milestones and requirements', () => {
  it('gives every gear milestone concrete numeric requirements, stat checks and sources', () => {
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
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder statCheck`).not.toMatch(
        /check the item tooltip|No single base is pinned/i,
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
    }
  })

  it('resolves the dossier numbers for the key gear milestones', () => {
    expect(milestoneAt(17, 'Stealth')?.requirement).toBe(
      'Studded Leather 27 Str; Stealth requires level 17',
    )
    expect(milestoneAt(17, 'Stealth')).toMatchObject({ requiredStrength: 27 })
    expect(milestoneAt(21, "Ancient's Pledge")?.requirement).toBe(
      "Bone Shield 25 Str; Ancient's Pledge requires level 21",
    )
    expect(milestoneAt(21, "Ancient's Pledge")).toMatchObject({ requiredStrength: 25 })
    expect(milestoneAt(27, 'Lore')?.requirement).toBe('Cap 0 Str; Lore requires level 27')
    expect(milestoneAt(27, 'Lore')).toMatchObject({ requiredStrength: 0 })
    expect(milestoneAt(27, 'Insight')?.requirement).toBe(
      'Poleaxe 62 Str; Insight requires level 27',
    )
    expect(milestoneAt(27, 'Insight')?.statCheck).toMatch(/Mercenary item/)
    expect(milestoneAt(29, 'Rhyme')?.requirement).toBe(
      'Bone Shield 25 Str; Rhyme requires level 29',
    )
    expect(milestoneAt(29, 'Peace')?.requirement).toBe(
      'Breast Plate 30 Str; Peace requires level 29',
    )
    expect(milestoneAt(29, 'Peace')).toMatchObject({ requiredStrength: 30 })
    expect(milestoneAt(29, 'Peace')?.statCheck).toContain('short of 30 Strength')
    expect(milestoneAt(29, 'Peace')?.statCheck).toContain('Move 3 points from Vitality into Strength')
    expect(milestoneAt(42, "Titan's Revenge")?.requirement).toBe(
      "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42",
    )
    expect(milestoneAt(42, "Titan's Revenge")).toMatchObject({
      requiredStrength: 25,
      requiredDexterity: 109,
    })
    expect(milestoneAt(43, 'Treachery')?.statCheck).toMatch(/Mercenary item/)
    expect(milestoneAt(47, "Thundergod's Vigor")?.requirement).toBe(
      "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47",
    )
    expect(milestoneAt(54, 'Spirit')?.requirement).toBe(
      'Monarch 156 Str / level 54; Spirit requires level 25',
    )
    expect(milestoneAt(54, 'Spirit')).toMatchObject({ requiredStrength: 156 })
    expect(milestoneAt(62, 'Harlequin Crest (Shako)')?.requirement).toBe(
      'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    )
    expect(milestoneAt(63, 'Chains of Honor')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(milestoneAt(63, 'Infinity (self-wield)')?.requirement).toBe(
      'Matriarchal Spear 114 Str / 142 Dex / level 45; Infinity requires level 63',
    )
    expect(milestoneAt(63, 'Infinity (self-wield)')).toMatchObject({
      requiredStrength: 114,
      requiredDexterity: 142,
    })
    expect(milestoneAt(63, 'Infinity')?.requirement).toBe(
      'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63',
    )
    expect(milestoneAt(63, 'Infinity')?.statCheck).toMatch(/Mercenary item/)
    expect(milestoneAt(65, 'Enigma')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Enigma requires level 65',
    )
    expect(milestoneAt(69, 'Thunderstroke')?.requirement).toBe(
      'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69',
    )
    expect(milestoneAt(69, 'Thunderstroke')).toMatchObject({
      requiredStrength: 107,
      requiredDexterity: 151,
    })
    expect(milestoneAt(73, 'Stormshield')?.requirement).toBe(
      'Monarch 156 Str / level 54; Stormshield requires level 73',
    )
    expect(milestoneAt(75, 'Crack of the Heavens')?.requirement).toBe(
      'Crack of the Heavens requires level 75; charms have no Strength or Dexterity requirement',
    )
    expect(milestoneAt(75, 'Hellfire Torch and Annihilus')?.requirement).toBe(
      'Hellfire Torch requires level 75; Annihilus requires level 70; charms have no Strength or Dexterity requirement',
    )
  })

  it('keeps the level 29 Peace milestone note consistent with the level 38 respec Strength', () => {
    const peace = build.milestones.gear.find((item) => item.item === 'Peace')
    expect(peace, 'Peace milestone').toBeDefined()
    expect(peace?.note).toMatch(/Breast Plate needs 30 Strength/)
    expect(peace?.note).toMatch(/you have 27 at level 29/)
    expect(peace?.note).toMatch(/level 38 respec/)
    expect(peace?.note).toMatch(
      /move 3 points from Vitality to reach 30 Strength or wait for the level 38 respec \(47 Strength\)/,
    )
    expect(peace?.note).not.toMatch(/lighter base/i)
    expect(peace?.note).not.toMatch(/27 you have at respec/i)
    expect(pages[37].characterStats.strength).toBe(47)
  })

  it('includes every gear milestone on its level page and carries page sources', () => {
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
    for (const expected of ['stealth', 'ancients-pledge', 'infinity', 'spirit', 'enigma']) {
      expect(ids, `expected runeword id ${expected}`).toContain(expected)
    }
  })

  it('gives shop windows, farm stops and level notes valid ranges, copy and sources', () => {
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

    expect(build.milestones.notes.length).toBeGreaterThan(0)
    for (const note of build.milestones.notes) {
      expect(note.level, `${note.title} level`).toBeGreaterThanOrEqual(1)
      expect(note.level, `${note.title} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteText = build.milestones.notes.map((note) => `${note.title} ${note.text}`).join(' ')
    expect(noteText).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(noteText).toMatch(/ends at 75 with 78 skill points spent and 375 stat points allocated/)
    expect(noteText).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(noteText).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
    expect(noteText).toMatch(/Titan's Revenge is usable at 42/)
    expect(noteText).toMatch(/Thunderstroke is usable at 69/)
  })
})

describe('charged-strike-javazon-sc gear guide config', () => {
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
    expect(guide.priorities.some((priority) => priority.derived === true)).toBe(true)
    const priorityText = guide.priorities.map((item) => `${item.name} ${item.why}`).join(' ')
    for (const expected of [
      /Javelin and Spear/i,
      /Enemy Lightning Resistance/i,
      /Increased Attack Speed/i,
      /Lightning resistance and damage reduction for Ubers/i,
      /Cannot Be Frozen/i,
      /Faster Run\/Walk early/i,
      /Life and Vitality/i,
      /Mana sustain/i,
      /Faster Cast Rate only for Teleport/i,
      /Faster Hit Recovery/i,
      /Crushing Blow and Open Wounds/i,
      /Replenish Quantity and a second javelin stack/i,
      /Magic find in small amounts/i,
    ]) {
      expect(priorityText, `gear priorities cover ${expected}`).toMatch(expected)
    }
    expect(priorityText).toMatch(/50%/)
    expect(priorityText).toMatch(/95% ideal/)
    expect(priorityText).toMatch(/48%/)
    expect(priorityText).toMatch(/68%/)
    expect(priorityText).toMatch(/32%/)
    expect(priorityText).toMatch(/45% Crushing Blow/)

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
    expect(keepText).toMatch(/Matriarchal Spear/)
    expect(keepText).toMatch(/Maiden Spear/)
    expect(keepText).toMatch(/2-socket Bone Shield/)
    expect(keepText).toMatch(/4-socket Monarch/)
    expect(keepText).toMatch(/Troll Nest/)
    expect(keepText).toMatch(/Dusk Shroud/)
    expect(keepText).toMatch(/Archon Plate/)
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
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved source ${ref.sourceId}`).toBe(
          true,
        )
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

describe('charged-strike-javazon-sc endgame', () => {
  it('fills the skill plan and covers the 8 Nightmare/Hell quest points and 10 Lam Esen points', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    const current = endgame.skillPlan.currentAt75
    expect(current).toContain('78 points spent')
    for (const phrase of [
      '20 Charged Strike',
      '20 Lightning Strike',
      '20 Power Strike',
      '9 Lightning Bolt',
      '2 Pierce',
      '1 point each in Jab, Poison Javelin, Critical Strike, Penetrate, Dodge, Avoid and Evade',
    ]) {
      expect(current, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Max Charged Strike, Lightning Strike, Power Strike and Lightning Bolt/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/5 Pierce/)
    expect(endgame.skillPlan.finalTarget).toMatch(/9 Valkyrie/)
    expect(endgame.skillPlan.finalTarget).toMatch(/3 each in Dodge, Avoid and Evade/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Inner Sight, Slow Missiles and Decoy/)
    expect(endgame.skillPlan.finalTarget).toMatch(/110 points at level 99/)

    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(remaining).toMatch(/4 in Nightmare and 4 in Hell/)
    expect(remaining).toMatch(/Den of Evil, Radament and Izual/)
    expect(remaining).toMatch(/not on the level pages/)
    expect(remaining).toMatch(/86 points/)
    expect(remaining).toMatch(/Put all 8 into Lightning Bolt \(1, to 10\), Pierce \(3, to 5\)/)
    expect(remaining).toMatch(/Inner Sight 1, Slow Missiles 1, Decoy 1 and Valkyrie 1/)
    expect(remaining).toMatch(/Lightning Bolt to 20, Dodge, Avoid and Evade to 3 each and Valkyrie to 9/)
    expect(remaining).toMatch(
      /10 Nightmare and Hell Lam Esen stat points \(5 in each difficulty\) into Vitality/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /printed respec spends 9 points in Lightning Fury while this build uses Lightning Strike/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/Valkyrie is last in the Maxroll max order/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Pierce starts at 2 on the level page/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }
  })

  it('defines complete stat targets with the level 75 totals and rationale', () => {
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
    expect(byStat.get('Strength')?.target).toMatch(/60 for all gear/)
    expect(byStat.get('Strength')?.target).toMatch(/77 for Dusk Shroud/)
    expect(byStat.get('Strength')?.target).toMatch(/110 for War Belt/)
    expect(byStat.get('Strength')?.target).toMatch(/114 for a Matriarchal Spear/)
    expect(byStat.get('Strength')?.target).toMatch(/156 only for a Monarch/)
    expect(byStat.get('Strength')?.note).toMatch(/Strength does not raise Charged Strike or Lightning Strike damage/)
    expect(byStat.get('Dexterity')?.target).toMatch(/47 for Maiden Javelin/)
    expect(byStat.get('Dexterity')?.target).toMatch(/109 for Titan's Revenge/)
    expect(byStat.get('Dexterity')?.target).toMatch(/142 for Infinity Matriarchal Spear/)
    expect(byStat.get('Dexterity')?.target).toMatch(/151 for Thunderstroke/)
    expect(byStat.get('Dexterity')?.note).toMatch(/raises block chance, not damage/)
    expect(byStat.get('Vitality')?.target).toContain('333 Vitality at level 75 with base Energy')
    expect(byStat.get('Vitality')?.note).toContain('375 allocated points')
    expect(byStat.get('Vitality')?.note).toContain(
      '60 Strength, 47 Dexterity, 333 Vitality and 15 Energy',
    )
    expect(byStat.get('Vitality')?.note).toMatch(/10 Nightmare and Hell Lam Esen points go into Vitality/)
    expect(byStat.get('Energy')?.target).toBe('Base 15; none after the respec.')
    expect(byStat.get('Energy')?.note).toMatch(/15 points in Energy at levels 14 to 16/)
    expect(byStat.get('Energy')?.note).toMatch(/respec refunds it/)
    expect(byStat.get('Energy')?.note).toMatch(/MrLlamaSC spends none/)
    expect(byStat.get('Energy')?.note).toMatch(/Insight mercenary/)
  })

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

    expect(findOption('weapon', "Titan's Revenge")).toMatchObject({
      requirement: "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42",
      requiredStrength: 25,
      requiredDexterity: 109,
    })
    expect(findOption('weapon', 'Thunderstroke')).toMatchObject({
      requirement: 'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69',
      requiredStrength: 107,
      requiredDexterity: 151,
    })
    expect(findOption('weapon', 'Infinity (self-wield)')).toMatchObject({
      requirement: 'Matriarchal Spear 114 Str / 142 Dex / level 45; Infinity requires level 63',
      requiredStrength: 114,
      requiredDexterity: 142,
    })
    expect(findOption('weapon', 'Infinity (Maiden Spear)')).toMatchObject({
      requirement: 'Maiden Spear 54 Str / 40 Dex / level 14; Infinity requires level 63',
      requiredStrength: 54,
      requiredDexterity: 40,
    })
    expect(findOption('offhand', 'Rhyme')).toMatchObject({
      requirement: 'Bone Shield 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(findOption('offhand', "Ancient's Pledge")).toMatchObject({
      requirement: "Kite Shield 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(findOption('offhand', 'Spirit')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(findOption('offhand', 'Stormshield')?.requirement).toBe(
      'Monarch 156 Str / level 54; Stormshield requires level 73',
    )
    expect(findOption('helm', 'Harlequin Crest (Shako)')?.requirement).toBe(
      'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    )
    expect(findOption('helm', "Griffon's Eye")?.requirement).toBe(
      "Diadem 0 Str / level 64; Griffon's Eye requires level 76",
    )
    expect(findOption('helm', "Kira's Guardian")?.requirement).toBe(
      "Tiara 0 Str / level 52; Kira's Guardian requires level 77",
    )
    expect(findOption('body', 'Chains of Honor')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(findOption('body', 'Enigma')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Enigma requires level 65',
    )
    expect(findOption('belt', "Thundergod's Vigor")?.requirement).toBe(
      "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47",
    )
    expect(findOption('belt', "Arachnid Mesh")?.requirement).toBe(
      'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80',
    )
    expect(findOption('boots', 'War Traveler')?.requirement).toBe(
      'Battle Boots 95 Str / level 25; War Traveler requires level 42',
    )
    expect(findOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe(
      "Mara's Kaleidoscope: level 67; no Strength or Dexterity requirement",
    )
    expect(findOption('ring', 'Raven Frost')?.requirement).toBe(
      'Raven Frost: level 45; no Strength or Dexterity requirement',
    )
    expect(findOption('charms', 'Hellfire Torch and Annihilus')?.requirement).toBe(
      'Hellfire Torch requires level 75; Annihilus requires level 70; charms have no Strength or Dexterity requirement',
    )
    expect(findOption('charms', 'Crack of the Heavens')?.requirement).toBe(
      'Crack of the Heavens requires level 75; charms have no Strength or Dexterity requirement',
    )
    expect(findOption('weapon-swap', 'Harmony')?.requirement).toBe(
      "Hunter's Bow 0 Str / 28 Dex; Harmony requires level 39",
    )
    expect(findOption('weapon-swap', 'Call to Arms')?.requirement).toBe(
      'Crystal Sword 43 Str; Call to Arms requires level 57',
    )
  })

  it('fills the mercenary plan with budget, mid and best gear and complete notes', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice.trim()).not.toBe('')
    expect(mercenary.choice).toMatch(/Act 2 Holy Freeze mercenary with Insight/)
    expect(mercenary.choice).toMatch(/Act 1 Cold Rogue with Faith/)
    expect(mercenary.choice).toMatch(/Act 5 Frenzy with two Plague/)
    expect(mercenary.note.trim()).not.toBe('')
    expect(mercenary.differenceNote?.trim()).not.toBe('')
    expect(mercenary.note).toMatch(/Bulwark, Hearth and Cure/)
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
    expect(findOption('merc-weapon', 'Insight')?.requirement).toBe(
      'Poleaxe 62 Str; Insight requires level 27',
    )
    expect(findOption('merc-weapon', 'Malice')?.requirement).toBe(
      'Poleaxe 62 Str; Malice requires level 15',
    )
    expect(findOption('merc-weapon', 'Infinity')?.requirement).toBe(
      'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63',
    )
    expect(findOption('merc-weapon', 'Plague')?.requirement).toBe(
      'Phase Blade 25 Str / 136 Dex / level 54; Plague requires level 67',
    )
    expect(findOption('merc-armor', 'Fortitude')?.requirement).toBe(
      'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
    )
    expect(findOption('merc-helm', 'Bulwark')?.requirement).toBe(
      'Mask 23 Str; Bulwark requires level 35',
    )
    expect(findOption('merc-helm', 'Cure')?.requirement).toBe(
      'Mask 23 Str; Cure requires level 35',
    )
    expect(findOption('merc-helm', "Andariel's Visage")?.requirement).toBe(
      "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
    )
    expect(findOption('merc-helm', "Guillaume's Face")?.requirement).toBe(
      "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34",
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
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byName = (pattern: RegExp) => {
      const breakpoint = breakpoints.find((entry) => pattern.test(entry.name))
      expect(breakpoint, `breakpoint ${pattern}`).toBeDefined()
      return breakpoint
    }
    const chargedIas = byName(/Increased Attack Speed \(Charged Strike\)/)
    expect(chargedIas?.target).toContain('50%')
    expect(chargedIas?.target).toContain('48%')
    expect(chargedIas?.target).toContain('95% ideal')
    expect(byName(/Increased Attack Speed \(playthrough\)/)?.target).toMatch(/30% to 40%/)
    expect(byName(/Faster Cast Rate/)?.target).toMatch(/68% minimum/)
    expect(byName(/Faster Hit Recovery/)?.target).toBe('32%.')
    expect(byName(/Chance to Block/)?.target).toMatch(/75% optional/)
    expect(byName(/Attack Rating/)?.target).toBe('Not a damage stat.')
    expect(byName(/Chance to Pierce/)?.target).toBe('Not a priority on this build.')
  })

  it('lists endgame farming spots, Ubers prep notes and complete endgame sourcing', () => {
    const endgame = endgamePage.endgame
    const farms = endgame.farmingSpots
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
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const farmNames = farms.map((farm) => farm.name).join(' | ')
    for (const expected of [
      /The Countess/,
      /The Pit/,
      /Arcane Sanctuary/,
      /The Summoner/,
      /Ruined Temple/,
      /Mephisto/,
      /Travincal/,
      /Chaos Sanctuary/,
      /The Secret Cow Level/,
      /Eldritch the Rectifier/,
      /Shenk the Overseer/,
      /Halls of Pain and Nihlathak/,
      /Worldstone Keep and Throne of Destruction/,
      /Baal and the Waves/,
      /Ubers \(Lilith, Duriel, Izual and Uber Tristram\)/,
    ]) {
      expect(farmNames, `farming spots include ${expected}`).toMatch(expected)
    }
    const ubers = farms.find((farm) => /Ubers/.test(farm.name))
    expect(ubers?.target).toBe('Organs and Hellfire Torch.')
    expect(ubers?.why).toMatch(/fastest Uber Boss killer/)
    expect(ubers?.starter).not.toBe(true)
    expect(farms.some((farm) => farm.starter === true)).toBe(true)
    expect(farms.some((farm) => farm.starter !== true)).toBe(true)

    const notes = endgame.notes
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
      'Charged Strike synergy text conflict',
      'Respec timing',
      'Lightning Fury vs Lightning Strike',
      'Block and softcore stats',
      "Thundergod's Vigor and lightning resistance for Ubers",
      'Valkyrie and the Peace proc',
      'Spirit vs self-wielded Infinity',
      'Lightning immunes and Ubers prep',
      'Boss positioning',
      'Crushing Blow and Impale alternative',
      'Mercenary care',
      'Hardcore differences',
    ]) {
      expect(titles, `endgame note ${title}`).toContain(title)
    }
    const noteText = notes.map((note) => `${note.title} ${note.text}`).join(' ')
    expect(noteText).toMatch(/patch 2\.4 removed it/)
    expect(noteText).toMatch(/\+14% each/)
    expect(noteText).toMatch(/Uber Mephisto/)
    expect(noteText).toMatch(/300 lightning resistance/)
    expect(noteText).toMatch(/3, 6, 9 or 12 o'clock/)
    expect(noteText).toMatch(/45% Crushing Blow/)
    expect(noteText).toMatch(/50,000 gold/)
    expect(noteText).toMatch(/175 total resistance/)
    expect(noteText).toMatch(/81 displayed Strength and 47 Dexterity/)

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
