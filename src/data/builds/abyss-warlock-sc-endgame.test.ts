import { describe, expect, it } from 'vitest'
import { findBuildById, resolveBuildEndgame } from './index'
import { baseRequirement, runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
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

const build = requireAbyssWarlock()
const page = resolveBuildEndgame(build)
const endgame = page.endgame
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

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

function endgameOption(slotId: string, item: string) {
  const slots = [...endgame.gear, ...endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

const EXPECTED_OPTION_REQUIREMENTS: Array<[string, string, string]> = [
  ['weapon', 'Spirit', runewordRequirement('4-socket Crystal Sword', 'spirit', 4).requirement],
  ['weapon', 'Spirit (Long Sword)', runewordRequirement('4-socket Long Sword', 'spirit', 4).requirement],
  ['weapon', 'Heart of the Oak', runewordRequirement('Flail', 'heart-of-the-oak').requirement],
  ['weapon', 'Void', 'Kriss base: 45 Dex / level 0; Void requires level 69'],
  ['offhand', "Ancient's Pledge", runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3).requirement],
  ['offhand', 'Rhyme', 'Grimoire base: 25 Str / level 18; Rhyme requires level 29'],
  ['offhand', 'Lidless Wall', uniqueSetRequirement('Lidless Wall').requirement],
  ['offhand', 'Splendor (Book)', 'Grimoire base: 25 Str / level 18; Splendor requires level 37'],
  ['offhand', "Ars Dul'Mephistos", "Occult Tome base: 82 Str / level 49; unique requires level 78"],
  ['offhand', "Ars Al'Diablolos", "Blasphemous Grimoire base: 106 Str / level 65; unique requires level 80"],
  ['helm', 'Lore', runewordRequirement('2-socket Skull Cap', 'lore', 2).requirement],
  ['helm', 'Tarnhelm', uniqueSetRequirement('Tarnhelm').requirement],
  ['helm', 'Temper, Ground or Cure', '3-socket helm: Mask 23 Str / Crown 55 Str / Death Mask 55 Str and level 25; runes require level 35'],
  ['helm', 'Rare Diadem with skills and FCR', 'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes need level 64'],
  ['helm', 'Harlequin Crest', uniqueSetRequirement('Harlequin Crest').requirement],
  ['helm', "Hellwarden's Will", "Death Mask base: 55 Str / level 25; unique requires level 50"],
  ['helm', 'Crown of Ages', uniqueSetRequirement('Crown of Ages').requirement],
  ['body', 'Stealth', runewordRequirement('2-socket body armor', 'stealth', 2).requirement],
  ['body', 'Smoke', runewordRequirement('2-socket body armor', 'smoke', 2).requirement],
  ['body', 'Skin of the Vipermagi', uniqueSetRequirement('Skin of the Vipermagi').requirement],
  ['body', "Skullder's Ire", uniqueSetRequirement("Skullder's Ire").requirement],
  ['body', 'Enigma', runewordRequirement('Mage Plate', 'enigma').requirement],
  ['gloves', 'Magefist', uniqueSetRequirement('Magefist').requirement],
  ['gloves', 'Chance Guards', uniqueSetRequirement('Chance Guards').requirement],
  ['gloves', 'Crafted Bramble Mitts', 'Bramble Mitts base: 50 Str / level 42; crafted gloves'],
  ['gloves', "Trang-Oul's Claws", uniqueSetRequirement("Trang-Oul's Claws").requirement],
  ['belt', 'Goldwrap', uniqueSetRequirement('Goldwrap').requirement],
  ['belt', 'String of Ears', uniqueSetRequirement('String of Ears').requirement],
  ['belt', 'Crafted caster belt', 'Crafted caster belt: no Strength or Dexterity requirement.'],
  ['belt', "Gheed's Wager", 'Troll Belt base: 151 Str / level 62; unique requires level 71'],
  ['belt', 'Arachnid Mesh', uniqueSetRequirement('Arachnid Mesh').requirement],
  ['boots', "Hsarus' Iron Heel", uniqueSetRequirement("Hsarus' Iron Heel").requirement],
  ['boots', 'Waterwalk', uniqueSetRequirement('Waterwalk').requirement],
  ['boots', "Aldur's Advance", uniqueSetRequirement("Aldur's Advance").requirement],
  ['boots', 'War Traveler', uniqueSetRequirement('War Traveler').requirement],
  ['boots', 'Sandstorm Trek', 'Scarabshell Boots base: 91 Str / level 49; unique requires level 64'],
  ['boots', 'Wraithstep', 'Mirrored Boots base: 163 Str / level 60; unique requires level 67'],
  ['boots', "Horazon's Legacy", 'Mirrored Boots base: 163 Str / level 60; set item requires level 67'],
  ['amulet', 'The Eye of Etlich', 'Amulet: no Strength or Dexterity requirement; unique requires level 15'],
  ['amulet', 'Entropy Locket', 'Amulet: no Strength or Dexterity requirement; unique requires level 54'],
  ['amulet', 'Rare +2 Warlock skills amulet', 'Rare amulet: no Strength or Dexterity requirement.'],
  ['amulet', "Mara's Kaleidoscope", uniqueSetRequirement("Mara's Kaleidoscope").requirement],
  ['amulet', 'Rare +3 Warlock Chaos skills amulet', 'Rare amulet: no Strength or Dexterity requirement.'],
  ['ring', 'Rare resistance ring', 'Ring: no Strength or Dexterity requirement.'],
  ['ring', 'Rare 10% FCR ring', 'Ring: no Strength or Dexterity requirement.'],
  ['ring', 'Opalvein', 'Ring: no Strength or Dexterity requirement; unique requires level 50'],
  ['ring', 'Sling', 'Ring: no Strength or Dexterity requirement; unique requires level 50'],
  ['charms', 'Life and resistance small charms', 'Charm: no Strength or Dexterity requirement.'],
  ['charms', 'Chaos skiller Grand Charms', 'Charm: no Strength or Dexterity requirement.'],
  ['charms', "Gheed's Fortune", uniqueSetRequirement("Gheed's Fortune").requirement],
  ['charms', 'Hellfire Torch', uniqueSetRequirement('Hellfire Torch').requirement],
  ['charms', 'Annihilus', uniqueSetRequirement('Annihilus').requirement],
  ['charms', 'Black Cleft (Magic Sunder)', 'Charm: no Strength or Dexterity requirement; Magic Sunder charm requires level 75'],
  ['weapon-swap', 'Staff of Teleportation', baseRequirement('staff with Teleport charges').requirement],
  ['weapon-swap', 'Call to Arms', runewordRequirement('Crystal Sword', 'call-to-arms').requirement],
  ['weapon-swap', 'Spirit Monarch (swap shield)', runewordRequirement('4-socket Monarch', 'spirit', 4).requirement],
  ['merc-weapon', 'Insight', runewordRequirement('4-socket Partizan', 'insight', 4).requirement],
  ['merc-weapon', 'Obedience', runewordRequirement('5-socket Thresher', 'obedience').requirement],
  ['merc-weapon', "The Reaper's Toll", "Thresher base: 152 Str / 118 Dex / level 53; unique requires level 75"],
  ['merc-weapon', 'Insight (Giant Thresher)', runewordRequirement('4-socket Giant Thresher', 'insight', 4).requirement],
  ['merc-weapon', 'Infinity', runewordRequirement('4-socket Thresher', 'infinity', 4).requirement],
  ['merc-armor', 'Smoke', runewordRequirement('2-socket body armor', 'smoke', 2).requirement],
  ['merc-armor', 'Treachery', runewordRequirement('3-socket body armor', 'treachery', 3).requirement],
  ['merc-armor', 'Fortitude', 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59'],
  ['merc-helm', 'Bulwark', runewordRequirement('3-socket Winged Helm', 'bulwark', 3).requirement],
  ['merc-helm', "Rockstopper or Tal Rasha's Horadric Crest", uniqueSetRequirement(['Rockstopper', "Tal Rasha's Horadric Crest"]).requirement],
  ['merc-helm', "Guillaume's Face", "Winged Helm base: 115 Str / level 25; unique requires level 34"],
  ['merc-helm', "Andariel's Visage", uniqueSetRequirement("Andariel's Visage").requirement],
]

describe('abyss-warlock-sc endgame content', () => {
  it('fills the skill plan with 78 points at 75, the 8 quest points and 10 Lam Esen stat points', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toBe(build.summary)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    assertValidRefs(endgame.summarySources, 'endgame summary')

    expect(endgame.skillPlan.currentAt75).toContain('17 Abyss')
    expect(endgame.skillPlan.currentAt75).toContain('20 Miasma Chains')
    expect(endgame.skillPlan.currentAt75).toContain('15 Miasma Bolt')
    expect(endgame.skillPlan.currentAt75).toContain('8 Sigil: Death')
    expect(endgame.skillPlan.currentAt75).toContain('7 Enhanced Entropy')
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.finalTarget).toContain('110 hard points')
    expect(endgame.skillPlan.finalTarget).toContain('20 Abyss')
    expect(endgame.skillPlan.finalTarget).toContain('20 Miasma Chains')
    expect(endgame.skillPlan.finalTarget).toContain('20 Miasma Bolt')
    expect(endgame.skillPlan.finalTarget).toContain('10 Demonic Mastery')
    expect(endgame.skillPlan.finalTarget).toContain('5 Summon Defiler')
    expect(endgame.skillPlan.finalTarget).toContain('1 Consume')
    expect(endgame.skillPlan.finalTarget).toContain('1 Hex Siphon')
    expect(endgame.skillPlan.finalTarget).toContain('1 Sigil Death')
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('Den of Evil, Radament and Izual')
    expect(endgame.skillPlan.remaining).toContain('4 per difficulty')
    expect(endgame.skillPlan.remaining).toContain('3 into Abyss')
    expect(endgame.skillPlan.remaining).toContain('4 into Miasma Bolt')
    expect(endgame.skillPlan.remaining).toContain('1 into Enhanced Entropy')
    expect(endgame.skillPlan.remaining).toContain('86-point')
    expect(endgame.skillPlan.remaining).toContain('10 more stat points')
    expect(endgame.skillPlan.remaining).toContain('Vitality')
    expect(endgame.skillPlan.differenceNote).toContain('86 includes 12 quest points')
    expect(endgame.skillPlan.differenceNote).toContain('78 with only the 4 Normal quest points')
    expect(endgame.skillPlan.differenceNote).toContain("43 points instead of Maxroll's 47")
    expect(endgame.skillPlan.differenceNote).toContain('caps Miasma Chains at 20')
    expect(endgame.skillPlan.differenceNote).toContain('Bind Demon')
    assertValidRefs(endgame.skillPlan.sources, 'endgame skill plan')
  })

  it('lists all four stat targets in order with sourced facts', () => {
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      assertValidRefs(target.sources, `stat target ${target.stat}`)
    }
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toMatch(/48 at level 75/)
    expect(byStat.get('Strength')?.target).toMatch(/55 for Mage Plate/)
    expect(byStat.get('Strength')?.target).toMatch(/82 for Occult Tome/)
    expect(byStat.get('Strength')?.target).toMatch(/156 for a Spirit Monarch/)
    expect(byStat.get('Dexterity')?.target).toMatch(/35 at level 75/)
    expect(byStat.get('Dexterity')?.target).toMatch(/45 for a Kriss/)
    expect(byStat.get('Dexterity')?.target).toMatch(/75 for Wizardspike/)
    expect(byStat.get('Vitality')?.target).toMatch(/327 points at level 75 for 352 total Vitality/)
    expect(byStat.get('Vitality')?.target).toMatch(/10 Nightmare and Hell Lam Esen points/)
    expect(byStat.get('Energy')?.target).toContain('Base 20 Energy with 0 allocated points.')
  })

  it('provides complete budget, mid and best gear slots for the player and mercenary', () => {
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
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])

    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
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
        expect(option.requirement, `${context} tooltip placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(option.requirement, `${context} numeric or zero requirement`).toMatch(
          /\d|no Strength or Dexterity requirement/i,
        )
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        assertValidRefs(option.sources, context)
        if (option.requiredStrength !== undefined && option.requiredStrength > 0) {
          expect(option.requirement, `${context} Strength requirement`).toContain(
            String(option.requiredStrength),
          )
        }
        if (option.requiredDexterity !== undefined && option.requiredDexterity > 0) {
          expect(option.requirement, `${context} Dexterity requirement`).toContain(
            String(option.requiredDexterity),
          )
        }
      }
    }
  })

  it('uses the expected numeric requirement for every endgame gear option', () => {
    for (const [slotId, item, requirement] of EXPECTED_OPTION_REQUIREMENTS) {
      const option = endgameOption(slotId, item)
      expect(option, `${slotId} ${item} exists`).toBeDefined()
      expect(option?.requirement, `${slotId} ${item} requirement`).toBe(requirement)
    }
    expect(endgameOption('weapon', 'Void')).toMatchObject({
      base: 'Kriss',
      runewordId: 'void',
      sockets: 3,
      requiredDexterity: 45,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      base: '3-socket Kite Shield',
      runewordId: 'ancients-pledge',
      requiredStrength: 47,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      requiredStrength: 55,
    })
    expect(endgameOption('boots', 'Wraithstep')).toMatchObject({
      base: 'Mirrored Boots',
      requiredStrength: 163,
    })
    expect(endgameOption('boots', 'Wraithstep')?.why).toMatch(
      /\+1 Chaos Skills, \+15 Strength, \+15 Dexterity/,
    )
    expect(endgameOption('boots', 'Wraithstep')?.why).not.toMatch(/Energy/i)
    expect(endgameOption('weapon', 'Void')?.why).toContain('+15% magic skill damage')
    expect(endgameOption('weapon', 'Void')?.why).toContain('+3 Abyss')
    expect(endgameOption('weapon', 'Void')?.why).toContain('+3 Miasma Chain')
    expect(endgameOption('weapon', 'Void')?.why).toContain('+3 Bind Demon')
    expect(endgameOption('weapon', 'Void')?.why).toContain('+12 attributes')
    expect(endgameOption('weapon', 'Void')?.why).toContain('level 4 Teleport charges')
    expect(endgameOption('weapon', 'Void')?.why).toMatch(
      /Planner values are used here; the shared runeword list differs on the charge skill and Abyss roll/,
    )
    expect(endgameOption('merc-weapon', 'Insight (Giant Thresher)')).toMatchObject({
      base: '4-socket Giant Thresher',
      runewordId: 'insight',
      sockets: 4,
      requiredStrength: 188,
      requiredDexterity: 140,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      base: 'Sacred Armor',
      runewordId: 'fortitude',
      requiredStrength: 232,
    })
  })

  it('only references runewords valid in d2r-rotw and keeps milestone socket counts', () => {
    const ids: Array<{ id: string; sockets?: number }> = []
    for (const milestone of build.milestones.gear) {
      if (milestone.runewordId) {
        ids.push({ id: milestone.runewordId, sockets: milestone.sockets })
      }
    }
    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.push({ id: option.runewordId, sockets: option.sockets })
      }
    }
    expect(ids.length).toBeGreaterThan(0)
    for (const entry of ids) {
      const word = findRunewordById(entry.id)
      expect(word, `runeword ${entry.id} exists`).toBeDefined()
      expect(word?.versions, `${entry.id} supports d2r-rotw`).toContain('d2r-rotw')
      if (entry.sockets !== undefined) {
        expect(word?.sockets, `${entry.id} socket count`).toBe(entry.sockets)
      }
    }
  })

  it('documents the mercenary, breakpoints, farming spots and note topics', () => {
    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary with Might aura/)
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.note).toMatch(/Insight/)
    expect(endgame.mercenary.differenceNote).toMatch(/Holy Freeze/)
    expect(endgame.mercenary.differenceNote).toMatch(/Might/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    assertValidRefs(endgame.mercenary.sources, 'mercenary')

    expect(endgame.breakpoints).toHaveLength(3)
    const byName = new Map(endgame.breakpoints.map((entry) => [entry.name, entry]))
    const fcr = byName.get('Faster Cast Rate (FCR)')
    expect(fcr?.target).toBe('125% on the Standard setup; 75% on the Starter and Magic Find setups.')
    expect(fcr?.note).toContain('0, 9, 18, 30, 48, 75 and 125%')
    expect(fcr?.note).toMatch(/not spell cooldowns/)
    const fhr = byName.get('Faster Hit Recovery (FHR)')
    expect(fhr?.target).toBe('At least 56% Faster Hit Recovery.')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56, 86 and 152%')
    const fbr = byName.get('Faster Block Rate (FBR)')
    expect(fbr?.target).toBe(
      'No Softcore target; 52% FBR only matters on Hardcore with a block setup.',
    )
    expect(fbr?.note).toContain('0, 6, 13, 20, 32, 52, 86 and 174%')
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length).toBeGreaterThan(0)
      assertValidRefs(breakpoint.sources, `breakpoint ${breakpoint.name}`)
    }

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty).toBe('hell')
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      expect(farm.act).toBeGreaterThanOrEqual(1)
      expect(farm.act).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      assertValidRefs(farm.sources, `farm ${farm.id}`)
    }
    expect(
      endgame.farmingSpots.filter((farm) => farm.starter).map((farm) => farm.id),
    ).toEqual([
      'endgame-countess',
      'endgame-pit',
      'endgame-andariel',
      'endgame-cows',
      'endgame-mephisto',
      'endgame-river-of-flame',
      'endgame-chaos',
      'endgame-diablo',
      'endgame-eldritch',
      'endgame-shenk',
    ])
    for (const farmId of ['endgame-arcane', 'endgame-travincal', 'endgame-baal']) {
      expect(
        endgame.farmingSpots.find((farm) => farm.id === farmId)?.starter,
        `${farmId} is endgame only`,
      ).not.toBe(true)
    }

    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Softcore priorities',
      'Hardcore differences',
      'Magic Find variant',
      'FCR target',
      'Sunder charms and immunities',
      'Warlock two-handed weapons',
      'Enhanced Entropy soft points',
      'Consume and Defiler targets',
    ])
    for (const note of endgame.notes) {
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertValidRefs(note.sources, `note ${note.title}`)
    }
    const noteByTitle = new Map(endgame.notes.map((note) => [note.title, note.text]))
    expect(noteByTitle.get('Softcore priorities')).toMatch(/no block target/)
    expect(noteByTitle.get('Softcore priorities')).toMatch(/48 Strength/)
    expect(noteByTitle.get('Softcore priorities')).toMatch(/35 Dexterity/)
    expect(noteByTitle.get('Softcore priorities')).toMatch(/352 total Vitality/)
    expect(noteByTitle.get('Softcore priorities')).toMatch(/5 Normal Lam Esen points/)
    expect(noteByTitle.get('Hardcore differences')).toMatch(/75% block/)
    expect(noteByTitle.get('Hardcore differences')).toMatch(/Occult Tome/)
    expect(noteByTitle.get('Hardcore differences')).toMatch(/Eld/)
    expect(noteByTitle.get('Hardcore differences')).toMatch(/Crown of Ages/)
    expect(noteByTitle.get('Hardcore differences')).toMatch(/174 Strength/)
    expect(noteByTitle.get('Magic Find variant')).toMatch(/same 110-point Standard tree/)
    expect(noteByTitle.get('FCR target')).toMatch(/125%/)
    expect(noteByTitle.get('FCR target')).toMatch(/75%/)
    expect(noteByTitle.get('FCR target')).toMatch(/48%/)
    expect(noteByTitle.get('Sunder charms and immunities')).toMatch(/Black Cleft/)
    expect(noteByTitle.get('Sunder charms and immunities')).toMatch(/Renewed Sunder charms/)
    expect(noteByTitle.get('Warlock two-handed weapons')).toMatch(
      /two-handed off-hands to Books/,
    )
    expect(noteByTitle.get('Enhanced Entropy soft points')).toMatch(/20 soft points/)
    expect(noteByTitle.get('Consume and Defiler targets')).toMatch(/Icy Veins/)
    expect(noteByTitle.get('Consume and Defiler targets')).toMatch(/Maxroll Standard/)

    expect(page.howToUse).toEqual(build.howToUse)
    expect(page.howToUse).toHaveLength(5)
    expect(page.sources.length).toBeGreaterThan(0)
    const pageRefs = collectRefs(page)
    expect(pageRefs.length).toBeGreaterThan(0)
    assertValidRefs(pageRefs, 'endgame page')
    const pageUrls = page.sources.map((ref) => ref.url)
    expect(pageUrls.some((url) => url.includes('maxroll.gg'))).toBe(true)
    expect(pageUrls.some((url) => url.includes('icy-veins.com'))).toBe(true)
    expect(pageUrls.some((url) => url.includes('youtube.com'))).toBe(true)

    for (const text of collectStrings(page)) {
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `tooltip placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip/i,
      )
    }
  })
})
