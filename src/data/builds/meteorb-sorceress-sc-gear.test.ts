import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

function requireMeteorb(): CharacterBuild {
  const build = findBuildById('meteorb-sorceress-sc')
  if (!build) throw new Error('Missing meteorb-sorceress-sc build')
  return build
}

const build = requireMeteorb()
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const resolvedGuide = resolveGearGuide(build)

const TIERS = ['budget', 'mid', 'best'] as const
const DIFFICULTIES = ['normal', 'nightmare', 'hell'] as const
const GEAR_SLOTS = [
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
  'merc-weapon',
  'merc-armor',
  'merc-helm',
] as const

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function milestone(level: number, item: string) {
  return build.milestones.gear.find(
    (entry) => entry.level === level && entry.item === item,
  )
}

function assertZeroOrNumericRequirement(requirement: string, context: string): void {
  const zeroRequirement =
    /\bno (?:Strength or Dexterity|Str or Dex) requirement\b|^level \d+$|; .*no extra level requirement/i
  expect(
    /\d/.test(requirement) || zeroRequirement.test(requirement),
    `${context} has numeric or zero requirement wording: ${requirement}`,
  ).toBe(true)
}

describe('meteorb-sorceress-sc gear guide configuration', () => {
  it('configures the gear guide title, keep title, priorities and keep bullets', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro).toBe(
      'Check new gear against these stats first, then keep the sword, shield, staff and polearm bases your plan still needs.',
    )
    expect(guide.keepTitle).toBe('Which bases and items to keep')
    expect(guide.keepIntro).toBe(
      "Keep these bases and socketed items for Spirit, Stealth, Lore, Ancient's Pledge, Heart of the Oak, Call to Arms and your mercenary.",
    )
    expect(guide.keepTitle.trim()).not.toBe('')
    expect(guide.priorities.length).toBe(13)
    expect(guide.priorities.map((item) => item.name)).toEqual(
      build.gearPriorities.map((item) => item.name),
    )
    expect(guide.keep).toEqual(build.scepters)
    expect(guide.keepSources).toEqual(build.scepterSources)
    expect(guide.keep.length).toBe(14)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'gear priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
    const priorityText = guide.priorities
      .map((priority) => `${priority.name} ${priority.why}`)
      .join('\n')
    expect(priorityText).toMatch(/All Skills, Sorceress Skills or Cold and Fire Skills/i)
    expect(priorityText).toMatch(/37% early, 63% through Nightmare and Hell, and 105%/)
    expect(priorityText).toMatch(/Resistances, lightning and fire first while leveling/)
    expect(priorityText).toMatch(/Ancient's Pledge carries 43 cold and 48 fire, lightning and poison res/)
    expect(priorityText).toMatch(/Faster Hit Recovery to at least 60%/)
    expect(priorityText).toMatch(/Cold Skill Damage and -x% Enemy Cold Resistance/)
    expect(priorityText).toMatch(/Mana, mana per kill and mana regeneration/)
    expect(priorityText).toMatch(/Frozen Orb costs 50 mana and Meteor 34/)
    expect(priorityText).toMatch(/Magic Find on a swap or a second setup/)
    expect(priorityText).toMatch(/Lower Resist wand until Infinity/)
    expect(priorityText).toMatch(/Open sockets early/)
    expect(priorityText).toMatch(/Cold Mastery stops paying past the -100% floor/)
    expect(priorityText).toMatch(/cooldowns are fixed at 25 and 30 frames/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep bullet').not.toBe('')
      expect(line, `em-dash in keep bullet ${line}`).not.toContain('\u2014')
      expect(line, `placeholder in keep bullet ${line}`).not.toMatch(
        /check the item tooltip|No single base is pinned/i,
      )
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Crystal Sword \(43 Strength, preferred\), Broad Sword \(48 Strength\)/)
    expect(keepText).toMatch(/Long Sword \(55 Strength and 39 Dexterity\)/)
    expect(keepText).toMatch(/4-socket Monarch \(156 Strength, level 54\)/)
    expect(keepText).toMatch(/Aegis \(219 Strength\) and Ward \(185 Strength\)/)
    expect(keepText).toMatch(/Large Shield \(34 Strength\), Kite Shield \(47 Strength\), Gothic Shield \(60 Strength\) and Dragon Shield \(91 Strength\)/)
    expect(keepText).toMatch(/Flail \(41 Strength, 35 Dexterity\)/)
    expect(keepText).toMatch(/Archon Staff \(34 Strength, level 66\)/)
    expect(keepText).toMatch(/Cap \(0 Strength\), Skull Cap \(15\), Mask \(23\), Bone Helm \(25\), Helm \(26\) and Crown \(55\)/)
    expect(keepText).toMatch(/Dusk Shroud \(77 Strength\), Wyrmhide \(84\), Scarab Husk \(95\), Archon Plate \(103\) or Wire Fleece \(111\)/)
    expect(keepText).toMatch(/Bill \(95 Strength\), Partizan \(113\/67\) and Halberd \(75\/47\)/)
    expect(keepText).toMatch(/Thresher \(152\/118\), Giant Thresher \(188\/140\), Cryptic Axe \(165\/103\), Colossus Voulge \(210\/55\) and Great Poleaxe \(179\/99\)/)
    expect(keepText).toMatch(/socket counts depend on item level brackets \(1-25, 26-40, 41\+\)/)
    expect(keepText).toMatch(/Magic wands with red backgrounds in Nightmare for Lower Resist charges/)
    expect(keepText).toMatch(/Uniques and sets to keep: Tarnhelm, Nightsmoke, Goldwrap, Magefist/)
    expect(keepText).toMatch(/Death's Fathom, Ormus' Robes, Arachnid Mesh, Andariel's Visage/)
    expect(keepText).toMatch(/Gheed's Fortune, Annihilus and Hellfire Torch/)
    expect(keepText).toMatch(/cold skill grand charms and resist, life or mana small charms/)

    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }
  })

  it('resolves the gear guide onto every level page and the endgame page', () => {
    expect(resolvedGuide.gearGuide.title).toBe(build.gearGuide.title)
    expect(resolvedGuide.gearGuide.hint).toBe(build.gearGuide.hint)
    expect(resolvedGuide.gearGuide.intro).toBe(build.gearGuide.intro)
    expect(resolvedGuide.gearGuide.keepTitle).toBe(build.gearGuide.keepTitle)
    expect(resolvedGuide.gearGuide.keepIntro).toBe(build.gearGuide.keepIntro)
    expect(resolvedGuide.gearGuide.keep).toEqual(build.gearGuide.keep)
    expect(resolvedGuide.gearGuide.priorities.map((item) => item.name)).toEqual(
      build.gearGuide.priorities.map((item) => item.name),
    )
    for (const priority of resolvedGuide.gearPriorities) {
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(
          true,
        )
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }
    for (const ref of resolvedGuide.scepterSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    for (const page of pages) {
      expect(page.gearGuide.title, `level ${page.level} guide title`).toBe(
        build.gearGuide.title,
      )
      expect(page.gearGuide.keepTitle, `level ${page.level} keep title`).toBe(
        build.gearGuide.keepTitle,
      )
      expect(page.gearGuide.keep, `level ${page.level} keep`).toEqual(build.gearGuide.keep)
      expect(page.gearPriorities.map((item) => item.name), `level ${page.level} priorities`).toEqual(
        build.gearPriorities.map((item) => item.name),
      )
      expect(page.scepters, `level ${page.level} scepters`).toEqual(build.gearGuide.keep)
      expect(page.scepterSources.length, `level ${page.level} keep sources`).toBe(
        resolvedGuide.scepterSources.length,
      )
      for (const priority of page.gearPriorities) {
        expect(priority.why.trim(), `level ${page.level} ${priority.name} why`).not.toBe('')
        expect(priority.sources.length, `level ${page.level} ${priority.name} sources`).toBeGreaterThan(0)
      }
    }
    expect(endgamePage.gearGuide.title).toBe(build.gearGuide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe('Which bases and items to keep')
    expect(endgamePage.gearGuide.keep).toEqual(build.gearGuide.keep)
    expect(endgamePage.scepters).toEqual(build.gearGuide.keep)
  })
})

describe('meteorb-sorceress-sc runeword references', () => {
  it('uses only valid runeword ids available in the build versions', () => {
    const ids = new Set<string>()
    for (const entry of build.milestones.gear) {
      if (entry.runewordId) ids.add(entry.runewordId)
    }
    for (const slot of [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.add(option.runewordId)
      }
    }
    expect(ids.size).toBeGreaterThan(0)
    for (const id of [
      'stealth',
      'leaf',
      'ancients-pledge',
      'spirit',
      'lore',
      'insight',
      'smoke',
      'heart-of-the-oak',
      'call-to-arms',
      'fortitude',
      'chains-of-honor',
      'infinity',
      'obsession',
      'rhyme',
      'bulwark',
      'hustle',
      'treachery',
      'duress',
      'obedience',
    ]) {
      expect(ids.has(id), `expected runeword id ${id}`).toBe(true)
    }
    for (const id of ids) {
      const word = findRunewordById(id)
      expect(word, `runeword ${id}`).toBeDefined()
      if (!word) continue
      expect(word.versions, `${id} versions`).toEqual(
        expect.arrayContaining([...build.versions]),
      )
    }
  })
})

describe('meteorb-sorceress-sc gear milestones and requirements', () => {
  it('gives every gear milestone concrete requirement text and a stat check', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const entry of build.milestones.gear) {
      const context = `level ${entry.level} ${entry.item}`
      expect(entry.level, `${context} level`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${context} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(GEAR_SLOTS, `${context} slot`).toContain(entry.slot)
      expect(entry.item.trim(), `${context} item`).not.toBe('')
      expect(entry.note?.trim(), `${context} note`).not.toBe('')
      expect(entry.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(entry.requirement, `${context} placeholder`).not.toMatch(
        /check the item tooltip|No single base is pinned/i,
      )
      assertZeroOrNumericRequirement(entry.requirement, context)
      expect(entry.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      if (entry.requiredStrength !== undefined && entry.requiredStrength > 0) {
        expect(entry.requirement, `${context} Strength`).toContain(String(entry.requiredStrength))
      }
      if (entry.requiredDexterity !== undefined && entry.requiredDexterity > 0) {
        expect(entry.requirement, `${context} Dexterity`).toContain(String(entry.requiredDexterity))
      }

      const page = pages[entry.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === entry.item && item.slot === entry.slot,
      )
      expect(resolved, `${context} resolves on level ${entry.level}`).toBeDefined()
      if (!resolved) continue
      expect(resolved.requirement.trim(), `${context} resolved requirement`).not.toBe('')
      expect(resolved.requirement, `${context} resolved placeholder`).not.toMatch(
        /check the item tooltip|No single base is pinned/i,
      )
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(resolved.sources.length, `${context} resolved sources`).toBeGreaterThan(0)
    }
  })

  it('carries the expected base, rune and requirement facts for key milestones', () => {
    const level1 = milestone(1, 'Fire-skill staff or orb from a vendor')
    expect(level1?.base).toBe('Short Staff')
    expect(level1?.requirement).toBe('No Str or Dex requirement')
    expect(level1?.action).toBe('Buy a fire-skill staff or orb from Akara and equip it.')
    expect(level1?.note).toMatch(/first damage stick for Fire Bolt/)

    const gemmedCap = milestone(3, '2-socket white helm with Ral or Tir (Gemmed Cap)')
    expect(gemmedCap?.base).toBe('2-socket Cap')
    expect(gemmedCap?.requirement).toBe('No Str or Dex requirement')
    expect(gemmedCap?.action).toMatch(/socket it with Ral or Tir/)

    const shoppedBelt = milestone(14, 'Shopped belt from Farah')
    expect(shoppedBelt).toMatchObject({
      base: 'Belt',
      requirement: 'Belt base: 25 Str / level 0 (Sash and Light Belt 0 Str, Heavy Belt 45 Str)',
      requiredStrength: 25,
    })
    const resolvedBelt = pages[13].gear.find((entry) => entry.item === 'Shopped belt from Farah')
    expect(resolvedBelt?.requirement).toBe(
      'Belt base: 25 Str / level 0 (Sash and Light Belt 0 Str, Heavy Belt 45 Str)',
    )
    expect(resolvedBelt?.statCheck).toBe(
      'At level 14 your planned stats are 25 Strength and 25 Dexterity, which meets 25 Strength.',
    )

    const stealth = milestone(17, 'Stealth')
    expect(stealth?.base).toBe('2-socket body armor')
    expect(stealth?.runewordId).toBe('stealth')
    expect(stealth?.runes).toBe('Tal + Eth')
    expect(stealth?.sockets).toBe(2)
    expect(stealth?.requirement).toContain(
      'Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str',
    )
    expect(stealth?.requirement).toContain('Stealth requires level 17')

    const leaf = milestone(19, 'Leaf')
    expect(leaf?.base).toBe('2-socket staff')
    expect(leaf?.runewordId).toBe('leaf')
    expect(leaf?.requirement).toBe('2-socket staff base: 0 Str / 0 Dex; Leaf requires level 19')
    expect(leaf?.requiredStrength).toBe(0)
    expect(leaf?.requiredDexterity).toBe(0)

    const ancients = milestone(21, "Ancient's Pledge")
    expect(ancients?.base).toBe('3-socket Kite Shield')
    expect(ancients?.runewordId).toBe('ancients-pledge')
    expect(ancients?.runes).toBe('Ral + Ort + Tal')
    expect(ancients?.requirement).toBe(
      "Kite Shield base: 47 Str / level 0 (Large Shield 34 Str); Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(47)

    const spiritSword = milestone(25, 'Spirit')
    expect(spiritSword?.base).toBe('4-socket Crystal Sword')
    expect(spiritSword?.runewordId).toBe('spirit')
    expect(spiritSword?.runes).toBe('Tal + Thul + Ort + Amn')
    expect(spiritSword?.requirement).toBe(
      'Crystal Sword base: 43 Str / level 0; Spirit requires level 25',
    )
    expect(spiritSword?.requiredStrength).toBe(43)
    expect(spiritSword?.action).toMatch(/Larzuk socket reward on a white Crystal Sword/)

    const spectral = milestone(25, 'Spectral Shard')
    expect(spectral?.base).toBe('Blade')
    expect(spectral?.requirement).toBe(
      'Blade base: 35 Str / 51 Dex / level 0; Spectral Shard requires level 25',
    )
    expect(spectral?.requiredStrength).toBe(35)
    expect(spectral?.requiredDexterity).toBe(51)
    expect(spectral?.optional).toBe(true)

    const lore = milestone(27, 'Lore')
    expect(lore?.runewordId).toBe('lore')
    expect(lore?.requirement).toContain('Crown 55 Str')
    expect(lore?.requirement).toContain('Lore requires level 27')

    const insight = milestone(27, 'Insight')
    expect(insight?.slot).toBe('merc-weapon')
    expect(insight?.runewordId).toBe('insight')
    expect(insight?.requirement).toBe('Bill base: 95 Str / level 25; Insight requires level 27')
    expect(insight?.requiredStrength).toBe(95)
    expect(insight?.statCheck).toContain('Mercenary item')
    expect(insight?.statCheck).toContain('95 Strength')

    const goldwrap = milestone(27, 'Goldwrap')
    expect(goldwrap?.requirement).toBe('45 Str / level 27')
    expect(goldwrap?.optional).toBe(true)

    const vipermagi = milestone(29, 'Skin of the Vipermagi')
    expect(vipermagi?.requirement).toBe('43 Str / level 29')
    expect(vipermagi?.requiredStrength).toBe(43)

    const soj = milestone(29, 'The Stone of Jordan')
    expect(soj?.requirement).toBe('level 29')

    const snowclash = milestone(42, 'Snowclash')
    expect(snowclash?.requirement).toBe(
      'Battle Belt base: 88 Str / level 25; Snowclash requires level 42',
    )
    expect(snowclash?.requiredStrength).toBe(88)

    const talBelt = milestone(53, "Tal Rasha's Fine-Spun Cloth")
    expect(talBelt?.requirement).toBe(
      "Mesh Belt base: 58 Str / level 25, reduced 20% to 47 Str; Tal Rasha's Fine-Spun Cloth requires level 53",
    )
    expect(talBelt?.requiredStrength).toBe(47)

    const hoto = milestone(55, 'Heart of the Oak')
    expect(hoto?.base).toBe('Battle Staff')
    expect(hoto?.runewordId).toBe('heart-of-the-oak')
    expect(hoto?.runes).toBe('Ko + Vex + Pul + Thul')
    expect(hoto?.requirement).toBe(
      'Battle Staff base: 0 Str / 0 Dex / level 0; Heart of the Oak requires level 55 (Flail base: 41 Str / 35 Dex)',
    )
    expect(hoto?.requiredStrength).toBe(0)
    expect(hoto?.requiredDexterity).toBe(0)

    const cta = milestone(57, 'Call to Arms')
    expect(cta?.slot).toBe('weapon-swap')
    expect(cta?.runewordId).toBe('call-to-arms')
    expect(cta?.requirement).toBe(
      'Crystal Sword base: 43 Str / level 0; Call to Arms requires level 57',
    )

    const fortitude = milestone(59, 'Fortitude')
    expect(fortitude?.slot).toBe('merc-armor')
    expect(fortitude?.runewordId).toBe('fortitude')
    expect(fortitude?.requirement).toContain('Fortitude requires level 59')
    expect(fortitude?.statCheck).toMatch(/Mercenary item: the 4-socket body armor base needs 77 to 111 Strength/)

    const chains = milestone(63, 'Chains of Honor')
    expect(chains?.runewordId).toBe('chains-of-honor')
    expect(chains?.requirement).toBe(
      'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(chains?.requiredStrength).toBe(77)

    const infinity = milestone(63, 'Infinity')
    expect(infinity?.slot).toBe('merc-weapon')
    expect(infinity?.runewordId).toBe('infinity')
    expect(infinity?.requirement).toBe(
      'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
    )
    expect(infinity?.requiredStrength).toBe(152)
    expect(infinity?.requiredDexterity).toBe(118)
    expect(infinity?.statCheck).toContain('Mercenary item')
    expect(infinity?.statCheck).toContain('152 Strength and 118 Dexterity')
    expect(infinity?.statCheck).toContain('Giant Thresher needs 188 Str / 140 Dex')

    const diadem = milestone(64, 'Rare Diadem')
    expect(diadem?.requirement).toBe('Diadem base: 0 Str / 0 Dex / level 64')

    const mara = milestone(67, "Mara's Kaleidoscope")
    expect(mara?.requirement).toBe('level 67')

    const obsession = milestone(69, 'Obsession')
    expect(obsession?.runewordId).toBe('obsession')
    expect(obsession?.requirement).toBe(
      'Archon Staff base: 34 Str / level 66; Obsession requires level 69',
    )
    expect(obsession?.requiredStrength).toBe(34)

    const annihilus = milestone(70, 'Annihilus')
    expect(annihilus?.requirement).toBe('level 70')

    const guardianship = milestone(71, "Tal Rasha's Guardianship")
    expect(guardianship?.requirement).toBe(
      "Lacquered Plate base: 208 Str / level 62, reduced 60% to 84 Str; Tal Rasha's Guardianship requires level 71",
    )
    expect(guardianship?.requiredStrength).toBe(84)

    const gheedsWager = milestone(71, "Gheed's Wager")
    expect(gheedsWager?.requirement).toBe(
      "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71",
    )
    expect(gheedsWager?.requiredStrength).toBe(151)

    const fathom = milestone(73, "Death's Fathom")
    expect(fathom?.requirement).toBe(
      "Dimensional Shard base: 0 Str / 0 Dex / level 66; Death's Fathom requires level 73",
    )

    const spiritMonarch = milestone(74, 'Spirit Monarch')
    expect(spiritMonarch?.base).toBe('4-socket Monarch')
    expect(spiritMonarch?.runewordId).toBe('spirit')
    expect(spiritMonarch?.requirement).toBe(
      'Monarch base: 156 Str / level 54; Spirit requires level 25',
    )
    expect(spiritMonarch?.requiredStrength).toBe(156)
    expect(spiritMonarch?.derived).toBe(true)

    const ormus = milestone(75, "Ormus' Robes")
    expect(ormus?.requirement).toBe(
      "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
    )
    expect(ormus?.requiredStrength).toBe(77)

    const torch = milestone(75, 'Hellfire Torch')
    expect(torch?.requirement).toBe('level 75')
  })

  it('fills shop windows, farm stops and level notes with valid ranges and sources', () => {
    const { shops, farms, notes } = build.milestones
    expect(shops.length).toBe(9)
    expect(new Set(shops.map((shop) => shop.id)).size).toBe(shops.length)
    for (const shop of shops) {
      expect(shop.fromLevel, `${shop.id} from`).toBeGreaterThanOrEqual(1)
      expect(shop.fromLevel, `${shop.id} range`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.toLevel, `${shop.id} to`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.note?.trim(), `${shop.id} note`).not.toBe('')
      expect(DIFFICULTIES, `${shop.id} difficulty`).toContain(shop.difficulty)
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const shopIds = shops.map((shop) => shop.id)
    for (const id of [
      'early-akara-fire-staff',
      'early-charsi-socket-bases',
      'early-wand-apprentice',
      'early-farah-belt-shield',
      'early-ormus-magus-wand',
      'mid-nightmare-lower-resist-wand',
      'mid-nightmare-res-gear',
      'mid-charsi-3socket-armor',
      'late-hell-res-gear',
    ]) {
      expect(shopIds, `shop ${id}`).toContain(id)
    }

    expect(farms.length).toBe(12)
    expect(new Set(farms.map((farm) => farm.id)).size).toBe(farms.length)
    for (const farm of farms) {
      expect(farm.fromLevel, `${farm.id} from`).toBeGreaterThanOrEqual(1)
      expect(farm.fromLevel, `${farm.id} range`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.toLevel, `${farm.id} to`).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(DIFFICULTIES, `${farm.id} difficulty`).toContain(farm.difficulty)
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const farmIds = farms.map((farm) => farm.id)
    expect(farmIds).toEqual(
      expect.arrayContaining([
        'normal-countess',
        'normal-act5-and-cows',
        'nightmare-countess',
        'nightmare-mephisto',
        'hell-andariel',
        'hell-mephisto',
        'hell-pindleskin',
      ]),
    )

    expect(notes.length).toBe(21)
    for (const note of notes) {
      expect(note.level, `note ${note.title} level`).toBeGreaterThanOrEqual(1)
      expect(note.level, `note ${note.title} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `note ${note.title} text`).not.toBe('')
      expect(note.sources.length, `note ${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `note ${note.title} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
    const noteTitles = notes.map((note) => `${note.level}:${note.title}`)
    for (const entry of [
      '30:Respec into Frozen Orb',
      '30:Cold Mastery floors at -100%',
      '40:Spirit Monarch is a Hell project',
      '48:Two Spirit items give 110% FHR',
      '52:Frozen Orb\'s cooldown is fixed',
      '53:Meteor arrives for Hell cold immunes',
      '64:Ancients immunities',
      '75:Endgame sheet and the 8 quest points',
    ]) {
      expect(noteTitles, `level note ${entry}`).toContain(entry)
    }
    const noteText = notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(noteText).toMatch(/Only three non-paladin shields reach four sockets and Monarch is the lowest at 156 Strength/)
    expect(noteText).toMatch(/Each Spirit gives \+55% FHR, so dual Spirit clears both the 60% and the 86% breakpoints/)
    expect(noteText).toMatch(/the 25-frame Frozen Orb cooldown cannot be reduced/)
    expect(noteText).toMatch(/Korlic is always cold immune, Talic always fire immune and Madawc always lightning immune/)
    expect(noteText).toMatch(/printed Maxroll list costs 114 points against a game maximum of 110/)
  })
})

describe('meteorb-sorceress-sc endgame gear options', () => {
  it('covers every player and mercenary slot with budget, mid and best options', () => {
    const playerSlots = endgamePage.endgame.gear
    expect(playerSlots.map((slot) => slot.slot)).toEqual([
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
    expect(playerSlots.map((slot) => slot.label)).toEqual([
      'Weapon',
      'Shield',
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
    const mercSlots = endgamePage.endgame.mercenary.gear
    expect(mercSlots.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])
    expect(mercSlots.map((slot) => slot.label)).toEqual([
      'Mercenary weapon',
      'Mercenary armor',
      'Mercenary helmet',
    ])

    for (const slot of [...playerSlots, ...mercSlots]) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      for (const tier of TIERS) {
        expect(
          slot.options.some((option) => option.tier === tier),
          `${slot.slot} has ${tier} option`,
        ).toBe(true)
      }
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(TIERS, `${context} tier`).toContain(option.tier)
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.why, `${context} em-dash`).not.toContain('\u2014')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip|No single base is pinned/i,
        )
        assertZeroOrNumericRequirement(option.requirement, context)
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
        if (option.base) expect(option.base.trim(), `${context} base`).not.toBe('')
        if (option.sockets !== undefined) {
          expect(option.sockets, `${context} sockets`).toBeGreaterThan(0)
        }
        if (option.requiredStrength !== undefined && option.requiredStrength > 0) {
          expect(option.requirement, `${context} Strength`).toContain(
            String(option.requiredStrength),
          )
        }
        if (option.requiredDexterity !== undefined && option.requiredDexterity > 0) {
          expect(option.requirement, `${context} Dexterity`).toContain(
            String(option.requiredDexterity),
          )
        }
      }
    }
  })

  it('records exact requirement values for the key endgame gear options', () => {
    const spiritWeapon = endgameOption('weapon', 'Spirit')
    expect(spiritWeapon?.tier).toBe('budget')
    expect(spiritWeapon?.base).toBe('4-socket Crystal Sword')
    expect(spiritWeapon?.runewordId).toBe('spirit')
    expect(spiritWeapon?.requirement).toBe(
      'Crystal Sword base: 43 Str / level 0; Spirit requires level 25',
    )
    expect(spiritWeapon?.requiredStrength).toBe(43)

    const spectral = endgameOption('weapon', 'Spectral Shard')
    expect(spectral?.requirement).toBe(
      'Blade base: 35 Str / 51 Dex / level 0; Spectral Shard requires level 25',
    )
    expect(spectral?.requiredStrength).toBe(35)
    expect(spectral?.requiredDexterity).toBe(51)

    const wizardspike = endgameOption('weapon', 'Wizardspike')
    expect(wizardspike?.requirement).toBe('38 Str / 75 Dex / level 61')
    expect(wizardspike?.requiredStrength).toBe(38)
    expect(wizardspike?.requiredDexterity).toBe(75)

    const oculus = endgameOption('weapon', 'The Oculus')
    expect(oculus?.requirement).toBe(
      'Swirling Crystal base: 0 Str / 0 Dex / level 37; The Oculus requires level 42',
    )

    const hoto = endgameOption('weapon', 'Heart of the Oak')
    expect(hoto?.runewordId).toBe('heart-of-the-oak')
    expect(hoto?.requirement).toBe(
      'Battle Staff base: 0 Str / 0 Dex / level 0; Heart of the Oak requires level 55 (Flail base: 41 Str / 35 Dex)',
    )

    const fathom = endgameOption('weapon', "Death's Fathom")
    expect(fathom?.requirement).toBe(
      "Dimensional Shard base: 0 Str / 0 Dex / level 66; Death's Fathom requires level 73",
    )

    const obsession = endgameOption('weapon', 'Obsession')
    expect(obsession?.runewordId).toBe('obsession')
    expect(obsession?.requirement).toBe(
      'Archon Staff base: 34 Str / level 66; Obsession requires level 69',
    )
    expect(obsession?.requiredStrength).toBe(34)

    const ancients = endgameOption('offhand', "Ancient's Pledge")
    expect(ancients?.requirement).toBe(
      "Kite Shield base: 47 Str / level 0 (Large Shield 34 Str); Ancient's Pledge requires level 21",
    )
    expect(ancients?.requiredStrength).toBe(47)

    const rhyme = endgameOption('offhand', 'Rhyme')
    expect(rhyme?.requirement).toBe(
      'Bone Shield base: 25 Str / level 0; Rhyme requires level 29',
    )
    expect(rhyme?.requiredStrength).toBe(25)

    const moser = endgameOption('offhand', "Moser's Blessed Circle")
    expect(moser?.requirement).toBe(
      "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31",
    )
    expect(moser?.requiredStrength).toBe(53)

    const spiritMonarch = endgameOption('offhand', 'Spirit Monarch')
    expect(spiritMonarch?.tier).toBe('best')
    expect(spiritMonarch?.base).toBe('4-socket Monarch')
    expect(spiritMonarch?.requirement).toBe(
      'Monarch base: 156 Str / level 54; Spirit requires level 25',
    )
    expect(spiritMonarch?.requiredStrength).toBe(156)

    const stormshield = endgameOption('offhand', 'Stormshield')
    expect(stormshield?.requirement).toBe('156 Str / level 73')
    expect(stormshield?.requiredStrength).toBe(156)

    const lore = endgameOption('helm', 'Lore')
    expect(lore?.runewordId).toBe('lore')
    expect(lore?.requirement).toBe(
      '2-socket helm base varies: Cap 0, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Crown 55 Str; Lore requires level 27',
    )

    const coven = endgameOption('helm', 'Coven')
    expect(coven?.requirement).toBe(
      '3-socket helm base varies: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Coven requires level 51',
    )

    const veil = endgameOption('helm', 'Veil of Steel')
    expect(veil?.requirement).toBe('192 Str / level 73')
    expect(veil?.requiredStrength).toBe(192)

    const crownOfAges = endgameOption('helm', 'Crown of Ages')
    expect(crownOfAges?.requirement).toBe('174 Str / level 82')
    expect(crownOfAges?.requiredStrength).toBe(174)

    const stealth = endgameOption('body', 'Stealth')
    expect(stealth?.requirement).toBe(
      '2-socket body armor base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27 to Ring Mail 36 Str; Stealth requires level 17',
    )

    const smoke = endgameOption('body', 'Smoke')
    expect(smoke?.requirement).toBe(
      '2-socket body armor base varies: Quilted 12 to Ring Mail 36 Str; Smoke requires level 37',
    )

    const vipermagi = endgameOption('body', 'Skin of the Vipermagi')
    expect(vipermagi?.requirement).toBe('43 Str / level 29')
    expect(vipermagi?.requiredStrength).toBe(43)

    const queHegan = endgameOption('body', "Que-Hegan's Wisdom")
    expect(queHegan?.requirement).toBe(
      "Mage Plate base: 55 Str / level 25; Que-Hegan's Wisdom requires level 51",
    )

    const chains = endgameOption('body', 'Chains of Honor')
    expect(chains?.runewordId).toBe('chains-of-honor')
    expect(chains?.requirement).toBe(
      'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(chains?.requiredStrength).toBe(77)

    const ormus = endgameOption('body', "Ormus' Robes")
    expect(ormus?.requirement).toBe(
      "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
    )
    expect(ormus?.requiredStrength).toBe(77)

    const guardianship = endgameOption('body', "Tal Rasha's Guardianship")
    expect(guardianship?.requirement).toBe(
      "Lacquered Plate base: 208 Str / level 62, reduced 60% to 84 Str; Tal Rasha's Guardianship requires level 71",
    )
    expect(guardianship?.requiredStrength).toBe(84)

    const magefist = endgameOption('gloves', 'Magefist')
    expect(magefist?.requirement).toBe('45 Str / level 23')
    expect(magefist?.requiredStrength).toBe(45)

    const magicGloves = endgameOption('gloves', 'Magic FCR gloves with resistances')
    expect(magicGloves?.requirement).toBe(
      'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement',
    )
    expect(magicGloves?.requiredStrength).toBe(45)

    const nightsmoke = endgameOption('belt', 'Nightsmoke')
    expect(nightsmoke?.requirement).toBe(
      'Belt base: 25 Str / level 0; Nightsmoke requires level 20',
    )

    const gheedsWager = endgameOption('belt', "Gheed's Wager")
    expect(gheedsWager?.requirement).toBe(
      "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71",
    )
    expect(gheedsWager?.requiredStrength).toBe(151)

    const talBelt = endgameOption('belt', "Tal Rasha's Fine-Spun Cloth")
    expect(talBelt?.requirement).toBe(
      "Mesh Belt base: 58 Str / level 25, reduced 20% to 47 Str; Tal Rasha's Fine-Spun Cloth requires level 53",
    )
    expect(talBelt?.requiredStrength).toBe(47)

    const arachnid = endgameOption('belt', 'Arachnid Mesh')
    expect(arachnid?.tier).toBe('best')
    expect(arachnid?.requirement).toBe('50 Str / level 80')

    const infernostride = endgameOption('boots', 'Infernostride')
    expect(infernostride?.requirement).toBe(
      'Demonhide Boots base: 20 Str / level 24; Infernostride requires level 29',
    )

    const warTraveler = endgameOption('boots', 'War Traveler')
    expect(warTraveler?.requirement).toBe('95 Str / level 42')

    const aldurs = endgameOption('boots', "Aldur's Advance")
    expect(aldurs?.requirement).toBe('95 Str / level 45')

    const sandstorm = endgameOption('boots', 'Sandstorm Trek')
    expect(sandstorm?.requirement).toBe('91 Str / level 64')
    expect(sandstorm?.requiredStrength).toBe(91)

    const eye = endgameOption('amulet', 'The Eye of Etlich')
    expect(eye?.requirement).toBe(
      'No Strength or Dexterity requirement; The Eye of Etlich requires level 15',
    )

    const mara = endgameOption('amulet', "Mara's Kaleidoscope")
    expect(mara?.requirement).toBe('level 67')

    const adjudication = endgameOption('amulet', "Tal Rasha's Adjudication")
    expect(adjudication?.requirement).toBe(
      "No Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67",
    )

    const soj = endgameOption('ring', 'The Stone of Jordan')
    expect(soj?.requirement).toBe('level 29')

    const twoSoj = endgameOption('ring', 'Two Stone of Jordan')
    expect(twoSoj?.requirement).toBe(
      'No Strength or Dexterity requirement; Stone of Jordan requires level 29',
    )

    const torch = endgameOption('charms', 'Hellfire Torch')
    expect(torch?.requirement).toBe('level 75')

    const annihilus = endgameOption('charms', 'Annihilus')
    expect(annihilus?.requirement).toBe('level 70')

    const gheedsFortune = endgameOption('charms', "Gheed's Fortune")
    expect(gheedsFortune?.requirement).toBe('level 62')

    const aliBaba = endgameOption('weapon-swap', 'Blade of Ali Baba')
    expect(aliBaba?.requirement).toBe(
      'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35',
    )
    expect(aliBaba?.requiredStrength).toBe(70)
    expect(aliBaba?.requiredDexterity).toBe(42)

    const cta = endgameOption('weapon-swap', 'Call to Arms')
    expect(cta?.runewordId).toBe('call-to-arms')
    expect(cta?.requirement).toBe(
      'Crystal Sword base: 43 Str / level 0; Call to Arms requires level 57',
    )

    const ctaSpirit = endgameOption('weapon-swap', 'Call to Arms and Spirit Monarch')
    expect(ctaSpirit?.requirement).toBe(
      'Crystal Sword base: 43 Str / level 0; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25',
    )
    expect(ctaSpirit?.requiredStrength).toBe(156)

    const insight = endgameOption('merc-weapon', 'Insight')
    expect(insight?.requirement).toBe(
      'Bill base: 95 Str / level 25; Insight requires level 27',
    )
    expect(insight?.requiredStrength).toBe(95)

    const obedience = endgameOption('merc-weapon', 'Obedience')
    expect(obedience?.runewordId).toBe('obedience')
    expect(obedience?.requirement).toBe(
      'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41 (requirements -20%)',
    )
    expect(obedience?.requiredStrength).toBe(152)
    expect(obedience?.requiredDexterity).toBe(118)

    const infinity = endgameOption('merc-weapon', 'Infinity')
    expect(infinity?.tier).toBe('best')
    expect(infinity?.requirement).toBe(
      'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
    )
    expect(infinity?.requiredStrength).toBe(152)
    expect(infinity?.requiredDexterity).toBe(118)

    const reapers = endgameOption('merc-weapon', "The Reaper's Toll")
    expect(reapers?.requirement).toBe(
      "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    )

    const fortitude = endgameOption('merc-armor', 'Fortitude')
    expect(fortitude?.tier).toBe('best')
    expect(fortitude?.requirement).toBe(
      '4-socket body armor base varies: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str; Fortitude requires level 59',
    )

    const goldskin = endgameOption('merc-armor', 'Goldskin')
    expect(goldskin?.requirement).toBe(
      'Full Plate Mail base: 80 Str / level 0; Goldskin requires level 28',
    )
    expect(goldskin?.requiredStrength).toBe(80)

    const bulwark = endgameOption('merc-helm', 'Bulwark')
    expect(bulwark?.runewordId).toBe('bulwark')
    expect(bulwark?.requirement).toBe(
      'Winged Helm base: 115 Str / level 25; Bulwark requires level 35',
    )
    expect(bulwark?.requiredStrength).toBe(115)

    const andariel = endgameOption('merc-helm', "Andariel's Visage")
    expect(andariel?.tier).toBe('best')
    expect(andariel?.requirement).toBe('102 Str / level 83')
    expect(andariel?.requiredStrength).toBe(102)

    const kiras = endgameOption('merc-helm', "Kira's Guardian")
    expect(kiras?.requirement).toBe(
      "Tiara base: 0 Str / 0 Dex / level 52; Kira's Guardian requires level 77",
    )
  })
})
