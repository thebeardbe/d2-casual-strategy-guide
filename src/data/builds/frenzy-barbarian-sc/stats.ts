import type { StatPlan } from '../types'
import { SOURCE, lamEsenSource, src } from './sources'

const maxroll = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: "Strength mostly unlocks gear and adds a small 1% enhanced damage per point on weapons with a 100 strength bonus, so spare points go to Vitality. 41 covers Flails, 55 covers a War Scepter, 82 covers a Knout, 90 base plus 13 from gear covers a 103 Strength Divine Scepter, 125 covers Arreat's Face and Gore Rider, and 138 covers a Berserker Axe.",
      sources: [maxroll(), leveling(), guide(317), scNormal(1238), scNightmare(14641), scHell(13015), d2data()],
    },
    {
      stat: 'Dexterity',
      why: "Dexterity unlocks weapon bases and adds a little Attack Rating, which decides both your damage and the second swing's speed when the first Frenzy swing misses. 35 covers Flails, 73 covers a Knout, and 136 is the Phase Blade gate for Grief or Unbending Will; the softcore plan carries no shield, so there is no block target.",
      sources: [maxroll(), guide(325), scNormal(56), scNormal(764), scNightmare(17665), src(SOURCE.maxrollAttackSpeed), d2data()],
    },
    {
      stat: 'Vitality',
      why: "Vitality gives 4 life per point, the highest of any class, and Battle Orders multiplies that pool. Every spare point goes here, including the Normal Lam Esen points, and the 10 Nightmare and Hell Lam Esen points belong on the Endgame page.",
      sources: [maxroll(), guide(330), scNormal(37), scHell(73), scHell(1512), d2data()],
    },
    {
      stat: 'Energy',
      why: "Energy gives only 1 mana per point; Insight's Meditation aura, mana leech and Double Swing's free cast from skill level 9 cover the mana cost. This plan spends no points in Energy.",
      sources: [maxroll(), scNormal(927), scNormal(6659), scHell(160), scNightmare(20580), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-one',
      fromLevel: 2,
      toLevel: 7,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-7: put all five points into Vitality each level for 4 life per point while your scepters carry the damage.',
      sources: [scNormal(37), scNormal(375), d2data()],
    },
    {
      id: 'early-strength-morning-star',
      fromLevel: 8,
      toLevel: 8,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 8: put all five points into Strength to reach 35 Strength, one point short of the 36 Strength Morning Star requirement.',
      sources: [scNormal(391), d2data()],
    },
    {
      id: 'early-morning-star-mix',
      fromLevel: 9,
      toLevel: 9,
      allocation: { strength: 1, dexterity: 4, vitality: 0, energy: 0 },
      description:
        'Level 9: put one point into Strength and four into Dexterity to reach 36 Strength for Morning Stars and 24 Dexterity.',
      sources: [scNormal(391), scNormal(802), d2data()],
    },
    {
      id: 'early-dexterity-one',
      fromLevel: 10,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 10-11: put all five points into Dexterity each level to reach 34 Dexterity toward the 35 Dexterity Flail requirement.',
      sources: [scNormal(802), scNormal(1238), d2data()],
    },
    {
      id: 'early-flail-mix',
      fromLevel: 12,
      toLevel: 12,
      allocation: { strength: 4, dexterity: 1, vitality: 0, energy: 0 },
      description:
        'Level 12: put four points into Strength and one into Dexterity to reach 40 Strength and 35 Dexterity.',
      sources: [scNormal(1238), d2data()],
    },
    {
      id: 'early-flail-strength',
      fromLevel: 13,
      toLevel: 13,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 13: put one point into Strength and four into Vitality to reach 41 Strength and 35 Dexterity, the exact Flail requirement.',
      sources: [scNormal(1238), d2data()],
    },
    {
      id: 'early-vitality-two',
      fromLevel: 14,
      toLevel: 23,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-23: put all five points into Vitality each level now that Strength and Dexterity meet the Flail benchmark; no upgrade in this stretch needs more.',
      sources: [scNormal(1238), guide(330)],
    },
  ],
  respecLevel: 24,
  respecAllocation: { strength: 11, dexterity: 15, vitality: 89, energy: 0 },
  respecNote:
    "The level 24 respec reallocates 115 stat points: 23 level-up points from levels 2 to 24, before Normal Lam Esen's Tome. Put 11 into Strength for 41 total, 15 into Dexterity for 35 total and the remaining 89 into Vitality for 114 total, keeping Energy at base 10. This keeps the exact Flail benchmark from the playthrough. Levels 25 to 46 then build toward the 90 Strength, 73 Dexterity and 142 Vitality Honour mace setup, and 47 to 75 add Vitality to finish at 90 Strength, 73 Dexterity, 287 Vitality and 10 Energy with 375 points spent.",
  respecSources: [
    maxroll(),
    leveling(),
    guide(317),
    scNormal(6642),
    scNormal(1238),
    d2data(),
  ],
  late: [
    {
      id: 'late-respec',
      fromLevel: 24,
      toLevel: 24,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Level 24: the free respec reallocates 115 points into 41 Strength, 35 Dexterity and 114 Vitality with Energy at base 10; this level's five points are included in that total.",
      sources: [scNormal(6642), d2data()],
    },
    {
      id: 'late-strength-honour-one',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 25: put all five points into Strength toward the Honour mace target of 90 base Strength plus 13 from gear for a 103 Strength Divine Scepter.',
      derived: true,
      sources: [scNightmare(14641), d2data()],
    },
    {
      id: 'late-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Level 25: Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality.",
      derived: true,
      sources: [lamEsenSource()],
    },
    {
      id: 'late-strength-honour-two',
      fromLevel: 26,
      toLevel: 33,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 26-33: put all five points into Strength each level to reach 86 base Strength before the Dexterity push.',
      derived: true,
      sources: [scNightmare(14641), d2data()],
    },
    {
      id: 'late-strength-dex-honour',
      fromLevel: 34,
      toLevel: 34,
      allocation: { strength: 4, dexterity: 1, vitality: 0, energy: 0 },
      description:
        'Level 34: put four points into Strength and one into Dexterity to reach 90 base Strength for the Divine Scepter.',
      derived: true,
      sources: [scNightmare(14641), d2data()],
    },
    {
      id: 'late-dexterity-honour-one',
      fromLevel: 35,
      toLevel: 41,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 35-41: put all five points into Dexterity each level toward the 73 Dexterity Knout requirement.',
      derived: true,
      sources: [scNightmare(14641), d2data()],
    },
    {
      id: 'late-dex-vit-honour',
      fromLevel: 42,
      toLevel: 42,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description:
        'Level 42: put two points into Dexterity and three into Vitality to reach 73 Dexterity for the Knout.',
      derived: true,
      sources: [scNightmare(14641), d2data()],
    },
    {
      id: 'late-vitality-honour',
      fromLevel: 43,
      toLevel: 46,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 43-46: put all five points into Vitality each level; at level 46 you have 90 Strength, 73 Dexterity, 142 Vitality and 10 Energy with 230 points spent, the Honour mace setup.',
      derived: true,
      sources: [scNightmare(14641), d2data()],
    },
    {
      id: 'late-vitality-endgame',
      fromLevel: 47,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Levels 47-75: put all five points into Vitality each level. At level 75 you finish at 90 Strength, 73 Dexterity, 287 Vitality and 10 Energy with 375 points spent, including the 5 Normal Lam Esen points. Dual Grief Phase Blades later want 125 Strength and 136 Dexterity with the rest in Vitality.",
      derived: true,
      sources: [maxroll(), scNightmare(14641), scHell(13015), d2data()],
    },
  ],
  requirementReminder: [
    'Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy.',
    'Planned points are added on top of those base stats.',
    'Vitality gives 4 life per point, the highest of any class, and Battle Orders multiplies it; Energy gives 1 mana per point.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). They are included at level 25 in Vitality; the 10 Nightmare and Hell Lam Esen points (5 per difficulty) belong on the Endgame page and go into Vitality.",
    'Level 24 respec totals with the class base: 41 Strength, 35 Dexterity, 114 Vitality and 10 Energy with 115 points spent.',
    'Level 46 Honour mace setup: 90 base Strength plus 13 from gear for a 103 Strength Divine Scepter, 73 Dexterity for a Knout, 142 Vitality and 10 Energy with 230 points spent.',
    'Level 75 totals with 375 allocated points: 90 Strength, 73 Dexterity, 287 Vitality and 10 Energy.',
    'Dual Grief Phase Blade target: 125 Strength for Arreat\'s Face at 118 and Gore Rider at 125, 136 Dexterity for the Phase Blade at level 54, and the rest into Vitality; a Berserker Axe needs 138 Strength and 59 Dexterity, and Oath Balrog Blade needs 185 Strength and 87 Dexterity.',
    'Early weapon bases: Scepter 25 Str; Morning Star 36 Str; Flail 41 Str / 35 Dex; War Scepter 55 Str; Knout 82 Str / 73 Dex at level 25; Divine Scepter 103 Str at level 25.',
    'Elite weapon bases: Phase Blade 25 Str / 136 Dex at level 54; Dimensional Blade 85 Str / 60 Dex at level 25; Berserker Axe 138 Str / 59 Dex at level 64; Balrog Blade 185 Str / 87 Dex at level 53; Executioner Sword 170 Str / 110 Dex at level 25; Colossus Blade 189 Str / 110 Dex at level 63; Legend Sword 175 Str / 100 Dex at level 44.',
    'Armour and helm bases: Arreat\'s Face Slayer Guard 118 Str; Gore Rider War Boots 125 Str; Laying of Hands Bramble Mitts 50 Str; Verdungo\'s Hearty Cord Mithril Coil 106 Str at level 63; Highlord\'s Wrath level 65 with no stat requirement; Archon Plate 103 Str at level 63; Dusk Shroud 77 Str at level 49; Mage Plate 55 Str at level 25; Sacred Armor 232 Str at level 66.',
    'Mercenary polearm bases: Bill 95 Str at level 25; Partizan 113 Str / 67 Dex at level 23; Thresher 152 Str / 118 Dex at level 53; Cryptic Axe 165 Str / 103 Dex at level 59; Giant Thresher 188 Str / 140 Dex at level 66. The Reaper\'s Toll Thresher requires level 75.',
    'This softcore plan carries two one-handed weapons and no shield, so there is no block target; Dexterity is for weapon bases and Attack Rating only.',
  ],
}
