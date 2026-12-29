import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = (): SourceRef => src(SOURCE.leveling)
const maxroll = (): SourceRef => src(SOURCE.meteorb)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))
const breakpoints = (): SourceRef => src(SOURCE.breakpoints)
const breakpointsWizard = (): SourceRef => src(SOURCE.breakpointsWizard)
const d2data = (): SourceRef => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  act: number,
  fromLevel: number,
  toLevel: number,
  target: string,
  why: string,
  sources: SourceRef[],
  extra: Partial<FarmStop> = {},
): FarmStop {
  return {
    id,
    fromLevel,
    toLevel,
    name,
    difficulty: 'hell',
    act,
    target,
    why,
    ...extra,
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-andariel', 'Andariel', 1, 60, 75, 'Uniques, sets and jewellery.', 'Starter spot; the Hell run kills her on players 3 for drops.', [maxroll(), hell(15, 1), hell(15, 32)], { starter: true, players: 'players 3' }),
  farm('endgame-mephisto', 'Mephisto', 3, 60, 75, 'Uniques and sets.', 'Starter spot; his 75 cold res sets the -175 Cold Mastery benchmark.', [maxroll(), nightmare(34, 9)], { starter: true }),
  farm('endgame-mausoleum', 'Mausoleum', 1, 60, 75, 'All item types and max area level.', 'Starter spot with max area level and easy access.', [maxroll()], { starter: true }),
  farm('endgame-stony-tombs', 'Stony Tombs', 2, 60, 75, 'All item types, max area level and levels.', 'Starter spot with dense packs and easy access.', [maxroll()], { starter: true }),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 60, 75, 'All item types, max area level and levels.', 'Starter spot with max area level.', [maxroll()], { starter: true }),
  farm('endgame-cows', 'The Secret Cow Level', 5, 60, 75, 'Runes, runeword bases, charms, gems and jewels.', 'Starter spot with dense packs and base drops.', [maxroll()], { starter: true }),
  farm('endgame-lower-kurast', 'Lower Kurast', 3, 60, 75, 'Runes, runeword bases, charms, gems and jewels.', 'Starter spot for super chests and runeword bases.', [maxroll()], { starter: true }),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 3, 60, 75, 'All item types and max area level.', 'Starter spot close to the waypoint.', [maxroll()], { starter: true }),
  farm('endgame-summoner', 'The Summoner', 2, 60, 75, 'Key of Hate.', 'Starter spot for key farming.', [maxroll()], { starter: true }),
  farm('endgame-pindleskin', 'Pindleskin', 5, 60, 75, 'Gearing, gold and levels.', 'Starter spot beside the waypoint with fast drops.', [maxroll()], { starter: true }),
  farm('endgame-countess', 'The Countess', 1, 60, 75, 'Runes and Key of Terror.', 'She is cold and fire immune in Hell, so the mercenary has to do it.', [maxroll(), hell(9, 55), hell(10, 9)]),
  farm('endgame-the-pit', 'The Pit', 1, 60, 75, 'All item types, max area level and levels.', 'Good area level and drops, but not a listed starter spot.', [maxroll()]),
  farm('endgame-arcane', 'Arcane Sanctuary', 2, 60, 75, 'Runes, charms, gems, jewels and jewellery.', 'Specters and super chests; not a starter spot.', [maxroll()]),
  farm('endgame-travincal', 'Travincal', 3, 60, 75, 'Gearing, runes, charms, gems, jewels and gold.', 'Council stop; not a starter spot.', [maxroll()]),
  farm('endgame-river-of-flame', 'River of Flame', 4, 60, 75, 'All item types, max area level and levels.', 'Good area level and drops, but not a starter spot.', [maxroll()]),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 60, 75, 'All item types, max area level and levels.', 'The two elements cover the seal bosses, but it is not a starter spot.', [maxroll()]),
  farm('endgame-diablo', 'Diablo', 4, 65, 75, 'Uniques, sets and levels.', 'Boss kill; not a starter spot.', [maxroll()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 60, 75, 'Gearing, gold and levels.', 'Fast waypoint stop; not a starter spot.', [maxroll()]),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 60, 75, 'Gearing, gold and levels.', 'Fast waypoint stop; not a starter spot.', [maxroll()]),
  farm('endgame-thresh-socket', 'Thresh Socket', 5, 60, 75, 'Gearing and gold.', 'Super unique stop; not a starter spot.', [maxroll()]),
  farm('endgame-drifter-cavern', 'Drifter Cavern', 5, 60, 75, 'All item types and max area level.', 'Good area level; not a starter spot.', [maxroll()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 65, 75, 'Key of Destruction and levels.', 'Key and level stop; not a starter spot.', [maxroll()]),
  farm('endgame-wsk-baal', 'Worldstone Keep, Throne of Destruction, Baal and waves', 5, 70, 75, 'Uniques, sets, max area level and levels.', 'Not a starter spot; the waves are tough at 75.', [maxroll(), hell(2, 11), nightmare(87, 31), nightmare(87, 58)], { players: 'players 1' }),
  farm('endgame-terror-zones', 'Terror Zones', 5, 70, 80, 'Levels and sunder charms.', 'Maxroll points at the Terror Zone Tier List and says sunder charms are not recommended for this build.', [maxroll()], { note: 'Use the Terror Zone Tier List and treat the level range as a rough window.' }),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Meteorb Sorceress that reaches 105% FCR with maxed Frozen Orb, Ice Bolt and Meteor, then farms Hell Andariel, Mephisto, Pindleskin, Mausoleum, Stony Tombs, Ancient Tunnels, Cows and Lower Kurast on cheap Spirit, Stealth, Lore and Ancient\'s Pledge gear.',
  summarySources: [maxroll(), leveling(), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Frozen Orb, 20 Ice Bolt, 20 Meteor, 3 Fire Mastery and 1 each in Fire Ball, Warmth, Static Field, Telekinesis, Teleport, Frozen Armor, Cold Mastery, Ice Blast, Glacial Spike, Blizzard, Frost Nova, Fire Bolt, Inferno, Blaze and Fire Wall, for 78 points spent.',
    finalTarget:
      "With the 8 Nightmare and Hell quest points at level 75: 20 Frozen Orb, 20 Ice Bolt, 20 Meteor, 11 Fire Mastery and the same one-point skills, for 86 points. The published Maxroll list costs 114 points against the game maximum of 110, so the practical 110-point sheet trims Fire Ball to 16 or uses MrLlama's Cold Mastery 16 variant.",
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality.",
    differenceNote:
      'The level pages end at 75 with Fire Mastery 3 and Fire Ball 1. The 8 quest points take Fire Mastery to 11; the rest of the Maxroll list needs 28 more points and does not fit in the 110 point cap, so Fire Ball stops at 16 or the points come out of Ice Bolt or Cold Mastery.',
    sources: [maxroll(), leveling(), guide(1, 18), guide(1, 25), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: "156 for a Spirit Monarch; 151 for Gheed's Wager, 174 for Crown of Ages, 192 for Veil of Steel, 110 for Immortal King's Detail, 102 for Andariel's Visage, 95 for War Traveler and Aldur's Advance, 91 for Sandstorm Trek, 88 for Snowclash, 84 for Tal Rasha's Guardianship, 77 for Dusk Shroud, 70 for Blade of Ali Baba, 53 for Moser's, 47 for Kite Shield and Tal Rasha's Fine-Spun Cloth, 45 for Magefist and Goldwrap, 43 for Crystal Sword, Vipermagi and Rockstopper, 41 for Flail and 34 for Large Shield.",
      note: 'Strength only unlocks gear and never raises Frozen Orb or Meteor damage. The level 75 plan spends 146 points for 156 total; wait for late Hell before committing the Monarch Strength.',
      sources: [maxroll(), leveling(), guide(4, 42), nightmare(4, 37), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points spent; Wizardspike needs 75, Spectral Shard 51, Blade of Ali Baba 42, Long Sword 39 and Flail 35 if you choose them.',
      note: 'Dexterity only unlocks gear and block, and Softcore has no block target. The 2022 playthroughs finish with nothing in Dexterity.',
      sources: [maxroll(), guide(4, 46), nightmare(20, 23), fire(4, 33), d2data()],
    },
    {
      stat: 'Vitality',
      target: '239 total with 229 points spent at level 75.',
      note: 'Vitality gives 2 life per point and is your main defense. The 375 points at 75 are 146 Strength, 0 Dexterity, 229 Vitality and 0 Energy, including the 5 Normal Lam Esen points.',
      sources: [maxroll(), leveling(), guide(4, 46), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 35 with 0 points spent.',
      note: 'Base 35 plus Spirit, Lore and Insight covers mana. MrLlama likes 50 to 60 Energy while leveling; this plan puts those points into Vitality and the level 30 respec returns early Energy anyway.',
      sources: [maxroll(), guide(4, 57), normal(43, 22), fire(3, 51), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary from Greiz in Nightmare or Hell with the Might aura.',
    note: 'Might adds physical damage against cold immunes. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4; thawing and antidote potions give him resistances, and revive cost caps at 50,000 gold.',
    differenceNote:
      "MrLlama suggested Holy Freeze for safety in his Hydra/Frozen Orb Hell run, but Might stays the guide pick. Infinity's Conviction is why the endgame plan needs only one Cold Mastery point; use Insight if you do not have Infinity.",
    sources: [maxroll(), leveling(), guide(11, 47), guide(11, 52), nightmare(33, 19), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR) early',
      target: '37%.',
      note: 'Stealth gives 25% and one 10% FCR piece finishes the first comfortable breakpoint.',
      sources: [leveling()],
    },
    {
      name: 'Faster Cast Rate (FCR) mid',
      target: '63%.',
      note: 'Spirit sword gives 25 to 35% and one 10% FCR piece finishes it when Spirit rolls 28% or more; Vipermagi and Magefist also push past it.',
      sources: [leveling(), nightmare(26, 21)],
    },
    {
      name: 'Faster Cast Rate (FCR) endgame',
      target: '105%.',
      note: 'Heart of the Oak 40, Spirit 25 to 35, Magefist 20 and Arachnid Mesh 20 reach 105%; MrLlama uses Heart of the Oak, Shako, Mara, CoH, Spirit, BK, Arachnid, SoJ and Magefist.',
      sources: [maxroll(), guide(5, 36), guide(5, 49)],
    },
    {
      name: 'Faster Cast Rate (FCR) theoretical',
      target: '200%.',
      note: 'The sorceress table tops out at 200%, and no source recommends it.',
      sources: [breakpoints(), src(SOURCE.breakpointsWizard, undefined, { derived: true })],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 60%; 86% with the full Tal Rasha set.',
      note: 'Each Spirit gives 55% FHR, so dual Spirit reaches 110% without charms; the set build adds 6% FHR from charms for 86%.',
      sources: [maxroll(), d2data()],
    },
    {
      name: 'Frozen Orb and Meteor cooldowns',
      target: 'Frozen Orb 25 frames; Meteor 30 frames.',
      note: 'The cooldowns are fixed and cannot be reduced; FCR only speeds up the cast animation.',
      sources: [maxroll(), d2data()],
    },
    {
      name: 'Block',
      target: 'No Softcore target.',
      note: 'Dexterity stays at base 25, so block is the shield base block only. Hardcore instead builds 50% block with Stormshield.',
      sources: [maxroll(), d2data()],
    },
    {
      name: 'Sorceress breakpoint tables',
      target: 'FCR 9 / 20 / 37 / 63 / 105 / 200; FHR 5 / 9 / 14 / 20 / 30 / 42 / 60 / 86 / 142 / 280.',
      note: 'Full tables used for the targets above.',
      sources: [breakpoints(), breakpointsWizard()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Softcore priorities',
      text: 'Softcore has no block target and no Hardcore safety rules. Strength only unlocks gear, Dexterity stays at base 25, Energy gets nothing and every spare point goes into Vitality.',
      sources: [maxroll(), leveling(), guide(4, 46), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: "Hardcore adds Dexterity for 50% block with Stormshield, Energy Shield or a Memory or Obsession staff, overcapped resistances and Crown of Ages, Stormshield, Sandstorm Trek and Verdungo's. The Oculus is dangerous on Hardcore because of its chance to cast Teleport when struck.",
      sources: [maxroll()],
    },
    {
      title: 'Cold Mastery split',
      text: "Maxroll puts one point in Cold Mastery and relies on +skills and Infinity's Conviction. MrLlama puts 16 points and aims for about -150 enemy cold res in Hell and -175 for Mephisto, and one base point is enough once Infinity is on the mercenary.",
      sources: [maxroll(), guide(1, 25), nightmare(32, 47), nightmare(33, 19), nightmare(34, 9)],
    },
    {
      title: 'Ice Bolt split',
      text: "Maxroll maxes Ice Bolt second for the +2% Frozen Orb synergy per point. MrLlama skips it and calls 2% per level a low synergy; this plan follows Maxroll.",
      sources: [maxroll(), guide(4, 29), normal(2, 50)],
    },
    {
      title: '114 point list versus 110 cap',
      text: "Maxroll's full list costs 114 points: six one-pointers, 100 points for five maxed skills and eight mandatory prerequisites. The game maximum is 110, so the practical sheet trims Fire Ball to 16 or matches MrLlama's 110 point variant with Cold Mastery 16.",
      sources: [maxroll(), guide(1, 18), d2data()],
    },
    {
      title: 'Sunder charms',
      text: 'Maxroll says sunder charms are not recommended because the build deals both cold and fire. The pure Frozen Orb guide instead uses Cold Rupture with maxed Cold Mastery, which is the single-element answer.',
      sources: [maxroll(), src(SOURCE.frozenOrb), d2data()],
    },
    {
      title: 'Infinity on the mercenary',
      text: 'Maxroll uses Infinity as the endgame mercenary weapon, and its Conviction is why one Cold Mastery point covers cold resistance. MrLlama calls it mostly a fire damage boost that also lets you drop Cold Mastery points; use Insight until you have it.',
      sources: [maxroll(), guide(11, 49), guide(11, 52)],
    },
    {
      title: 'Mercenary aura',
      text: 'Might is the guide pick for extra damage against cold immunes. A Holy Freeze mercenary is the documented safer alternative for slowing packs.',
      sources: [maxroll(), hell(10, 39)],
    },
    {
      title: 'Energy preference',
      text: 'MrLlama likes 50 to 60 Energy while leveling and respecs out of it later. Maxroll puts all spare points into Vitality, which is this plan; any early Energy is free because the level 30 respec returns it to Vitality.',
      sources: [guide(4, 57), guide(5, 3), fire(3, 51), normal(43, 22), maxroll()],
    },
    {
      title: 'Leveling route and respec',
      text: 'This plan levels fire and respecs at 30 into Frozen Orb. The Maxroll Sorceress Leveling Guide ends in Blizzard at 26; the alternative is to follow that route and respec at 75 into the same skill list.',
      sources: [leveling(), maxroll(), guide(3, 15)],
    },
  ],
}
