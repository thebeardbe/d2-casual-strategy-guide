import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const maxroll = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const attackSpeed = () => src(SOURCE.maxrollAttackSpeed)
const breakpoints = () => src(SOURCE.maxrollBreakpoints)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const d2data = () => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
  players?: string,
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
    ...(players ? { players } : {}),
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Starter-friendly Hell rune stop for Honour, Oath, Crescent Moon, Unbending Will, Obedience, Hustle and Lawbringer runes.', [maxroll(), scHell(1058), scHell(1958)], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types, maximum area level and leveling.', 'Starter-friendly maximum area level stop with dense packs.', [maxroll()], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewellery.', 'Non-starter boss farm that is best when she is terrorized.', [maxroll(), scHell(3478)]),
  farm('endgame-stony-tombs', 'Stony Tombs', 2, 'All item types, maximum area level and leveling.', 'Starter-friendly Act 2 maximum area level stop.', [maxroll()], true),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'Non-starter key target in the Arcane Sanctuary.', [maxroll()]),
  farm('endgame-travincal', 'Travincal', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'The Council drops an abundance of items; reset a bad pull and use Taunt to split them.', [maxroll(), scHell(6925), scHell(6942)]),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques and sets.', 'Non-starter boss farm for uniques and sets.', [maxroll(), scHell(4600)]),
  farm('endgame-river-of-flame', 'City of the Damned and River of Flame', 4, 'All item types, maximum area level and leveling.', 'Non-starter Act 4 Hell area stop on the way to Chaos Sanctuary.', [maxroll()]),
  farm('endgame-chaos', 'Chaos Sanctuary and Diablo', 4, 'All item types, maximum area level, leveling, uniques and sets.', 'Headline Maxroll farm once you have crushing blow and physical immunity cover.', [maxroll(), scHell(5078), scHell(5513)]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and leveling.', 'Starter-friendly super unique next to the Frigid Highlands waypoint.', [maxroll(), scHell(12974)], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and leveling.', 'Starter-friendly super unique on the way through the Frigid Highlands.', [maxroll(), scNormal(12189)], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and leveling.', 'Non-starter super unique stop outside Nihlathak Temple.', [maxroll()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and leveling.', 'Non-starter key target; watch corpse explosion danger.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep, Throne of Destruction and Baal', 5, 'All item types, maximum area level, uniques, sets and leveling.', 'Non-starter endgame area and Baal wave stop.', [maxroll(), scHell(6624), scHell(12998)]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Frenzy Barbarian that dual-wields one-handed weapons, builds Frenzy stacks for attack speed and movement, then spends them on Double Swing. Battle Orders, Battle Cry and a Might mercenary carry the defense, and dual Honour maces or dual Grief Phase Blades turn it into a strong Chaos Sanctuary, Pit and Travincal farmer.',
  summarySources: [maxroll(), leveling(), guide(250), scNormal(6587), scHell(13012), scNightmare(20386)],
  skillPlan: {
    currentAt75:
      'At level 75 the level pages have 19 Frenzy, 19 Mace Mastery, 14 Battle Orders, 15 Double Swing and 11 one-pointers for 78 points spent. The one-pointers are Bash, Double Throw, Iron Skin, Howl, Shout, Taunt, Battle Cry, Battle Command, Increased Stamina, Increased Speed and Natural Resistance.',
    finalTarget:
      'Max Frenzy, Double Swing, Mace Mastery and Battle Orders at 20 each, put the remaining points into Berserk to reach 17 at level 99, and keep one point each in Stun, Concentrate and the 11 leveling one-pointers: Bash, Double Throw, Iron Skin, Howl, Shout, Taunt, Battle Cry, Battle Command, Increased Stamina, Increased Speed and Natural Resistance. That spends the full 110 points available at level 99. Maxroll\'s 118-point list also wants Berserk 20 plus Find Potion, Find Item, Grim Ward, Leap and Leap Attack, which sit beyond the 110-point cap.',
    remaining:
      'The 8 Nightmare and Hell quest skill points (4 per difficulty from Den of Evil, Radament and Izual) finish Frenzy 19 to 20 (+1), Mace Mastery 19 to 20 (+1) and Battle Orders 14 to 20 (+6). The 24 level-up points from 76 to 99 finish Double Swing 15 to 20 (+5), then take Stun 1, Concentrate 1 and Berserk to 17 (+19: 1 + 1 + 17), for 110 total points at level 99. Maxroll\'s 118-point list also wants Berserk 20 plus Find Potion, Find Item, Grim Ward, Leap and Leap Attack, which do not fit under the 110-point cap. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go into Vitality.',
    differenceNote:
      'The level pages stop at 78 points: 74 level-up points plus the 4 Normal quest points. The 8 Nightmare and Hell quest points and levels 76 to 99 finish the 110-point level 99 target; maxing Taunt to 20 instead of Berserk is a valid older alternative because Taunt adds 8% Frenzy damage per level.',
    sources: [maxroll(), guide(75), scHell(13006), scHell(13012), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '90 base at 75, which is 103 with 13 from gear for a Divine Scepter; 125 for Arreat\'s Face at 118 and Gore Rider at 125; 138 for a Berserker Axe; 185 for an Oath Balrog Blade.',
      note: 'Strength mainly unlocks weapon and armor bases. The level plan reaches 90 base Strength by level 34 and stays there for dual Honour, then a dual Grief Phase Blade target is 125 Strength and 136 Dexterity with the rest in Vitality.',
      sources: [maxroll(), guide(317), scNightmare(14641), scHell(13015), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '73 at 75 for a Knout; 59 for a Berserker Axe; 87 for a Balrog Blade; 118 for a Thresher; 136 for a Phase Blade or Unbending Will.',
      note: 'Dexterity unlocks weapon bases and adds a little Attack Rating, which matters because a missed first Frenzy swing also weakens the second swing. The softcore plan carries no shield and has no block target.',
      sources: [maxroll(), guide(325), scNormal(764), scNightmare(14641), scNightmare(17665), attackSpeed(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '287 at 75 with 375 allocated points; every spare point plus the 10 Nightmare and Hell Lam Esen points go here.',
      note: 'Vitality gives 4 life per point and Battle Orders multiplies that pool, which is your main defense while standing in melee. The playthrough had almost 2,400 life early in Hell.',
      sources: [maxroll(), guide(330), scNormal(37), scHell(1512), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 10; no points.',
      note: 'Energy gives only 1 mana per point. Insight Meditation, mana leech, Lore mana per kill and Double Swing\'s free cast at skill level 9 cover the mana cost.',
      sources: [maxroll(), scNormal(927), scNormal(6659), scHell(160), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary from Greiz with Might aura.',
    note: 'Might adds physical damage, and the Reaper\'s Toll Decrepify breaks some physical immunities and slows enemies. Keep him alive with Battle Orders, life steal on his weapon or helm, and shift plus 1 to 4 potions.',
    differenceNote:
      'The 2025 softcore playthrough hired a Normal Act 2 mercenary and later wanted Might, with Holy Freeze as the safe fallback if he kept dying. The Maxroll Magic Find variant uses an Act 5 mercenary with Lawbringer, Guillaume\'s Face and Treachery instead.',
    sources: [maxroll(), leveling(), guide(918), guide(939), scNormal(3674), scNightmare(9197), scHell(12157), scHell(12296), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Hit Recovery',
      target: 'Aim for at least 27% FHR. Barbarian FHR is 0% 9 frames, 7% 8, 15% 7, 27% 6, 48% 5, 86% 4 and 200% 3.',
      note: 'Stealth gives 25% FHR, Smoke and Duress 20%, Twitchthroe 20% and Guillaume\'s Face 30%.',
      sources: [maxroll(), breakpoints(), d2data()],
    },
    {
      name: 'Faster Cast Rate on swap',
      target: 'Aim for at least 63% FCR on weapon swap. Barbarian FCR is 0% 13 frames, 9% 12, 15% 12, 20% 11, 37% 10, 39% 10, 63% 9, 86% 9, 105% 8 and 200% 7.',
      note: 'FCR speeds up Battle Orders, Battle Command, Battle Cry, Shout, Taunt, Find Item, Grim Ward and Teleport; Skin of the Vipermagi gives 30%, Heart of the Oak and Call to Arms help on swap.',
      sources: [maxroll(), breakpoints(), scHell(13046)],
    },
    {
      name: 'Frenzy and Double Swing attack speed',
      target: 'Frenzy V inc = 70 + SIAS + EIAS - WSM per weapon, and Double Swing V inc = 120 + average WSM + SIAS + EIAS; EIAS = 120 x IAS item / (120 + IAS item) and V inc is capped from 15 to 175.',
      note: 'Derived from the Maxroll attack speed equations and d2data weapon speeds at zero Frenzy stacks: dual Honour Divine Scepter and Knout with no IAS is 11/22 frames on Frenzy and 8 on Double Swing; 20% IAS is 9/18 and 7; 40% IAS is 7/15 and 6. Dual Grief Phase Blades at 30% IAS is 7/14 and 7.5 frames, and at 40% IAS is 6/14 and 7.5.',
      sources: [attackSpeed(), maxroll(), scHell(2990), d2data()],
    },
    {
      name: 'Weapon speed modifiers',
      target: 'Phase Blade -30; Divine Scepter, Knout, Flail and War Scepter -10; Dimensional Blade, Berserker Axe and Balrog Blade 0; Colossus Blade +5; Morning Star and Executioner Sword +10.',
      note: 'The Phase Blade and Colossus Blade can reach the same Frenzy frames, but the Phase Blade needs far less IAS; lower is faster.',
      sources: [attackSpeed(), scHell(2990), scHell(3015), d2data()],
    },
    {
      name: 'Attack Rating and character level',
      target: 'Stack Attack Rating and stay above the area level.',
      note: 'Hit chance uses Attack Rating against monster defense and your level against monster level; if the first Frenzy swing misses, the second swing uses the first weapon speed and hit values.',
      sources: [scNormal(764), scNightmare(17665), attackSpeed(), maxroll(), d2data()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Respec count and timing',
      text: 'The level plan uses one Akara respec at 24 for 27 skill points and 115 stat points. The playthrough used a second respec around level 46 for the Honour mace requirements; the level 25 to 46 stat rules reach the same 90 base Strength and 73 Dexterity, or you can spend the second respec there, leaving one spare.',
      sources: [scNormal(6587), scNormal(6642), scNightmare(14641), scNightmare(14825), leveling()],
    },
    {
      title: 'Fifth maxed skill: Berserk or Taunt',
      text: 'Maxroll maxes Berserk fifth because it adds Frenzy magic damage and handles physical immunes; the 2021 guide and playthrough max Taunt because it adds 8% Frenzy damage per level. Taunt to 20 is a valid single-target alternative.',
      sources: [maxroll(), guide(67), guide(75), scHell(7823), scHell(13006), d2data()],
    },
    {
      title: 'Battle Orders level correction',
      text: 'The 2021 guide first said Battle Orders at 18 then corrected it to 24; game data requires level 24 and Shout first.',
      sources: [guide(177), guide(201), d2data()],
    },
    {
      title: 'Weapon mastery family',
      text: 'Mace Mastery matches the Flails, Knouts and scepters the level plan uses; respec to Blade Mastery for Phase Blades or Axe Mastery for Berserker Axes when you commit to those bases.',
      sources: [guide(273), maxroll(), scNormal(6786), d2data()],
    },
    {
      title: 'Dual Grief versus dual Honour',
      text: 'Dual Grief Phase Blades are the Maxroll Standard target, while the 2025 playthrough ended Hell around level 70 with dual Honour in a Knout and Divine Scepter because it never found a Lo rune. Both are valid stops on the path.',
      sources: [maxroll(), scNightmare(20386), scHell(6614), scHell(13012), d2data()],
    },
    {
      title: 'Mercenary choice and auras',
      text: 'Might is the default aura, Holy Freeze is the survival fallback if the mercenary keeps dying, and the Magic Find variant uses an Act 5 mercenary with Lawbringer for Decrepify. The Reaper\'s Toll also gives Decrepify on the Standard Act 2 mercenary.',
      sources: [maxroll(), guide(918), scNightmare(9197), scHell(12157), scHell(12296)],
    },
    {
      title: 'Physical immunity answers',
      text: 'One point Berserk, a Bone Break sunder, Grim Ward and the mercenary Decrepify handle physical immunes. Bone Break brings physical immunes to 95% resistance, so pair it with Grim Ward or Decrepify.',
      sources: [maxroll(), guide(85), scHell(1848), d2data()],
    },
    {
      title: 'Attack speed rules and Frenzy bug',
      text: 'Frenzy calculates speed per weapon while Double Swing only counts IAS on the primary weapon. A missed first Frenzy swing makes the second swing use the first weapon speed and hit values, so Attack Rating is extra valuable.',
      sources: [attackSpeed(), d2data()],
    },
    {
      title: 'No printed life or attack rating targets',
      text: 'No source in this dossier prints softcore life, defense, resistance or attack rating totals; the numeric targets are 27% FHR, 63% FCR, the maxed skill lists and d2data item requirements.',
      sources: [maxroll(), breakpoints(), d2data()],
    },
    {
      title: 'Softcore versus Hardcore',
      text: 'Softcore over-levels in Nightmare to about 60 or 61 before Hell and keeps 10 Nightmare and Hell Lam Esen points for Vitality. Maxroll Hardcore adds overcapped resistances against Conviction, Crown of Ages, Verdungo\'s or Thundergod\'s, and Dwarf Star or Wisp Projector.',
      sources: [maxroll(), scNightmare(20233), scNightmare(20801), leveling(), d2data()],
    },
    {
      title: 'Levels 71 to 75 come from farming',
      text: 'The playthrough stops around level 70 in Act 5 Hell, so levels 71 to 75 and the endgame farms come from the Maxroll farming list and Terror Zones.',
      sources: [scHell(12970), scHell(12974), maxroll(), src(SOURCE.maxrollEndgame, undefined, { derived: true, note: 'Levels 71 to 75 and the endgame farm list are derived from the Maxroll guide.' })],
    },
    {
      title: 'Patch 2.4 skill changes',
      text: 'Patch 2.4 reworked Frenzy and related warcries and added Grim Ward to the playstyle; the Maxroll guide was reworked for it, so use the newer skill rules.',
      sources: [maxroll(), scNormal(927), d2data()],
    },
  ],
}
