import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const icyMagic = () => src(SOURCE.icyMagic)
const icySkills = () => src(SOURCE.icySkills)
const icyLevel = () => src(SOURCE.icyLevel)
const normalHc = (at: number) => src(SOURCE.hcn, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Magic damage. All damage scales from skill points, +skills, +% Magic Skill Damage and -% enemy Magic Resistance, so this plan puts 33 points into Strength for 48 total with the Normal Lam Esen points, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
      sources: [endgame(), leveling(), icySkills(), icyMagic(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity is gear and block only, never spell damage. Maxroll asks for 35 total Dexterity at the level 40 respec, which is 15 points over base 20; 45 is needed for a Kriss and 75 for a Wizardspike, and Softcore has no block target because a Magic Warlock does not build max block.',
      sources: [leveling(), endgame(), icySkills(), icyMagic(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your main defense, with Miasma Chains, Sigil Lethargy and Abyss keeping packs off you. Put every spare point here: 327 points at level 75 for 352 total Vitality, then the 10 Nightmare and Hell Lam Esen points go here too.',
      sources: [leveling(), endgame(), icySkills(), normalHc(ts(57, 36)), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 20 Energy is enough. Miasma skills are not mana hungry, Spirit adds a large mana pool, and the SC playthrough kept putting points into Vitality instead of Energy while drinking mana potions.',
      sources: [icyMagic(), icySkills(), src(SOURCE.uw, ts(47, 0)), endgame(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-opener',
      fromLevel: 2,
      toLevel: 5,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-5: put all five points into Vitality each level for 3 life per point while Miasma Bolt clears Act 1.',
      sources: [leveling(), normalHc(ts(57, 36))],
    },
    {
      id: 'early-dexterity-gear',
      fromLevel: 6,
      toLevel: 6,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Level 6: put all five points into Dexterity for 25 total. Maxroll takes this early Dexterity step; it does not raise Magic damage.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 7,
      toLevel: 8,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 7-8: put all five points into Strength each level for 25 total, enough for a 12-potion belt and early gear.',
      sources: [leveling(), src(SOURCE.uw, ts(9, 32))],
    },
    {
      id: 'early-vitality-act1-to-act3',
      fromLevel: 9,
      toLevel: 18,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 9-18: put all five points into Vitality each level for 3 life per point while Miasma Bolt and Miasma Chains carry Acts 1 to 3.',
      sources: [leveling()],
    },
    {
      id: 'early-strength-gear-block',
      fromLevel: 19,
      toLevel: 21,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 19-21: put all five points into Strength each level toward 48 total for a Broad Sword Spirit base and a Kite Shield; Strength only unlocks gear.',
      derived: true,
      sources: [leveling(), endgame(), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 22,
      toLevel: 22,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 22: put three points into Strength and two into Vitality. Together with level 25 Lam Esen this reaches 48 Strength for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-vitality-act3-to-act5',
      fromLevel: 23,
      toLevel: 27,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 23-27: put all five points into Vitality each level for 3 life per point while you finish Acts 3 to 5 Normal.',
      sources: [leveling()],
    },
    {
      id: 'early-lam-esen-strength',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Strength, as Maxroll and Icy Veins do, so you reach 48 Strength for a Kite Shield and Broad Sword Spirit base.",
      derived: true,
      sources: [leveling(), icyLevel(), d2data()],
    },
    {
      id: 'early-vitality-to-respec',
      fromLevel: 28,
      toLevel: 39,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 28-39: put all five points into Vitality each level. Strength stays at 48 for Spirit and Kite Shield, and the level 40 respec rebalances Dexterity next.',
      sources: [leveling(), endgame()],
    },
  ],
  respecLevel: 40,
  respecAllocation: { strength: 33, dexterity: 15, vitality: 152, energy: 0 },
  respecNote:
    "The level 40 respec gives 200 stat points to reallocate: 195 level-up points plus the 5 from Normal Lam Esen's Tome. Put 33 into Strength for 48 total, 15 into Dexterity for 35 total as Maxroll asks, leave Energy at 0, and put the remaining 152 into Vitality for 177 total. No leveling gear in this plan needs 35 Dexterity, so you can move those 10 points back to Vitality if you stay on a sword and shield path; keep them for a Kriss and endgame gear later. The 5 Nightmare Lam Esen stat points are not part of these 200 reallocated points; save them for the Endgame page and put them into Vitality.",
  respecSources: [leveling(), icyLevel(), endgame(), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 40,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 41-75: put all five points into Vitality each level for 3 life per point. At level 75 you have 375 points with 33 Strength, 15 Dexterity and 327 Vitality before gear; move points out only if a new base needs more Strength or Dexterity.',
      sources: [leveling(), endgame(), d2data()],
    },
  ],
  requirementReminder: [
    'Warlock base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats. At level 75 the plan spends 375 points: 33 Strength, 15 Dexterity, 327 Vitality and 0 Energy, for character stats of 48 Strength, 35 Dexterity, 352 Vitality and 20 Energy before gear.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Strength at level 25, as the leveling sources do. Nightmare and Hell Lam Esen's Tome add 10 more points for the Endgame page, put them into Vitality.",
    'Strength and Dexterity never raise Magic damage; Strength unlocks gear and Dexterity handles gear and block only. Vitality gives 3 life per point and is your main defense.',
    'Level 6 reaches 25 Dexterity and level 8 reaches 25 Strength for a 12-potion belt; the plan reaches 48 Strength at level 25 for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
    'The level 40 respec uses 200 points: 33 Strength, 15 Dexterity and 152 Vitality. Maxroll asks for 48 Strength and 35 Dexterity without gear bonuses and the rest into Vitality; no listed leveling gear needs 35 Dexterity.',
    'Dagger base: Dagger has no Strength or Dexterity requirement and level 0. Kriss needs 45 Dexterity and level 0 for the Void endgame weapon.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity. Spirit requires level 25; Call to Arms requires level 57; Heart of the Oak requires level 55.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34, Kite Shield 47, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54. Ancient\'s Pledge needs level 21, Rhyme level 29 and Spirit level 25.',
    'Book bases: Tome 14 Strength and level 6, Grimoire 25 Strength and level 18, Dark Tome 41 Strength and level 29, Possessed Grimoire 58 Strength and level 40, Forgotten Volume 77 Strength and level 44, Occult Tome 82 Strength and level 49, Occult Codex 91 Strength and level 50, Blasphemous Grimoire 106 Strength and level 65. All Books have 2 sockets.',
    'Body armor bases: 2-socket Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength and level 25. Enigma requires level 65.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Full Helm 41, Crown 55, Death Mask 55 Strength and level 25, Great Helm 63, Winged Helm 115 Strength and level 25, Shako 50 Strength and level 43, Diadem 0 Strength and level 64.',
    'Key unique and set requirements: Hellwarden\'s Will (Death Mask) 55 Strength and level 50; Harlequin Crest 50 Strength and level 62; Entropy Locket level 54; Mara\'s Kaleidoscope level 67; Sling and Opalvein level 50; Wraithstep 163 Strength and level 67; Gheed\'s Wager 151 Strength and level 71; Ars Dul\'Mephistos 82 Strength and level 78; Crown of Ages 174 Strength and level 82.',
    'Mercenary gear needs are on the mercenary: Partizan 113 Strength and 67 Dexterity at level 23, Giant Thresher 188 Strength and 140 Dexterity at level 66, Demonhead 102 Strength at level 55 and Sacred Armor 232 Strength at level 66.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
