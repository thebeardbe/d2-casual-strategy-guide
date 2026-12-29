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

function requireBoneNecromancer(): CharacterBuild {
  const build = findBuildById('bone-necromancer-sc')
  if (!build) throw new Error('Missing bone-necromancer-sc build')
  return build
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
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

function hasConcreteRequirement(requirement: string): boolean {
  return /\d/.test(requirement) || /no (str|strength)/i.test(requirement)
}

const build = requireBoneNecromancer()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

function resolvedMilestone(level: number, item: string) {
  const found = pages[level - 1].gear.find((entry) => entry.item === item)
  if (!found) throw new Error(`Missing resolved gear milestone level ${level} ${item}`)
  return found
}

function endgameOption(slotId: string, item: string, fromMercenary = false) {
  const slots = fromMercenary
    ? endgamePage.endgame.mercenary.gear
    : endgamePage.endgame.gear
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function assertRunewordAvailable(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  for (const version of build.versions) {
    expect(word?.versions, `${context} ${runewordId} in ${version}`).toContain(version)
  }
}

describe('bone-necromancer-sc gear milestones and stat checks', () => {
  it('gives every resolved gear milestone concrete requirement text and a stat check', () => {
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
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(hasConcreteRequirement(resolved.requirement), `${context} numeric requirement`).toBe(
        true,
      )
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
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
      if (resolved.runewordId) {
        assertRunewordAvailable(resolved.runewordId, context)
      }
    }
  })

  it('resolves the key milestone bases and stat checks', () => {
    const teethWand = resolvedMilestone(2, '+2 or +3 Teeth wand')
    expect(teethWand.requiredStrength).toBe(0)
    expect(teethWand.requirement).toBe(
      'Bone Wand 0 Str / level 0; 2 sockets; magic with +2 or +3 Teeth',
    )
    expect(teethWand.statCheck).toContain('no Strength or Dexterity requirement')

    const stealth = resolvedMilestone(17, 'Stealth')
    expect(stealth.runewordId).toBe('stealth')
    expect(stealth.requirement).toContain('Quilted 12 Str')
    expect(stealth.requirement).toContain('Stealth requires level 17')
    expect(stealth.statCheck).toContain('At level 17 you have 30 Strength')
    expect(stealth.statCheck).toContain('fits Quilted, Leather, Hard Leather, Studded')

    const spearWand = resolvedMilestone(18, 'Bone Wand with +2 or +3 Bone Spear')
    expect(spearWand.requiredStrength).toBe(0)
    expect(spearWand.requirement).toContain('0 or 2 sockets')
    expect(spearWand.statCheck).toContain('no Strength or Dexterity requirement')

    const ancients = resolvedMilestone(21, "Ancient's Pledge")
    expect(ancients.requirement).toContain('Kite Shield 47 Str')
    expect(ancients.requirement).toContain("Ancient's Pledge requires level 21")
    expect(ancients.requiredStrength).toBe(47)
    expect(ancients.statCheck).toContain('At level 21 your planned stats are 47 Strength')

    const teleport = resolvedMilestone(24, 'Staff of Teleportation')
    expect(teleport.requirement).toContain('Teleport charges require level 24')
    expect(teleport.statCheck).toContain('no Strength or Dexterity requirement')

    const spiritSword = resolvedMilestone(25, 'Spirit')
    expect(spiritSword.requirement).toContain('Crystal Sword 43 Str')
    expect(spiritSword.requirement).toContain('Spirit requires level 25')
    expect(spiritSword.requiredStrength).toBe(43)
    expect(spiritSword.statCheck).toContain('meets 43 Strength')

    const lore = resolvedMilestone(27, 'Lore')
    expect(lore.requirement).toContain('Lore requires level 27')
    expect(lore.statCheck).toContain('At level 27 you have 47 Strength')

    const insight = resolvedMilestone(27, 'Insight')
    expect(insight.requirement).toContain('Insight requires level 27')
    expect(insight.requiredStrength).toBe(95)
    expect(insight.statCheck).toContain('Mercenary item')

    const white = resolvedMilestone(35, 'White')
    expect(white.requirement).toContain('Bone Wand 0 Str / level 0')
    expect(white.requirement).toContain('White requires level 35')
    expect(white.requiredStrength).toBe(0)
    expect(white.statCheck).toContain('no Strength or Dexterity requirement')

    const bulwark = resolvedMilestone(35, 'Bulwark')
    expect(bulwark.requirement).toContain('Bulwark requires level 35')
    expect(bulwark.statCheck).toContain('Mercenary item')

    const splendor = resolvedMilestone(37, 'Splendor')
    expect(splendor.requiredStrength).toBe(25)
    expect(splendor.requirement).toContain('Demon Head 25 Str / level 18')
    expect(splendor.statCheck).toContain('meets 25 Strength')

    const homunculus = resolvedMilestone(42, 'Homunculus')
    expect(homunculus.requiredStrength).toBe(58)
    expect(homunculus.requirement).toContain('Heirophant Trophy 58 Str / level 40')
    expect(homunculus.statCheck).toContain('58 Strength')

    const claws = resolvedMilestone(45, "Trang-Oul's Claws")
    expect(claws.requiredStrength).toBe(58)
    expect(claws.requirement).toContain('Heavy Bracers 58 Str / level 25')
    expect(claws.statCheck).toContain('58 Strength')

    const vipermagi = resolvedMilestone(46, 'Skin of the Vipermagi')
    expect(vipermagi.requiredStrength).toBe(43)
    expect(vipermagi.requirement).toContain('Serpentskin Armor 43 Str / level 24')
    expect(vipermagi.statCheck).toContain('meets 43 Strength')

    const belt = resolvedMilestone(49, "String of Ears or Verdungo's Hearty Cord")
    expect(belt.requiredStrength).toBe(20)
    expect(belt.requirement).toContain('Demonhide Sash 20 Str / level 24')
    expect(belt.requirement).toContain('Mithril Coil 106 Str / level 56')
    expect(belt.statCheck).toContain('meets 20 Strength')

    const monarch = resolvedMilestone(54, 'Spirit Monarch')
    expect(monarch.requiredStrength).toBe(156)
    expect(monarch.requirement).toContain('Monarch 156 Str / level 54')
    expect(monarch.statCheck).toContain('short of 156 Strength')

    const shako = resolvedMilestone(62, 'Harlequin Crest')
    expect(shako.requiredStrength).toBe(50)
    expect(shako.requirement).toContain('Shako 50 Str / level 43')
    expect(shako.statCheck).toContain('short of 50 Strength')

    const unearthed = resolvedMilestone(64, 'White in an Unearthed Wand')
    expect(unearthed.requiredStrength).toBe(25)
    expect(unearthed.requirement).toContain('Unearthed Wand 25 Str / level 64')

    const trek = resolvedMilestone(64, 'Sandstorm Trek')
    expect(trek.requiredStrength).toBe(91)
    expect(trek.requirement).toContain('Scarabshell Boots 91 Str / level 49')
    expect(trek.statCheck).toContain('short of 91 Strength')

    const enigma = resolvedMilestone(65, 'Enigma')
    expect(enigma.requiredStrength).toBe(55)
    expect(enigma.requirement).toContain('Mage Plate 55 Str / level 25')
    expect(enigma.requirement).toContain('Enigma requires level 65')

    const marrowwalk = resolvedMilestone(66, 'Marrowwalk')
    expect(marrowwalk.requiredStrength).toBe(118)
    expect(marrowwalk.requirement).toContain('Boneweave Boots 118 Str / level 54')

    const mara = resolvedMilestone(67, "Mara's Kaleidoscope")
    expect(mara.requiredStrength).toBe(0)
    expect(mara.requiredDexterity).toBe(0)
    expect(mara.requirement).toContain('no Strength or Dexterity requirement')
    expect(mara.statCheck).toContain('no Strength or Dexterity requirement')

    const charms = resolvedMilestone(
      75,
      "Gheed's Fortune, Hellfire Torch, Annihilus and Bone Break",
    )
    expect(charms.requirement).toContain('Charms: no Strength or Dexterity requirement')
    expect(charms.statCheck).toContain('Charms have no Strength or Dexterity requirement')
  })
})

describe('bone-necromancer-sc gear guide config', () => {
  it('uses the wands and gear keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which wands, heads and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities).toHaveLength(13)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+Skills first',
      'Faster Cast Rate to a breakpoint',
      'Faster Hit Recovery',
      'Resistances before Hell',
      'Magic damage is the payoff',
      'Corpse Explosion needs a corpse and Amplify Damage',
      'Teleport before Enigma',
      'Mana sustain',
      'Life and Vitality',
      'Magic Find in moderation',
      'Block is Hardcore only',
      'Mercenary survival stats',
      'Sunders for the Corpse Explosion half',
    ])
    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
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
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved source ${ref.sourceId}`).toBe(
          true,
        )
        expect(ref.label.trim()).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }
    for (const ref of resolved.gearGuide.keepSources) {
      expect(sourceById.has(ref.sourceId), `resolved keep source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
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

describe('bone-necromancer-sc endgame completeness', () => {
  it('fills the endgame skill plan, stat targets, summary and sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore/)
    expect(endgame.summary).toMatch(/respecs at level 27/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toMatch(/20 Bone Spear/)
    expect(endgame.skillPlan.currentAt75).toMatch(/20 Bone Prison/)
    expect(endgame.skillPlan.currentAt75).toMatch(/20 Bone Wall/)
    expect(endgame.skillPlan.currentAt75).toMatch(/10 Corpse Explosion/)
    expect(endgame.skillPlan.currentAt75).toMatch(/6 Teeth/)
    expect(endgame.skillPlan.currentAt75).toMatch(/1 Bone Armor and 1 Clay Golem/)
    expect(endgame.skillPlan.currentAt75).toMatch(/78 points spent/)

    expect(endgame.skillPlan.finalTarget).toMatch(/109 points/)
    expect(endgame.skillPlan.finalTarget).toMatch(/level 98/)
    expect(endgame.skillPlan.finalTarget).toMatch(/all 12 quest points/)
    expect(endgame.skillPlan.finalTarget).toMatch(/level 99 adds 1 spare point/)
    expect(endgame.skillPlan.finalTarget).toMatch(
      /maxes Bone Spear, Bone Prison, Bone Wall, Bone Spirit and Teeth in that order/,
    )

    const remaining = endgame.skillPlan.remaining
    expect(remaining).toMatch(/8 further skill points/)
    expect(remaining).toMatch(/4 in Nightmare and 4 in Hell/)
    expect(remaining).toMatch(/Den of Evil, Radament and Izual/)
    expect(remaining).toMatch(/86 points/)
    expect(remaining).toMatch(/10 more stat points \(5 per difficulty, put into Vitality\)/)
    expect(remaining).toMatch(/levels 76-99 add 24 more skill points and 5 stat points per level/)

    expect(endgame.skillPlan.differenceNote).toMatch(/Corpse Explosion 10/)
    expect(endgame.skillPlan.differenceNote).toMatch(/second respec at level 75/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    const targets = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(targets.get('Strength')?.target).toMatch(/47 total at level 75 \(32 points\)/)
    expect(targets.get('Strength')?.target).toMatch(/58 for Homunculus/)
    expect(targets.get('Strength')?.target).toMatch(/103 for an Archon Plate Enigma/)
    expect(targets.get('Strength')?.target).toMatch(/106 for Darkforce Spawn/)
    expect(targets.get('Strength')?.target).toMatch(/156 for a Spirit Monarch or Stormshield/)
    expect(targets.get('Dexterity')?.target).toMatch(/Base 25 with 0 points at level 75/)
    expect(targets.get('Dexterity')?.target).toMatch(/39 only for a Long Sword or 75 for Wizardspike/)
    expect(targets.get('Vitality')?.target).toMatch(/333 points \(348 total\) at level 75/)
    expect(targets.get('Vitality')?.target).toMatch(/5 Normal Lam Esen points/)
    expect(targets.get('Vitality')?.target).toMatch(/93 points \(108 total\) at the level 27 respec/)
    expect(targets.get('Energy')?.target).toMatch(/10 points \(35 total\) at level 75/)
    expect(targets.get('Energy')?.target).toMatch(/S16 endgame tree allocates 0 Energy for base 25/)
    for (const target of endgame.statTargets) {
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
    }
  })

  it('fills every endgame gear slot with budget, mid and best options with concrete requirements', () => {
    const slots = endgamePage.endgame.gear
    expect(slots.map((slot) => slot.slot)).toEqual([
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
    for (const slot of slots) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      expect(new Set(slot.options.map((option) => option.tier)), `${slot.slot} tiers`).toEqual(
        new Set(['budget', 'mid', 'best']),
      )
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(hasConcreteRequirement(option.requirement), `${context} concrete requirement`).toBe(
          true,
        )
        expect(option.requirement, `${context} placeholder`).not.toMatch(/check the item tooltip/i)
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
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
        if (option.runewordId) assertRunewordAvailable(option.runewordId, context)
      }
    }

    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      tier: 'budget',
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      sockets: 4,
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Spirit')?.requirement).toContain('Spirit requires level 25')
    expect(endgameOption('weapon', 'Ume\'s Lament')).toMatchObject({
      base: 'Grim Wand',
      requiredStrength: 0,
    })
    expect(endgameOption('weapon', 'Wizardspike')).toMatchObject({
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon', 'White')).toMatchObject({
      tier: 'mid',
      base: 'Bone Wand',
      sockets: 2,
      requiredStrength: 0,
    })
    expect(endgameOption('weapon', 'White')?.requirement).toContain('White requires level 35')
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      runewordId: 'heart-of-the-oak',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'White in an Unearthed Wand')).toMatchObject({
      tier: 'best',
      base: 'Unearthed Wand',
      sockets: 2,
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'White in an Unearthed Wand')?.requirement).toContain(
      'White requires level 35',
    )

    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      requiredStrength: 47,
      runewordId: 'ancients-pledge',
      sockets: 3,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      runewordId: 'rhyme',
      requiredStrength: 12,
    })
    expect(endgameOption('offhand', 'Spirit in a necromancer head')).toBeUndefined()
    const lidlessWall = endgameOption('offhand', 'Lidless Wall')
    expect(lidlessWall).toMatchObject({
      tier: 'mid',
      base: 'Grim Shield',
      requirement: 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41',
      requiredStrength: 58,
    })
    expect(lidlessWall?.sources.length).toBeGreaterThan(0)
    expect(endgameOption('offhand', 'Homunculus')).toMatchObject({ requiredStrength: 58 })
    expect(endgameOption('offhand', "Trang-Oul's Wing")).toMatchObject({ requiredStrength: 50 })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      tier: 'best',
      base: '4-socket Monarch',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Darkforce Spawn')).toMatchObject({ requiredStrength: 106 })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({ requiredStrength: 156 })

    expect(endgameOption('helm', 'Lore')).toMatchObject({ runewordId: 'lore', sockets: 2 })
    expect(endgameOption('helm', 'War Hat')).toBeUndefined()
    expect(endgameOption('helm', 'Peasant Crown')).toMatchObject({ requiredStrength: 20 })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      tier: 'best',
      base: 'Shako',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Harlequin Crest')?.requirement).toBe(
      'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    )
    expect(endgameOption('helm', 'Magic +3 Poison and Bone Diadem')).toMatchObject({
      base: 'Diadem',
      sockets: 2,
      requiredStrength: 0,
    })
    expect(endgameOption('helm', 'Magic +3 Poison and Bone Diadem')?.requirement).toContain(
      'level 64',
    )
    expect(endgameOption('helm', 'Coven')).toMatchObject({ base: '3-socket helm', sockets: 3 })
    expect(endgameOption('helm', 'Coven')?.runewordId).toBeUndefined()
    expect(endgameOption('helm', 'Coven')?.requirement).toContain('Coven requires level 51')

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      runewordId: 'stealth',
      sockets: 2,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      tier: 'best',
      base: '3-socket Mage Plate',
      runewordId: 'enigma',
      sockets: 3,
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Enigma')?.requirement).toContain('Enigma requires level 65')

    expect(endgameOption('gloves', 'Magefist')).toMatchObject({ requiredStrength: 45 })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      tier: 'best',
      base: 'Heavy Bracers',
      requiredStrength: 58,
    })
    expect(endgameOption('belt', 'Belt with 12 potion slots')).toMatchObject({
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      tier: 'best',
      requiredStrength: 50,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')?.requirement).toContain(
      'Arachnid Mesh requires level 80',
    )
    expect(endgameOption('boots', "Sander's Riprap")).toMatchObject({ requiredStrength: 18 })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      tier: 'best',
      base: 'Scarabshell Boots',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Marrowwalk')).toMatchObject({ requiredStrength: 118 })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({ requiredStrength: 95 })

    expect(endgameOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe(
      "Amulet: no Strength or Dexterity requirement; Mara's Kaleidoscope requires level 67",
    )
    expect(endgameOption('amulet', 'Entropy Locket')?.requirement).toContain(
      'Entropy Locket requires level 54',
    )
    expect(endgameOption('ring', 'The Stone of Jordan')?.requirement).toContain(
      'The Stone of Jordan requires level 29',
    )
    expect(endgameOption('ring', 'Sling')?.requirement).toContain('Sling requires level 50')
    expect(endgameOption('ring', 'Opalvein')?.requirement).toContain('Opalvein requires level 50')
    expect(endgameOption('charms', 'Bone Break and Flame Rift')?.requirement).toContain(
      'Bone Break and Flame Rift require level 75',
    )
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')).toMatchObject({
      requiredStrength: 0,
    })
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toContain(
      'Teleport charges require level 24',
    )
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch')).toMatchObject({
      base: '5-socket Crystal Sword',
      sockets: 5,
      requiredStrength: 43,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms plus Spirit Monarch')?.requirement).toContain(
      'Call to Arms requires level 57',
    )
  })

  it('fills the mercenary section with all three tiers and sourced gear options', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice).toBe(
      'Act 2 Nightmare Desert Mercenary with Holy Freeze, hired from Greiz.',
    )
    expect(mercenary.note).toMatch(/Insight/)
    expect(mercenary.note).toMatch(/Meditation/)
    expect(mercenary.note).toMatch(/Might is not used/)
    expect(mercenary.differenceNote).toMatch(/2021 guide preferred Might/)
    expect(mercenary.differenceNote).toMatch(/Holy Freeze/)
    expect(mercenary.sources.length).toBeGreaterThan(0)

    expect(mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    for (const slot of mercenary.gear) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      expect(new Set(slot.options.map((option) => option.tier)), `${slot.slot} tiers`).toEqual(
        new Set(['budget', 'mid', 'best']),
      )
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(hasConcreteRequirement(option.requirement), `${context} concrete requirement`).toBe(
          true,
        )
        expect(option.requirement, `${context} placeholder`).not.toMatch(/check the item tooltip/i)
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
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
        if (option.runewordId) assertRunewordAvailable(option.runewordId, context)
      }
    }

    expect(endgameOption('merc-weapon', 'Insight', true)).toMatchObject({
      tier: 'budget',
      base: '4-socket polearm',
      runewordId: 'insight',
      sockets: 4,
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Insight', true)?.requirement).toContain(
      'Insight requires level 27',
    )
    expect(endgameOption('merc-weapon', 'Infinity', true)).toMatchObject({
      tier: 'best',
      base: '4-socket Thresher',
      runewordId: 'infinity',
      sockets: 4,
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-armor', 'Fortitude', true)).toMatchObject({
      tier: 'best',
      base: '4-socket Dusk Shroud',
      runewordId: 'fortitude',
      sockets: 4,
      requiredStrength: 77,
    })
    expect(endgameOption('merc-armor', 'Treachery', true)).toMatchObject({
      tier: 'mid',
      runewordId: 'treachery',
      sockets: 3,
    })
    expect(endgameOption('merc-helm', 'Bulwark', true)).toMatchObject({
      tier: 'budget',
      runewordId: 'bulwark',
      sockets: 3,
    })
    expect(endgameOption('merc-helm', 'Cure', true)?.runewordId).toBe('cure')
    expect(endgameOption('merc-helm', 'Ground', true)?.runewordId).toBe('ground')
    expect(endgameOption('merc-helm', 'Temper', true)?.runewordId).toBe('temper')
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest", true)).toMatchObject({
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", true)).toMatchObject({
      tier: 'best',
      requiredStrength: 102,
    })
  })

  it('documents sourced breakpoints, farming spots, notes and resolved endgame sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.breakpoints).toHaveLength(6)
    const byName = new Map(endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]))
    const fcr = byName.get('Faster Cast Rate (FCR)')
    expect(fcr?.target).toContain('75% for the Starter kit')
    expect(fcr?.target).toContain('125% for the Standard kit')
    expect(fcr?.note).toContain('15 / 14 / 13 / 12 / 11 / 10 / 9 at 0 / 9 / 18 / 30 / 48 / 75 / 125 FCR')

    const fhr = byName.get('Faster Hit Recovery (FHR)')
    expect(fhr?.target).toBe('At least 86% FHR.')
    expect(fhr?.note).toContain('13 / 12 / 11 / 10 / 9 / 8 / 7 / 6 at 0 / 5 / 10 / 16 / 26 / 39 / 56 / 86 FHR')

    const fbr = byName.get('Faster Block Rate (FBR)')
    expect(fbr?.target).toBe('No Softcore target; optional breakpoints only.')

    const synergy = byName.get('Bone Spear synergy')
    expect(synergy?.target).toContain('8% per base level')
    expect(synergy?.target).toContain('Maxroll prints 7%')
    expect(synergy?.note).toMatch(/disagree by 1% per level/)

    const armor = byName.get('Bone Armor absorb')
    expect(armor?.target).toContain('20 baseline, 15 per level and 15 per base level')

    const corpses = byName.get('Corpse Explosion')
    expect(corpses?.target).toContain('70 to 120% of the corpse base life as 50/50 fire and physical')
    expect(corpses?.target).toContain('8 yards plus 1 per skill level')
    expect(corpses?.note).toMatch(/Amplify Damage/)

    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }

    expect(endgame.farmingSpots).toHaveLength(25)
    expect(new Set(endgame.farmingSpots.map((farm) => farm.id)).size).toBe(
      endgame.farmingSpots.length,
    )
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), 'farm name').not.toBe('')
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.difficulty, `${farm.name} difficulty`).toBe('hell')
      expect(farm.fromLevel, `${farm.name} fromLevel`).toBe(75)
      expect(farm.toLevel, `${farm.name} toLevel`).toBe(99)
      expect(farm.sources.length, `${farm.name} sources`).toBeGreaterThan(0)
    }
    const starterNames = endgame.farmingSpots
      .filter((farm) => farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'Mausoleum',
      'The Pit',
      'Andariel',
      'The Secret Cow Level',
      'Stony Tombs',
      'Ancient Tunnels',
      'Arcane Sanctuary',
      'Summoner',
      'Arachnid Lair',
      'Lower Kurast',
      'Temple Runs',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
    ]) {
      expect(starterNames, `starter spot ${name}`).toContain(name)
    }
    const nonStarterNames = endgame.farmingSpots
      .filter((farm) => !farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'The Countess',
      'Maggot Lair',
      'Travincal',
      'City of the Damned',
      'River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Nihlathak',
      'Worldstone Keep and Throne of Destruction',
      'Baal and Waves',
    ]) {
      expect(nonStarterNames, `non-starter spot ${name}`).toContain(name)
    }

    expect(endgame.notes).toHaveLength(15)
    const notesByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    for (const title of [
      'Leveling route and second respec',
      'Corpse Explosion investment',
      'Amplify Damage timing',
      'Bone Spear synergy conflict',
      'Bone Armor formula conflict',
      'Bone Spirit mechanics',
      'Weapon base for White',
      'Endgame Strength total',
      'Starter variant item list',
      'Mercenary aura conflict',
      'Mercenary weapon and armor availability',
      'Players count guidance',
      'Charsi imbue and Lam Esen',
      'Softcore and Hardcore differences',
      'Version differences',
    ]) {
      const note = notesByTitle.get(title)
      expect(note, `endgame note ${title}`).toBeDefined()
      expect(note?.text.trim(), `${title} text`).not.toBe('')
      expect(note?.sources.length, `${title} sources`).toBeGreaterThan(0)
    }
    expect(notesByTitle.get('Weapon base for White')?.text).toContain('Bone Wand at 0 Strength')
    expect(notesByTitle.get('Weapon base for White')?.text).toContain('Unearthed Wand at 25 Strength and level 64')
    expect(notesByTitle.get('Bone Spear synergy conflict')?.text).toMatch(/7%/)
    expect(notesByTitle.get('Bone Spear synergy conflict')?.text).toMatch(/8%/)
    expect(notesByTitle.get('Endgame Strength total')?.text).toContain('6 Strength points at level 99')
    expect(notesByTitle.get('Endgame Strength total')?.text).toContain('156 Strength')
    expect(notesByTitle.get('Starter variant item list')?.text).toContain('+5 to all skills')
    expect(notesByTitle.get('Starter variant item list')?.text).toContain('75% FCR')
    expect(notesByTitle.get('Mercenary aura conflict')?.text).toMatch(/Holy Freeze/)
    expect(notesByTitle.get('Mercenary aura conflict')?.text).toMatch(/Might/)
    expect(notesByTitle.get('Players count guidance')?.text).toMatch(/players 8/)
    expect(notesByTitle.get('Players count guidance')?.text).toMatch(/odd counts/)
    expect(notesByTitle.get('Softcore and Hardcore differences')?.text).toMatch(/no block target/)
    expect(notesByTitle.get('Softcore and Hardcore differences')?.text).toContain('171 Dexterity')
    expect(notesByTitle.get('Softcore and Hardcore differences')?.text).toContain(
      '128 with Homunculus',
    )
    const versionNote = notesByTitle.get('Version differences')?.text ?? ''
    for (const word of ['Sling', 'Opalvein', 'Entropy Locket', 'Coven', 'd2r-rotw', 'd2r']) {
      expect(versionNote, `version note mentions ${word}`).toContain(word)
    }

    const pageKeys = new Set(endgamePage.sources.map(refKey))
    const refs = collectRefs(endgamePage)
    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame ref source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      expect(pageKeys.has(refKey(ref)), `page source ${refKey(ref)}`).toBe(true)
    }
  })
})
