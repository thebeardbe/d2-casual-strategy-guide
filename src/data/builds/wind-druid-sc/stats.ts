import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollWind)
const d2data = () => src(SOURCE.d2data)
const windGuide = (minutes: number, seconds: number) => src(SOURCE.windGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Only to unlock gear bases. Strength never raises Tornado, Hurricane or Cyclone Armor damage. Aim for 48 for a Broad Sword Spirit and belt, 50 for Shako, 65 for Jalal\'s Mane, 91 for Sandstorm Trek, 95 for War Traveler or Aldur\'s Advance, and 156 only for a Spirit Monarch.',
      sources: [windGuide(3, 54), endgame(), leveling(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Gear only on Softcore, never damage. Base 20 covers Crystal Sword, Broad Sword, Kite Shield and Monarch. A Flail for Heart of the Oak or Call to Arms needs 35 Dexterity, which is 15 points over base, and Wizardspike needs 75 Dexterity. There is no block plan, so leave Dexterity at 0 allocated points unless a base needs it.',
      sources: [windGuide(4, 19), nightmare(25, 52), endgame(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Everything else goes here. Vitality is the Druid\'s only life stat at 2 life per point, and Oak Sage multiplies maximum life by 5% per skill level, so extra Vitality scales both your life and the sage aura. Move points out only when a gear base needs Strength or Dexterity.',
      sources: [normal(0, 56), windGuide(1, 42), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'No points needed. Spirit and Insight cover your mana, and the respec plan puts 0 points into Energy. If you feel short on mana early, carry mana potions instead of spending points.',
      sources: [windGuide(4, 3), nightmare(25, 55), leveling(), endgame()],
    },
  ],
  early: [
    {
      id: 'early-vitality-opener',
      fromLevel: 2,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-11: put all five points into Vitality each level for 2 life per point while Firestorm carries your damage.',
      sources: [leveling(), normal(0, 56)],
    },
    {
      id: 'early-strength-first',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 12-13: put all five points into Strength each level for 10 Strength total toward the level 22 to 26 gear block.',
      derived: true,
      sources: [leveling()],
    },
    {
      id: 'early-vitality-act2',
      fromLevel: 14,
      toLevel: 21,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-21: put all five points into Vitality each level for life while Fissure clears Acts 2 to 4.',
      sources: [leveling(), normal(0, 56)],
    },
    {
      id: 'early-strength-gear-block',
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
        'Level 25: put three points into Strength and two into Vitality. This reaches 43 Strength for a Crystal Sword Spirit and keeps 47 Strength for a Kite Shield close.',
      derived: true,
      sources: [leveling()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other early points; they show from level 25 and carry into the level 38 respec.",
      derived: true,
      sources: [leveling()],
    },
    {
      id: 'early-strength-broad-sword',
      fromLevel: 26,
      toLevel: 26,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 26: put all five points into Strength for 48 Strength total, which fits a Broad Sword Spirit base and a 47 Strength Kite Shield. Strength only unlocks gear and adds no spell damage.',
      sources: [leveling(), endgame()],
    },
    {
      id: 'early-vitality-to-respec',
      fromLevel: 27,
      toLevel: 38,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 27-38: put all five points into Vitality each level. Strength stays at 48 for the Broad Sword Spirit base and Kite Shield; only move points out of Vitality if a gear base needs more.',
      sources: [leveling(), normal(0, 56)],
    },
  ],
  respecLevel: 38,
  respecAllocation: { strength: 33, dexterity: 0, vitality: 157, energy: 0 },
  respecNote:
    "The level 38 respec gives 190 stat points to reallocate: 185 level-up points plus the 5 from Normal Lam Esen's Tome. Put 33 into Strength for 48 total, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield, leave Dexterity at 0 so character Dexterity stays at base 20, and put the remaining 157 into Vitality for 182 total. No points go into Energy because Spirit and Insight cover mana. If you plan to use a Heart of the Oak or Call to Arms Flail before any Dexterity gear, move 15 points from Vitality into Dexterity at the respec to reach 35 Dexterity; Wizardspike needs 75 Dexterity later.",
  respecSources: [leveling(), endgame(), windGuide(3, 54), windGuide(4, 19), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 38,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 38-75: start from the level 38 respec, then put all five points into Vitality each level from 39 to 75. Move points out only when a new gear base needs more Strength or Dexterity, such as 65 for Jalal\'s Mane, 91 for Sandstorm Trek, 95 for War Traveler or Aldur\'s Advance, 35 Dexterity for a Flail, 75 Dexterity for Wizardspike, or 156 Strength for a Spirit Monarch.',
      sources: [leveling(), endgame(), d2data()],
    },
  ],
  requirementReminder: [
    'Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they are counted from level 25 and carried into the level 38 respec. Nightmare and Hell Lam Esen's Tome give 5 more each, for 10 endgame points into Vitality.",
    'Strength and Dexterity never raise Tornado, Hurricane or Cyclone Armor damage. Vitality is the only stat that gives life, at 2 life per point, and Oak Sage multiplies it by 5% per level.',
    'Planned path reaches 48 Strength by level 26 for a Broad Sword Spirit base and a 47 Strength Kite Shield, and the level 38 respec keeps 33 Strength for 48 total.',
    'Strength gear ladder: 45 for Magefist and Goldwrap, 50 for Shako and Arachnid Mesh, 55 for Long Sword Spirit or Crown, 58 for Lidless Wall or Trang-Oul\'s Claws, 65 for Jalal\'s Mane, 91 for Sandstorm Trek, 95 for War Traveler or Aldur\'s Advance, 106 for Verdungo\'s Hearty Cord, 110 for Thundergod\'s Vigor, 156 for Spirit Monarch or Stormshield.',
    'Dexterity is gear only on Softcore: 35 for Flail (Heart of the Oak and Call to Arms), 39 for Long Sword, 75 for Wizardspike and 136 for Phase Blade. Base 20 plus 15 points reaches a Flail.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity. Spirit requires level 25; Call to Arms requires level 57; Heart of the Oak requires level 55.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34, Kite Shield 47, Round Shield 53, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54. Ancient\'s Pledge needs level 21, Rhyme level 29, Spirit level 25 and Splendor level 37.',
    'Flail: 41 Strength and 35 Dexterity. Kite Shield has no movement penalty while Large Shield has 5%.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36. 3-socket: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength and level 25. 4-socket: Dusk Shroud 77 Strength and level 49, Archon Plate 103 Strength and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41, Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Strength and level 25, Shako 50 Strength and level 43.',
    'Pelt bases: Wolf Head 16 Strength, Hawk Helm 20, Antlers 24, Falcon Mask 28, Spirit Mask 30, Totemic Mask 65 Strength and level 42. Keep every pelt and check it for +Tornado, +Fissure or +Hurricane.',
    'Key gear requirements: Jalal\'s Mane 65 Strength and level 42; Magefist 45 Strength and level 23; Trang-Oul\'s Claws 58 Strength and level 45; Arachnid Mesh 50 Strength and level 80; Sandstorm Trek 91 Strength and level 64; War Traveler 95 Strength and level 42; Aldur\'s Advance 95 Strength and level 45; Enigma requires level 65; HotO level 55; Shako 50 Strength and level 62.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
