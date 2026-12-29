import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const scNightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwHellPrep = (at: number) => src(SOURCE.rotwHellPrep, at)
const d2data = () => src(SOURCE.d2data)

const lamEsenSource = () =>
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear; Whirlwind damage comes from weapon damage and skill level, not Strength. 41 covers Flails while leveling, then 118 for Arreat\'s Face, 125 for Gore Rider and 138 for a Berserker Axe, and spare points go to Vitality.',
      sources: [leveling(), maxroll(), guide(313), scNightmare1(3659), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks weapon bases and adds a little Attack Rating, which matters because Whirlwind can miss. 35 covers Flails, 136 is the Phase Blade gate for Grief or Unbending Will, 59 covers a Berserker Axe, and this softcore plan carries no shield so there is no block target.',
      sources: [leveling(), maxroll(), guide(313), scNormal(176), scNightmare2(51), rotwHellPrep(18851), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 4 life per point and Battle Orders multiplies that pool, which is your main defense while spinning through packs when potions are locked. Every spare point goes here, and the Nightmare and Hell Lam Esen points are Vitality as well.',
      sources: [leveling(), maxroll(), guide(330), scNormal(153), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 10 Energy is enough because Insight\'s Meditation aura, mana leech and Battle Orders cover Whirlwind\'s 12.5 to 13 mana cost. A few points raise mana potion crit chance, but this plan spends none.',
      sources: [leveling(), maxroll(), scNormal(164), scNightmare1(1623), scNightmare1(2121), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-one',
      fromLevel: 2,
      toLevel: 7,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-7: put all five points into Vitality each level for 4 life per point, the best early survivability while Bash carries damage.',
      sources: [leveling(), scNormal(153), d2data()],
    },
    {
      id: 'early-dexterity-flail',
      fromLevel: 8,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 8-10: put all five points into Dexterity each level to reach 35 Dexterity, the Flail requirement, before you shop Flails from Fara at level 14.',
      sources: [leveling(), guide(313), scNormal(701), d2data()],
    },
    {
      id: 'early-strength-flail',
      fromLevel: 11,
      toLevel: 12,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 11-12: put all five points into Strength each level to reach 40 Strength toward the 41 Strength Flail requirement.',
      sources: [leveling(), scNormal(701), d2data()],
    },
    {
      id: 'early-flail-split',
      fromLevel: 13,
      toLevel: 13,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 13: put one point into Strength and four into Vitality to reach 41 Strength and 35 Dexterity, the exact Flail requirement.',
      sources: [leveling(), scNormal(701), rotwNormal(156), d2data()],
    },
    {
      id: 'early-vitality-two',
      fromLevel: 14,
      toLevel: 24,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-24: put all five points into Vitality each level now that Strength and Dexterity meet the Flail benchmark; no gear upgrade in this stretch needs more Strength or Dexterity.',
      sources: [leveling(), guide(330)],
    },
    {
      id: 'early-vitality-tome-level',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 25: put all five level-up points into Vitality for 4 life per point before the Act 5 push.',
      sources: [leveling()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Level 25: Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your level 25 points; they are included in the level 31 respec.",
      derived: true,
      sources: [lamEsenSource()],
    },
    {
      id: 'early-vitality-three',
      fromLevel: 26,
      toLevel: 31,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 26-31: put all five points into Vitality each level for 4 life per point while you finish Act 5 Normal and reach the Whirlwind switch.',
      sources: [leveling(), scNormal(10952)],
    },
  ],
  respecLevel: 31,
  respecAllocation: { strength: 11, dexterity: 15, vitality: 129, energy: 0 },
  respecNote:
    "The level 31 respec gives 155 stat points to reallocate: 150 level-up points from levels 2 to 31 plus the 5 from Normal Lam Esen's Tome. Put 11 into Strength for 41 total, 15 into Dexterity for 35 total and the remaining 129 into Vitality for 154 total, with Energy at base 10; this keeps the exact Flail benchmark you already have. Later, the dual Grief Phase Blade target is 125 Strength and 136 Dexterity with the rest in Vitality, which costs 84 Strength and 91 Dexterity points moved from Vitality at level 75 or through the optional Hell respec.",
  respecSources: [leveling(), maxroll(), guide(313), scNightmare1(1600), scNormal(10952), d2data()],
  late: [
    {
      id: 'late-respec',
      fromLevel: 31,
      toLevel: 31,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 31: the free respec reallocates 155 stat points into 41 Strength, 35 Dexterity and 154 Vitality with Energy at base 10, and this level\'s five points go into Vitality.',
      sources: [leveling(), guide(313), scNormal(10952), d2data()],
    },
    {
      id: 'late-dexterity-forty',
      fromLevel: 32,
      toLevel: 33,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 32-33: put all five points into Dexterity each level to reach 45 Dexterity by level 33, the early target Maxroll lists for levels 32 to 40.',
      derived: true,
      sources: [leveling(), scNormal(176)],
    },
    {
      id: 'late-vitality-forty',
      fromLevel: 34,
      toLevel: 40,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 34-40: put all five points into Vitality each level for 4 life per point, finishing the level 32 to 40 spread at 41 Strength, 45 Dexterity and 189 Vitality.',
      derived: true,
      sources: [leveling(), guide(330)],
    },
    {
      id: 'late-vitality-rest',
      fromLevel: 41,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 41-75: put all five points into Vitality each level for 4 life per point. Add Strength or Dexterity only when you commit to a heavier base such as Arreat\'s Face at 118 Strength, Gore Rider at 125 Strength, a Phase Blade at 136 Dexterity or a Berserker Axe at 138 Strength and 59 Dexterity; the softcore plan carries no shield and has no block target.',
      derived: true,
      sources: [leveling(), maxroll(), guide(330), scHell(10407), rotwHellPrep(18851), d2data()],
    },
  ],
  requirementReminder: [
    'Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy.',
    'Planned points are added on top of those base stats.',
    'Vitality gives 4 life per point, the highest of any class, and Battle Orders multiplies it; Energy gives 1 mana per point.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). They are included at level 25 and carried into the level 31 respec; the 10 Nightmare and Hell Lam Esen points (5 per difficulty) belong on the Endgame page and go into Vitality.",
    'Strength only unlocks gear; Whirlwind damage scales with weapon damage and skill level, so spare points go to Vitality.',
    'Dexterity unlocks weapon bases and adds a little Attack Rating; Whirlwind can miss, but there is no shield block plan in softcore.',
    'Early Flail benchmark: 41 Strength and 35 Dexterity, reached at level 13 for Fara Flails at level 14.',
    'Level 31 respec totals with the class base and the Normal Lam Esen points: 41 Strength, 35 Dexterity, 154 Vitality and 10 Energy with 155 points spent.',
    'Level 75 totals with 375 allocated points: 41 Strength, 45 Dexterity, 364 Vitality and 10 Energy. Moving to a dual Grief Phase Blade endgame at level 75 needs 125 Strength and 136 Dexterity, leaving 189 Vitality with the same 375 points.',
    'Weapon bases: Flail 41 Strength and 35 Dexterity; Phase Blade 25 Strength and 136 Dexterity at level 54; Berserker Axe 138 Strength and 59 Dexterity at level 64; Executioner Sword 170 Strength and 110 Dexterity; Colossus Blade 189 Strength and 110 Dexterity at level 63; Legend Sword 175 Strength and 100 Dexterity at level 44; Bill 95 Strength at level 25; Partizan 113 Strength and 67 Dexterity at level 23; Thresher 152 Strength and 118 Dexterity at level 53; Cryptic Axe 165 Strength and 103 Dexterity at level 59; Great Poleaxe 179 Strength and 99 Dexterity at level 63; Giant Thresher 188 Strength and 140 Dexterity at level 66.',
    'Unique and set targets: Arreat\'s Face Slayer Guard 118 Strength at level 42; Gore Rider War Boots 125 Strength at level 47; Laying of Hands Bramble Mitts 50 Strength at level 63; Verdungo\'s Hearty Cord Mithril Coil 106 Strength at level 63; Highlord\'s Wrath level 65 with no stat requirement; Raven Frost level 45 with no stat requirement; Immortal King set 225 Strength Ogre Maul, 232 Strength Sacred Armor, 125 Strength War Boots, 110 Strength War Belt and War Gauntlets, 65 Strength Avenger Guard.',
    'Armor bases: 2-socket Quilted Armor 12 Strength, Studded Leather 27 Strength; 3-socket Mage Plate 55 Strength at level 25; 4-socket Dusk Shroud 77 Strength at level 49; Archon Plate 103 Strength at level 63; Wire Fleece 111 Strength at level 53; Sacred Armor 232 Strength.',
    'Helm bases: 2-socket Cap 0 Strength, Skull Cap 15 Strength, Helm 26 Strength; 3-socket Mask 23 Strength, Crown 55 Strength, Great Helm 63 Strength, Winged Helm 115 Strength, Demonhead 102 Strength at level 55, Destroyer Helm 151 Strength at level 54; Slayer Guard 118 Strength; Avenger Guard 65 Strength.',
    'Gloves, boots and belts: Heavy Gloves 0 Strength; Bramble Mitts 50 Strength at level 42; Ogre Gauntlets 185 Strength; Vampirebone Gloves 50 Strength. Heavy Boots 18 Strength; Chain Boots 30 Strength; Sharkskin Boots 47 Strength at level 25; Mesh Boots 65 Strength at level 25; Battle Boots 95 Strength at level 25; War Boots 125 Strength at level 25; Light Plated Boots 50 Strength. Sash 0 Strength; Belt 25 Strength; Demonhide Sash 20 Strength at level 24; Heavy Belt 45 Strength; Mithril Coil 106 Strength at level 56; War Belt 110 Strength at level 25; Troll Belt 151 Strength at level 62.',
    'Mercenary polearm bases: Bill 95 Strength at level 25; Partizan 113 Strength and 67 Dexterity; Thresher 152 Strength and 118 Dexterity at level 53; Cryptic Axe 165 Strength and 103 Dexterity at level 59; Ogre Axe 195 Strength and 75 Dexterity at level 45. The Reaper\'s Toll Thresher needs level 75.',
    'Energy stays at base 10; Insight\'s Meditation aura, mana leech and +mana charms carry Whirlwind\'s mana cost.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
