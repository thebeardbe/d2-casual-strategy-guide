import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.hammerGuide, at)
const paladinLv = (at: number) => src(SOURCE.paladinLeveling, at)
const blockGuide = (at: number) => src(SOURCE.paladinBlock, at)
const endgame = () => src(SOURCE.maxrollHammerdin)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear base requirements; Blessed Hammer damage comes from skill level, its Blessed Aim and Vigor synergies and half of Concentration. Base 25 plus 18 points at the level 19 respec reaches 43 for a Crystal Sword Spirit, and endgame bases need 86 for Sacred Targe or 89 for Herald of Zakarum.',
      sources: [guide(350), paladinLv(516), endgame(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks a few weapon bases and is how you reach 75% Chance to Block with Holy Shield active, but it does not scale hammer damage. Pre-respec leveling keeps base 20 plus the Scimitar point, and the endgame Standard setup checks the character screen with Holy Shield on and moves points from Vitality into Dexterity until block reads 75%.',
      sources: [guide(342), guide(384), paladinLv(543), blockGuide(306), endgame(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality is your life pool at 3 life per point and takes every spare point after gear and block. The level 75 plan has 357 allocated Vitality for 382 Vitality with base, including the 5 Normal Lam Esen points.',
      sources: [guide(395), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy only raises your mana pool, so the plan spends 10 points at levels 12 and 13 while Holy Fire costs mana and refunds them at the level 19 respec. Base 15 is enough later because Spirit, Lore and the mercenary Insight cover mana.',
      sources: [leveling(), guide(398), paladinLv(532), endgame()],
    },
  ],
  early: [
    {
      id: 'early-vitality-two-five',
      fromLevel: 2,
      toLevel: 5,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 2-5: put all five points into Vitality each level for life.',
      sources: [leveling()],
    },
    {
      id: 'early-scimitar-dexterity',
      fromLevel: 6,
      toLevel: 6,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Level 6: put one point into Dexterity to reach 21 for a Scimitar and four points into Vitality.',
      derived: true,
      sources: [leveling(), paladinLv(373), d2data()],
    },
    {
      id: 'early-vitality-seven-eleven',
      fromLevel: 7,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 7-11: put all five points into Vitality each level.',
      sources: [leveling()],
    },
    {
      id: 'early-energy',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 0, dexterity: 0, vitality: 0, energy: 5 },
      description:
        'Levels 12-13: put five points into Energy each level for a bigger mana pool while Holy Fire and Zeal level. These points refund at the level 19 respec.',
      sources: [leveling(), guide(398)],
    },
    {
      id: 'early-vitality-fourteen-eighteen',
      fromLevel: 14,
      toLevel: 18,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 14-18: put all five points into Vitality each level.',
      sources: [leveling()],
    },
  ],
  respecLevel: 19,
  respecAllocation: { strength: 18, dexterity: 0, vitality: 77, energy: 0 },
  respecNote:
    "The level 19 respec resets stats and gives 95 points: 90 level-up points from levels 2-19 plus 5 from Normal Lam Esen's Tome. Put 18 into Strength to reach 43 for a Crystal Sword Spirit and 77 into Vitality; Dexterity and Energy return to base 20 and 15.",
  respecSources: [leveling(), paladinLv(516), paladinLv(543), endgame()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 19,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 20-75: put all five points into Vitality each level. Move points from Vitality only if you need more Strength for a heavier base or Dexterity for 75% block with Holy Shield active.',
      derived: true,
      sources: [leveling(), guide(342), endgame()],
    },
  ],
  requirementReminder: [
    'Paladin base stats: 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). They are counted at the level 19 respec and put into Vitality; the 10 Nightmare and Hell Lam Esen points (5 per difficulty) belong on the Endgame page and go into Vitality.",
    'Base 20 Dexterity plus the level 6 point gives 21, meeting Scimitar and Steel Scimitar at 21 Dexterity.',
    'Strength 43 meets a Crystal Sword Spirit base; Broad Sword needs 48 Strength and Long Sword needs 55 Strength and 39 Dexterity.',
    'Paladin shield bases: Targe 16 Str / level 3, Rondache 26 / 6, Heraldic 40 / 12, Aerin 50 / 15, Crown 65 / 18, Akaran Targe 44 / 26, Akaran Rondache 59 / 30, Protector Shield 69 / 34, Gilded Shield 89 / 38, Royal Shield 114 / 41, Sacred Targe 86 / 47, Sacred Rondache 109 / 52, Zakarum Shield 142 / 61, Vortex Shield 148 / 66.',
    'Endgame Strength targets: 86 for Spirit Sacred Targe, 89 for Herald of Zakarum and 156 only if you use a Monarch, which this build avoids. Enigma adds Strength per level.',
    'Dexterity gear requirements: Flail 41 Strength and 35 Dexterity, Bone Knife 38 Strength and 75 Dexterity, Caduceus 97 Strength and 70 Dexterity, Phase Blade 25 Strength and 136 Dexterity.',
    'Reach 75% Chance to Block with a shield equipped and Holy Shield active; check the character screen after every shield or gear change.',
    'Use the endgame respec to move points from Vitality into Dexterity for the Maxroll Standard 75% block setup.',
  ],
}
