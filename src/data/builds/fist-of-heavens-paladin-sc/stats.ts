import type { StatPlan } from '../types'
import { SOURCE, lamEsenSource, src } from './sources'

const mpE = () => src(SOURCE.maxrollEndgame)
const d2data = () => src(SOURCE.d2data)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const rbFoh = () => src(SOURCE.rbFoh)
const rbHolyBolt = () => src(SOURCE.rbHolyBolt)
const rbHolyShield = () => src(SOURCE.rbHolyShield)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear base requirements; Fist of the Heavens and Holy Bolt damage comes from skill level and synergies. This plan puts 22 points into Strength for 47 total, enough for a Crystal Sword Spirit and most leveling gear, and endgame bases need 86 for Sacred Targe, 89 for Herald of Zakarum, 103 for Divine Scepter or Archon Plate and 125 for Mighty Scepter.',
      sources: [hcNm(9272), hcNm(9274), scHell(98), mpE(), rbFoh(), rbHolyBolt(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks a few weapon bases and is how you reach 75% Chance to Block with Holy Shield on, but it never scales your damage. Block drops a little every level, so check the character screen with Holy Shield active and add Dexterity when it falls; this plan puts 95 points into Dexterity for 115 total at level 75, and endgame weapon bases need 35 for Flail, 65 for Mighty Scepter, 70 for Caduceus and 75 for Bone Knife.',
      sources: [hcNm(5724), hcNm(9281), hcHell(8711), hcHell(8720), mpE(), rbHolyShield(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality is your life pool at 3 life per point plus 2 life per level and takes every spare point after gear and block. This plan puts 258 points into Vitality for 283 total at level 75, including the 5 Normal Lam Esen points, and the 10 Nightmare and Hell Lam Esen points also go here.',
      sources: [hcNm(9294), hcNormal(65), mpE(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy only raises your mana pool. This plan puts 5 points into Energy at level 12 and refunds them at the level 50 respec, so Energy returns to base 15. Later mana comes from Spirit at 89-112 mana, Lore and the mercenary Insight Meditation aura.',
      sources: [hcNormal(492), hcNm(3585), hcNm(9296), scNormal(10490), mpE(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 5,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 2-5: put all five points into Vitality each level for 3 life per point.',
      sources: [hcNormal(749), hcNormal(3931), d2data()],
    },
    {
      id: 'early-vitality-six-eleven',
      fromLevel: 6,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 6-11: keep putting all five points into Vitality each level while Holy Bolt levels.',
      sources: [hcNormal(749), hcNormal(3931), d2data()],
    },
    {
      id: 'early-energy-twelve',
      fromLevel: 12,
      toLevel: 12,
      allocation: { strength: 0, dexterity: 0, vitality: 0, energy: 5 },
      description:
        'Level 12: put five points into Energy for a bigger mana pool while Holy Bolt and Charge come online. These points refund at the level 50 respec.',
      derived: true,
      sources: [hcNormal(492), hcNm(3585), d2data()],
    },
    {
      id: 'early-vitality-thirteen-twenty',
      fromLevel: 13,
      toLevel: 20,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 13-20: put all five points into Vitality each level.',
      sources: [hcNormal(749), hcNormal(3931), d2data()],
    },
    {
      id: 'early-strength-twentyone-twentythree',
      fromLevel: 21,
      toLevel: 23,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 21-23: put all five points into Strength each level toward 43 Strength for a Crystal Sword Spirit base.',
      derived: true,
      sources: [hcNm(132), d2data()],
    },
    {
      id: 'early-strength-twentyfour',
      fromLevel: 24,
      toLevel: 24,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 24: put three points into Strength and two into Vitality to reach 43 Strength for a Crystal Sword before level 25.',
      derived: true,
      sources: [hcNm(132), d2data()],
    },
    {
      id: 'early-vitality-twentyfive',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Level 25: put all five level-up points into Vitality.',
      sources: [hcNm(132), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put those 5 points into Vitality.",
      derived: true,
      sources: [lamEsenSource()],
    },
    {
      id: 'early-vitality-twentysix-thirtythree',
      fromLevel: 26,
      toLevel: 33,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 26-33: put all five points into Vitality each level; Strength 43 covers a Crystal Sword Spirit and most gear.',
      sources: [hcNormal(6561), hcNormal(6826), hcNm(132), d2data()],
    },
    {
      id: 'early-strength-thirtyfour',
      fromLevel: 34,
      toLevel: 34,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      description:
        'Level 34: put four points into Strength and one into Vitality to reach 47 Strength, the hardcore run reference for gear at the end of Nightmare.',
      derived: true,
      sources: [hcNm(9274), d2data()],
    },
    {
      id: 'early-vitality-thirtyfive-fortynine',
      fromLevel: 35,
      toLevel: 49,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 35-49: put all five points into Vitality each level. Move points out only if a heavier gear base needs more Strength or Dexterity.',
      sources: [hcNormal(749), hcNm(9274), d2data()],
    },
  ],
  respecLevel: 50,
  respecAllocation: { strength: 22, dexterity: 5, vitality: 223, energy: 0 },
  respecNote:
    "The level 50 respec reallocates 250 points: 245 level-up points plus 5 from Normal Lam Esen's Tome. Put 22 into Strength for 47 total and 5 into Dexterity as a block start, refund the 5 Energy points to base 15, and put the remaining 223 into Vitality. Check block with Holy Shield on and add more Dexterity as block decays.",
  respecSources: [
    hcNm(3582),
    hcNm(3585),
    hcNm(3596),
    hcNm(3613),
    scNormal(10288),
    lamEsenSource(),
    mpE(),
    d2data(),
  ],
  late: [
    {
      id: 'late-respec-level',
      fromLevel: 50,
      toLevel: 50,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 50: use Akara\'s free respec in Nightmare Act 3 to reallocate all 250 points.',
      derived: true,
      sources: [hcNm(3582), hcNm(3596), d2data()],
    },
    {
      id: 'late-dexterity-block',
      fromLevel: 51,
      toLevel: 67,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 51-67: put all five points into Dexterity each level to reach 110 Dexterity and about 65% block with Holy Shield 1, the hardcore run reference at level 67.',
      derived: true,
      sources: [hcNm(9281), hcHell(8711), d2data()],
    },
    {
      id: 'late-dexterity-topup',
      fromLevel: 68,
      toLevel: 68,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Level 68: put five points into Dexterity for 115 total, about 75% Chance to Block with Holy Shield active.',
      derived: true,
      sources: [mpE(), hcNm(5724), d2data()],
    },
    {
      id: 'late-vitality-finish',
      fromLevel: 69,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 69-75: put all five points into Vitality each level. At level 75 you have 375 points with 22 Strength, 95 Dexterity and 258 Vitality before gear.',
      derived: true,
      sources: [hcNm(9294), mpE(), d2data()],
    },
  ],
  requirementReminder: [
    'Paladin base stats: 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points, put into Vitality at level 25. Nightmare and Hell add 10 more on the Endgame page, 5 per difficulty, also into Vitality.",
    'Strength only unlocks gear. The plan reaches 43 Strength for a Crystal Sword and 47 Strength for most gear; Broad Sword needs 48 and Long Sword 55 Strength and 39 Dexterity.',
    'Endgame Strength targets: 86 for Spirit Sacred Targe, 89 for Herald of Zakarum, 103 for Hand of Blessed Light or Archon Plate Enigma and 125 for Mighty Scepter. Paladin shields beat a 156 Strength Monarch.',
    'Paladin shield bases: Targe 16 Str / level 3, Rondache 26 / 6, Heraldic 40 / 12, Aerin 50 / 15, Crown 65 / 18, Akaran Targe 44 / 26, Akaran Rondache 59 / 30, Protector Shield 69 / 34, Gilded Shield 89 / 38, Royal Shield 114 / 41, Sacred Targe 86 / 47, Sacred Rondache 109 / 52, Zakarum Shield 142 / 61 and Vortex Shield 148 / 66.',
    'Dexterity gear requirements: Flail 41 Strength and 35 Dexterity, Bone Knife 38 Strength and 75 Dexterity, Caduceus 97 Strength and 70 Dexterity, Mighty Scepter 125 Strength and 65 Dexterity.',
    'Reach 75% Chance to Block with a shield equipped and Holy Shield active. Block drops slightly every level, so check the character screen and add Dexterity when it falls.',
    'Body armor bases: 2-socket Quilted 12 / Leather 15 / Hard Leather 20 / Breast Plate 30 Str, 3-socket Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str, 4-socket Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str.',
    'Energy returns to base 15 at the level 50 respec. Spirit at 89-112 mana, Lore and the mercenary Insight Meditation aura cover mana after that.',
    'Check every gear requirement after a gear or shield change, and use the Endgame page for the final stat targets.',
  ],
}
