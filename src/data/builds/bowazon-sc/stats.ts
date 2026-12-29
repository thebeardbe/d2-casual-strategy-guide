import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const d2data = () => src(SOURCE.d2data)
const guide = (at: number) => src(SOURCE.guide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nm1 = (at: number) => src(SOURCE.nightmare1, at)
const hell1 = (at: number) => src(SOURCE.hell1, at)
const hcNormal = (at: number) => src(SOURCE.rotwHcNormal, at)
const hcHell = (at: number) => src(SOURCE.rotwHcHell, at)
const maxroll = () => src(SOURCE.maxrollStrafe)
const maxrollMulti = () => src(SOURCE.maxrollMultiShot)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear. Bows scale with Dexterity for damage and attack rating, so Strength just meets base requirements: 58 for Double Bow, 76 for Blade Bow, 89 for Diamond Bow and 97 for Crusader Bow.',
      sources: [d2data(), guide(262), hell1(3379), hcHell(15004), maxroll()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity raises bow damage and attack rating, the two things this build rolls on every shot. Meet the bow caps as you go: 28 for Hunter\'s Bow, 62 for Razor Bow, 73 for Double Bow, 119 for Blade Bow and 132 for Diamond Bow.',
      sources: [d2data(), normal(396), guide(306), hell1(3379), maxroll()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and takes every spare point. The build is a glass cannon with no shield, so life is the buffer that lets you stand in Strafe or trade a hit while shooting from range.',
      sources: [d2data(), normal(174), guide(265), hell1(3379), maxroll()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives 1.5 mana per point. Multiple Shot costs 4 plus 1 per level and Guided Arrow starts at 32 mana, so 10 to 20 points smooths the early and mid game; the rest of your mana comes from potions, mana steal and Insight.',
      sources: [d2data(), nm1(5346), hell1(3350), guide(273), maxrollMulti()],
    },
  ],
  early: [
    {
      id: 'early-start',
      fromLevel: 2,
      toLevel: 2,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Level 2: start adding Dexterity toward the 28 Dexterity Hunter\'s Bow, with the rest in Vitality for life.',
      sources: [d2data(), hcNormal(185), normal(1324)],
    },
    {
      id: 'early-bow',
      fromLevel: 3,
      toLevel: 4,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      description:
        'Levels 3-4: add 2 Strength and 3 Vitality each level so Strength reaches 24 and you can wear a 12-slot belt and early gear.',
      derived: true,
      sources: [d2data(), normal(1324)],
    },
    {
      id: 'early-bow-cap',
      fromLevel: 5,
      toLevel: 5,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 5: one more Strength brings you to 25 for the 12-slot belt, and 28 Dexterity fits Hunter\'s Bow.',
      derived: true,
      sources: [d2data(), normal(1324), hcNormal(185)],
    },
    {
      id: 'early-composite',
      fromLevel: 6,
      toLevel: 6,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description:
        'Level 6: 2 Dexterity and 3 Vitality, starting the climb to 35 Dexterity for Composite Bow.',
      derived: true,
      sources: [d2data()],
    },
    {
      id: 'early-dex-climb',
      fromLevel: 7,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Levels 7-11: 1 Dexterity and 4 Vitality each level for life and the next bow cap.',
      derived: true,
      sources: [d2data()],
    },
    {
      id: 'early-composite-ready',
      fromLevel: 12,
      toLevel: 12,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 12: 35 Dexterity equips Composite Bow (25 Strength / 35 Dexterity); put all five points into Vitality.',
      derived: true,
      sources: [d2data(), normal(1846)],
    },
    {
      id: 'early-dex-mid',
      fromLevel: 13,
      toLevel: 13,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description: 'Level 13: 2 Dexterity and 3 Vitality toward the 40 Dexterity early target.',
      derived: true,
      sources: [d2data()],
    },
    {
      id: 'early-stealth-str-14',
      fromLevel: 14,
      toLevel: 14,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 14: 1 Strength and 4 Vitality, starting the climb to 27 Strength for Studded Leather Stealth.',
      derived: true,
      sources: [d2data(), hcNormal(2910)],
    },
    {
      id: 'early-stealth-str-15',
      fromLevel: 15,
      toLevel: 15,
      allocation: { strength: 1, dexterity: 1, vitality: 3, energy: 0 },
      description: 'Level 15: 1 Strength, 1 Dexterity and 3 Vitality.',
      derived: true,
      sources: [d2data(), hcNormal(2910)],
    },
    {
      id: 'early-dex-mid-2',
      fromLevel: 16,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description: 'Level 16: 1 Dexterity and 4 Vitality.',
      derived: true,
      sources: [d2data()],
    },
    {
      id: 'early-dex-17',
      fromLevel: 17,
      toLevel: 17,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Level 17: 27 Strength and 40 Dexterity fit Stealth Studded Leather and an early bow, with 78 Vitality for the Act 2 bosses.',
      derived: true,
      sources: [d2data(), hcNormal(2910)],
    },
    {
      id: 'early-razor-climb',
      fromLevel: 18,
      toLevel: 23,
      allocation: { strength: 2, dexterity: 3, vitality: 0, energy: 0 },
      description:
        'Levels 18-23: 2 Strength and 3 Dexterity each level, moving toward 40 Strength and 62 Dexterity for Razor Bow without dropping Vitality.',
      derived: true,
      sources: [d2data(), nm1(1256)],
    },
    {
      id: 'early-razor-ready',
      fromLevel: 24,
      toLevel: 24,
      allocation: { strength: 1, dexterity: 4, vitality: 0, energy: 0 },
      description:
        'Level 24: 40 Strength and 62 Dexterity fits Razor Bow (25 Strength / 62 Dexterity) and keeps 78 Vitality.',
      derived: true,
      sources: [d2data(), nm1(1256)],
    },
    {
      id: 'early-double-climb',
      fromLevel: 25,
      toLevel: 28,
      allocation: { strength: 1, dexterity: 2, vitality: 2, energy: 0 },
      description:
        'Levels 25-28: 1 Strength, 2 Dexterity and 2 Vitality each level, heading for the 73 Dexterity Double Bow cap.',
      derived: true,
      sources: [d2data(), nm1(1256)],
    },
    {
      id: 'early-lam-esen',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality for life; they carry into the level 37 respec.",
      derived: true,
      sources: [normal(13730), d2data()],
    },
    {
      id: 'early-double-ready',
      fromLevel: 29,
      toLevel: 29,
      allocation: { strength: 1, dexterity: 3, vitality: 1, energy: 0 },
      description:
        'Level 29: 45 Strength and 73 Dexterity reaches the Double Bow Dexterity cap; the plan is still short on Strength until the level 37 respec.',
      derived: true,
      sources: [d2data(), nm1(1256)],
    },
    {
      id: 'early-energy-climb',
      fromLevel: 30,
      toLevel: 33,
      allocation: { strength: 1, dexterity: 1, vitality: 2, energy: 1 },
      description:
        'Levels 30-33: 1 Strength, 1 Dexterity, 1 Energy and 2 Vitality each level; a little Energy keeps Multiple Shot and Guided Arrow going before Insight.',
      derived: true,
      sources: [d2data(), nm1(5346), hell1(3350)],
    },
    {
      id: 'early-energy-34',
      fromLevel: 34,
      toLevel: 34,
      allocation: { strength: 1, dexterity: 1, vitality: 1, energy: 2 },
      description: 'Level 34: finish the 10 allocated Energy target while adding 1 Strength, 1 Dexterity and 1 Vitality.',
      derived: true,
      sources: [d2data(), nm1(5346), hell1(3350)],
    },
    {
      id: 'early-vitality-35',
      fromLevel: 35,
      toLevel: 36,
      allocation: { strength: 0, dexterity: 0, vitality: 3, energy: 2 },
      description: 'Levels 35-36: 2 Energy and 3 Vitality each level before the level 37 respec.',
      derived: true,
      sources: [d2data(), nm1(5346), hell1(3350)],
    },
  ],
  respecLevel: 37,
  respecAllocation: { strength: 40, dexterity: 65, vitality: 70, energy: 10 },
  respecNote:
    "The level 37 respec gives 185 stat points: 180 level-up points plus 5 from Lam Esen's Tome. Spend them as 40 Strength for 60 total, 65 Dexterity for 90 total, 10 Energy for 25 total and 70 Vitality for 90 total. MrLlamaSC calls it a stat fix for Sigon's 60 Strength and the 90 Dexterity bow step.",
  respecSources: [d2data(), nm1(5275), nm1(5331), nm1(5346), hell1(3379), guide(262), maxroll()],
  late: [
    {
      id: 'respec-37',
      fromLevel: 37,
      toLevel: 37,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Level 37 respec: allocate 40 Strength, 65 Dexterity, 10 Energy and 70 Vitality for 60 Strength, 90 Dexterity, 25 Energy and 90 Vitality totals.',
      derived: true,
      sources: [d2data(), nm1(5275), nm1(5331), nm1(5346), hell1(3379), guide(262), maxroll()],
    },
    {
      id: 'late-dex-38',
      fromLevel: 38,
      toLevel: 47,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Levels 38-47: 1 Dexterity and 4 Vitality each level, reaching 100 Dexterity at level 50 while keeping life up.',
      derived: true,
      sources: [d2data(), hell1(3379), maxroll()],
    },
    {
      id: 'late-vitality-48',
      fromLevel: 48,
      toLevel: 50,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 48-50: all five points into Vitality each level, bringing you to 60 Strength, 100 Dexterity, 25 Energy and 145 Vitality at level 50.',
      derived: true,
      sources: [d2data(), hell1(3379), maxroll()],
    },
    {
      id: 'late-dex-56',
      fromLevel: 51,
      toLevel: 52,
      allocation: { strength: 0, dexterity: 4, vitality: 1, energy: 0 },
      description:
        'Levels 51-52: 4 Dexterity and 1 Vitality each level toward the 119 Dexterity Blade Bow cap.',
      derived: true,
      sources: [d2data(), hell1(3379), nm1(7488)],
    },
    {
      id: 'late-dex-55',
      fromLevel: 53,
      toLevel: 55,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Levels 53-55: 3 Dexterity and 2 Vitality each level; 119 Dexterity opens at level 56.',
      derived: true,
      sources: [d2data(), hell1(3379), nm1(7488)],
    },
    {
      id: 'late-blade-ready',
      fromLevel: 56,
      toLevel: 56,
      allocation: { strength: 2, dexterity: 2, vitality: 1, energy: 0 },
      description:
        'Level 56: 62 Strength and 119 Dexterity hit the Blade Bow Dexterity cap (76 Strength / 119 Dexterity), with 25 Energy and 154 Vitality.',
      derived: true,
      sources: [d2data(), hell1(3379), nm1(7488)],
    },
    {
      id: 'late-strength-61',
      fromLevel: 57,
      toLevel: 61,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 57-61: all five points into Strength each level, reaching 77 Strength at 59 for Fortitude Dusk Shroud and pushing toward 94 Strength.',
      derived: true,
      sources: [d2data(), hell1(3379), hcHell(15004)],
    },
    {
      id: 'late-strength-62',
      fromLevel: 62,
      toLevel: 62,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description: 'Level 62: 3 Strength and 2 Vitality, keeping the 94 Strength target on track.',
      derived: true,
      sources: [d2data(), hell1(3379), hcHell(15004)],
    },
    {
      id: 'late-strength-63b',
      fromLevel: 63,
      toLevel: 63,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      description:
        'Level 63: 4 Strength finishes the 94 Strength target and 1 Vitality keeps life growing.',
      derived: true,
      sources: [d2data(), hell1(3379), hcHell(15004)],
    },
    {
      id: 'late-dex-energy-vit',
      fromLevel: 64,
      toLevel: 73,
      allocation: { strength: 0, dexterity: 1, vitality: 3, energy: 1 },
      description:
        'Levels 64-73: 1 Dexterity, 1 Energy and 3 Vitality each level, finishing the 20 allocated Energy and climbing toward 132 Dexterity.',
      derived: true,
      sources: [d2data(), hell1(3350), hell1(3379), maxroll()],
    },
    {
      id: 'late-dex-74',
      fromLevel: 74,
      toLevel: 74,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description: 'Level 74: 2 Dexterity and 3 Vitality toward the 132 Dexterity Diamond Bow cap.',
      derived: true,
      sources: [d2data(), hell1(3379), maxroll()],
    },
    {
      id: 'late-75',
      fromLevel: 75,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 1, vitality: 4, energy: 0 },
      description:
        'Level 75: 1 Dexterity and 4 Vitality finishes the plan at 94 Strength, 132 Dexterity, 35 Energy and 194 Vitality with 375 points allocated.',
      derived: true,
      sources: [d2data(), hell1(3379), maxroll()],
    },
  ],
  requirementReminder: [
    'Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy.',
    'Planned points are added on top of those base stats; at level 75 the character sheet reads 94 Strength, 132 Dexterity, 35 Energy and 194 Vitality.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). It is counted in Vitality at level 25 and carries into the level 37 respec.",
    'A bow is two-handed, so there is no shield and no block plan; BlockFactor 25 only matters on a swap sword-and-shield setup.',
    'Bow caps that drive Dexterity: Hunter\'s Bow 28, Composite Bow 35, Razor Bow 62, Double Bow 73, Blade Bow 119, Crusader Bow 121, Diamond Bow 132 and Windforce Hydra Bow 167.',
    'Strength caps that drive gear: Double Bow 58, Blade Bow 76, Diamond Bow 89, Crusader Bow 97, Grand Matron Bow 108, Hydra Bow 134 and Sigon\'s pair 60.',
    'Body armor bases: 2-socket Studded Leather 27 Strength, 3-socket Breast Plate 30 Strength, Mage Plate 55 Strength and level 25, Dusk Shroud 77 Strength and level 49.',
    'Helm and glove bases: Cap 0 Strength, Shako 50 Strength and level 43, Diadem 0 Strength and level 64, Winged Helm 115 Strength, Bramble Mitts 50 Strength and level 42.',
    'Belt and boot bases: Sash 0 Strength, Sharkskin Belt 20 Strength and level 25, Vampirefang Belt 50 Strength and level 51, Heavy Boots 18 Strength, Battle Boots 95 Strength and level 25, War Boots 125 Strength and level 25.',
    'Level 37 respec gives 60 Strength, 90 Dexterity, 25 Energy and 90 Vitality; the second free respec is optional if you want to shift Energy or Dexterity later.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
