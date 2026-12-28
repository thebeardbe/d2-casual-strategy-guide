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
        'Level 2: put one point into Dexterity to equip a Scimitar. Put the other four into Vitality.',
      derived: true,
      sources: [src(SOURCE.paladinLeveling, 373), src(SOURCE.zealotGuide, 306)],
    },
    {
      id: 'early-vitality',
      fromLevel: 3,
      toLevel: 29,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 3-29: put all five points into Vitality each level. Leave Strength alone for now; the only early Dexterity point is for the Scimitar.',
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
        "At level 25, Lam Esen's Tome gives 5 stat points to spend. Put them into Vitality with your other early points; they show from level 25 through 29 and carry into the level 30 respec.",
      derived: true,
      sources: [src(SOURCE.normal, 6796)],
    },
  ],
  respecLevel: 30,
  respecAllocation: { strength: 0, dexterity: 58, vitality: 92, energy: 0 },
  respecNote:
    "The level 30 respec resets stats and gives 150 points to reallocate: all level-up points plus the 5 from Lam Esen's Tome. The 3 Vitality / 2 Dexterity pattern shows as 58 Dexterity and 92 Vitality; take only enough Strength for gear and Dexterity for 75% block with Holy Shield on, then put the rest into Vitality.",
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
        'Levels 30-75: put three points into Vitality and two into Dexterity each level. This keeps roughly max block with Holy Shield on; adjust for gear Strength requirements at the milestones.',
      derived: true,
      sources: [
        src(SOURCE.zealotGuide, 315),
        src(SOURCE.zealotGuide, 306),
        src(SOURCE.maxrollZealot),
      ],
    },
  ],
  requirementReminder: [
    'Paladin base stats: 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy.',
    'Planned points are added on top of those base stats.',
    'Base 20 Dexterity plus the level 2 point gives 21, meeting the Scimitar and Steel Scimitar requirement at 21 Dexterity.',
    'Paladin shields have up to 4 sockets, and their base level applies.',
    'Targe: 16 Strength, level 3. Fits the 25 base Strength.',
    'Rondache: 26 Strength, level 6. Needs 1 point moved from Vitality or a Targe base.',
    'Heraldic: 40 Strength, level 12.',
    'Aerin: 50 Strength, level 15.',
    'Akaran Targe: 44 Strength, level 26.',
    'Akaran Rondache: 59 Strength, level 30.',
    'Sacred Targe: 86 Strength, level 47.',
    'Royal: 114 Strength, level 41.',
    'Zakarum: 142 Strength, level 61.',
    'Vortex: 148 Strength, level 66.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36.',
    '3-socket body armor: Breast Plate 30 Strength, Ring Mail 36, Light Plate 41, Mage Plate 55.',
    '4-socket body armor: Dusk Shroud 77 Strength, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111.',
    '2-socket helms: Cap 0 Strength, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41.',
    '3-socket helms: Mask 23 Strength, Crown 55, Great Helm 63, Winged Helm 115.',
    'Phase Blade: 25 Strength and 136 Dexterity, level 54.',
    'Other weapon bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity.',
    'Move points from Vitality, or from Dexterity once block is capped, whenever a gear base needs more Strength.',
    'Re-check 75% chance to block with Holy Shield active after every shield change.',
  ],
}
