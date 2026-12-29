import type { StatPlan } from '../types'
import { SOURCE, lamEsenSource, src } from './sources'

const guide = (at: number) => src(SOURCE.guide, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength scales throw damage at 75% per point, the same as Dexterity, because every throwing axe, knife and javelin base has 75% Strength and 75% Dexterity damage scaling. Put only enough Strength into gear: 60 for Sigon\'s Gage and Wrap, 96 for Lacerator\'s Winged Axe, 118 for Arreat\'s Face, 125 for Gore Rider, and 156 only for a Spirit Monarch swap; spare points go into Dexterity because it also adds attack rating.',
      sources: [guide(335), endgame(), rotwNormal(3400), hell2(3318), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity raises Double Throw damage because every throwing axe, knife and javelin base has 75% Strength and 75% Dexterity damage scaling, and it also adds attack rating. The level 22 target is 65 for Throwing Spear, 122 for Lacerator\'s Winged Axe, 142 for Warshrike\'s Winged Knife and 145 for a Winged Harpoon; the endgame guide suggests 200 to 300 stat points into Dexterity, and this plan reaches 200 total at level 75.',
      sources: [endgame(), guide(86), normal(120), rotwNormal(2304), rotwNormal(3384), rotwHell(14850), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 4 life per point, the best of any class, and Battle Orders multiplies that pool. You stand still while throwing, so life is your buffer; put every spare point here, and the Nightmare and Hell Lam Esen points go here too.',
      sources: [guide(378), guide(384), normal(99), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives only 1 mana per point and Double Throw costs 1 mana at every level. Insight\'s Meditation aura, mana per kill and mana leech cover the cost, so this plan spends no points in Energy.',
      sources: [guide(341), guide(347), guide(1341), normal(104), hell2(3305), d2data()],
    },
  ],
  early: [
    {
      id: 'early-dex-vit-one',
      fromLevel: 2,
      toLevel: 3,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Levels 2-3: put 3 points into Dexterity and 2 into Vitality each level. Dexterity adds attack rating and throw damage while Vitality gives 4 life per point.',
      derived: true,
      sources: [normal(269), rotwNormal(212), d2data()],
    },
    {
      id: 'early-dex-vit-two',
      fromLevel: 4,
      toLevel: 5,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description:
        'Levels 4-5: put 2 points into Dexterity and 3 into Vitality each level while you wait for Throwing Mastery and Double Swing at level 6.',
      derived: true,
      sources: [normal(351), d2data()],
    },
    {
      id: 'early-dex-vit-three',
      fromLevel: 6,
      toLevel: 8,
      allocation: { strength: 0, dexterity: 4, vitality: 1, energy: 0 },
      description:
        'Levels 6-8: put 4 points into Dexterity and 1 into Vitality each level; early Dexterity is good value for the attack rating boost and throw damage.',
      derived: true,
      sources: [normal(810), rotwNormal(2304), d2data()],
    },
    {
      id: 'early-dex-vit-four',
      fromLevel: 9,
      toLevel: 9,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Level 9: put 3 points into Dexterity and 2 into Vitality.',
      derived: true,
      sources: [normal(810), d2data()],
    },
    {
      id: 'early-dex-vit-five',
      fromLevel: 10,
      toLevel: 12,
      allocation: { strength: 0, dexterity: 4, vitality: 1, energy: 0 },
      description:
        'Levels 10-12: put 4 points into Dexterity and 1 into Vitality each level so Double Throw has attack rating and damage when it unlocks at 12.',
      derived: true,
      sources: [normal(810), d2data()],
    },
    {
      id: 'early-dex-vit-six',
      fromLevel: 13,
      toLevel: 13,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Level 13: put 3 points into Dexterity and 2 into Vitality.',
      derived: true,
      sources: [normal(2189), d2data()],
    },
    {
      id: 'early-strength-vit',
      fromLevel: 14,
      toLevel: 18,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Levels 14-18: put 3 points into Strength and 2 into Vitality each level. Strength scales throw damage at 75% per point like Dexterity and this early Strength covers armor and shield-free gear bases; later spare points go into Dexterity because it also adds attack rating.',
      derived: true,
      sources: [normal(1296), guide(335), d2data()],
    },
    {
      id: 'early-dex-str-vit-one',
      fromLevel: 19,
      toLevel: 20,
      allocation: { strength: 2, dexterity: 2, vitality: 1, energy: 0 },
      description:
        'Levels 19-20: put 2 points into Strength, 2 into Dexterity and 1 into Vitality each level to move toward the 65 Dexterity Throwing Spear target.',
      derived: true,
      sources: [rotwNormal(3384), d2data()],
    },
    {
      id: 'early-dex-str-vit-two',
      fromLevel: 21,
      toLevel: 21,
      allocation: { strength: 2, dexterity: 1, vitality: 2, energy: 0 },
      description:
        'Level 21: put 2 points into Strength, 1 into Dexterity and 2 into Vitality. This reaches 65 total Dexterity for Throwing Spear.',
      derived: true,
      sources: [rotwNormal(3116), d2data()],
    },
    {
      id: 'early-str-vit',
      fromLevel: 22,
      toLevel: 23,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      description:
        'Levels 22-23: put 2 points into Strength and 3 into Vitality each level while you look for Throwing Spears and War Javelins.',
      derived: true,
      sources: [normal(2189), d2data()],
    },
    {
      id: 'early-strength-sigon',
      fromLevel: 24,
      toLevel: 24,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 24: put all 5 points into Strength to reach 60 total Strength for Sigon\'s Gage and Sigon\'s Wrap.',
      derived: true,
      sources: [hell2(3241), d2data()],
    },
    {
      id: 'early-vitality-tome-level',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 25: put all 5 level-up points into Vitality for 4 life per point before the Act 5 push.',
      sources: [normal(99), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Level 25: Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they are included in the level 30 respec.",
      derived: true,
      sources: [lamEsenSource(), normal(10409)],
    },
    {
      id: 'early-vitality-two',
      fromLevel: 26,
      toLevel: 27,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 26-27: put all 5 points into Vitality each level for 4 life per point.',
      sources: [normal(99), d2data()],
    },
    {
      id: 'early-dex-two',
      fromLevel: 28,
      toLevel: 29,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 28-29: put all 5 points into Dexterity each level for attack rating and throw damage before the level 30 respec.',
      derived: true,
      sources: [rotwNormal(2304), d2data()],
    },
  ],
  respecLevel: 30,
  respecAllocation: { strength: 20, dexterity: 50, vitality: 80, energy: 0 },
  respecNote:
    "The level 30 respec reallocates 150 stat points: 145 level-up points from levels 2 to 30 plus the 5 from Normal Lam Esen's Tome, which goes into Vitality. Put 20 into Strength for 50 total, 50 into Dexterity for 70 total and 80 into Vitality for 105 total with Energy at base 10. The playthrough runs 70 Dexterity, 50 Strength and the rest Vitality; respec after the Tome so those 5 points stay in Vitality. The 10 Nightmare and Hell Lam Esen points (5 per difficulty) belong on the Endgame page and go into Vitality.",
  respecSources: [
    nightmare1(1403),
    nightmare1(1492),
    nightmare1(1500),
    normal(10409),
    guide(335),
    endgame(),
    d2data(),
  ],
  late: [
    {
      id: 'late-respec-level',
      fromLevel: 30,
      toLevel: 30,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 30: use Akara\'s free respec to reallocate all 150 points into 50 Strength, 70 Dexterity, 105 Vitality and 10 Energy, including the 5 Normal Lam Esen points in Vitality.',
      derived: true,
      sources: [nightmare1(1492), nightmare1(1500), lamEsenSource(), d2data()],
    },
    {
      id: 'late-balanced-one',
      fromLevel: 31,
      toLevel: 40,
      allocation: { strength: 1, dexterity: 3, vitality: 1, energy: 0 },
      description:
        'Levels 31-40: put 1 point into Strength, 3 into Dexterity and 1 into Vitality each level. Dexterity is your damage stat because throwing bases scale 75% with it.',
      derived: true,
      sources: [endgame(), rotwNormal(2304), d2data()],
    },
    {
      id: 'late-strength-dex-one',
      fromLevel: 41,
      toLevel: 50,
      allocation: { strength: 2, dexterity: 3, vitality: 0, energy: 0 },
      description:
        'Levels 41-50: put 2 points into Strength and 3 into Dexterity each level toward the 118 Strength Arreat\'s Face target and the elite throwing weapon Dexterity gates.',
      derived: true,
      sources: [endgame(), rotwHell(34), d2data()],
    },
    {
      id: 'late-strength-dex-two',
      fromLevel: 51,
      toLevel: 55,
      allocation: { strength: 3, dexterity: 2, vitality: 0, energy: 0 },
      description:
        'Levels 51-55: put 3 points into Strength and 2 into Dexterity each level for heavy armor and elite throwing bases.',
      derived: true,
      sources: [endgame(), d2data()],
    },
    {
      id: 'late-strength-dex-three',
      fromLevel: 56,
      toLevel: 60,
      allocation: { strength: 2, dexterity: 3, vitality: 0, energy: 0 },
      description:
        'Levels 56-60: put 2 points into Strength and 3 into Dexterity each level; Strength covers Arreat\'s Face and Dexterity covers Lacerator and Warshrike bases.',
      derived: true,
      sources: [hell1(3378), hell2(3318), d2data()],
    },
    {
      id: 'late-strength-dex-four',
      fromLevel: 61,
      toLevel: 70,
      allocation: { strength: 2, dexterity: 3, vitality: 0, energy: 0 },
      description:
        'Levels 61-70: put 2 points into Strength and 3 into Dexterity each level to reach 125 Strength for Gore Rider and push Dexterity toward 200.',
      derived: true,
      sources: [hell2(16530), guide(335), d2data()],
    },
    {
      id: 'late-dex-vit',
      fromLevel: 71,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 3, vitality: 2, energy: 0 },
      description:
        'Levels 71-75: put 3 points into Dexterity and 2 into Vitality each level, ending at 125 Strength, 200 Dexterity, 125 Vitality and 10 Energy with 375 allocated points.',
      derived: true,
      sources: [endgame(), d2data()],
    },
  ],
  requirementReminder: [
    'Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). They are included at level 25 and carried into the level 30 respec; the 10 Nightmare and Hell Lam Esen points (5 per difficulty) belong on the Endgame page and go into Vitality.",
    'Strength scales throw damage at 75% per point, the same as Dexterity, because every throwing axe, knife and javelin base has 75% Strength and 75% Dexterity scaling. Dexterity also adds attack rating, so put only enough points into Strength for gear and spare points into Dexterity.',
    'Vitality gives 4 life per point, the highest of any class, and Battle Orders multiplies it. Energy gives 1 mana per point and Double Throw costs 1 mana, so Energy gets no points.',
    'Level 30 respec totals with base stats and Normal Lam Esen: 50 Strength, 70 Dexterity, 105 Vitality and 10 Energy with 150 stat points spent.',
    'Level 75 totals with 375 allocated points: 125 Strength, 200 Dexterity, 125 Vitality and 10 Energy. The endgame guide suggests 200 to 300 stat points into Dexterity, which is 220 to 320 total with the base 20; move spare points from Vitality into Dexterity for more Double Throw damage.',
    'Key throwing bases: Throwing Spear 65 Dex; War Javelin 25 Str / 25 Dex level 18; Francisca 25 Str / 80 Dex level 22; Hurlbat 25 Str / 106 Dex level 25; Harpoon 25 Str / 118 Dex level 25; War Dart 25 Str / 97 Dex level 25; Flying Axe 88 Str / 108 Dex level 42; Winged Axe 96 Str / 122 Dex level 60; Winged Knife 45 Str / 142 Dex level 57; Winged Harpoon 76 Str / 145 Dex level 65; Balrog Spear 127 Str / 95 Dex level 53; Ghost Glaive 89 Str / 137 Dex level 59; Stygian Pilum 118 Str / 112 Dex level 46; Hyperion Javelin 98 Str / 123 Dex level 40.',
    'Helm and armor gates: Arreat\'s Face Slayer Guard 118 Str level 42; Guillaume\'s Face Winged Helm 115 Str level 34; Harlequin Crest Shako 50 Str level 62; Crown of Ages Corona 174 Str level 82; Vampire Gaze Grim Helm 58 Str level 41; Crown of Thieves Grand Crown 103 Str level 49; Shaftstop Mesh Armor 92 Str level 38; Duriel\'s Shell Cuirass 65 Str level 41; Skullder\'s Ire Russet Armor 97 Str level 42; Guardian Angel Templar Coat 118 Str level 45; Skin of the Vipermagi Serpentskin Armor 43 Str level 29; Spirit Monarch 156 Str level 54.',
    'Gloves, boots and belts: Sigon\'s Gage Gauntlets 60 Str level 6; Sigon\'s Wrap Plated Belt 60 Str level 6; Bloodfist Heavy Gloves 0 Str level 9; Laying of Hands Bramble Mitts 50 Str level 63; Immortal King\'s Forge War Gauntlets 110 Str level 30; Trang-Oul\'s Claws Heavy Bracers 58 Str level 45; Gore Rider War Boots 125 Str level 47; War Traveler Battle Boots 95 Str level 42; Goblin Toe Light Plated Boots 50 Str level 22; Razortail Sharkskin Belt 20 Str level 32; String of Ears Demonhide Sash 20 Str level 29; Verdungo\'s Hearty Cord Mithril Coil 106 Str level 63; Thundergod\'s Vigor War Belt 110 Str level 47; Nosferatu\'s Coil Vampirefang Belt 50 Str level 51; Gheed\'s Wager Troll Belt 151 Str level 71.',
    'Runeword bases: 2-socket body armor Quilted 12 Str to Ring Mail 36 Str; 3-socket body armor Breast Plate 30 Str to Mage Plate 55 Str level 25; 4-socket body armor Dusk Shroud 77 Str level 49 to Archon Plate 103 Str level 63; 2-socket helms Cap 0 Str to Full Helm 41 Str; 3-socket helms Mask 23 Str to Winged Helm 115 Str level 25; Destroyer Helm 151 Str level 54 for Coven; Phase Blade 25 Str / 136 Dex level 54 for Hustle on swap; Bill 95 Str level 25 for Insight; Thresher 152 Str / 118 Dex level 53 for Obedience or Pride.',
    'This softcore plan carries two throwing weapons and no shield, so there is no block target. The Hell respec and Stormshield block swap are Hardcore-only options.',
  ],
}
