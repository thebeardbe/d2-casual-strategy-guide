import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollLightning)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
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
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Countess is not cold or fire immune so lightning kills her; archers in the tower are lightning immune, so teleport past.', [maxroll(), hell(701), hell(726), hell(756)], { starter: true, players: 'players 1' }),
  farm('endgame-arcane', 'Arcane Sanctuary', 2, 'Runes, charms, gems, jewels, jewellery and Key of Hate.', 'Straight paths line up Lightning, there are no lightning immunes, and ghosts have good rune drop chances; kill them on the path so items drop.', [maxroll(), hell(1830), hell(1865)], { starter: true, players: 'players 5 to 8 or /players 7' }),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'A starter spot for key farming.', [maxroll()], { starter: true }),
  farm('endgame-ruined-temple', 'Ruined Temple', 3, 'All item types, max area level and levels.', 'A starter spot.', [maxroll()], { starter: true }),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and levels.', 'A starter spot beside the waypoint.', [maxroll()], { starter: true }),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing and gold.', 'A starter spot beside the waypoint.', [maxroll()], { starter: true }),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and levels.', 'A starter spot beside the waypoint.', [maxroll(), normal(5995)], { starter: true }),
  farm('endgame-dark-wood', 'Dark Wood', 1, 'Experience.', 'No lightning immunes out there; a good open area for players 8.', [hell(672), hell(805)], { starter: true, players: 'players 8', derived: true }),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets, jewellery and magic find.', 'Andariel and Mephisto are fantastic for farming, and Terror Zone Andariel is the best magic find spot in the game.', [hell(2732), hell(1191), hell(1585), hell(1348)], { players: 'players 1' }),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewellery.', 'As relaxing as can be, the farm loop once you have the waypoint; reset maps until you get a good one.', [hell(2756), hell(2825), hell(2785)], { players: 'players 1' }),
  farm('endgame-pit', 'The Pit', 1, 'All item types, max area level and levels.', 'Listed by Maxroll, not a starter spot.', [maxroll()]),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, max area level and levels.', 'Not a starter spot; single element lightning struggles on immune seal bosses.', [maxroll(), hell(3596)]),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and levels.', 'Not a starter spot; kill the seal bosses first and check their immunities.', [maxroll(), hell(3596)]),
  farm('endgame-baal', 'Worldstone Keep, Throne of Destruction and Baal', 5, 'Uniques, sets, max area level and levels 97 to 99.', 'No monsters in the waves are naturally lightning immune; reset the throne if it rolls souls.', [maxroll(), hell(5420), hell(5412)], { players: 'players 1' }),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and levels.', 'Listed by Maxroll, not a starter spot; MrLlama skips him on the playthrough.', [maxroll(), normal(6250)]),
  farm('endgame-thresh-drifter', 'Thresh Socket and Drifter Cavern', 5, 'Gearing, gold and all item types.', 'Listed by Maxroll, not a starter spot.', [maxroll()]),
  farm('endgame-uber-keys', 'Uber Key bosses (Countess, Summoner, Nihlathak)', 1, 'Key of Terror, Key of Hate and Key of Destruction.', 'One of the most efficient Uber Key farmers in the game thanks to Teleport speed and no troublesome lightning immunes nearby.', [maxroll()], { note: 'Countess is in Act 1, the Summoner in Act 2 and Nihlathak in Act 5.' }),
  farm('endgame-terror-zones', 'Hell Terror Zones', 5, 'Crack of the Heavens and levels.', 'Sunder charms drop in Terror Zones; level here to 80 after finishing Hell, and offline players can read the Terror Zone schedule.', [maxroll(), hell(1526), hell(805)], { starter: true, players: 'players 8 in open areas', derived: true }),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Lightning Sorceress that reaches the 117% FCR breakpoint with maxed Lightning, Lightning Mastery and Chain Lightning, uses Charged Bolt for bosses and Static Field to soften them first, and breaks lightning immunities with Crack of the Heavens and Infinity.',
  summarySources: [maxroll(), leveling(), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Lightning, 20 Lightning Mastery, 20 Chain Lightning, 11 Charged Bolt, 1 each in Telekinesis, Teleport, Static Field, Frozen Armor, Warmth, Nova and Thunder Storm, for 78 points spent.',
    finalTarget:
      'With the 8 Nightmare and Hell quest points at level 75: 20 Lightning, 20 Lightning Mastery, 20 Chain Lightning, 19 Charged Bolt, 1 each in Telekinesis, Teleport, Static Field, Frozen Armor, Warmth, Nova and Thunder Storm, for 86 points spent.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) go into Charged Bolt, and the 10 Nightmare and Hell Lam Esen's Tome stat points (5 per difficulty) go into Vitality. After 75, Charged Bolt 20 comes at 76, Nova 1 to 20 over levels 77 to 95, then leftover points into Warmth past level 95.",
    differenceNote:
      'No endgame respec is needed: the level pages already follow the Maxroll order. Only 1 of the 3 Akara respecs is used, so the other 2 stay free for a Hell dual-element patch or player preference.',
    sources: [maxroll(), leveling(), d2data(), hell(3196)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '156 for a Spirit Monarch (Monarch base 156 Str, level 54); 174 for Crown of Ages, 192 for Veil of Steel, 110 for Thundergod\'s Vigor, 106 for Verdungo\'s, 103 for Crown of Thieves, 102 for Andariel\'s Visage and 140 for Chaos Armor Tal Rasha\'s Guardianship.',
      note: 'Strength only unlocks gear and never raises lightning damage. The level 75 plan spends 146 points for 156 total; wait for late Hell before committing the Monarch Strength.',
      sources: [maxroll(), leveling(), guide(264), guide(286), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points spent; 35 for a Flail, 39 for a Long Sword, 51 for a Blade, 75 for Wizardspike and 136 for a Phase Blade if you choose those bases.',
      note: 'Dexterity only unlocks gear and block, and Softcore has no block target on this plan. The 2025 Hell run finished with 0 Dexterity added.',
      sources: [maxroll(), leveling(), guide(266), hell(6042), d2data()],
    },
    {
      stat: 'Vitality',
      target: '239 total with 229 points spent at level 75.',
      note: 'Vitality gives 2 life per point and is your main defense. The 375 points at 75 are 146 Strength, 0 Dexterity, 229 Vitality and 0 Energy, including the 5 Normal Lam Esen points.',
      sources: [maxroll(), leveling(), guide(270), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 35 with 0 points spent.',
      note: 'Base 35 plus Spirit, Lore, Warmth and the mercenary Insight covers mana. MrLlama likes 5 to 15 Energy while leveling and carries 15 into Hell, but this plan puts those points into Vitality.',
      sources: [maxroll(), leveling(), guide(302), normal(140), hell(6046), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary from Greiz in Nightmare, Might aura for Standard and Holy Freeze for the starter budget with Insight.',
    note: 'Might adds physical damage against lightning immunes and carries Infinity for Conviction; Holy Freeze with Insight is the safe starter option. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4; revive cost caps at 50,000 gold.',
    differenceNote:
      "Maxroll wants Infinity, Fortitude and Andariel's Visage for the endgame mercenary; MrLlama's Normal run used a Prayer mercenary and his Hell run hired a temporary Act 3 cold or fire mercenary for Chaos Sanctuary immunities.",
    sources: [maxroll(), leveling(), guide(810), guide(822), nightmare(3948), hell(4038), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR) early',
      target: '37%.',
      note: 'Stealth gives 25% and one 10% FCR piece finishes the first comfortable breakpoint.',
      sources: [leveling(), normal(6777), normal(6783)],
    },
    {
      name: 'Faster Cast Rate (FCR) mid',
      target: '63%.',
      note: 'Spirit sword gives 25 to 35% and one 10% FCR piece finishes it when Spirit rolls 28% or more.',
      sources: [leveling(), nightmare(1061)],
    },
    {
      name: 'Faster Cast Rate (Lightning ladder, mid)',
      target: '23%, 52% and 78%.',
      note: 'These are the Lightning and Chain Lightning breakpoints MrLlama tracks: 23% with Stealth and the Anya item, 52% with a 10% FCR ring, and 78% with a Spirit sword.',
      sources: [normal(6777), normal(6783), hell(4006), hell(4235)],
    },
    {
      name: 'Faster Cast Rate (FCR) endgame',
      target: '117%; 194% is the next step.',
      note: 'The special 117% breakpoint used by Lightning and Chain Lightning on the Standard build; Teleport and most other sorceress skills use 105% and 200%.',
      sources: [maxroll(), guide(376), guide(380)],
    },
    {
      name: 'Faster Cast Rate (Teleport, Static Field and Charged Bolt)',
      target: '105%.',
      note: 'Teleport, Static Field, Charged Bolt and Telekinesis use the standard sorceress breakpoints, not the 117% Lightning one.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '86%; 142% is the next step.',
      note: 'Aim for 86% FHR on the Standard build; Spirit sword adds 55% FHR and charms or boots finish it.',
      sources: [maxroll(), guide(483), guide(485)],
    },
    {
      name: 'Block',
      target: 'No Softcore target.',
      note: 'Dexterity stays at base 25, so block is the shield base block only. Hardcore instead builds block with Stormshield.',
      sources: [maxroll(), hell(6042)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Softcore priorities',
      text: 'Softcore has no block target and no Hardcore safety rules. Strength only unlocks gear, Dexterity stays at base 25, Energy gets nothing and every spare point goes into Vitality.',
      sources: [maxroll(), leveling(), hell(6042)],
    },
    {
      title: 'Hardcore differences',
      text: 'Maxroll Hardcore swaps to Stormshield, adds Crown of Ages and Verdungo\'s Hearty Cord, stacks resistances to 175 total in Hell, aims for 42% FHR, and adds Strength for Stormshield, Dexterity for 75% block and 1 point Energy Shield with Telekinesis.',
      sources: [maxroll(), leveling()],
    },
    {
      title: 'Leveling source conflict',
      text: 'Maxroll\'s leveling guide respecs at 26 into Blizzard because it has no Lightning path; this plan uses the same 1 to 26 route and respecs into Lightning at 26. MrLlama\'s guide prefers Nova until 35 to 40 and his playthrough respeced at 18.',
      sources: [leveling(), maxroll(), guide(165), normal(2548)],
    },
    {
      title: 'Skill max order',
      text: 'Maxroll maxes Lightning, Lightning Mastery, Chain Lightning, Charged Bolt and Nova in that order. MrLlama\'s playthrough maxed Chain Lightning first, then Lightning Mastery, then Lightning; this plan follows Maxroll.',
      sources: [maxroll(), nightmare(50), nightmare(5209)],
    },
    {
      title: 'Mastery and synergy values',
      text: 'Game data says Lightning Mastery is +50% at level 1 plus 12% per level, and Lightning synergies are 8% per point while Chain Lightning is 4% and Charged Bolt is 6%. MrLlama guessed 5 to 7% per Mastery point and said synergies were 4%; use the data values.',
      sources: [d2data(), normal(6344), guide(543)],
    },
    {
      title: 'Energy preference',
      text: 'Maxroll puts 0 points into Energy and all spare points into Vitality; MrLlama likes 5 to 15 Energy while leveling and carries 15 into Hell. This plan follows Maxroll.',
      sources: [maxroll(), leveling(), normal(140), hell(6046)],
    },
    {
      title: 'Mercenary aura',
      text: 'Maxroll Standard is a Might mercenary with Infinity and Starter is Holy Freeze with Insight. MrLlama\'s Normal run hired Prayer and his Hell run used a temporary Act 3 cold or fire mercenary for Chaos Sanctuary immunities.',
      sources: [maxroll(), leveling(), normal(3948), hell(4038)],
    },
    {
      title: 'Crescent Moon versus Spirit',
      text: 'Maxroll lists both weapons without ranking them. MrLlama says Crescent Moon is better damage than Spirit but you must self-wield it and find FCR elsewhere, so Spirit stays the budget and 117% FCR enabler.',
      sources: [maxroll(), hell(2131), nightmare(4974), guide(533)],
    },
    {
      title: 'Hell Den of Evil',
      text: 'Maxroll\'s leveling path tells a cold character to skip the Hell Den until Meteor is level 10 or higher. A lightning sorceress can clear it because it has cold and fire immunes, not lightning immunes.',
      sources: [leveling(), hell(302)],
    },
    {
      title: 'Entry levels',
      text: 'Maxroll Hardcore advice is 38 to 40 before Nightmare and 65 or higher before Hell. Softcore follows the playthrough pacing of 31 into Nightmare and 58 into Hell, with the 70 target before Hell that MrLlama recommends.',
      sources: [leveling(), nightmare(20), nightmare(6238), hell(6093)],
    },
    {
      title: 'Thunder Storm and Arcane Sanctuary',
      text: 'Maxroll lists Thunder Storm as a one-point skill and MrLlama calls it pretty worthless but fun. Do not use it in Arcane Sanctuary because the mini-stun breaks up Specter lines.',
      sources: [maxroll(), nightmare(6471)],
    },
    {
      title: 'Crack of the Heavens and Terror Zones',
      text: 'Maxroll treats sunder charms and Terror Zones as core from the 2022 changelog onward; the 2021 guide predates both and answers immunities with Infinity, a Lower Resist wand or self-wielding Infinity.',
      sources: [maxroll(), guide(559), guide(822)],
    },
  ],
}
