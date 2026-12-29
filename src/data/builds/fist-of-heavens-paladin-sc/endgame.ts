import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './endgameMerc'

const mpE = () => src(SOURCE.maxrollEndgame)
const mpL = () => src(SOURCE.maxrollLeveling)
const mpBP = () => src(SOURCE.maxrollBreakpoints)
const d2data = () => src(SOURCE.d2data)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const rbFoh = () => src(SOURCE.rbFoh)
const rbConviction = () => src(SOURCE.rbConviction)
const icyVeinsPatches = () => src(SOURCE.icyVeinsPatches)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
): FarmStop {
  return {
    id,
    fromLevel: 75,
    toLevel: 99,
    name,
    difficulty,
    act,
    target,
    why,
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-mausoleum', 'Mausoleum', 'hell', 1, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop full of undead.', [mpE()], true),
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop for Spirit, Lore, Insight, Heart of the Oak and Call to Arms.', [mpE()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop.', [mpE()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop for uniques, sets and jewelry.', [mpE()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop full of undead.', [mpE()], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms, gems, jewels and jewelry from Specters and super chests.', 'Not marked starter-friendly; good for runes and charms.', [mpE(), scHell(2771)]),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Key target for Uber runs.', [mpE()]),
  farm('endgame-stony-tomb', 'Stony Tomb', 'hell', 2, 'All item types, max area level and leveling.', 'Not marked starter-friendly despite undead-heavy packs.', [mpE()]),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Starter-friendly rune and base stop.', [mpE()], true),
  farm('endgame-swampy-pit', 'Swampy Pit Level 1 and 2', 'hell', 3, 'All item types, max area level and leveling.', 'Not marked starter-friendly.', [mpE()]),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'Starter-friendly Council stop; everything is demon or undead.', [mpE(), scHell(3311)], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques and sets.', 'Marked not starter-friendly on the Maxroll farming table.', [mpE()]),
  farm('endgame-city-damned', 'City of the Damned', 'hell', 4, 'All item types.', 'Not marked starter-friendly.', [mpE()]),
  farm('endgame-river-flame', 'River of Flame', 'hell', 4, 'All item types, max area level and leveling.', 'Not marked starter-friendly.', [mpE()]),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop; Fist of the Heavens is a strong Chaos runner.', [mpE(), hcHell(8987)], true),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and leveling.', 'Starter-friendly boss kill for uniques, sets and experience.', [mpE()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [mpE()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [mpE()], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and leveling.', 'Use Nature\'s Peace to prevent Corpse Explosion; not marked starter-friendly.', [mpE()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, max area level and leveling.', 'Undead and demon waves suit Fist of the Heavens; not marked starter-friendly.', [mpE()]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, max area level and leveling.', 'Throne waves are demon or undead and suit Fist of the Heavens; not marked starter-friendly.', [mpE()]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Fist of the Heavens Paladin that hits packs with lightning and releases piercing Holy Bolts while Conviction and Holy Shield keep it tanky. You level with Holy Bolt from 6, add Fist of the Heavens at 30 and finish with dual Spirit, 75% FCR and capped resistances for Hell.',
  summarySources: [mpE(), hcNormal(469), hcNormal(3374), hcNm(9241), scNormal(5096), hcNm(3582)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Fist of the Heavens, 20 Holy Bolt, 17 Conviction, one point each in Holy Shield, Salvation, Prayer, Cleansing, Defiance, Vigor, Blessed Aim, Concentration and Fanaticism, plus the twelve prerequisite one-pointers, for 78 points spent.',
    finalTarget:
      '20 Fist of the Heavens, 20 Holy Bolt, 20 Conviction, 5 Holy Shock and 21 one-pointers, for 86 points with all quest rewards. Later level-up points take Holy Shock to 20, then Resist Fire and Resist Lightning in pairs.',
    remaining:
      'The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) are held for this page: the 2 Nightmare Den of Evil and Radament points are already earned before the level 50 respec but intentionally left unspent, joining the 2 Nightmare Izual points and 4 Hell points for 8 total. Spend 3 in Conviction to reach 20 hard points and 5 in Holy Shock for the 86-point tree. The 10 Nightmare and Hell Lam Esen stat points, 5 per difficulty, also go into Vitality.',
    differenceNote:
      "Note: Maxroll prints Fist of the Heavens, Holy Bolt, Holy Shock, then Conviction; this plan takes Conviction to its skill level 25 cap first, as the 2026 hardcore run did, because 86 points cannot fund both. Maxroll's Paladin leveling guide is the alternative route: level Holy Fire and Zeal, respec to Blessed Hammer at 19 and transition to Fist of the Heavens later with another respec.",
    sources: [mpE(), mpL(), hcNm(9241), hcNm(9296), hcNm(9311), hcHell(8723), scNormal(10288)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '47 at level 75 (22 allocated), 86 for Spirit Sacred Targe, 89 for Herald of Zakarum, 103 for Divine Scepter or Archon Plate and 125 for Mighty Scepter.',
      note: 'Strength only unlocks gear; Fist of the Heavens and Holy Bolt damage comes from skill level and synergies. The 22 points reach 47 for a Crystal Sword and most gear, so add more only for heavier bases.',
      sources: [hcNm(9272), hcNm(9274), scHell(98), mpE(), rbFoh(), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '115 at level 75 (95 allocated) for about 75% Chance to Block with Holy Shield on, plus gear needs such as Flail 35 and Bone Knife 75.',
      note: 'No source gives an exact Dexterity number for 75% block. Check the character screen with Holy Shield active and add Dexterity as block decays; the hardcore run accepted 65-67% block for more life.',
      sources: [mpE(), hcNm(5724), hcNm(9281), hcHell(8711), hcHell(8720), d2data()],
    },
    {
      stat: 'Vitality',
      target: '283 at level 75 (258 allocated, including the 5 Normal Lam Esen points); every spare point goes here.',
      note: 'Vitality gives 3 life per point plus 2 life per level. The 10 Nightmare and Hell Lam Esen points, 5 per difficulty, also go into Vitality.',
      sources: [hcNm(9294), hcNormal(65), mpE(), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 15; 0 points after the level 50 respec.',
      note: 'The early 5 points refund at the level 50 respec. Mana comes from Spirit at 89-112 mana, Lore and the mercenary Insight Meditation aura.',
      sources: [hcNm(3585), hcNm(9296), mpE(), scNormal(10490), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Hire from Greiz in Act 2 Nightmare; Might adds mercenary damage for animal lightning immunes and Insight supplies Meditation so your 25-mana Fist of the Heavens loop stays full. Give him max resistances, life leech, defense or damage reduction and Cannot Be Frozen.',
    differenceNote:
      "Note: Maxroll's Mercenary tab picks Might while its Starter variant text says Holy Freeze. Both carry Insight; Might is the damage answer to animal lightning immunes.",
    sources: [mpE(), hcNm(220), hcHell(8932), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% FCR for 10 frames; 125% FCR for 9 frames.',
      note: 'Aim for at least 75% FCR; two Spirits plus one 10% FCR piece reaches 76%. Push to 125% later with Heart of the Oak, Griffon\'s Eye, Magefist, Arachnid Mesh and FCR rings.',
      sources: [mpE(), mpBP(), hcNm(1958), hcNm(1974), hcNm(3493), hcNm(3525), d2data()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '48% FHR for 5 frames.',
      note: 'One Spirit gives 55% FHR, so the Spirit sword covers the target on its own.',
      sources: [mpE(), mpBP(), d2data()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No extra FBR needed with Holy Shield active.',
      note: 'Holy Shield reduces the block animation to 2 frames through a hidden mechanic.',
      sources: [mpE(), mpBP()],
    },
    {
      name: 'Chance to Block',
      target: '75% Chance to Block with Holy Shield active.',
      note: 'Check the character screen with your shield equipped and Holy Shield on; the plan has 115 Dexterity at level 75. The 2026 hardcore run accepted 65-67% block for more life.',
      sources: [mpE(), hcNm(9281), hcHell(8711), hcHell(8720)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'FoH-first route vs Maxroll leveling',
      text: "Every Fist of the Heavens playthrough levels with Holy Bolt from level 6 and enters Fist of the Heavens at 30. Maxroll's Paladin leveling guide levels Holy Fire and Zeal, respecs to Blessed Hammer at 19 and transitions to this build later with another respec.",
      sources: [mpL(), hcNormal(469), hcNormal(7695), scNormal(10288), hcNm(3582), mpE()],
    },
    {
      title: 'Skill order deviation',
      text: 'Maxroll prints Fist of the Heavens, Holy Bolt, Holy Shock, then Conviction; this plan takes Conviction to its skill level 25 cap first, as the 2026 hardcore run did, because 86 points cannot fund both.',
      sources: [mpE(), hcNm(8232), hcNm(9241), rbConviction()],
    },
    {
      title: 'Respec level and points',
      text: 'The 2026 hardcore run respecs around level 49 or 50 in Nightmare Act 3, while the 2022 softcore run respecs at 30 into Fist of the Heavens. This plan places the respec at level 50 with 53 points from level-ups and Normal quests; the 2 Nightmare Den of Evil and Radament points are already earned then but are held for the Endgame page with the 2 Nightmare Izual points and 4 Hell points, 8 total spent as 3 Conviction and 5 Holy Shock.',
      sources: [hcNm(3582), hcNm(3596), scNormal(10288), d2data()],
    },
    {
      title: 'Mercenary aura',
      text: "Maxroll's Mercenary tab picks Might while its Starter variant text says Holy Freeze. Both carry Insight; Might is the damage answer to animal lightning immunes.",
      sources: [mpE(), hcHell(8932)],
    },
    {
      title: 'Conviction cap',
      text: 'Conviction\'s -150% resistance cap is skill level 25 including +skills, so hard points fall as gear improves. Base 20 with dual Spirit and Lore reaches 25, and extra points are wasted.',
      sources: [rbConviction(), hcNm(8232), hcNm(9241), hcNm(9246), hcHell(8723)],
    },
    {
      title: 'Fist of the Heavens cast delay',
      text: 'The current in-game text lists a 0.4 second cast delay while older breakpoint tables show 1 second. FCR controls the cast animation and the delay caps the spam rate.',
      sources: [rbFoh(), icyVeinsPatches(), mpE(), d2data()],
    },
    {
      title: 'FHR and block targets',
      text: 'Maxroll targets 48% FHR and 75% Chance to Block with Holy Shield on. One Spirit gives 55% FHR; the hardcore run accepted 65-67% block for more life, while this softcore plan uses 75% block.',
      sources: [mpE(), hcNm(9281), hcHell(8711), hcHell(8720), d2data()],
    },
    {
      title: 'Mephisto and the starter table',
      text: 'Maxroll marks Mephisto as not starter-friendly in the farming table even though the Starter variant text says it clears undead and demon areas with ease. The farming table wins here.',
      sources: [mpE()],
    },
    {
      title: 'Wave 2 and magic immunes',
      text: 'Holy Bolt damages undead even when they are magic immune, so Hell Wave 2 is handled with Holy Bolt; the old pre-2.4 problem is gone.',
      sources: [mpE(), scNormal(5096), hcNormal(1383)],
    },
    {
      title: 'Softcore vs Hardcore',
      text: 'The 2026 series says the only difference is you cannot die, which adds more leveling, farming and safer play. This softcore guide uses 75% block and full damage; the hardcore run accepted 65-67% block and ran Terror Zones in Nightmare.',
      sources: [hcNormal(8), hcNormal(36), hcNm(9281), hcHell(220)],
    },
    {
      title: 'Paladin base Strength',
      text: 'The game data sets Paladin base Strength at 25, while the 2026 run says 20 once in passing. The data value of 25 is used.',
      sources: [d2data(), hcNormal(1269)],
    },
    {
      title: 'Ubers and the Tri-Brid',
      text: "Maxroll has no Ubers variant for Fist of the Heavens and points to the Tri-Brid for bosses. The 2026 Hell run notes Uber Mephisto's Conviction needs 300 resistances to stay capped.",
      sources: [mpE(), hcHell(7820), hcHell(7838), hcHell(7845)],
    },
    {
      title: 'Terror Zones and sunder charms',
      text: 'Terror Zones scale with your level and sunder charms like Black Cleft or Renewed Black Cleft sunder magic immunity. Pair Black Cleft with magic pierce from Sling, Gheed\'s Wager or Hellwarden\'s Will.',
      sources: [mpE(), d2data()],
    },
    {
      title: 'Missing RotW item data',
      text: 'Spectral Shard, Void, Hellwarden\'s Will and Renewed Black Cleft are not in the local d2data snapshot; only Spectral Shard is named by the Fist of the Heavens guide. Check those items in game for exact requirements.',
      sources: [mpE(), d2data()],
    },
  ],
}
