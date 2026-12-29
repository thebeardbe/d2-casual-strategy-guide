import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = () => src(SOURCE.maxrollSummoner)
const planner = () => src(SOURCE.maxrollPlanner)
const abyss = () => src(SOURCE.maxrollAbyssLeveling)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises demon damage; all damage comes from skill ranks and +skills. This plan puts 32 points into Strength for 47 total with the Normal Lam Esen points, enough for a Crystal Sword (43) and Kite Shield (47), while a Broad Sword needs 48 and late Books need 82 to 95.',
      sources: [maxroll(), planner(), normal(ts(25, 38)), normal(ts(196, 39)), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity is gear and block only, never demon damage. Base 20 covers every Softcore item in this plan because all armor, Crystal Sword, Broad Sword and Books have no Dexterity requirement; 39 Dexterity is only needed for a Long Sword, 45 for a Kriss and 75 for a Wizardspike.',
      sources: [maxroll(), planner(), nightmare(ts(51, 33)), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your main defense while demons, Sigil Lethargy and Blood Oath keep danger away. Put every spare point here: 343 allocated points at level 75 for 368 total Vitality, and the 10 Nightmare and Hell Lam Esen points go here too for 378.',
      sources: [maxroll(), planner(), normal(ts(0, 51)), hell(ts(0, 0)), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 20 Energy is enough because no leveling source puts points into Energy. Mana comes from potions early and the mercenary Insight later, plus Spirit once it is made.',
      sources: [nightmare(ts(4, 9)), normal(ts(28, 3)), hell(ts(55, 46)), maxroll(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-opener',
      fromLevel: 2,
      toLevel: 9,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-9: put all five points into Vitality each level for 3 life per point while Summon Goatman does the work.',
      sources: [maxroll(), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 10,
      toLevel: 11,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 10-11: put all five points into Strength each level for 25 total Strength to wear a 12-slot belt; Strength does not raise demon damage.',
      sources: [normal(ts(25, 38)), normal(ts(49, 33)), d2data()],
    },
    {
      id: 'early-vitality-act2',
      fromLevel: 12,
      toLevel: 24,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 12-24: put all five points into Vitality each level for 3 life per point; no Strength or Dexterity is needed for this stretch.',
      sources: [maxroll(), d2data()],
    },
    {
      id: 'early-strength-gear',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 25: put all five level-up points into Strength, working toward 47 total for a Crystal Sword and Kite Shield; Strength only unlocks gear.',
      derived: true,
      sources: [normal(ts(196, 39)), d2data()],
    },
    {
      id: 'early-lam-esen-strength',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Strength, as Maxroll's leveling route does, to reach 47 total Strength for a Crystal Sword and Kite Shield.",
      derived: true,
      sources: [abyss(), d2data()],
    },
    {
      id: 'early-strength-gear-two',
      fromLevel: 26,
      toLevel: 27,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 26-27: put all five points into Strength each level toward 47 total Strength for a Crystal Sword and Kite Shield.',
      derived: true,
      sources: [normal(ts(196, 39)), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 28,
      toLevel: 28,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      description:
        'Level 28: put two points into Strength and three into Vitality, finishing 32 allocated Strength for 47 total and sending the rest to life. Move one more point from Vitality only if you use a 48 Strength Broad Sword.',
      derived: true,
      sources: [normal(ts(196, 39)), d2data()],
    },
    {
      id: 'early-vitality-rest',
      fromLevel: 29,
      toLevel: 74,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 29-74: put all five points into Vitality each level for 3 life per point. At level 74 you have 370 points spent, including the 5 Normal Lam Esen points, before the level 75 respec page.',
      sources: [maxroll(), normal(ts(183, 50)), hell(ts(0, 0)), d2data()],
    },
  ],
  respecLevel: 75,
  respecAllocation: { strength: 32, dexterity: 0, vitality: 343, energy: 0 },
  respecNote:
    "The level 75 page reallocates 375 stat points: 370 level-up points plus the 5 from Normal Lam Esen's Tome at level 25. Put 32 into Strength for 47 total, 0 into Dexterity, 0 into Energy and the remaining 343 into Vitality for 368 total Vitality and 3 life per point. No respec is needed on the Demon leveling route because this is the same split you reach by spending as you go. A Broad Sword needs 48 Strength, so move one point from Vitality, and the 82 to 95 Strength Books rely on Enigma, charms or a few moved points later. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) belong on the Endgame page and go into Vitality for 378 total.",
  respecSources: [maxroll(), planner(), normal(ts(25, 38)), normal(ts(196, 39)), abyss(), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 75,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 75: five level-up points go into Vitality for 3 life each. Nightmare and Hell Lam Esen Tome adds 10 more points later and they go into Vitality too; move points only if a gear base needs more Strength or Dexterity.',
      sources: [maxroll(), planner(), d2data()],
    },
  ],
  requirementReminder: [
    'Warlock base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats. At level 75 the plan spends 375 points: 32 Strength, 0 Dexterity, 343 Vitality and 0 Energy, for character stats of 47 Strength, 20 Dexterity, 368 Vitality and 20 Energy before gear.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Strength at level 25. Nightmare and Hell Lam Esen's Tome add 10 more points for the Endgame page, put them into Vitality.",
    'Strength and Dexterity never raise demon damage; Strength unlocks gear and Dexterity handles gear and block only. Warlock Vitality gives 3 life per point, so every spare point goes here.',
    'Levels 10-11 reach 25 Strength for a 12-slot belt; levels 25-28 reach 47 Strength for a Crystal Sword (43) and Kite Shield (47); a Broad Sword needs 48 Strength, one more point from Vitality.',
    'Sword bases: Dagger has no Strength or Dexterity requirement; Kriss 45 Dexterity; Crystal Sword 43 Strength; Broad Sword 48 Strength; Long Sword 55 Strength and 39 Dexterity.',
    'Shield bases: Large Shield 34 Strength and block 12, Kite Shield 47 Strength and block 8; a 4-socket Monarch for a Spirit swap needs 156 Strength and level 54.',
    'Book bases: Old Book 12 Strength / level 3, Tome 14 / level 6, Codex 18 / level 12, Compendium 20 / level 15, Grimoire 25 / level 18, Burnt Text 38 / level 24, Dark Tome 41 / level 29, Possessed Compendium 50 / level 36, Possessed Grimoire 58 / level 40, Forgotten Volume 77 / level 44, Occult Tome 82 / level 49, Occult Codex 91 / level 50, Blasphemous Compendium 95 / level 60, Blasphemous Grimoire 106 / level 65. All Books cap at 2 sockets.',
    'Body armor bases: 2-socket Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength and level 25; 4-socket Archon Plate 103 Strength and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Full Helm 41, Crown 55, Great Helm 63, Winged Helm 115 Strength and level 25, Shako 50 Strength and level 43, Death Mask 55 Strength and level 25, Demonhead 102 Strength and level 55, Corona 174 Strength and level 66, Diadem 0 Strength and level 64.',
    'Gloves, belts and boots: Heavy Gloves 0 Strength, Demonhide Gloves 20 Strength and level 21, Light Gauntlets 45 (Magefist), Heavy Bracers 58 Strength and level 25 (Trang-Oul\'s Claws); Belt 25, Heavy Belt 45 (Goldwrap), Sharkskin Belt 20 Strength and level 25, Troll Belt 151 Strength and level 62 (Gheed\'s Wager), Spiderweb Sash 50 Strength and level 46 (Arachnid Mesh); Heavy Boots 18, Sharkskin Boots 47 Strength and level 25 (Waterwalk), Mesh Boots 65 Strength and level 25 (Silkweave), Battle Boots 95 Strength and level 25 (War Traveler, Aldur\'s Advance), Scarabshell Boots 91 Strength and level 49 (Sandstorm Trek), Mirrored Boots 163 Strength and level 60 (Wraithstep).',
    'Key unique and set requirements: Peasant Crown 20 Strength / level 28, Tarnhelm 15 / level 15, Harlequin Crest 50 / level 62, Horazon\'s Countenance 102 / level 62, Crown of Ages 174 / level 82, Skin of the Vipermagi 43 / level 29, Skullder\'s Ire 97 / level 42, Que-Hegan\'s Wisdom 55 / level 51, Tal Rasha\'s Guardianship 208 / level 71, Lidless Wall 58 / level 41, Chance Guards 25 / level 15, Horazon\'s Hold 20 / level 48, Entropy Locket level 54, Mara\'s Kaleidoscope level 67, Sling and Opalvein level 50, Gheed\'s Fortune level 62, Hellfire Torch level 75, Annihilus level 70, Bone Break level 75, Ars Tor\'Baalos 95 Strength / level 73, Ars Dul\'Mephistos 82 Strength / level 78, Measured Wrath 38 Strength / level 52.',
    'Mercenary gear needs are on the mercenary: Scythe 41 Strength and 41 Dexterity; Partizan 113 Strength and 67 Dexterity at level 23; Giant Thresher 188 Strength and 140 Dexterity at level 66; Cryptic Axe 165 Strength and 103 Dexterity at level 59; Demonhead 102 Strength at level 55; Archon Plate 103 Strength at level 63.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
