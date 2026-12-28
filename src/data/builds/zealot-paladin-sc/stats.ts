import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

export const STAT_PLAN: StatPlan = {
  early: [
    {
      id: 'early-scimitar-dexterity',
      fromLevel: 2,
      toLevel: 2,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Level 2: one point into Dexterity to equip a Scimitar, the other four into Vitality.',
      derived: true,
      sources: [src(SOURCE.paladinLeveling, 373), src(SOURCE.zealotGuide, 306)],
    },
    {
      id: 'early-vitality',
      fromLevel: 3,
      toLevel: 29,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 3-29: all five level-up points into Vitality. MrLlamaSC leaves Strength alone initially and only takes the one early Dexterity point for the Scimitar.',
      derived: true,
      sources: [
        src(SOURCE.paladinLeveling, 373),
        src(SOURCE.paladinLeveling, 520),
        src(SOURCE.zealotGuide, 306),
      ],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Level 25: Lam Esen's Tome gives 5 stat points to spend; put them into Vitality with the other early points, so the 5 points show from level 25 through 29 and carry into the level 30 respec.",
      derived: true,
      sources: [src(SOURCE.normal, 6796)],
    },
  ],
  respecLevel: 30,
  respecAllocation: { strength: 0, dexterity: 58, vitality: 92, energy: 0 },
  respecNote:
    "The level 30 respec resets stats too. The level 30 respec has 150 stat points to reallocate: all level-up points plus the 5 stat points from Lam Esen's Tome, following the 3 Vitality / 2 Dexterity per level pattern shown here as 58 Dexterity and 92 Vitality. MrLlamaSC and Maxroll both say to take enough Strength for gear and enough Dexterity for 75% chance to block with Holy Shield active, then put everything else into Vitality. Move points from Vitality (or from Dexterity once block is capped) whenever a gear base needs more Strength, and re-check the character screen with Holy Shield on after every shield change.",
  respecSources: [
    src(SOURCE.zealotGuide, 306),
    src(SOURCE.zealotGuide, 318),
    src(SOURCE.maxrollZealot),
  ],
  late: [
    {
      id: 'late-block-ratio',
      fromLevel: 30,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description:
        'Levels 30-75: three points into Vitality and two into Dexterity every level keeps roughly max block with Holy Shield on. This is the concrete base plan; adjust for gear Strength requirements at the milestones.',
      derived: true,
      sources: [
        src(SOURCE.zealotGuide, 315),
        src(SOURCE.zealotGuide, 306),
        src(SOURCE.maxrollZealot),
      ],
    },
  ],
  requirementReminder:
    'Paladin base stats are 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy, and planned points are added on top of those base stats. The level 2 +1 Dexterity brings base 20 to 21, which meets Scimitar and Steel Scimitar at 21 Dexterity. Move points from Vitality (or from Dexterity once block is capped) whenever a base needs more Strength. Paladin shields have up to 4 sockets and their base level applies: from base 25 Strength, Targe 16 (level 3) fits, Rondache 26 (level 6) needs 1 point moved from Vitality or a Targe base, Heraldic 40 (level 12), Aerin 50 (level 15), Akaran Targe 44 (level 26), Akaran Rondache 59 (level 30), Sacred Targe 86 (level 47), Royal 114 (level 41), Zakarum 142 (level 61) and Vortex 148 (level 66). Body armor by sockets: 2-socket Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55; 4-socket Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111. Helm bases by sockets: 2-socket Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41; 3-socket Mask 23, Crown 55, Great Helm 63, Winged Helm 115. Weapons: Phase Blade 25 Strength and 136 Dexterity at level 54, Crystal Sword 43, Broad Sword 48, Long Sword 55 Strength and 39 Dexterity. Re-check 75% chance to block with Holy Shield active after every shield change.',
}
