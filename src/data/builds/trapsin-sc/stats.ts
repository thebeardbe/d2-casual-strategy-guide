import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollSentry)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const startGuide = (at: number) => src(SOURCE.assassinLeveling, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Gear requirements only; Strength never increases trap or Fire Blast damage. Targets are 25 for a 3-row belt, 43 for a Crystal Sword, 48 for a Broad Sword, 47 for a Kite Shield, 79 for Greater Talons and 156 for a Monarch.',
      sources: [leveling(), maxroll(), normal(477), nightmare(4922), hell(224), guide(331), startGuide(333), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Gear and block only, never trap damage. Base 20 covers the Spirit sword and Kite Shield path; a Long Sword needs 39, a Phase Blade 136 and dual claws equal Strength and Dexterity up to 79/79 Greater Talons. Softcore has no block target, so Dexterity is gear-only unless you choose a block shield.',
      sources: [leveling(), maxroll(), nightmare(4922), nightmare(5272), hell(224), guide(331), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your main defense, with ranged traps, Mind Blast and Cloak of Shadows keeping enemies away. Put all spare points here; the SC Nightmare respec kept 47 base Strength and put the rest into Vitality.',
      sources: [leveling(), maxroll(), normal(477), nightmare(4922), hell(224), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 25 Energy is enough. Traps are mana-hungry and trap kills do not give mana per kill. Maxroll puts 10 points into Energy at levels 2-3 as an optional boost, while the SC playthrough called Energy optional and this plan puts those points into Vitality; no Energy after the respec.',
      sources: [leveling(), maxroll(), normal(477), nightmare(4952), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 3,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-3: put all five points into Vitality each level for 3 life per point. Maxroll puts these 10 points into Energy instead; take Energy only if you keep running out of mana.',
      derived: true,
      sources: [leveling(), normal(477), nightmare(4952)],
    },
    {
      id: 'early-vitality-one',
      fromLevel: 4,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 4-10: put all five points into Vitality each level for 3 life per point while traps and ranged play keep enemies away.',
      sources: [leveling()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 11,
      toLevel: 11,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 11: put all five points into Strength for 25 total Strength to wear a 3-row belt and carry more potions; Strength does not raise trap damage.',
      sources: [leveling(), startGuide(333), normal(477)],
    },
    {
      id: 'early-vitality-two',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 12-13: put all five points into Vitality each level for 3 life per point while you wait for the next gear Strength target.',
      sources: [leveling()],
    },
    {
      id: 'early-vitality-three',
      fromLevel: 14,
      toLevel: 21,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-21: put all five points into Vitality each level for 3 life per point; no Strength or Dexterity is needed for gear in this stretch.',
      sources: [leveling()],
    },
    {
      id: 'early-strength-gear-one',
      fromLevel: 22,
      toLevel: 24,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 22-24: put all five points into Strength each level. This builds toward 48 Strength for a Broad Sword Spirit base and a 47 Strength Kite Shield at level 26; Strength does not raise trap damage.',
      derived: true,
      sources: [leveling(), normal(8273)],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 25: put three points into Strength and two into Vitality. Together with levels 22-24 and 26 this reaches 48 Strength for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
      derived: true,
      sources: [leveling(), normal(8273)],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 38 respec.",
      derived: true,
      sources: [normal(5550), nightmare(4750)],
    },
    {
      id: 'early-strength-gear-two',
      fromLevel: 26,
      toLevel: 26,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 26: put all five points into Strength for 48 Strength total, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield; Strength does not raise trap damage.',
      derived: true,
      sources: [leveling(), normal(8273), nightmare(5193)],
    },
    {
      id: 'early-vitality-four',
      fromLevel: 27,
      toLevel: 38,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 27-38: put all five points into Vitality each level for 3 life per point; only move points out of Vitality if the next gear base needs more Strength or Dexterity.',
      sources: [leveling()],
    },
  ],
  respecLevel: 38,
  respecAllocation: { strength: 28, dexterity: 0, vitality: 162, energy: 0 },
  respecNote:
    "The level 38 respec gives 190 stat points to reallocate: 185 level-up points plus 5 from Normal Lam Esen's Tome. Put 28 into Strength for 48 total, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield, and all remaining points into Vitality for 3 life per point. Softcore has no block target, so Dexterity stays at base 20 unless you move to claws or a block shield; Maxroll Hardcore instead adds Dexterity for 75% block with Stormshield (156 Strength, level 73).",
  respecSources: [
    leveling(),
    maxroll(),
    normal(5550),
    nightmare(4922),
    nightmare(5272),
    hell(224),
    d2data(),
  ],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 38,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 39-75: put all five points into Vitality each level for 3 life each. Move points out only when a gear base needs Strength or Dexterity; dual claws need both Strength and Dexterity, such as 79/79 Greater Talons. At level 75 you have 375 points with 28 Strength, 0 Dexterity and 347 Vitality before gear.',
      sources: [leveling(), hell(224), maxroll()],
    },
  ],
  requirementReminder: [
    'Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty. Normal is on the level 25 rule; Nightmare and Hell add 10 more on the Endgame page, put them into Vitality.",
    'Strength and Dexterity do not increase trap or Fire Blast damage; they only unlock gear, and Dexterity also raises block chance when you use a block shield.',
    'Softcore has no block target, so Dexterity stays at base 20 for the Spirit sword and shield path.',
    'Baseline Spirit sword and shield route: 43 to 48 Strength for a Crystal or Broad Sword Spirit base and 47 Strength for a Kite Shield; base 20 Dexterity covers those bases.',
    'Long Sword Spirit needs 55 Strength and 39 Dexterity: 39 Dexterity costs 19 points over the base 20, and 55 Strength costs 7 more than the 48 Strength Broad Sword baseline. It lays traps slightly faster than Crystal or Broad Sword.',
    'Level 11 reaches 25 Strength for a 3-row belt; levels 22-26 reach 48 Strength for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34, Kite Shield 47, Grim Shield 58 Strength and level 25, Heater 77 Strength and level 43, Monarch 156 Strength and level 54.',
    'Claw bases need equal Strength and Dexterity: Blade Talons 50/50, Quhab 57/57 level 21, Wrist Spike 66/66 level 24, Hand Scythe 73/73 level 30, Greater Claws 76/76 level 33, Greater Talons 79/79 level 37, Scissors Quhab 82/82 level 40, Suwayyah 99/99 level 44, Battle Cestus 110/110 level 54, Feral Claws 113/113 level 58, Runic Talons 115/115 level 60, Scissors Suwayyah 118/118 level 64. Dual claws move a lot of points out of Vitality.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36; 3-socket: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 (level 25); 4-socket: Dusk Shroud 77 (level 49), Archon Plate 103 (level 63).',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41, Mask 23, Crown 55, Great Helm 63, Winged Helm 115 (level 25), Circlet level 16, Coronet level 39, Tiara level 52, Diadem level 64, Shako 50 Strength and level 43.',
    'Gloves and boots: Heavy Gloves 0 Strength, Demonhide Gloves 20 Strength and level 21, Heavy Boots 18 Strength, Scarabshell Boots 91 Strength and level 49.',
    'Energy gets no points after the respec. Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
