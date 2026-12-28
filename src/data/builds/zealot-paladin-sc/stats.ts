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
        'Levels 3-29: all five points into Vitality. MrLlamaSC leaves Strength alone initially and only takes the one early Dexterity point for the Scimitar.',
      derived: true,
      sources: [
        src(SOURCE.paladinLeveling, 373),
        src(SOURCE.paladinLeveling, 520),
        src(SOURCE.zealotGuide, 306),
      ],
    },
  ],
  respecLevel: 30,
  respecAllocation: { strength: 0, dexterity: 58, vitality: 87, energy: 0 },
  respecNote:
    'The level 30 respec resets stats too. Reallocate all 145 earned points following the 3 Vitality / 2 Dexterity per level pattern shown here as 58 Dexterity and 87 Vitality. MrLlamaSC and Maxroll both say to take enough Strength for gear and enough Dexterity for 75% chance to block with Holy Shield active, then put everything else into Vitality. Move points from Vitality (or from Dexterity once block is capped) whenever an item tooltip needs more Strength, and re-check the character screen with Holy Shield on after every shield change.',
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
    'Check the item tooltip before equipping any milestone item. Move points from Vitality (or Dexterity if block is already capped) to meet Strength, and re-check 75% chance to block with Holy Shield active after every shield swap. Requirement numbers are not copied here because the local sources cite general rules, not item-specific Strength and Dexterity values.',
}
