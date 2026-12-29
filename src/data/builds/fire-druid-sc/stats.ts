import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollFissure)
const d2data = () => src(SOURCE.d2data)
const fireGuide = (minutes: number, seconds: number) => src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) =>
  src(SOURCE.scNightmare, ts(minutes, seconds))

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Only unlocks gear. All damage comes from fire and physical skills, not weapon damage. Aim for 43 to 48 for a Spirit sword, 47 for an Ancients\' Pledge Kite Shield, 55 for a Mage Plate, 60 for Hell shop gear and 156 only for a Monarch.',
      sources: [endgame(), normal(1, 7), fireGuide(4, 7), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Gear only on Softcore and never spell damage. Base 20 covers a Crystal Sword, Broad Sword, Kite Shield and Monarch, so leave it at 0 allocated points; a Flail for Heart of the Oak or Call to Arms needs 35 Dexterity, which is 15 extra points. There is no block plan because blocking interrupts running and casting.',
      sources: [endgame(), normal(1, 20), normal(2, 19), fireGuide(4, 44), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Everything else goes here. Vitality gives 2 life per point and Oak Sage multiplies your maximum life by a percentage, so extra Vitality scales both your life and the sage aura. The Druid gains little life per point early, which makes Oak Sage and Vitality points matter more.',
      sources: [fireGuide(3, 4), normal(72, 9), normal(9, 5), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'No points needed. Fissure is cheap, Tir runes in Leaf or Spirit and Lore give mana after each kill, and an Insight mercenary adds Meditation. Base 20 Energy plus gear covers your mana, so carry potions instead of spending points.',
      sources: [normal(38, 8), nightmare(1, 25), endgame()],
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
      sources: [leveling(), normal(9, 5)],
    },
    {
      id: 'early-strength-first',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 12-13: put all five points into Strength each level for 10 Strength toward the level 22 to 26 gear block.',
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
      sources: [leveling()],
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
      toLevel: 37,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 27-37: put all five points into Vitality each level. Strength stays at 48 for the Broad Sword Spirit base and Kite Shield; only move points out of Vitality if a gear base needs more.',
      sources: [leveling(), normal(9, 5)],
    },
  ],
  respecLevel: 38,
  respecAllocation: { strength: 33, dexterity: 0, vitality: 157, energy: 0 },
  respecNote:
    "The level 38 respec is optional for pure fire. It gives 190 stat points to reallocate: 185 level-up points plus the 5 from Normal Lam Esen's Tome. Put 33 into Strength for 48 total, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield, leave Dexterity at 0 so character Dexterity stays at base 20, and put 157 into Vitality for 182 total. This matches the no-respec total at level 38. No points go into Energy because Spirit, Lore and Insight cover mana.",
  respecSources: [leveling(), endgame(), fireGuide(4, 7), normal(1, 20), d2data()],
  late: [
    {
      id: 'late-vitality-to-mage-plate',
      fromLevel: 38,
      toLevel: 58,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 38-58: put all five points into Vitality each level. Strength stays at 48 for the Spirit sword and Kite Shield; only move points out of Vitality if a gear base needs more.',
      sources: [leveling(), endgame()],
    },
    {
      id: 'late-strength-mage-plate',
      fromLevel: 59,
      toLevel: 59,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      description:
        'Level 59: put four points into Strength and one into Vitality, working toward 55 Strength for a Mage Plate base.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'late-strength-mage-plate-two',
      fromLevel: 60,
      toLevel: 60,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 60: put three points into Strength and two into Vitality for 55 total Strength, enough for Que-Hegan\'s Wisdom, Smoke or an Enigma Mage Plate base.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'late-vitality-mid',
      fromLevel: 61,
      toLevel: 65,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 61-65: put all five points into Vitality each level while Strength holds at 55 for the Mage Plate base.',
      derived: true,
      sources: [leveling(), normal(9, 5)],
    },
    {
      id: 'late-strength-shop-gear',
      fromLevel: 66,
      toLevel: 66,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 66: put all five points into Strength for 60 total Strength, enough for Hell shop plated belts and gloves.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'late-vitality-end',
      fromLevel: 67,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 67-75: put all five points into Vitality each level. At level 75 you have 375 points spent: 45 Strength and 330 Vitality, with 60 Strength and 355 Vitality after base stats.',
      sources: [leveling(), endgame(), normal(9, 5)],
    },
  ],
  requirementReminder: [
    'Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they are counted from level 25 and carried into the level 38 respec. Nightmare and Hell Lam Esen's Tome give 5 more each, for 10 endgame points into Vitality.",
    'Strength and Dexterity never raise Firestorm, Fissure, Volcano or Armageddon damage. Vitality is the only stat that gives life, at 2 life per point, and Oak Sage multiplies it by a percentage.',
    'Planned path reaches 43 Strength at level 25 for a Crystal Sword Spirit base, 48 at level 26 for a Broad Sword Spirit base and Kite Shield, 55 at level 60 for a Mage Plate, and 60 at level 66 for Hell shop gear.',
    'Strength gear ladder: 45 for Magefist and Goldwrap, 47 for a Kite Shield, 50 for Shako and Arachnid Mesh, 53 for Moser\'s Blessed Circle, 55 for Mage Plate, Long Sword Spirit or Crown, 58 for Lidless Wall or Trang-Oul\'s Claws, 65 for Jalal\'s Mane, 91 for Sandstorm Trek, 95 for War Traveler or Aldur\'s Advance, 106 for Verdungo\'s Hearty Cord, 110 for Thundergod\'s Vigor, 113 for Ravenlore, 156 for Spirit, Phoenix or Stormshield Monarch.',
    'Dexterity is gear only on Softcore: 35 for Flail (Heart of the Oak and Call to Arms), 39 for Long Sword, 136 for Phase Blade. Base 20 plus 15 points reaches a Flail.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity. Spirit requires level 25; Call to Arms requires level 57; Heart of the Oak requires level 55.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34, Kite Shield 47, Round Shield 53, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54. Ancient\'s Pledge needs level 21, Rhyme level 29, Spirit level 25 and Splendor level 37.',
    'Flail: 41 Strength and 35 Dexterity. Kite Shield has no movement penalty while Large Shield has 5%.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36. 3-socket: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength and level 25. 4-socket: Dusk Shroud 77 Strength and level 49, Archon Plate 103 Strength and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41, Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Strength and level 25, Shako 50 Strength and level 43.',
    'Pelt bases: Wolf Head 16 Strength, Hawk Helm 20, Antlers 24 (level 12), Falcon Mask 28, Spirit Mask 30 (level 18), Totemic Mask 65 Strength and level 41, Sky Spirit 113 Strength and level 62, Dream Spirit 118 Strength and level 66. Keep every pelt and check it for +Fissure, +Firestorm, +Volcano, +Armageddon, +Oak Sage or +Grizzly.',
    'Key gear requirements: Jalal\'s Mane 65 Strength and level 42; Magefist 45 Strength and level 23; Trang-Oul\'s Claws 58 Strength and level 45; Que-Hegan\'s Wisdom 55 Strength and level 51; Arachnid Mesh 50 Strength and level 80; Sandstorm Trek 91 Strength and level 64; War Traveler 95 Strength and level 42; Aldur\'s Advance 95 Strength and level 45; Ravenlore 113 Strength and level 74; Enigma requires level 65; HotO level 55; Shako 50 Strength and level 62; Mara\'s Kaleidoscope level 67; Flame Rift level 75.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
