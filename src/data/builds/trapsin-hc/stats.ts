import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.rotwNormal, at)
const nightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const hell = (at: number) => src(SOURCE.rotwHell, at)

export const STAT_PLAN: StatPlan = {
  early: [
    {
      id: 'early-energy',
      fromLevel: 2,
      toLevel: 3,
      allocation: { strength: 0, dexterity: 0, vitality: 0, energy: 5 },
      description:
        'Levels 2-3: Maxroll puts all five points into Energy each level. The Hardcore playthrough put everything into Vitality, so moving these 10 points into Vitality is the safer alternative if you do not need the mana.',
      sources: [leveling(), normal(147), normal(7635)],
    },
    {
      id: 'early-vitality-one',
      fromLevel: 4,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 4-10: put all five points into Vitality each level.',
      sources: [leveling()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 11,
      toLevel: 11,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 11: put all five points into Strength for 25 total Strength with the Assassin base, enough for a 3-row belt.',
      sources: [leveling(), normal(1121), src(SOURCE.trapGuide, 340)],
    },
    {
      id: 'early-vitality-two',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 12-13: put all five points into Vitality each level.',
      sources: [leveling()],
    },
    {
      id: 'early-vitality-three',
      fromLevel: 14,
      toLevel: 21,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 14-21: put all five points into Vitality each level.',
      sources: [leveling()],
    },
    {
      id: 'early-strength-gear-one',
      fromLevel: 22,
      toLevel: 24,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 22-24: put all five points into Strength each level. Maxroll gives 18 Strength and 2 Vitality across levels 22-25; the per-level split is derived.',
      derived: true,
      sources: [leveling()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 25: put three points into Strength and two into Vitality. Together with levels 22-24 and 26 this reaches 48 Strength for a Broad Sword Spirit base.',
      derived: true,
      sources: [leveling(), normal(1121)],
    },
    {
      id: 'early-strength-gear-two',
      fromLevel: 26,
      toLevel: 26,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 26: put all five points into Strength for 48 Strength total, enough for a Broad Sword Spirit base and a Kite Shield.',
      derived: true,
      sources: [leveling(), normal(7044)],
    },
    {
      id: 'early-vitality-four',
      fromLevel: 27,
      toLevel: 38,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 27-38: put all five points into Vitality each level.',
      sources: [leveling()],
    },
  ],
  respecLevel: 38,
  respecAllocation: { strength: 28, dexterity: 0, vitality: 157, energy: 0 },
  respecNote:
    "The level 38 respec gives 185 stat points to reallocate: 28 Strength for 48 total, enough for a Broad Sword Spirit base and a Kite Shield, and all remaining points into Vitality. The RotW Hardcore runs put nothing beyond gear into Dexterity, while Maxroll Hardcore adds Dexterity for 75% block with Stormshield. Lam Esen's Tome gives 5 extra stat points in each difficulty; they are not counted in the level totals, put them into Vitality. It is a game quest reward and no Trap Assassin source mentions it.",
  respecSources: [
    leveling(),
    nightmare(6858),
    hell(6783),
    src(SOURCE.trapGuide, 340),
    src(SOURCE.assassinLeveling, 324),
  ],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 38,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 39-75: put all five points into Vitality each level. Add Strength or Dexterity only when a new gear base needs it.',
      sources: [leveling(), hell(6783)],
    },
  ],
  requirementReminder: [
    'Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome gives 5 extra stat points in each difficulty; they are not counted in the level totals, put them into Vitality. Game quest reward; no Trap Assassin source mentions it.",
    'Level 11 reaches 25 Strength for a 3-row belt; levels 22-26 reach 48 Strength for a Broad Sword Spirit base and a Kite Shield at 47.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34, Kite Shield 47, Grim Shield 58 Strength and level 25, Heater 77 Strength and level 43, Monarch 156 Strength and level 54.',
    'Claw bases need equal Strength and Dexterity: Blade Talons 50/50, Quhab 57/57 level 21, Wrist Spike 66/66 level 24, Hand Scythe 73/73 level 30, Greater Claws 76/76 level 33, Greater Talons 79/79 level 37, Scissors Quhab 82/82 level 40, Suwayyah 99/99 level 44, Battle Cestus 110/110 level 54, Feral Claws 113/113 level 58, Runic Talons 115/115 level 60, Scissors Suwayyah 118/118 level 64.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36; 3-socket: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 (level 25); 4-socket: Dusk Shroud 77 (level 49), Archon Plate 103 (level 63).',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41, Mask 23, Crown 55, Great Helm 63, Winged Helm 115 (level 25), Circlet level 16, Coronet level 39, Tiara level 52, Diadem level 64, Shako 50 Strength and level 43.',
    'Gloves and boots: Heavy Gloves 0 Strength, Demonhide Gloves 20 Strength and level 21, Heavy Boots 18 Strength, Scarabshell Boots 91 Strength and level 49.',
    'Block: Maxroll Hardcore invests Dexterity for 75% block with Stormshield; the RotW Hardcore runs put nothing beyond gear into Dexterity and do not invest in block.',
    'Energy gets no points after the respec. Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
