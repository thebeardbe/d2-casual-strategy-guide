import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollLightningStrike)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const ubersPrep2 = (at: number) => src(SOURCE.ubersPrep2, at)
const javazon2025Normal = (at: number) => src(SOURCE.javazon2025Normal, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: "Strength only unlocks gear. Charged Strike's bolts always release and Lightning Strike needs no Attack Rating check, so Strength does not add damage; stop at 47 for a Kite Shield, 60 for shopped gear, and 77 to 156 only if you commit to Dusk Shroud, War Belt or a Monarch.",
      sources: [leveling(), endgame(), guide(392), guide(418), guide(608), nightmare(1102), d2data()],
    },
    {
      stat: 'Dexterity',
      why: "Dexterity gates javelin and spear bases: Maiden Javelin needs 47, Ceremonial Javelin 109 for Titan's Revenge, Matriarchal Spear 142 for Infinity and Matriarchal Javelin 151 for Thunderstroke. It also raises block if you use a shield, but the lightning skills do not need Attack Rating for damage; Maxroll's Starter variant tops up for 75% block while the softcore playthrough keeps gear-only Dexterity.",
      sources: [leveling(), endgame(), guide(453), nightmare(1102), ubersPrep2(146), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is the default home for every spare point. Take points out only for the Strength or Dexterity your gear needs, because the build stays safe by throwing from range and kiting packs.',
      sources: [leveling(), normal(193), guide(294), guide(608), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives 1.5 mana per point. Maxroll spends 15 points in Energy at levels 14 to 16 for Exploding Arrow mana while MrLlamaSC spends none; the level 38 respec refunds it, so the endgame plan has base 15 Energy and uses potions, mana per kill and Insight.',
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
        'Level 13: put all five points into Strength as Maxroll does, bringing Strength to 27. Strength only unlocks gear and does not raise Charged Strike or Lightning Strike damage.',
      sources: [leveling(), guide(392), guide(418)],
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
      sources: [javazon2025Normal(6618), leveling()],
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
    "The level 38 respec gives 190 stat points: 185 level-up points plus 5 from Lam Esen's Tome, spent as 27 Strength for 47 total, 22 Dexterity for 47 total and 141 Vitality for 161 total, with Energy back to base 15. The 2023 playthrough's Nightmare respec instead goes to 60 Strength with a little Dexterity and the rest Vitality, and its Ubers-prep respec lands on 81 displayed Strength and 47 Dexterity.",
  respecSources: [
    leveling(),
    nightmare(1102),
    normal(13420),
    ubersPrep2(80),
    ubersPrep2(146),
    javazon2025Normal(6618),
    guide(392),
    guide(453),
    guide(608),
    d2data(),
  ],
  late: [
    {
      id: 'late-respec-38',
      fromLevel: 38,
      toLevel: 38,
      allocation: { strength: 27, dexterity: 22, vitality: 141, energy: 0 },
      description:
        'Level 38 respec: reallocate all 190 points to 47 Strength, 47 Dexterity, 161 Vitality and base 15 Energy for Kite Shield and Maiden Javelin.',
      derived: true,
      sources: [leveling(), nightmare(1102), ubersPrep2(80), ubersPrep2(146), javazon2025Normal(6618), d2data()],
    },
    {
      id: 'late-strength',
      fromLevel: 39,
      toLevel: 40,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 39-40: put all five points into Strength each level to climb from 47 to 57 total Strength; Strength only unlocks gear.',
      derived: true,
      sources: [leveling(), guide(392), guide(608), d2data()],
    },
    {
      id: 'late-strength-finish',
      fromLevel: 41,
      toLevel: 41,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 41: put three points into Strength to reach 60 total and two into Vitality.',
      derived: true,
      sources: [leveling(), guide(392), guide(608), d2data()],
    },
    {
      id: 'late-vitality',
      fromLevel: 42,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Levels 42-75: put all five points into Vitality each level for 3 life per point. Move points from Vitality only when you equip a base that needs more Strength or Dexterity, such as Titan's Revenge at 109 Dexterity, Thunderstroke at 107 Strength and 151 Dexterity, or a Spirit Monarch at 156 Strength.",
      derived: true,
      sources: [leveling(), endgame(), hell(65), hell(3219), guide(608), d2data()],
    },
  ],
  requirementReminder: [
    'Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) and is counted at level 25; the Nightmare and Hell copies give 5 each later, put them in Vitality.",
    'Strength and Dexterity do not raise Charged Strike or Lightning Strike damage; Charged Strike bolts always release and Lightning Strike needs no Attack Rating check, so stats only unlock gear and Dexterity also raises block chance.',
    "Javelin bases are Dexterity-gated: Maiden Javelin 33 Strength / 47 Dexterity / level 17, Ceremonial Javelin 25 Strength / 109 Dexterity / level 26 (Titan's Revenge level 42), Matriarchal Javelin 107 Strength / 151 Dexterity / level 48 (Thunderstroke level 69).",
    'Spear bases for self-wielded Infinity: Matriarchal Spear 114 Strength / 142 Dexterity / level 45, Maiden Spear 54 Strength / 40 Dexterity / level 14.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34 Strength, Kite Shield 47 Strength, Round Shield 53 Strength and level 25 (Moser\'s Blessed Circle level 31), Grim Shield 58 Strength and level 25, Troll Nest 106 Strength and level 57 (Sanctuary level 49), Monarch 156 Strength and level 54 (Spirit level 25, Stormshield level 73).',
    'Body armor bases: 2-socket Studded Leather 27 Strength, 2-socket Quilted Armor 12 Strength, 3-socket Breast Plate 30 Strength, 3-socket Mage Plate 55 Strength and level 25, 4-socket Dusk Shroud 77 Strength and level 49, 4-socket Archon Plate 103 Strength and level 63.',
    'Helm bases: Cap 0 Strength, War Hat 20 Strength and level 22, Sallet 43 Strength and level 25, Shako 50 Strength and level 43, Tiara 0 Strength and level 52, Diadem 0 Strength and level 64, Corona 174 Strength and level 66.',
    'Belt bases: Belt 25 Strength, Heavy Belt 45 Strength, Sash 0 Strength, Demonhide Sash 20 Strength and level 24, Sharkskin Belt 20 Strength and level 25, Mesh Belt 58 Strength and level 25, Battle Belt 88 Strength and level 25, War Belt 110 Strength and level 25 (Thundergod\'s Vigor level 47), Mithril Coil 106 Strength and level 56 (Verdungo\'s Hearty Cord level 63), Spiderweb Sash 50 Strength and level 46 (Arachnid Mesh level 80).',
    'Boot bases: Heavy Boots 18 Strength, Chain Boots 30 Strength, Demonhide Boots 20 Strength and level 24, Sharkskin Boots 47 Strength and level 25, Mesh Boots 65 Strength and level 25, Battle Boots 95 Strength and level 25.',
    'Glove bases: Heavy Gloves 0 Strength, Leather Gloves 0 Strength, Chain Gloves 25 Strength, Bramble Mitts 50 Strength and level 42 (Laying of Hands level 63).',
    "Level 38 respec gives 47 Strength and 47 Dexterity; Strength reaches 60 at level 41, then all remaining points go to Vitality. Titan's Revenge at level 42 needs 109 Dexterity, Thunderstroke needs 107 Strength and 151 Dexterity, Infinity in a Matriarchal Spear needs 114 Strength and 142 Dexterity, and Spirit or Stormshield in a Monarch needs 156 Strength.",
    'Block is optional in softcore: Maxroll\'s Starter variant wants 75% block, the Standard self-wielded Infinity setup has no off-hand, and the playthrough keeps only gear requirements.',
    'Energy gets no points after the respec; base 15 plus gear, mana potions, mana per kill and Insight is enough.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
