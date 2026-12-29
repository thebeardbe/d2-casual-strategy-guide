import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollPS)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never scales Phoenix Strike or the elemental charge-ups. The level 75 plan has 50 total Strength for Blade Talons (50/50); Greater Talons need 79, Runic Talons 115, a Kite Shield 47, a Mage Plate 55 and a Monarch 156.',
      sources: [maxroll(), hell(87), rotwHell(352), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear because dual-claw block comes from Weapon Block (up to 59%) and not Dexterity. Claws need equal Strength and Dexterity, so the level 75 plan has 50 total Dexterity for Blade Talons (50/50); Greater Talons need 79 and Runic Talons 115.',
      sources: [maxroll(), hell(87), rotwHell(352), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your whole defence in melee range. Put every spare point here; the level 75 plan has 315 Vitality points for 335 total Vitality, and the 2026 HC run only moved points for gear requirements.',
      sources: [maxroll(), rotwNightmare(22), rotwHell(12499), rotwHell(12534), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 25 Energy is enough and no source allocates Energy. Mana after each kill works on Martial Arts because the hits are melee attacks; 3 to 5 mana per kill on claws solved mana completely in the SC Normal run.',
      sources: [normal(6291), maxroll(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-10: put all five points into Vitality each level for 3 life per point. Starting claws and early gear need no extra Strength or Dexterity.',
      sources: [normal(494), normal(541), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 11,
      toLevel: 11,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 11: put all five points into Strength for 25 total Strength to wear a 3-row belt. Strength does not raise elemental Martial Arts damage.',
      sources: [normal(2066), rotwNightmare(1235), d2data()],
    },
    {
      id: 'early-vitality-act1',
      fromLevel: 12,
      toLevel: 19,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 12-19: put all five points into Vitality each level for 3 life per point while you level with Fists of Fire.',
      sources: [normal(494), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 20,
      toLevel: 20,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 20: put three points into Strength and two into Vitality, continuing toward the 50 Strength Blade Talons requirement while staying Vitality-first.',
      derived: true,
      sources: [rotwNightmare(1235), d2data()],
    },
    {
      id: 'early-vitality-mid',
      fromLevel: 21,
      toLevel: 24,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 21-24: put all five points into Vitality each level for 3 life per point before starting Dexterity for claws.',
      sources: [normal(494), d2data()],
    },
    {
      id: 'early-dexterity-start',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Level 25: put three points into Dexterity and two into Vitality, starting the climb toward the 50/50 Blade Talons requirement.',
      derived: true,
      sources: [rotwNightmare(1241), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 41 respec.",
      derived: true,
      sources: [hell(6153), hell(6188), nightmare(9030)],
    },
    {
      id: 'early-vitality-late',
      fromLevel: 26,
      toLevel: 30,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 26-30: put all five points into Vitality each level for 3 life per point while Fists of Fire finishes and Phoenix Strike unlocks.',
      sources: [normal(494), d2data()],
    },
    {
      id: 'early-strength-dexterity-claws',
      fromLevel: 31,
      toLevel: 38,
      allocation: { strength: 2, dexterity: 1, vitality: 2, energy: 0 },
      description:
        'Levels 31-38: put two points into Strength, one into Dexterity and two into Vitality each level. This builds toward the 50/50 Blade Talons requirement by the respec.',
      derived: true,
      sources: [rotwNightmare(1241), d2data()],
    },
    {
      id: 'early-dexterity-finish',
      fromLevel: 39,
      toLevel: 40,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 39-40: put all five points into Dexterity each level to finish the 50/50 claw requirement before the level 41 respec.',
      derived: true,
      sources: [nightmare(4867), d2data()],
    },
  ],
  respecLevel: 41,
  respecAllocation: { strength: 30, dexterity: 30, vitality: 145, energy: 0 },
  respecNote:
    "The level 41 respec gives 205 stat points to reallocate: 200 level-up points plus 5 from Normal Lam Esen's Tome. Put 30 into Strength and 30 into Dexterity for 50/50 total, enough for Blade Talons (50/50) and dual claws, and 145 into Vitality for 165 total; Energy stays at base 25. The SC Nightmare respec pushed Strength to 54 or 55 for free gear swaps and had about +8 Dexterity from gear; Greater Talons (79/79) or Runic Talons (115/115) need more points moved from Vitality.",
  respecSources: [
    nightmare(4834),
    nightmare(4851),
    nightmare(4867),
    rotwNightmare(11013),
    d2data(),
  ],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 41,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 41-75: put all five points into Vitality each level for 3 life per point. Move points out only when a gear base needs Strength or Dexterity; dual claws need equal Strength and Dexterity, such as 79/79 Greater Talons. At level 75 you have 375 points with 30 Strength, 30 Dexterity, 315 Vitality and 0 Energy before gear.',
      sources: [maxroll(), normal(87), rotwHell(352), d2data()],
    },
  ],
  requirementReminder: [
    'Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats; the level 75 plan totals 375 points, including the 5 Normal Lam Esen points.',
    "Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty. Normal is on the level 25 rule; Nightmare and Hell add 10 more on the Endgame page, put them into Vitality.",
    'Strength and Dexterity never raise Phoenix Strike, Claws of Thunder, Blades of Ice or Fists of Fire damage; they only unlock gear.',
    'Dual-claw block comes from Weapon Block (up to 59%), not Dexterity; Dexterity only raises block if you carry a shield.',
    'Claw bases need equal Strength and Dexterity: Katar 20/20, Wrist Blade 33/33, Hatchet Hands 37/37, Cestus 42/42, Claws 46/46, Blade Talons 50/50, Scissors Katar 55/55, Quhab 57/57 level 21, Wrist Spike 66/66 level 24, Fascia 69/69 level 27, Hand Scythe 73/73 level 30, Greater Claws 76/76 level 33, Greater Talons 79/79 level 37, Scissors Quhab 82/82 level 40, Suwayyah 99/99 level 44, Wrist Sword 105/105 level 46, War Fist 108/108 level 51, Battle Cestus 110/110 level 54, Feral Claws 113/113 level 58, Runic Talons 115/115 level 60 and Scissors Suwayyah 118/118 level 64.',
    'The level 41 respec sets 50/50 for Blade Talons; Greater Claws (76/76, level 33) and Greater Talons (79/79, level 37) cost 26 or 29 more points in each stat, which is 156 or 174 life moved out of Vitality.',
    'Belt bases: Sash 0, Belt 25, Heavy Belt 45, Demonhide Sash 20 Strength and level 24, Spiderweb Sash 50 Strength and level 46, Mithril Coil 106 Strength and level 56.',
    'Body armor bases: Quilted 12, Leather 15, Hard Leather 20, Studded Leather 27, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength and level 25, Ghost Armor 38 Strength and level 22, Serpentskin Armor 43 Strength and level 24, Archon Plate 103 Strength and level 63.',
    'Helm bases: Cap 0, Skull Cap 15, War Hat 20 Strength and level 22, Shako 50 Strength and level 43, Circlet level 16, Coronet level 39, Tiara level 52 and Diadem level 64 at 0 Strength.',
    'Shield bases: Bone Shield 25, Large Shield 34, Kite Shield 47, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54.',
    'Gloves and boots: Heavy Gloves 0, Light Gauntlets 45, Heavy Bracers 58 Strength and level 25, Bramble Mitts 50 Strength and level 42, Vampirebone Gloves 50 Strength and level 47; Heavy Boots 18, Chain Boots 30, Mesh Boots 65 Strength and level 25, Battle Boots 95 Strength and level 25, War Boots 125 Strength and level 25, Myrmidon Greaves 208 Strength and level 65.',
    'Energy gets no points; base 25 plus gear and mana per kill is enough. Re-check every requirement after a gear change.',
  ],
}
