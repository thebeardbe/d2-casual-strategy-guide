import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollNova)
const guide = (at: number) => src(SOURCE.lightningGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Nova, Static Field or Lightning Mastery damage. Targets are 25 for a 3-row belt, 47 for a Kite Shield and Crystal Sword, 41 for a self-wield Infinity Scythe and 156 for a Spirit Monarch late in Hell.',
      sources: [leveling(), maxroll(), guide(254), guide(258), guide(264), normal(85), normal(89), normal(1328), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear and block, never Nova damage. Softcore spends 0 points and keeps base 25 because Crystal Sword, Broad Sword, orbs and staves need none; only a Long Sword at 39, a Flail at 35, a Scythe at 41, Wizardspike at 75 or Phase Blade at 136 would need points.',
      sources: [leveling(), maxroll(), normal(102), hell(159), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense on the Sorceress. The level pages put every spare point here: 229 points plus base 10 reaches 239 Vitality at level 75, and the Starter and Hydra Hybrid variants keep the same Vitality plan.',
      sources: [leveling(), maxroll(), guide(270), normal(45), normal(52), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives 2 mana per point, and base 35 plus Spirit, Lore, Warmth and Insight covers leveling. The level pages spend 0, while the Standard and Magic Find Energy Shield variants move the spare points into Energy for a 264 total with Spirit Monarch or 363 with a self-wield Scythe.',
      sources: [leveling(), maxroll(), guide(302), normal(1331), normal(1334), hell(164), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 2-10: put all five points into Vitality each level for 2 life per point.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 11,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description: 'Levels 11-13: put all five points into Strength each level for 25 total Strength and a 3-row belt; Strength never raises Nova damage.',
      sources: [leveling(), normal(1328), d2data()],
    },
    {
      id: 'early-vitality-mid',
      fromLevel: 14,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 14-16: put all five points into Vitality each level for 2 life each.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-gear',
      fromLevel: 17,
      toLevel: 20,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      derived: true,
      description: 'Levels 17-20: put all five points into Strength each level as part of 22 Strength over levels 17-21 for a Kite Shield and Crystal Sword.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 21,
      toLevel: 21,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      derived: true,
      description: 'Level 21: put 2 into Strength and 3 into Vitality to reach 47 total Strength for a Kite Shield and Crystal Sword.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-vitality-late',
      fromLevel: 22,
      toLevel: 26,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 22-26: put all five points into Vitality each level for 2 life each while Strength stays at 47.',
      sources: [leveling(), maxroll(), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      derived: true,
      description: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 75 respec.",
      sources: [normal(4227), normal(4250), nightmare(3030), d2data()],
    },
    {
      id: 'early-vitality-monarch',
      fromLevel: 27,
      toLevel: 52,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 27-52: put all five points into Vitality each level for 2 life each while Strength stays at 47.',
      sources: [leveling(), maxroll(), d2data()],
    },
    {
      id: 'early-strength-monarch-ramp',
      fromLevel: 53,
      toLevel: 73,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      derived: true,
      description: 'Levels 53-73: put all five points into Strength each level to build toward 156 Strength for a Spirit Monarch; wait for late Hell before committing.',
      sources: [guide(264), d2data()],
    },
    {
      id: 'early-strength-finish',
      fromLevel: 74,
      toLevel: 74,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      derived: true,
      description: 'Level 74: put 4 into Strength and 1 into Vitality to land 156 total Strength for a Spirit Monarch.',
      sources: [guide(264), d2data()],
    },
  ],
  respecLevel: 75,
  respecAllocation: { strength: 146, dexterity: 0, vitality: 229, energy: 0 },
  respecNote:
    "The optional level 75 respec gives 375 stat points to reallocate: 370 level-up points plus 5 from Normal Lam Esen's Tome. Put 146 into Strength for 156 total, 0 into Dexterity, 0 into Energy and 229 into Vitality for 239 total before gear; the 10 Nightmare and Hell Lam Esen points add 10 more Vitality later. The Energy Shield Standard variant instead moves the spare points from Vitality into Energy: 156 Strength with 229 Energy and a Spirit Monarch, or 41 Strength and 41 Dexterity with 328 Energy for a self-wield Infinity Scythe.",
  respecSources: [leveling(), maxroll(), guide(264), normal(1331), normal(1334), hell(159), hell(164), d2data()],
  late: [
    {
      id: 'late-vitality-75',
      fromLevel: 75,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      derived: true,
      description: 'Level 75: put all five points into Vitality, ending on 156 Strength, 25 Dexterity, 239 Vitality and 35 Energy with 375 points spent.',
      sources: [leveling(), maxroll(), d2data()],
    },
  ],
  requirementReminder: [
    'Sorceress base stats: 10 Strength, 25 Dexterity, 10 Vitality and 35 Energy.',
    'Planned points are added on top of those base stats; the level 75 plan totals 375 points including the 5 Normal Lam Esen points.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) at level 25. Nightmare and Hell add 10 more stat points (5 per difficulty) on the Endgame page, put them into Vitality.",
    'Strength and Dexterity never increase Nova, Static Field or Lightning Mastery damage; they only unlock gear, and Dexterity also raises block chance with a block shield.',
    'Softcore has no block target, so Dexterity stays at base 25 for the Spirit sword, shield and orb path.',
    'Early Strength targets: 25 total at level 13 for a 3-row belt, 47 total at level 21 for a Kite Shield and Crystal Sword, 156 total at level 74 for a Spirit Monarch.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47, Bone Shield 25, Round Shield 53 and level 25, Grim Shield 58 and level 25, Monarch 156 and level 54, Aegis 219 and level 59, Ward 185 and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Shako 50 and level 43, Sallet 43 and level 25, Casque 59 and level 25, Grim Helm 58 and level 25, Crown 55, Great Helm 63, Winged Helm 115 and level 25, Grand Crown 103 and level 25, Spired Helm 192 and level 59, Corona 174 and level 66, Circlet 0 and level 16, Tiara 0 and level 52, Diadem 0 and level 64.',
    'Body armor bases: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36, Breast Plate 30, Light Plate 41, Mage Plate 55 and level 25, Serpentskin Armor 43 and level 24, Ghost Armor 38 and level 22, Dusk Shroud 77 and level 49, Wyrmhide 84 and level 50, Scarab Husk 95 and level 51, Wire Fleece 111 and level 53, Archon Plate 103 and level 63.',
    'Gloves, belts and boots: Heavy Gloves 0 Strength, Chain Gloves 25, Light Gauntlets 45, Gauntlets 60, Heavy Bracers 58 and level 25; Belt 25, Heavy Belt 45, Demonhide Sash 20 and level 24, Mesh Belt 58 and level 25, Mithril Coil 106 and level 56, Spiderweb Sash 50 and level 46, Troll Belt 151 and level 62; Heavy Boots 18, Sharkskin Boots 47 and level 25, Mesh Boots 65 and level 25, Battle Boots 95 and level 25, Scarabshell Boots 91 and level 49, Boneweave Boots 118 and level 54.',
    "Unique and set targets: Skin of the Vipermagi 43 Str / level 29, Magefist 45 Str / level 23, The Oculus 0 Str / level 42, Lidless Wall 58 Str / level 41, Trang-Oul's Claws 58 Str / level 45, Harlequin Crest 50 Str / level 62, Sandstorm Trek 91 Str / level 64, Mara's Kaleidoscope level 67, Ormus' Robes 77 Str / level 75, Eschuta's Temper 0 Str / level 72, Stormshield 156 Str / level 73, Griffon's Eye 0 Str / level 76, Arachnid Mesh 50 Str / level 80.",
    "Runeword levels: Stealth 17, Ancient's Pledge 21, Spirit 25, Lore 27, Insight 27, Temper 35, Ground 35, Bulwark 35, Cure 35, Smoke 37, Splendor 37 from the Lum rune, Treachery 43, Duress 47, Crescent Moon 47 from the Um rune, Coven 51, Heart of the Oak 55, Call to Arms 57, Chains of Honor 63, Infinity 63.",
    'Energy gets no points on the level pages. Use the Standard Energy Shield spread on the Endgame page if you want Energy Shield as your main defense, then re-check every gear requirement.',
  ],
}
