import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, formatItemRequirement, runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import type { CharacterBuild } from './types'

function requireTrapsin(): CharacterBuild {
  const build = findBuildById('trapsin-hc')
  if (!build) throw new Error('Missing trapsin-hc build')
  return build
}

const build = requireTrapsin()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

const UNIQUE_SET_OPTION_ITEMS: Record<string, string | string[]> = {
  'weapon|Wizardspike': 'Wizardspike',
  'offhand|Lidless Wall': 'Lidless Wall',
  'offhand|Stormshield': 'Stormshield',
  'helm|Peasant Crown or Tarnhelm': ['Peasant Crown', 'Tarnhelm'],
  'helm|Harlequin Crest': 'Harlequin Crest',
  "helm|Griffon's Eye": "Griffon's Eye",
  'helm|Crown of Ages': 'Crown of Ages',
  "body|Skullder's Ire": "Skullder's Ire",
  'body|Skin of the Vipermagi': 'Skin of the Vipermagi',
  'gloves|Bloodfist': 'Bloodfist',
  'gloves|Chance Guards': 'Chance Guards',
  "gloves|Trang-Oul's Claws": "Trang-Oul's Claws",
  'gloves|Magefist': 'Magefist',
  'belt|Goldwrap': 'Goldwrap',
  'belt|String of Ears': 'String of Ears',
  "belt|Verdungo's Hearty Cord": "Verdungo's Hearty Cord",
  'belt|Arachnid Mesh': 'Arachnid Mesh',
  "boots|Hsarus' Iron Heel": "Hsarus' Iron Heel",
  'boots|Waterwalk': 'Waterwalk',
  "boots|Natalya's Soul": "Natalya's Soul",
  "boots|Aldur's Advance": "Aldur's Advance",
  'boots|War Traveler': 'War Traveler',
  "amulet|Mara's Kaleidoscope": "Mara's Kaleidoscope",
  'ring|Raven Frost': 'Raven Frost',
  "ring|Stone of Jordan or Bul-Kathos' Wedding Band": [
    'Stone of Jordan',
    "Bul-Kathos' Wedding Band",
  ],
  "charms|Gheed's Fortune": "Gheed's Fortune",
  'charms|Hellfire Torch and Annihilus': ['Hellfire Torch', 'Annihilus'],
  'charms|Crack of the Heavens': 'Crack of the Heavens',
  'merc-weapon|Kelpie Snare': 'Kelpie Snare',
  "merc-helm|Rockstopper or Tal Rasha's Horadric Crest": [
    'Rockstopper',
    "Tal Rasha's Horadric Crest",
  ],
  "merc-helm|Andariel's Visage": "Andariel's Visage",
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}
describe('trapsin-hc item requirements', () => {
  it('holds the d2data numbers for swords, shields and claw bases', () => {
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Quhab']).toEqual({ reqstr: 57, reqdex: 57, levelreq: 21 })
    expect(ITEM_REQUIREMENTS['Greater Claws']).toEqual({ reqstr: 76, reqdex: 76, levelreq: 33 })
    expect(ITEM_REQUIREMENTS['Greater Talons']).toEqual({ reqstr: 79, reqdex: 79, levelreq: 37 })
    expect(ITEM_REQUIREMENTS['Suwayyah']).toEqual({ reqstr: 99, reqdex: 99, levelreq: 44 })
    expect(ITEM_REQUIREMENTS['Runic Talons']).toEqual({ reqstr: 115, reqdex: 115, levelreq: 60 })
    expect(ITEM_REQUIREMENTS['Scissors Suwayyah']).toEqual({
      reqstr: 118,
      reqdex: 118,
      levelreq: 64,
    })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Monarch'].reqstr).toBe(156)

    expect(formatItemRequirement('Greater Talons')).toBe('79 Str / 79 Dex / level 37')
    expect(formatItemRequirement('Greater Claws')).toBe('76 Str / 76 Dex / level 33')
    expect(formatItemRequirement('Quhab')).toBe('57 Str / 57 Dex / level 21')
    expect(formatItemRequirement('Suwayyah')).toBe('99 Str / 99 Dex / level 44')
    expect(baseRequirement('Broad Sword')).toEqual({
      requirement: '48 Str',
      requiredStrength: 48,
      requiredDexterity: 0,
    })
    expect(baseRequirement('3-socket Kite Shield')).toEqual({
      requirement: '47 Str',
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(baseRequirement('Greater Talons')).toEqual({
      requirement: '79 Str / 79 Dex / level 37',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(baseRequirement('4-socket Crystal Sword')).toEqual({
      requirement: '43 Str',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
  })
})

describe('trapsin-hc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirement text and a stat check', () => {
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
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      if (
        resolved.base &&
        resolved.base !== 'Short Staff' &&
        !/Crafted item/i.test(resolved.requirement)
      ) {
        expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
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
    }
  })

  it('resolves key milestones from the d2data base values', () => {
    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.requirement).toBe(
      'Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str',
    )
    expect(stealth?.statCheck).toContain('At level 17 you have 25 Strength')

    const level19 = pages[18]
    const leaf = level19.gear.find((item) => item.item === 'Leaf')
    expect(leaf?.base).toBe('Short Staff')
    expect(leaf?.requirement).toBe('No Str or Dex requirement')

    const level24 = pages[23]
    const teleport = level24.gear.find((item) => item.item === 'Staff of Teleportation')
    expect(teleport?.requirement).toContain('level 24')
    expect(teleport?.statCheck).toContain('character level 24')

    const level26 = pages[25]
    const spirit = level26.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.requirement).toBe('43 Str')
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.statCheck).toContain('meets 43 Strength')
    const ancientsPledge = level26.gear.find((item) => item.item === "Ancient's Pledge")
    expect(ancientsPledge?.requirement).toBe('47 Str')
    expect(ancientsPledge?.requiredStrength).toBe(47)
    expect(ancientsPledge?.statCheck).toContain('meets 47 Strength')

    const level35 = pages[34]
    const lore = level35.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toBe(
      'Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str',
    )
    expect(lore?.statCheck).toContain('At level 35 you have 48 Strength')

    const level42 = pages[41]
    const insight = level42.gear.find((item) => item.item === 'Insight')
    expect(insight?.requirement).toBe('Bill 95 Str / level 25')
    expect(insight?.requiredStrength).toBe(95)
    expect(insight?.statCheck).toContain('Mercenary item')

    const level45 = pages[44]
    const bulwark = level45.gear.find((item) => item.item === 'Bulwark')
    expect(bulwark?.requirement).toBe('115 Str / level 25')
    expect(bulwark?.requiredStrength).toBe(115)
    expect(bulwark?.statCheck).toContain('Mercenary item')
  })
})

describe('trapsin-hc gear guide config', () => {
  it('uses the claw and gear keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title.trim()).not.toBe('')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which claws and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(guide.priorities.some((priority) => priority.derived === true)).toBe(true)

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

describe('trapsin-hc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary, farming spots and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Lightning Sentry',
      '20 Charged Bolt Sentry',
      '20 Shock Web',
      '9 Death Sentry',
      '2 Fire Blast',
      '3 Burst of Speed',
      '1 Cloak of Shadows',
      '1 Mind Blast',
      '1 Claw Mastery',
      '1 Psychic Hammer',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /one point each in Claw Mastery, Psychic Hammer, Burst of Speed, Fade, Cloak of Shadows, Mind Blast and Weapon Block/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/optional Shadow Master/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest points')
    expect(endgame.skillPlan.remaining).toContain('Shock Web is already maxed at 75')
    expect(endgame.skillPlan.remaining).toContain(
      'The 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) go into Vitality.',
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /adds the one-point Claw Mastery, Psychic Hammer, Shock Web and Fire Blast prerequisites at the level 38 respec/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/Shock Web is done by 75/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Fire Blast and Death Sentry finish/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets.length).toBeGreaterThan(0)
    for (const target of endgame.statTargets) {
      expect(target.stat.trim()).not.toBe('')
      expect(target.target.trim()).not.toBe('')
      expect(target.note.trim()).not.toBe('')
      expect(target.sources.length).toBeGreaterThan(0)
    }
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        endgame.statTargets.some((target) => target.stat === stat),
        `stat target ${stat}`,
      ).toBe(true)
    }

    expect(endgame.gear.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBeGreaterThan(0)
    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      for (const tier of ['budget', 'mid', 'best'] as const) {
        expect(tiers.has(tier), `${slot.slot} has ${tier} option`).toBe(true)
      }
      for (const option of slot.options) {
        expect(option.item.trim(), `${slot.slot} item`).not.toBe('')
        expect(option.why.trim(), `${slot.slot} ${option.item} why`).not.toBe('')
        expect(option.requirement.trim(), `${slot.slot} ${option.item} requirement`).not.toBe('')
        expect(option.requirement, `${slot.slot} ${option.item} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${slot.slot} ${option.item} unpinned`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(option.sources.length, `${slot.slot} ${option.item} sources`).toBeGreaterThan(0)
        const uniqueKey = UNIQUE_SET_OPTION_ITEMS[`${slot.slot}|${option.item}`]
        if (uniqueKey) {
          const expected = uniqueSetRequirement(uniqueKey)
          expect(option.requirement, `${slot.slot} ${option.item} unique requirement`).toBe(
            expected.requirement,
          )
          if (expected.requiredStrength !== undefined) {
            expect(option.requiredStrength).toBe(expected.requiredStrength)
          } else {
            expect(option.requiredStrength).toBeUndefined()
          }
          if (expected.requiredDexterity !== undefined) {
            expect(option.requiredDexterity).toBe(expected.requiredDexterity)
          } else {
            expect(option.requiredDexterity).toBeUndefined()
          }
        } else if (option.runewordId) {
          const expected = runewordRequirement(option.base, option.runewordId, option.sockets)
          expect(option.requirement, `${slot.slot} ${option.item} runeword requirement`).toBe(
            expected.requirement,
          )
          if (expected.requiredStrength !== undefined) {
            expect(option.requiredStrength).toBe(expected.requiredStrength)
          }
          if (expected.requiredDexterity !== undefined) {
            expect(option.requiredDexterity).toBe(expected.requiredDexterity)
          }
        } else if (option.base) {
          const expected = baseRequirement(option.base, option.sockets)
          expect(option.requirement, `${slot.slot} ${option.item} base requirement`).toBe(
            expected.requirement,
          )
          if (expected.requiredStrength !== undefined) {
            expect(option.requiredStrength).toBe(expected.requiredStrength)
          }
          if (expected.requiredDexterity !== undefined) {
            expect(option.requiredDexterity).toBe(expected.requiredDexterity)
          }
        }
      }
    }

    const weapon = endgame.gear.find((slot) => slot.slot === 'weapon')
    const cunningClaw = weapon?.options.find(
      (option) => option.item === 'Cunning Greater Talons of Quickness',
    )
    expect(cunningClaw?.base).toBe('Greater Talons')
    expect(cunningClaw?.requirement).toBe('79 Str / 79 Dex / level 37')
    expect(cunningClaw?.requiredStrength).toBe(79)
    expect(cunningClaw?.requiredDexterity).toBe(79)

    const spiritLong = weapon?.options.find((option) => option.item === 'Spirit (Long Sword)')
    expect(spiritLong?.requirement).toBe(
      '4-socket Long Sword base: 55 Str / 39 Dex; Spirit requires level 25',
    )
    expect(spiritLong?.requiredStrength).toBe(55)
    expect(spiritLong?.requiredDexterity).toBe(39)

    const offhand = endgame.gear.find((slot) => slot.slot === 'offhand')
    const ancients = offhand?.options.find((option) => option.item === "Ancient's Pledge")
    expect(ancients?.requirement).toBe(
      "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(47)
    const rhyme = offhand?.options.find((option) => option.item === 'Rhyme')
    expect(rhyme?.requirement).toBe(
      '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
    )
    expect(rhyme?.requiredStrength).toBe(25)
    const monarch = offhand?.options.find((option) => option.item === 'Spirit Monarch')
    expect(monarch?.requirement).toBe(
      '4-socket Monarch base: 156 Str; Spirit requires level 25',
    )
    expect(monarch?.requiredStrength).toBe(156)

    expect(endgame.mercenary.choice.trim()).not.toBe('')
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim()).not.toBe('')
      expect(farm.target.trim()).not.toBe('')
      expect(farm.why.trim()).not.toBe('')
      expect(farm.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim()).not.toBe('')
      expect(note.text.trim()).not.toBe('')
      expect(note.sources.length).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Hardcore priorities',
      'Mind Blast and Cloak of Shadows',
      'Doll danger',
      'Ancients reset rules',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
  })

  it('uses unique, set and runeword item requirements for endgame gear', () => {
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: '156 Str / level 73',
      requiredStrength: 156,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: '58 Str / level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('helm', "Griffon's Eye")).toMatchObject({
      requirement: 'level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Peasant Crown or Tarnhelm')).toMatchObject({
      requirement: 'Peasant Crown: 20 Str / level 28; Tarnhelm: 15 Str / level 15',
    })
    expect(endgameOption('helm', 'Peasant Crown or Tarnhelm')?.requiredStrength).toBeUndefined()
    expect(endgameOption('boots', "Aldur's Advance")).toMatchObject({
      requirement: '95 Str / level 45',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', "Natalya's Soul")).toMatchObject({
      requirement: '65 Str / level 25',
      requiredStrength: 65,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      requirement: '4-socket Thresher base: 152 Str / 118 Dex; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('weapon', 'Plague')).toMatchObject({
      requirement: 'Greater Talons base: 79 Str / 79 Dex; Plague requires level 67',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(endgameOption('belt', 'Shopped life and resistance belt')?.requirement).toBe(
      'Belt base: 25 Str / level 0',
    )
    expect(endgameOption('boots', 'Shopped resistance boots')?.requirement).toBe(
      'Heavy Boots base: 18 Str / level 0',
    )
  })

  it('uses the updated Plague and Magefist why text', () => {
    expect(endgameOption('weapon', 'Plague')?.why).toBe(
      'Cleansing aura and Lower Resist proc are a niche pick; Greater Talons needs 79 Strength and 79 Dexterity at base level 37, while the Plague runeword requires level 67.',
    )
    expect(endgameOption('gloves', 'Magefist')?.why).toBe(
      '+1 fire skills raises Fire Blast, and 20% FCR helps the Hardcore 65% FCR package.',
    )
  })

  it('separates trap-laying IAS breakpoints from FCR Teleport breakpoints', () => {
    const breakpoints = endgamePage.endgame.breakpoints
    const trapSpeed = breakpoints.find((breakpoint) =>
      /Trap-laying speed/i.test(breakpoint.name),
    )
    expect(trapSpeed, 'trap laying breakpoint').toBeDefined()
    const trapText = `${trapSpeed?.name} ${trapSpeed?.target} ${trapSpeed?.note}`
    expect(trapText).toMatch(/IAS/)
    expect(trapText).toMatch(/weapon speed/i)
    expect(trapText).toMatch(/not FCR/i)
    expect(trapText).not.toMatch(/\bFaster Cast Rate\b.*trap laying/i)

    const fcr = breakpoints.find((breakpoint) => /Faster Cast Rate/i.test(breakpoint.name))
    expect(fcr, 'FCR breakpoint').toBeDefined()
    const fcrText = `${fcr?.name} ${fcr?.target} ${fcr?.note}`
    expect(fcrText).toMatch(/Teleport/)
    expect(fcrText).toMatch(/Mind Blast/)
    expect(fcrText).toMatch(/Cloak of Shadows/)
    expect(fcrText).toMatch(/not trap laying/i)
    expect(fcrText).toMatch(/65%/)
    expect(fcrText).toMatch(/102%/)

    for (const breakpoint of breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length).toBeGreaterThan(0)
    }
  })
})
