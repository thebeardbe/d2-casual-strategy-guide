import type { StatPlan, StatRule, StatAllocation, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const guide = (minutes: number, seconds: number): SourceRef => src(SOURCE.kickGuide, ts(minutes, seconds))
const procsin = (minutes: number, seconds: number): SourceRef => src(SOURCE.procsin, ts(minutes, seconds))
const maxroll = () => src(SOURCE.maxrollKicksin)
const leveling = () => src(SOURCE.maxrollLeveling)
const d2data = () => src(SOURCE.d2data)

const vit5: StatAllocation = { strength: 0, dexterity: 0, vitality: 5, energy: 0 }
const str5: StatAllocation = { strength: 5, dexterity: 0, vitality: 0, energy: 0 }

function earlyRule(
  id: string,
  fromLevel: number,
  toLevel: number,
  allocation: StatAllocation,
  description: string,
  sources: SourceRef[],
): StatRule {
  return {
    id,
    fromLevel,
    toLevel,
    allocation,
    description,
    derived: true,
    sources,
  }
}

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never scales kick damage, because kick damage comes from your boots. The level 75 plan has 50 total Strength for a 3-row belt at 25, a Large Shield at 34, Flail 41, Crystal Sword 43, Broad Sword 48 and Light Plated Boots 50; move points from Vitality for Mirrored Boots 163, Myrmidon Greaves 208, Troll Nest 106 or Monarch 156.',
      sources: [guide(4, 26), maxroll(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear and raises shield block chance, never kick damage; base 20 covers the shields, and Flail or Black needs 35 Dexterity. Raven Frost (+20) covers it, while Twitchthroe (+10) and Stealth (+6) only partially close the gap from base 20; move 15 points from Vitality or make up only the remainder after those bonuses. Softcore has no block target, so Maxroll\'s 75% block line is aspirational and its own 97 Dexterity reaches about 27 to 32% block with Sanctuary or Stormshield.',
      sources: [guide(4, 29), procsin(6, 38), maxroll(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your main defense in melee range, so every spare point goes here. The level 75 plan has 345 Vitality points for 365 total with base 20, including the 5 Normal Lam Esen points, and Nightmare and Hell Lam Esen add 10 more.',
      sources: [guide(4, 26), maxroll(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 25 Energy is enough and no source puts points into Energy; mana comes from gear, charms and later Battle Orders. Mana potions cover the early game, so the plan allocates 0 Energy.',
      sources: [guide(4, 34), maxroll(), d2data()],
    },
  ],
  early: [
    earlyRule('early-vitality-start', 2, 10, vit5, 'Levels 2-10: put all five points into Vitality each level for 3 life per point while kicking in melee range.', [guide(4, 26), maxroll(), d2data()]),
    earlyRule('early-strength-belt', 11, 11, str5, 'Level 11: put all five points into Strength for 25 total Strength to wear a 3-row belt.', [guide(4, 37), leveling(), d2data()]),
    earlyRule('early-vitality-two', 12, 16, vit5, 'Levels 12-16: put all five points into Vitality each level for 3 life per point.', [maxroll(), d2data()]),
    earlyRule('early-strength-shield', 17, 18, str5, 'Levels 17-18: put all five points into Strength each level for 35 total Strength, enough for a 3-socket Large Shield at 34.', [guide(4, 40), d2data()]),
    earlyRule('early-vitality-three', 19, 24, vit5, 'Levels 19-24: put all five points into Vitality each level for 3 life per point.', [maxroll(), d2data()]),
    earlyRule('early-vitality-25', 25, 25, vit5, 'Level 25: put all five points into Vitality for 3 life per point while you finish Act 3 and Act 4 Normal.', [maxroll(), d2data()]),
    earlyRule(
      'early-lam-esen-vitality',
      25,
      25,
      vit5,
      "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 75 respec.",
      [leveling(), d2data()],
    ),
    earlyRule('early-strength-gear', 26, 28, str5, 'Levels 26-28: put all five points into Strength each level for 50 total Strength, enough for a Flail at 41, Crystal Sword at 43, Broad Sword at 48, Light Plated Boots at 50 and Kite Shield at 47.', [guide(4, 47), maxroll(), d2data()]),
    earlyRule('early-vitality-late', 29, 74, vit5, 'Levels 29-74: put all five points into Vitality each level for 3 life per point. Move points out only when a gear base needs Strength or Dexterity.', [maxroll(), guide(4, 26), d2data()]),
  ],
  respecLevel: 75,
  respecAllocation: { strength: 30, dexterity: 0, vitality: 345, energy: 0 },
  respecNote:
    "The optional level 75 respec only trims Burst of Speed into Death Sentry, so the stats stay the same. The 375 points are 370 level-up points plus 5 from Normal Lam Esen's Tome: 30 Strength, 0 Dexterity, 345 Vitality and 0 Energy, for character stats of 50 Strength, 20 Dexterity, 365 Vitality and 25 Energy before gear. Nightmare and Hell Lam Esen's Tome adds 10 more Endgame points for Vitality. Flail and Black need 35 Dexterity: Raven Frost (+20) covers it from base 20, while Twitchthroe (+10) and Stealth (+6) only partially close the gap, so move 15 points from Vitality or make up the remainder after those bonuses; move points from Vitality for heavier boots and shields such as Mirrored Boots 163, Myrmidon Greaves 208, Troll Nest 106 or Monarch 156.",
  respecSources: [maxroll(), leveling(), guide(4, 26), procsin(6, 38), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 75,
      toLevel: 75,
      allocation: vit5,
      description: 'Level 75 and beyond: put all five points into Vitality each level. Move points out only for a gear base such as Mirrored Boots at 163 Strength, Myrmidon Greaves at 208 Strength, a Troll Nest at 106 Strength or a Monarch at 156 Strength.',
      derived: true,
      sources: [maxroll(), guide(4, 26), d2data()],
    },
  ],
  requirementReminder: [
    'Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats; the level 75 plan totals 375 points, including the 5 Normal Lam Esen points.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) at level 25. Nightmare and Hell add 10 more stat points (5 per difficulty) on the Endgame page, put them into Vitality.",
    'Strength and Dexterity only unlock gear, and Dexterity also raises shield block chance. Kick damage comes from boots, so no stat raises kick damage; Vitality gives 3 life per point and Energy stays at base 25.',
    'Softcore has no block target. Maxroll asks for 75% block but its own planner has 97 Dexterity at level 75, about 27 to 32% block with Sanctuary or Stormshield; MrLlamaSC puts only enough Strength and Dexterity for gear and the rest into Vitality.',
    'The level 75 plan spends 375 points: 30 Strength, 0 Dexterity, 345 Vitality and 0 Energy, for character stats of 50 Strength, 20 Dexterity, 365 Vitality and 25 Energy before gear.',
    'Strength ladder on the plan: 25 at level 11 for a 3-row belt, 35 at level 18 for a Large Shield, 50 at level 28 for Flail 41, Crystal Sword 43, Broad Sword 48, Light Plated Boots 50 and Kite Shield 47.',
    'Flail and Black need 41 Strength and 35 Dexterity. Raven Frost (+20) covers the Dexterity from base 20; Twitchthroe (+10) and Stealth (+6) only partially close the gap, so move 15 points from Vitality into Dexterity or move only the remainder, 5 with Twitchthroe or 9 with Stealth.',
    'Boot bases and kick damage: Boots 3-8 (0 Str), Heavy Boots 4-10 (18 Str), Chain Boots 6-12 (30 Str), Light Plated Boots 8-16 (50 Str), Greaves 10-20 (70 Str), Demonhide Boots 26-46 (20 Str, level 24), Sharkskin Boots 28-50 (47 Str, level 25), Mesh Boots 23-52 (65 Str, level 25), Battle Boots 37-64 (95 Str, level 25), War Boots 39-80 (125 Str, level 25), Wyrmhide Boots 65-100 (50 Str, level 45), Scarabshell Boots 60-110 (91 Str, level 49), Boneweave Boots 69-118 (118 Str, level 54), Mirrored Boots 50-145 (163 Str, level 60), Myrmidon Greaves 83-149 (208 Str, level 65).',
    'Weapon bases: Flail 41 Str and 35 Dex, Crystal Sword 43 Str, Broad Sword 48 Str, Long Sword 55 Str and 39 Dex, Greater Talons 79/79 at level 37, Runic Talons 115/115 at level 60, Scourge 125 Str and 77 Dex at level 57, Berserker Axe 138 Str and 59 Dex at level 64, Bone Knife 38 Str and 75 Dex at level 43, Phase Blade 25 Str and 136 Dex at level 54.',
    'Shield bases: Bone Shield 25 Str, Large Shield 34 Str (5% movement penalty), Kite Shield 47 Str, Grim Shield 58 Str at level 25, Round Shield 53 Str at level 25, Troll Nest 106 Str at level 57, Monarch 156 Str at level 54.',
    'Body armor bases: 2-socket Quilted 12, Leather 15, Hard Leather 20, Studded Leather 27, Ring Mail 36 Str; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 at level 25; 4-socket Dusk Shroud 77 at level 49, Archon Plate 103 at level 63.',
    'Helm bases: Cap 0 Str, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Full Helm 41, Sallet 43 at level 25, Crown 55, Great Helm 63, Winged Helm 115 at level 25, Shako 50 at level 43, Circlet 0 at level 16, Coronet 0 at level 39, Tiara 0 at level 52, Diadem 0 at level 64.',
    'Gloves, belts and other bases: Heavy Gloves 0 Str, Vampirebone Gloves 50 at level 47, Bramble Mitts 50 at level 42, War Belt 110 at level 25, Demonhide Sash 20 at level 24, Spiderweb Sash 50 at level 46, Dusk Shroud 77 at level 49, Mage Plate 55 at level 25.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
