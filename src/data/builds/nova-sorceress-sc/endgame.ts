import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollNova)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)
const d2dataDerived = (): SourceRef => src(SOURCE.d2data, undefined, { derived: true })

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
  farm('endgame-countess', 'The Countess', 1, 'Runes such as Ko and Pul, and Key of Terror.', 'She is not cold or fire immune so Nova kills her, and the tower archers are lightning immune so Teleport past.', [maxroll(), hell(933), hell(972), hell(1065)], { starter: true, players: 'players 1' }),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets, jewelry and The Stone of Jordan.', 'Fast act boss with a strong jewelry table.', [maxroll(), hell(1139), hell(1184)], { starter: true, players: 'players 1' }),
  farm('endgame-cows', 'The Secret Cow Level', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Monster level 81 with 4-socket Monarch and elite polearm bases.', [maxroll()], { starter: true, players: 'players 1 to 8' }),
  farm('endgame-arcane', 'Arcane Sanctuary', 2, 'Runes, charms, gems, jewels, jewelry and Key of Hate.', 'Strong Nova layout with no natural lightning immunes, Specters and Super Chests, plus the Summoner for Key of Hate.', [maxroll(), hell(2429)], { starter: true, players: 'players 1 to 8' }),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'A starter key stop beside the Arcane Sanctuary run.', [maxroll()], { starter: true }),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques and sets.', 'Repeatable with a good map and Nova clears the nearby packs quickly.', [maxroll(), hell(2085), hell(2102)], { starter: true, players: 'players 1' }),
  farm('endgame-travincal', 'Travincal', 3, 'Runes, charms and gold.', 'Only one Council member must die, so isolate one that is not lightning immune.', [maxroll(), hell(1916), hell(2008)], { starter: true, players: 'players 1', derived: true }),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and leveling.', 'The safest early Hell experience; not players 8 at low gear.', [maxroll(), hell(366), hell(5141)], { starter: true, players: 'players 1 to 8' }),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and leveling.', 'A starter spot beside the waypoint.', [maxroll()], { starter: true }),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and leveling.', 'A starter spot beside the waypoint.', [maxroll()], { starter: true }),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and leveling.', 'Maxroll marks it starter; MrLlama skips it on the playthrough.', [maxroll()], { starter: true }),
  farm('endgame-cold-plains-dark-wood', 'Cold Plains and Dark Wood', 1, 'Experience.', 'Open zones mostly clear of lightning immunes: Cold Plains on players 8 avoiding the lightning-immune Pike women, and Dark Wood.', [hell(619), hell(1670), hell(4999), hell(5067)], { starter: true, players: 'players 8', derived: true }),
  farm('endgame-pit', 'The Pit', 1, 'All item types, max area level and leveling.', 'Listed by Maxroll, not a starter spot.', [maxroll()], { derived: true }),
  farm('endgame-river-of-flame', 'River of Flame', 4, 'All item types, max area level and leveling.', 'Listed by Maxroll, not a starter spot.', [maxroll()], { derived: true }),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, max area level and leveling.', 'Not a starter spot; check seal bosses for lightning immune and pull packs carefully.', [maxroll(), hell(2446), hell(2480)], { derived: true }),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques and sets.', 'Not a starter spot; kill the seal bosses first and check their immunities.', [maxroll()], { derived: true }),
  farm('endgame-drifter', 'Drifter Cavern', 5, 'All item types.', 'Listed by Maxroll, not a starter spot.', [maxroll()], { derived: true }),
  farm('endgame-worldstone-baal', 'Worldstone Keep, Throne of Destruction and Baal', 5, 'Uniques, sets, max area level and leveling.', 'Not a starter spot; drag bad waves outside the throne, wave 3 on players 1, the final wave on players 3 and Baal on players 1.', [maxroll(), hell(3755), hell(4224), hell(4375)], { players: 'players 1 to 8', derived: true }),
  farm('endgame-terror-zones', 'Hell Terror Zones', 5, 'Levels and sunder charms such as Crack of the Heavens.', 'Cold Plains on players 8 while avoiding Pike women, Dark Wood, Black Marsh, Lost City, and Flayer Jungle only when it rolls cold immunes; Frigid Highlands and Eldritch are good but not on players 8 at low gear.', [maxroll(), hell(4999), hell(5067), hell(5141)], { starter: true, players: 'players 8 in open zones', derived: true }),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Nova Sorceress that maxes Nova, Lightning Mastery and Static Field, softens packs with Static Field, then Teleports in and kills everything around her with Nova. The Standard and Magic Find variants self-wield Infinity Scythe for Conviction, run Energy Shield over a large mana pool and target 105% FCR, while the Starter and Hydra Hybrid variants stay life-based with a budget weapon or a Hydra secondary skill.',
  summarySources: [maxroll(), leveling(), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Nova, 20 Lightning Mastery, 20 Static Field, 7 Telekinesis, 4 Charged Bolt, and 1 each in Energy Shield, Frozen Armor, Warmth, Teleport, Frost Nova, Lightning and Chain Lightning, for 78 points spent.',
    finalTarget:
      'With the 8 Nightmare and Hell quest points at level 75: 20 Nova, 20 Lightning Mastery, 20 Static Field, 15 Telekinesis, 4 Charged Bolt, and 1 each in Energy Shield, Frozen Armor, Warmth, Teleport, Frost Nova, Lightning and Chain Lightning, for 86 points spent.',
    remaining:
      "The 8 Nightmare and Hell quest points from Den of Evil, Radament and Izual (4 per difficulty) go into Telekinesis, and the 10 Nightmare and Hell Lam Esen's Tome stat points (5 per difficulty) go into Vitality, or Energy on the Energy Shield setup. After 75, Telekinesis reaches 20 at 80, Energy Shield reaches 20 at 99, then leftover points go into Warmth.",
    differenceNote:
      'No endgame respec is required to stay on the Nova list. One optional respec at 75 or later drops Frost Nova and three Charged Bolt points to finish the 106-point core at 95, and the Hell hybrid respec swaps into Hydra or Frozen Orb.',
    sources: [maxroll(), leveling(), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '156 for a Spirit Monarch (Monarch base 156 Str, level 54), 41 for a self-wield Infinity Scythe, 47 for a Kite Shield and Crystal Sword and 25 for a 3-row belt.',
      note: 'Strength only unlocks gear and never raises Nova damage. The level 75 plan spends 146 points for 156 total; the Energy Shield Standard plan can spend 146 for 156 or 31 for 41 with a Scythe.',
      sources: [maxroll(), leveling(), guide(254), guide(258), guide(264), normal(85), normal(89), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points spent on the level pages; 41 for a self-wield Infinity Scythe, 39 for a Long Sword, 35 for a Flail, 75 for Wizardspike and 136 for a Phase Blade if you choose those bases.',
      note: 'Dexterity only unlocks gear and block, and Softcore has no block target on this plan. Hardcore adds Dexterity for 75% block with Stormshield.',
      sources: [maxroll(), leveling(), normal(102), hell(159), d2data()],
    },
    {
      stat: 'Vitality',
      target: '239 total with 229 points spent at level 75, including the 5 Normal Lam Esen points.',
      note: 'Vitality gives 2 life per point and is the default for the level pages and the Starter and Hydra Hybrid variants. The 375 points at 75 are 146 Strength, 0 Dexterity, 229 Vitality and 0 Energy.',
      sources: [maxroll(), leveling(), guide(270), normal(45), normal(52), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 35 with 0 points spent on the level pages; 264 total with 229 points on the Standard Spirit Monarch setup, or 363 total with 328 points for a self-wield Infinity Scythe.',
      note: 'Energy gives 2 mana per point, and Energy Shield turns the mana pool into your life pool. Maxroll puts spare points into Energy for Standard and Magic Find, while MrLlama carries 15 Energy and the level pages put those points into Vitality.',
      sources: [maxroll(), leveling(), guide(302), normal(1331), normal(1334), hell(164), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary from Greiz, Holy Freeze as the safe default with Insight for mana; Might is the optional damage pick from the variant text.',
    note: 'Insight ends mana problems for a self-casting Nova and Holy Freeze adds crowd control; the Hydra Hybrid puts Infinity on the mercenary. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4; revive cost caps at 50,000 gold.',
    differenceNote:
      "Maxroll Essentials says Holy Freeze with Insight and that Might is not used, while the variant text says Might or Holy Freeze by preference. MrLlama's playthrough used no mercenary and called Insight workable if you keep him alive.",
    sources: [maxroll(), leveling(), nightmare(3528), hell(1635), hell(5182), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR) early',
      target: '37%.',
      note: 'Stealth gives 25% and one 10% FCR piece finishes the first comfortable breakpoint.',
      sources: [leveling(), normal(4026), normal(4091)],
    },
    {
      name: 'Faster Cast Rate (FCR) mid',
      target: '63%.',
      note: 'Spirit sword 25 to 35% plus Stealth 25% gives 50 to 60%; one 10% FCR piece finishes it with a 28% or better Spirit, otherwise two pieces.',
      sources: [leveling(), nightmare(2183), nightmare(2242), normal(4055), normal(4091)],
    },
    {
      name: 'Faster Cast Rate (FCR) endgame',
      target: '105%.',
      note: "Maxroll's target: Griffon's Eye 25, Skin of the Vipermagi 30, Magefist 20, Arachnid Mesh 20 and 10% FCR jewelry add to 105%.",
      sources: [maxroll()],
    },
    {
      name: 'Faster Cast Rate (top)',
      target: '200%.',
      note: "MrLlama's Normal intro mentions 200% FCR with Infinity on the mercenary; Maxroll gives no 200% gear plan.",
      sources: [normal(21), normal(25)],
    },
    {
      name: 'Faster Cast Rate frames read by MrLlama',
      target: '25% is 11 frames, 37% is 10 and 63% is 9.',
      note: 'Nova uses the standard sorceress frames, not Lightning\'s special 117% frames.',
      sources: [normal(4055), normal(4079), normal(4091), normal(4097)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 20%.',
      note: 'Stealth 25% and Spirit 55% each clear the target alone.',
      sources: [maxroll(), normal(4072)],
    },
    {
      name: 'Faster Hit Recovery frames read by MrLlama',
      target: '25% moves 15 frames to 11.',
      note: "MrLlama's in-game reading; no FHR frame table is in the data files.",
      sources: [normal(4072)],
    },
    {
      name: 'Energy Shield absorption',
      target: '20% at level 1, 75% at hard 20 and 95% cap.',
      note: 'Worked out from the Energy Shield skill data; +skills raise the effective level and absorption.',
      sources: [d2dataDerived()],
    },
    {
      name: 'Energy Shield mana cost',
      target: '2.0 mana per HP at Telekinesis 0, 1.0 at 16 and 0.75 at 20.',
      note: 'Formula is (32 - Telekinesis level) / 16; max Telekinesis before Energy Shield.',
      sources: [d2dataDerived()],
    },
    {
      name: 'Static Field radius',
      target: 'Base 5, +1 per level in the data files.',
      note: 'MrLlama sees 7 yards in Normal and 16 yards in Nightmare and Hell with +skills.',
      sources: [d2data(), normal(4910), nightmare(4224)],
    },
    {
      name: 'Teleport mana cost',
      target: 'Drops with skill level to 1.',
      note: 'Standard sorceress FCR applies to Teleport.',
      sources: [maxroll()],
    },
    {
      name: 'Block',
      target: 'No Softcore target.',
      note: 'Dexterity stays at base 25, so block is the shield base block only. Hardcore instead builds block with Stormshield and an Eld rune.',
      sources: [maxroll(), normal(102), d2data()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Softcore priorities',
      text: 'Softcore has no block target. Strength only unlocks gear, Dexterity stays at base 25, Energy gets nothing on the level pages and every spare point goes into Vitality; the Standard Energy Shield setup moves those spare points into Energy.',
      sources: [maxroll(), leveling(), normal(102), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: "Maxroll Hardcore swaps Spirit Monarch for Gerke's Sanctuary or Stormshield with an Eld rune, uses Frostburn instead of Trang-Oul's Claws and Skin of the Vipermagi instead of Ormus' Robes, over-caps resistances with rare boots, and builds 75% block. MR's Hardcore advice is level 38 to 40 before Nightmare, 65 or higher before Hell and capped cold, fire and lightning res before each.",
      sources: [maxroll(), leveling()],
    },
    {
      title: 'Infinity placement conflict',
      text: "Maxroll Standard and Magic Find self-wield Infinity Scythe and give the mercenary Insight, while the Hydra Hybrid puts Infinity on the mercenary. The 2021 Lightning guide puts Infinity on the mercenary and MrLlama's 2025 playthrough never made Infinity, so self-wield Scythe is the Standard target and mercenary Infinity is the Hydra Hybrid setup.",
      sources: [maxroll(), guide(561), guide(816), hell(4999)],
    },
    {
      title: 'Energy Shield conflict',
      text: "Maxroll Standard and Magic Find max Energy Shield and Telekinesis and put spare stats into Energy, while MR levels Vitality, MrLlama calls Energy Shield optional in 2021 and skips it in 2025. Use Energy Shield for Standard and Magic Find, Vitality for Starter and Hydra Hybrid, and Vitality on the level pages.",
      sources: [maxroll(), leveling(), guide(108), guide(122), normal(5765)],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll Essentials says Holy Freeze with Insight and that Might is not used, while the variant text says Might or Holy Freeze by preference. Use Holy Freeze as the default and Might as the optional choice.',
      sources: [maxroll()],
    },
    {
      title: 'Faster Cast Rate target conflict',
      text: 'Maxroll aims for 105% FCR and MrLlama mentions 200% as a ceiling with no gear plan. Lightning uses the special 117% breakpoint, but Nova uses the standard sorceress 37, 63 and 105% frames.',
      sources: [maxroll(), leveling(), normal(21), normal(4055), guide(48)],
    },
    {
      title: 'Static Field max order conflict',
      text: 'Maxroll maxes Static Field for +100% Nova synergy and maximum radius, the 2021 Lightning guide treats it as a one-pointer, and the 2025 playthrough stops at 9 while leveling then maxes it in Hell. Follow Maxroll for Nova because the synergy is 5% per hard point.',
      sources: [maxroll(), guide(85), normal(6176), hell(320), d2data()],
    },
    {
      title: 'Starter and Hydra Hybrid quirks',
      text: "Maxroll's Starter tab lists Frozen Orb as a fourth maxed skill with no cold prerequisites, which looks like a leftover, while Hydra Hybrid omits Fire Bolt, Fire Ball and Enchant and lists a 1-point Energy Shield on a life-based variant. Treat Starter as a budget pure Nova kit or take the five Frozen Orb prerequisites, add the three Hydra prerequisites, and treat the 1-point Energy Shield as optional.",
      sources: [maxroll(), d2data()],
    },
    {
      title: 'Spirit Monarch versus self-wield Infinity',
      text: "Maxroll's gear table lists Spirit Monarch and Lidless Wall in the off-hand slot, but the Standard weapon is a two-handed Scythe. The 156 Strength target applies only to one-hand setups plus Spirit Monarch; a self-wield Infinity Scythe needs 41 Strength and 41 Dexterity and leaves no off-hand.",
      sources: [maxroll(), guide(264), d2data()],
    },
    {
      title: 'Magic Find claim',
      text: 'Maxroll says the Magic Find variant reaches above 300% MF with Small Charm of Good Luck and an Ist in the armor instead of a Rainbow Facet, but the gear list shows no armor socket or facet setup.',
      sources: [maxroll()],
    },
    {
      title: 'Skill prerequisite conflict',
      text: "Maxroll's main skill list omits the Lightning and Chain Lightning prerequisites for Energy Shield and the leveling guide's second Izual point has no named destination. The level plan adds Lightning 1 and Chain Lightning 1, and puts the second Izual point into Warmth as derived.",
      sources: [maxroll(), leveling(), d2data()],
    },
    {
      title: 'Leveling guide conflict',
      text: "MR's 1 to 26 route is already Nova but then respecs at 26 into Blizzard and Meteor for Hell cold immunes. This plan skips the 26 respec, continues Nova, and keeps MrLlama's level 13 and Hell hybrid respecs as optional alternatives.",
      sources: [leveling(), maxroll(), normal(1291), hell(3004), hell(3057)],
    },
    {
      title: 'Data and RotW item notes',
      text: "Maxroll lists Tal Rasha's Guardianship while the data files list Tal Rasha's Howling Wind instead, and RotW items Hellwarden's Will and Renewed Crack of the Heavens have no values in the data used here. The guide uses Ormus' Robes and Chains of Honor for the body and classic Crack of the Heavens (level 75); Splendor, Memory and Crescent Moon carry derived Lum and Um level 37 and 47 requirements.",
      sources: [maxroll(), d2data()],
    },
  ],
}
