import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear. Charged Strike and Lightning Fury have no Attack Rating check, so Strength does not add damage; stop at 47 for a Kite Shield, 45 to 60 for shopped belts and boots, and 156 only if you use a Monarch.',
      sources: [leveling(), endgame(), guide(360), guide(424), guide(608), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks javelin bases: Maiden Javelin needs 47, Ceremonial Javelin 109 for Titan\'s Revenge and Matriarchal Javelin 151 for Thunderstroke. It adds no meaningful damage; Maxroll tops it up for 50% block after the respec, which is optional in softcore, so take points from Vitality only for your target base or block.',
      sources: [leveling(), endgame(), guide(424), guide(453), nightmare(186), normal(9590), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is the default home for every spare point. Take points out only for the Strength or Dexterity your gear needs, because the build stays safe by throwing from range and kiting packs.',
      sources: [leveling(), normal(408), guide(294), guide(608), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives 1.5 mana per point. Maxroll spends 15 points in Energy at levels 14 to 16 for early Exploding Arrow mana while MrLlamaSC spends none; the respec removes it, so the endgame plan has base 15 Energy and uses potions and Insight.',
      sources: [leveling(), guide(413), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-11: put all five points into Vitality each level for 3 life per point. Starting javelins and the early gear targets need no extra Strength or Dexterity yet.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-dexterity-strength',
      fromLevel: 12,
      toLevel: 12,
      allocation: { strength: 2, dexterity: 3, vitality: 0, energy: 0 },
      description:
        'Level 12: put three points into Dexterity and two into Strength as Maxroll does, starting the climb toward Maiden Javelin and shield bases.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength',
      fromLevel: 13,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 13: put all five points into Strength as Maxroll does, bringing Strength to 27. Strength only unlocks gear and does not raise Lightning Fury or Charged Strike damage.',
      sources: [leveling(), guide(360), guide(424)],
    },
    {
      id: 'early-energy',
      fromLevel: 14,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 0, vitality: 0, energy: 5 },
      description:
        'Levels 14-16: put all five points into Energy each level for 1.5 mana per point. Maxroll does this to support Exploding Arrow mana and the level 38 respec refunds it; skip it and keep Vitality if you prefer, as MrLlamaSC does.',
      sources: [leveling(), guide(413), d2data()],
    },
    {
      id: 'early-vitality-mid',
      fromLevel: 17,
      toLevel: 26,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 17-26: put all five points into Vitality each level for 3 life per point. No gear base in this stretch needs new Strength or Dexterity.',
      sources: [leveling()],
    },
    {
      id: 'early-lam-esen',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality for life; they carry into the level 38 respec.",
      derived: true,
      sources: [normal(6618), leveling()],
    },
    {
      id: 'early-vitality-late',
      fromLevel: 27,
      toLevel: 38,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 27-38: put all five points into Vitality each level for 3 life per point until the level 38 respec.',
      sources: [leveling()],
    },
  ],
  respecLevel: 38,
  respecAllocation: { strength: 27, dexterity: 22, vitality: 141, energy: 0 },
  respecNote:
    "The level 38 respec gives 190 stat points: 185 level-up points plus 5 from Lam Esen's Tome, spent as 27 Strength for 47 total, 22 Dexterity for 47 total and 141 Vitality for 161 total, with Energy back to base 15. Maxroll also tops up Dexterity for 50% block, while the softcore playthrough keeps 47 Strength and 47 Dexterity for Kite Shield and Maiden Javelin and skips block.",
  respecSources: [
    leveling(),
    nightmare(186),
    normal(9590),
    normal(6618),
    guide(453),
    guide(608),
    d2data(),
  ],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 38,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Levels 39-75: put all five points into Vitality each level for 3 life per point. Move points from Vitality only when you equip a base that needs more Strength or Dexterity, such as Titan's Revenge at 109 Dexterity or Thunderstroke at 107 Strength and 151 Dexterity; Maxroll instead tops up Dexterity each level for 50% block, which is optional in softcore.",
      derived: true,
      sources: [leveling(), endgame(), nightmare(186), hell(17), guide(608), d2data()],
    },
  ],
  requirementReminder: [
    'Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) and is counted at level 25; the Nightmare and Hell copies give 5 each later, put them in Vitality.",
    'Strength and Dexterity do not raise Lightning Fury or Charged Strike damage; neither skill has an Attack Rating check, so stats only unlock gear and Dexterity also raises block chance.',
    'Javelin bases are Dexterity-gated: Maiden Javelin 33 Strength / 47 Dexterity / level 17, Ceremonial Javelin 25 Strength / 109 Dexterity / level 26 (Titan\'s Revenge level 42), Matriarchal Javelin 107 Strength / 151 Dexterity / level 48 (Thunderstroke level 69).',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34 Strength, Kite Shield 47 Strength, Round Shield 53 Strength and level 25, Grim Shield 58 Strength and level 25, Troll Nest 106 Strength and level 57, Monarch 156 Strength and level 54.',
    'Body armor bases: 2-socket Studded Leather 27 Strength, Breast Plate 30 Strength, Mage Plate 55 Strength and level 25, Dusk Shroud 77 Strength and level 49, Archon Plate 103 Strength and level 63.',
    'Helm bases: Cap 0 Strength, War Hat 20 Strength and level 22, Shako 50 Strength and level 43, Diadem 0 Strength and level 64.',
    'Belt bases: Belt 25 Strength, Heavy Belt 45 Strength, Sharkskin Belt 20 Strength and level 25 (Razortail level 32), Mesh Belt 58 Strength and level 25, War Belt 110 Strength and level 25 (Thundergod\'s Vigor level 47), Spiderweb Sash 50 Strength and level 46 (Arachnid Mesh level 80).',
    'Boot bases: Heavy Boots 18 Strength, Chain Boots 30 Strength, Sharkskin Boots 47 Strength and level 25, Mesh Boots 65 Strength and level 25, Battle Boots 95 Strength and level 25.',
    'Glove bases: Heavy Gloves 0 Strength, Light Gauntlets 45 Strength (Magefist level 23), Bramble Mitts 50 Strength and level 42.',
    'Level 38 respec gives 47 Strength and 47 Dexterity for Kite Shield and Maiden Javelin; Titan\'s Revenge at level 42 needs 109 Dexterity, which is 62 points moved from Vitality if you switch at 42.',
    'Block is optional in softcore: Maxroll tops up Dexterity every level for 50% block, while the playthrough keeps only gear requirements and puts the rest into Vitality.',
    'Energy gets no points after the respec; base 15 plus gear, mana potions and Insight is enough.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
