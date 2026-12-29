import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollBlizzard)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.blizzardGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))
const d2data = (): SourceRef => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  extra: Partial<FarmStop> = {},
): FarmStop {
  return {
    id,
    fromLevel: 75,
    toLevel: 99,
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
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types and max area level.', 'Starter spot with easy access and no natural cold immunes.', [maxroll()], { starter: true }),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewellery.', 'Starter spot and strong early Hell gear boss.', [maxroll(), hell(16, 1)], { starter: true }),
  farm('endgame-cows', 'The Secret Cow Level', 5, 'Runes, runeword bases, charms, gems and jewels.', 'Starter spot with dense packs and base drops.', [maxroll()], { starter: true }),
  farm('endgame-stony-tombs', 'Stony Tombs', 2, 'All item types and max area level.', 'Starter spot with dense packs for Blizzard.', [maxroll()], { starter: true }),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and max area level.', 'Starter spot and a good Terror Zone while leveling.', [maxroll(), normal(113, 32)], { starter: true }),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'Starter spot for key farming.', [maxroll()], { starter: true }),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 3, 'All item types.', 'Starter spot close to the waypoint.', [maxroll()], { starter: true }),
  farm('endgame-lower-kurast', 'Lower Kurast', 3, 'Runes, bases, charms, jewels and gold.', 'Starter spot for super chests and runeword bases.', [maxroll()], { starter: true }),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewellery.', 'Starter spot and top gear farm; use players 1 while gear is weak.', [maxroll(), rotwHell(17, 37), rotwHell(38, 7)], { starter: true, players: 'players 1 while gear is weak' }),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gear, gold and levels.', 'Starter spot beside the waypoint with fast drops.', [maxroll(), normal(111, 10)], { starter: true }),
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Cold immune Countess is left to the mercenary, so it is not a starter spot.', [maxroll(), hell(12, 20), hell(16, 36)], { players: 'players 1 or 3' }),
  farm('endgame-arcane', 'Arcane Sanctuary', 2, 'Runes, charms, gems, jewels and jewellery.', 'Specters and super chests; not a starter spot.', [maxroll()]),
  farm('endgame-travincal', 'Travincal', 3, 'Gear, runes, charms and gold.', 'Council stop; not a starter spot.', [maxroll()]),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, max area level and levels.', 'Seal bosses can spawn cold immune; not a starter spot.', [maxroll(), leveling()]),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and levels.', 'Boss kill; not a starter spot.', [maxroll()]),
  farm('endgame-baal', 'Baal and waves', 5, 'Uniques, sets, max area level and levels 97 to 99.', 'Waves are difficult at 75; not a starter spot.', [maxroll(), hell(82, 21), hell(77, 25)], { players: 'players 1' }),
  farm('endgame-terror-zones', 'Terror Zones', 5, 'Sunder charms and levels.', 'Sunder charms drop often on players 8; level here to 80 after Hell.', [maxroll(), hell(82, 53), rotwHell(73, 37)], { starter: true, players: 'players 8', note: 'Black Marsh was named as fine and the Tower discouraged.' }),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Blizzard Sorceress that reaches 105% FCR with maxed cold synergies and enough Cold Mastery for -100% pierce, then farms Andariel, Mephisto, Pindleskin, Ancient Tunnels, Cows and Lower Kurast on cheap Spirit, Stealth, Lore and Ancient\'s Pledge gear.',
  summarySources: [maxroll(), leveling(), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Blizzard, 19 Glacial Spike, 15 Meteor, 7 Ice Blast, 5 Static Field, 1 each in Ice Bolt, Cold Mastery, Frost Nova, Frozen Armor, Telekinesis, Teleport, Fire Bolt, Inferno, Fire Ball, Blaze, Fire Wall and Fire Mastery, for 78 points spent.',
    finalTarget:
      'After the level 75 respec: 20 Blizzard, 20 Glacial Spike, 20 Ice Blast, 13 Cold Mastery, 7 Ice Bolt, 1 each in Static Field, Telekinesis, Teleport, Frozen Armor, Frost Nova and Warmth, for 86 points with the 8 Nightmare and Hell quest points.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality. Cold Mastery 13 assumes about +4 skills from gear for the level 17 effective -100% pierce; max Cold Mastery once you equip Cold Rupture, then finish Ice Bolt and put leftovers in Static Field.",
    differenceNote:
      'The leveling build answers cold immunes with Meteor at 15 points and keeps Static Field at 5. The endgame respec drops the whole fire tree and Static Field to 1, then puts those points into Cold Mastery, Ice Bolt and the last Glacial Spike point.',
    sources: [maxroll(), leveling(), d2data(), rotwNightmare(86, 18)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '156 for a Spirit Monarch; 96 effective for Nightwing\'s Veil, 174 for Crown of Ages and 192 for Veil of Steel.',
      note: 'Strength only unlocks gear and never raises Blizzard damage. The level 75 plan spends 146 points for 156 total; wait for late Hell before committing the Monarch Strength.',
      sources: [maxroll(), leveling(), guide(6, 10), rotwNormal(88, 44), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points spent; Wizardspike needs 75 and Long Sword 39 if you choose them.',
      note: 'Dexterity only unlocks gear and block, and Softcore has no block target on this plan. The 2025 Hell run finished with 0 Dexterity added.',
      sources: [maxroll(), leveling(), hell(79, 34), d2data()],
    },
    {
      stat: 'Vitality',
      target: '239 total with 229 points spent at level 75.',
      note: 'Vitality gives 2 life per point and is your main defense. The 375 points at 75 are 146 Strength, 0 Dexterity, 229 Vitality and 0 Energy, including the 5 Normal Lam Esen points.',
      sources: [maxroll(), leveling(), guide(8, 14), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 35 with 0 points spent.',
      note: 'Base 35 plus Spirit, Lore and the mercenary Insight covers mana. MrLlama likes 50 to 60 Energy while leveling, but this plan puts those points into Vitality.',
      sources: [maxroll(), leveling(), guide(4, 41), normal(5, 39), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary from Greiz in Nightmare with the Might aura.',
    note: 'Might adds physical damage against cold immunes. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4; thawing and antidote potions add resistances, and revive cost caps at 50,000 gold.',
    differenceNote:
      'Maxroll wants Infinity, Fortitude and Andariel\'s Visage for the endgame mercenary. The 2025 Hell run never had Infinity and finished with Insight and cheap gear; use Insight if you equip Cold Rupture.',
    sources: [maxroll(), leveling(), guide(15, 2), nightmare(3, 13), rotwNightmare(16, 36), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR) early',
      target: '37%.',
      note: 'Stealth gives 25% and one 10% FCR piece finishes the first comfortable breakpoint.',
      sources: [leveling(), rotwNightmare(31, 33), normal(32, 0)],
    },
    {
      name: 'Faster Cast Rate (FCR) mid',
      target: '63%.',
      note: 'Spirit sword gives 25 to 35% and one 10% FCR piece finishes it when Spirit rolls 28% or more.',
      sources: [leveling(), nightmare(17, 41), nightmare(83, 50)],
    },
    {
      name: 'Faster Cast Rate (FCR) endgame',
      target: '105%.',
      note: 'The standard, magic find and set builds all aim at 105%. MrLlama hits it with 35% Spirit, 20% Magefist, 20% Arachnid Mesh, 20% The Oculus and one 10% FCR ring.',
      sources: [maxroll(), guide(10, 1)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 60%; 86% with the full Tal Rasha set.',
      note: 'Spirit sword adds 55% FHR, and the set build reaches 86% with 6% FHR from charms.',
      sources: [maxroll()],
    },
    {
      name: 'Blizzard cooldown',
      target: 'Fixed, cannot be reduced.',
      note: 'No stat reduces the Blizzard cooldown; FCR only speeds up the cast animation.',
      sources: [maxroll(), d2data()],
    },
    {
      name: 'Block',
      target: 'No Softcore target.',
      note: 'Dexterity stays at base 25, so block is the shield base block only. Hardcore instead builds 50% block with Stormshield.',
      sources: [maxroll(), hell(79, 34)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Softcore priorities',
      text: 'Softcore has no block target and no Hardcore safety rules. Strength only unlocks gear, Dexterity stays at base 25, Energy gets nothing and every spare point goes into Vitality.',
      sources: [maxroll(), leveling(), hell(79, 34)],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore adds Dexterity for 50% block with Stormshield, Energy Shield or a Memory or Obsession staff, overcapped resistances and Crown of Ages, Stormshield, Sandstorm Trek and Verdungo\'s. The Oculus is dangerous on Hardcore because of its chance to cast Teleport when struck.',
      sources: [maxroll(), rotwNormal(88, 37)],
    },
    {
      title: 'Cold Mastery target',
      text: 'Stop at -100% pierce until you have a sunder charm, because monster resistance floors at -100%. With Cold Rupture equipped, max Cold Mastery.',
      sources: [maxroll(), nightmare(53, 8), nightmare(87, 57)],
    },
    {
      title: 'Infinity on the mercenary',
      text: 'Maxroll uses Infinity to break some cold immunities and pairs it with Cold Rupture, but says use Insight instead if you run Cold Rupture. The 2021 guide argues Infinity does little for Blizzard because Cold Mastery already handles resistances.',
      sources: [maxroll(), guide(15, 56)],
    },
    {
      title: 'Cold immune answer',
      text: 'The leveling plan uses Meteor, MrLlama prefers Fire Wall and says Meteor does work but can be annoying, and the 2026 Hardcore run uses no second element. Pick the one that suits your play.',
      sources: [leveling(), hell(42, 35), rotwHell(1, 26)],
    },
    {
      title: 'Energy preference',
      text: 'MrLlama likes 50 to 60 Energy while leveling and his playthroughs carry 15 Energy into Nightmare and Hell. Maxroll puts all spare points into Vitality, which is this plan.',
      sources: [guide(4, 41), normal(123, 2), hell(0, 36), maxroll()],
    },
    {
      title: 'Respec timing',
      text: 'This plan respecs at 26 before Nightmare and again at 75 into the pure cold endgame list. MrLlama uses a different second respec at Nightmare Akara at 64 for Fire Wall.',
      sources: [leveling(), maxroll(), hell(42, 9)],
    },
    {
      title: 'Hardcore entry levels',
      text: 'Maxroll suggests 38 to 40 before Nightmare and 65 or higher for Hell on Hardcore. Softcore follows the playthrough pacing of about 33 into Nightmare and 58 into Hell.',
      sources: [leveling(), normal(126, 14), nightmare(105, 4), rotwNightmare(0, 20), rotwNightmare(97, 7)],
    },
  ],
}
