import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.mrLeveling)
const maxroll = () => src(SOURCE.mrSummon)
const guide = (minutes: number, seconds: number) => src(SOURCE.mlGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.mlNormal, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.mlHell, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Gear only; Strength never raises pet damage. The level 75 plan spends 33 points for 48 total Strength for a Broad Sword Spirit base and a 47 Strength Kite Shield; 55 opens a War Scepter Beast, 65 Jalal\'s Mane, 95 War Traveler or Aldur\'s Advance, and 156 a Spirit Monarch or Stormshield.',
      sources: [guide(6, 53), maxroll(), normal(85, 56), hell(204, 5), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Gear only in Softcore; base 20 covers every sword, wand and pelt in this plan. A Flail for Heart of the Oak needs 35 (15 points), a Berserker Axe Beast needs 59, Wizardspike 75 and a Phase Blade 136; Maxroll\'s Standard has no block target.',
      sources: [normal(86, 13), hell(5, 32), maxroll(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'The default sink; every spare point goes here for 2 life per point. The level 75 plan spends 342 points for 367 total Vitality, and Oak Sage multiplies that life pool by 5% per skill level.',
      sources: [guide(7, 4), normal(0, 40), maxroll(), leveling(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 20 is enough; put no points in Energy. Spirit, Lore and an Insight mercenary cover mana, and the playthrough called Energy unnecessary.',
      sources: [guide(7, 0), normal(86, 18), maxroll(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-opener',
      fromLevel: 2,
      toLevel: 4,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-4: put all five points into Vitality each level for 2 life per point while Poison Creeper clears the early areas.',
      sources: [maxroll(), normal(0, 40), guide(7, 4)],
    },
    {
      id: 'early-strength-first',
      fromLevel: 5,
      toLevel: 6,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 5-6: put all five points into Strength each level for 25 total Strength at level 6, enough for a Wolf Head pelt and a Heavy Belt later; Strength only unlocks gear.',
      derived: true,
      sources: [normal(13, 12), d2data()],
    },
    {
      id: 'early-vitality-middle',
      fromLevel: 7,
      toLevel: 21,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 7-21: put all five points into Vitality each level for 2 life per point while the pets and Poison Creeper handle the damage.',
      sources: [maxroll(), leveling(), normal(0, 40)],
    },
    {
      id: 'early-strength-gear',
      fromLevel: 22,
      toLevel: 25,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 22-25: put all five points into Strength each level. This reaches 45 Strength by level 25 and 48 at level 26 for a Broad Sword Spirit base and a 47 Strength Kite Shield; Strength only unlocks gear.',
      derived: true,
      sources: [leveling(), normal(85, 56), normal(103, 4)],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 26 respec.",
      derived: true,
      sources: [src(SOURCE.purediabloLam), normal(78, 36)],
    },
  ],
  respecLevel: 26,
  respecAllocation: { strength: 33, dexterity: 0, vitality: 97, energy: 0 },
  respecNote:
    "The level 26 respec gives 130 stat points to reallocate: 125 level-up points plus 5 from Normal Lam Esen's Tome. Put 33 into Strength for 48 total, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield, and all remaining points into Vitality for 2 life per point. Dexterity stays at base 20 because Softcore has no block target; Energy stays at base 20. Nightmare and Hell Lam Esen's Tome adds 10 more Endgame points for Vitality.",
  respecSources: [
    maxroll(),
    leveling(),
    normal(85, 56),
    normal(103, 4),
    normal(78, 36),
    d2data(),
  ],
  late: [
    {
      id: 'respec-vitality',
      fromLevel: 26,
      toLevel: 26,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 26 respec: reallocate the 130 available points to 33 Strength, 0 Dexterity, 97 Vitality and 0 Energy. The 130 points are 125 level-up points plus 5 from Normal Lam Esen\'s Tome.',
      derived: true,
      sources: [maxroll(), normal(78, 36), normal(85, 56), d2data()],
    },
    {
      id: 'late-vitality',
      fromLevel: 27,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 27-75: put all five points into Vitality each level for 2 life per point. At level 75 you have 375 points: 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy, for 48 Strength, 20 Dexterity, 367 Vitality and 20 Energy with base stats. Move points out only when a gear base needs Strength or Dexterity.',
      sources: [maxroll(), leveling(), hell(204, 5), guide(7, 4)],
    },
  ],
  requirementReminder: [
    'Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty. Normal is on the level 25 rule; Nightmare and Hell add 10 more on the Endgame page, put them into Vitality.",
    'Strength and Dexterity only unlock gear and never raise pet damage; Dexterity also raises block chance if you use a block shield.',
    'Softcore has no block target, so Dexterity stays at base 20 for the Spirit sword and shield path unless a base such as a Flail needs 35 or a Berserker Axe 59.',
    'The level 75 plan has 375 points: 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy for 48 / 20 / 367 / 20 with base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they show from level 25 and carry into the level 26 respec.",
    'Strength gear ladder: 16 Wolf Head pelt, 25 Heavy Belt, 34 Large Shield, 43 Crystal Sword, 47 Kite Shield, 48 Broad Sword, 55 Long Sword or War Scepter, 58 Heavy Bracers, 65 Totemic Mask or Jalal\'s Mane, 77 Dusk Shroud, 95 War Traveler or Aldur\'s Advance, 103 Archon Plate, 113 Sky Spirit or Ravenlore, 115 Winged Helm, 138 Berserker Axe, 156 Monarch or Stormshield.',
    'Dexterity gear ladder: base 20 covers every sword, wand and pelt in the plan; 35 Flail for Heart of the Oak, 39 Long Sword, 59 Berserker Axe, 75 Wizardspike, 118 Thresher for the mercenary, 136 Phase Blade.',
    'Sword bases for Spirit: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Phase Blade 25 Strength and 136 Dexterity at level 54.',
    'Body armor bases: 2-socket Quilted 12, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36 Strength; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength at level 25 and Dusk Shroud 77 Strength at level 49; 4-socket Dusk Shroud 77 at level 49, Archon Plate 103 at level 63 and Wire Fleece 111 at level 53.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Wolf Head 16 at level 3, War Hat 20 at level 22, Mask 23, Bone Helm 25, Helm 26, Crown 55, Great Helm 63, Winged Helm 115 at level 25, Shako 50 at level 43, Sky Spirit 113 at level 62 and Dream Spirit 118 at level 66.',
    'Other gear bases: Heavy Bracers 58 Strength at level 25, Sharkskin Boots 47 Strength at level 32, Battle Boots 95 Strength at level 25, Winged Helm 115 Strength at level 25, Monarch 156 Strength at level 54.',
    'Enigma adds 0.75 Strength per character level, about 56 at level 75, so roughly 100 hard Strength plus Enigma covers a 156 Strength Monarch.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
