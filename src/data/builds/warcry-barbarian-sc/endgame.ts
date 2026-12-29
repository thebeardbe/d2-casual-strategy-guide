import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollWarCry)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const breakpointSource = () => src(SOURCE.maxrollBreakpoints)
const d2data = () => src(SOURCE.d2data)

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
  farm('endgame-mausoleum', 'Mausoleum', 'hell', 1, 'All item types, maximum area level and leveling.', 'Starter-friendly max area level stop.', [maxroll()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and leveling.', 'Starter-friendly max area level stop.', [maxroll()], true),
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes, Key of Terror and charms.', 'Solid rune stop and key dropper the build handles well.', [maxroll(), scHell(1200), rotwHell(967)]),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'Starter-friendly council stop for charms, jewels and runes.', [maxroll(), rotwHell(6433)], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop; leap onto the pack to stun it before War Cry.', [maxroll()], true),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore War Cry Singer Barbarian that levels as a Double Swing melee Barbarian, respecs at level 31 into War Cry and dual Spirit Crystal Swords, and clears with area stun damage plus Battle Orders buffs. It is cheap to start, strong at crowd control and good at Travincal, Pindleskin and the Pit once geared.',
  summarySources: [maxroll(), leveling(), scNormal(29), guide(103)],
  skillPlan: {
    currentAt75:
      'At level 75: 18 War Cry, 18 Battle Cry, 17 Taunt, 8 Battle Orders, 4 Howl, 1 each in Battle Command, Shout, Bash, Stun, Concentrate, Leap, Leap Attack, Whirlwind, Mace Mastery, Increased Stamina, Increased Speed, Iron Skin and Natural Resistance, for 78 points spent.',
    finalTarget:
      'Max War Cry, Battle Cry, Taunt, Battle Orders and Howl, with one point each in Battle Command, Shout, Bash, Stun, Concentrate, Leap, Leap Attack, Whirlwind, Mace Mastery, Increased Stamina, Increased Speed, Iron Skin, Natural Resistance, Find Potion, Find Item and Grim Ward.',
    remaining:
      'Put the 8 Nightmare and Hell quest points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) into War Cry 2, Battle Cry 2, Taunt 3 and Howl 1 to reach the level 75 target. After 75, finish Battle Orders to 20, then Howl to 20, add one point each in Find Potion, Find Item and Grim Ward, and put the 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) into Vitality.',
    differenceNote:
      'The leveling plan follows Maxroll leveling order War Cry, Battle Cry, Taunt and Howl and keeps Battle Orders at 8 at 75, while Maxroll endgame raises Battle Orders before Howl; the 8 Nightmare and Hell quest points finish War Cry, Battle Cry, Taunt and Howl first.',
    sources: [maxroll(), leveling(), guide(103), guide(197), rotwHell(521), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '43 for Crystal Swords and Flails; raise only for heavier gear bases.',
      note: 'Strength only unlocks gear and does not raise War Cry damage. 43 covers a Crystal Sword and a Heart of the Oak Flail, while 50 covers Harlequin Crest, 55 a Mage Plate Enigma, 118 Arreat\'s Face and 156 a Spirit Monarch or Stormshield; move points from Vitality only if you choose that upgrade.',
      sources: [leveling(), maxroll(), guide(329), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '70 from the leveling plan; no extra Dexterity for block on the dual-wield setup.',
      note: 'War Cry always hits, so Dexterity adds no damage and only unlocks gear such as a Flail at 35 Dexterity. The plan keeps the 70 Dexterity from the respec and levels 32 to 40; a shield block setup would invest more Dexterity, and the Hardcore Stormshield plan uses 130 Dexterity for 75% block.',
      sources: [leveling(), maxroll(), guide(334), scHell(10924), d2data()],
    },
    {
      stat: 'Vitality',
      target: '337 at level 75 with the Normal Lam Esen points; every spare point goes here.',
      note: 'Barbarian Vitality gives 4 life per point, the highest of any class, and Battle Orders multiplies that life pool. With 13 Strength, 50 Dexterity and 312 Vitality spent, level 75 ends at 43 Strength, 70 Dexterity, 337 Vitality, 10 Energy and 375 points spent; the 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go here too.',
      sources: [scNormal(140), maxroll(), leveling(), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 10; no points in the leveling plan.',
      note: 'Insight, Battle Orders and mana gear cover War Cry costs. A few optional points raise your mana pool and mana potion crit chance, taken out of Vitality if you want them.',
      sources: [scNormal(164), scNightmare(202), guide(336), rotwNightmare(8188), rotwHell(31), maxroll()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura for the endgame, hired from Greiz.',
    note: "Use an Act 2 Prayer or blessed aim mercenary while leveling with Insight, because Meditation carries the Prayer aura for doubled healing. Might with The Reaper's Toll is the endgame target.",
    differenceNote:
      "Maxroll endgame uses Might with The Reaper's Toll, while Maxroll leveling suggests an Act 1 Fire mercenary at level 20 and the playthroughs used Act 2 Prayer or blessed aim with Insight before weighing Might or Holy Freeze in Hell.",
    sources: [maxroll(), leveling(), scNightmare(1514), scNightmare(2072), scHell(4449), rotwNormal(3300), rotwHell(5951)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '105% for the starter and standard setup; 200% for the Magic Find variant.',
      note: 'Barbarian FCR breakpoints are 0, 9, 15, 20, 37, 39, 63, 86, 105 and 200 for 13 down to 7 frames. Aim for 63 early, 105 as the standard target and 200 only on the Magic Find setup.',
      sources: [breakpointSource(), maxroll(), scNightmare(6026), rotwNightmare(12000)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '48% FHR for 5 frames.',
      note: 'Maxroll aims for at least the 48% FHR breakpoint; the breakpoints are 0, 7, 15, 27, 48, 86 and 200 for 9 down to 3 frames. Spirit supplies 55% FHR and Stealth supplies 25% FHR.',
      sources: [breakpointSource(), maxroll(), guide(671), d2data()],
    },
    {
      name: 'Attack speed (IAS)',
      target: 'Not needed for War Cry.',
      note: 'War Cry uses Faster Cast Rate, not Increased Attack Speed, so there is no IAS breakpoint for the caster setup.',
      sources: [maxroll(), guide(1250)],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'Only matters if you carry a shield for block.',
      note: 'Faster Block Rate breakpoints are 0, 9, 20, 42 and 86 for 7 down to 3 frames. The softcore dual-wield plan has no block, while a Stormshield Hardcore setup invests Dexterity for 75% block.',
      sources: [breakpointSource(), maxroll(), scHell(10924)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Respec timing conflict',
      text: 'Maxroll Season 16 uses one respec at level 31 after Normal Cows, the 2021 and 2022 videos respec at level 30 on Nightmare entry, and the RotW Hardcore run spent two respecs at level 18 and Nightmare entry. This plan uses the level 31 respec with 34 legal points.',
      sources: [leveling(), guide(190), scNightmare(105), rotwNormal(2789), rotwNightmare(560)],
    },
    {
      title: 'Dexterity and block conflict',
      text: 'Maxroll leveling asks for enough Dexterity to keep 50% block from level 40 without giving a number, while Maxroll endgame Standard says enough Strength for gear then Vitality and only the Hardcore variant wants 130 Dexterity for Stormshield block. The softcore caster dual-wields two Spirit swords, so this plan keeps the printed 70 Dexterity and puts every later point into Vitality.',
      sources: [leveling(), maxroll(), scHell(10924), rotwHell(6447)],
    },
    {
      title: 'Battle Orders versus Howl order',
      text: 'Maxroll leveling order is War Cry, Battle Cry, Taunt and Howl, while Maxroll endgame raises Battle Orders before Howl. At 75 this plan leaves Battle Orders at 8 and Howl at 4; the 8 Nightmare and Hell quest points finish the damage skills first, then later points go to Battle Orders and Howl.',
      sources: [leveling(), maxroll(), rotwHell(6358), rotwHell(6391)],
    },
    {
      title: 'Skill list omissions',
      text: 'Maxroll endgame one-point list omits Find Potion, Increased Stamina, Shout and Battle Command, but the game needs them as prerequisites and Maxroll gameplay and the 2021 guide both use Battle Command. This plan includes those prerequisite points in the 34-point respec.',
      sources: [maxroll(), guide(150), guide(155), d2data()],
    },
    {
      title: 'Spirit versus Heart of the Oak',
      text: 'Dual Spirit Crystal Swords carry the leveling and starter setup, and Heart of the Oak replaces Spirit as gear improves. The 2022 Hell run preferred dual Heart of the Oak at the top end, which matches the newer Maxroll gear table.',
      sources: [maxroll(), guide(413), scHell(580), scHell(10966)],
    },
    {
      title: 'Energy investment conflict',
      text: 'Maxroll leveling takes no Energy, while MrLlama put points into Energy for mana and mana potion crit chance and the RotW Hardcore run called it viable but optional. This plan keeps base 10 Energy because Insight, Battle Orders and mana gear cover the cost, and you can trade a few Vitality points into Energy if you want.',
      sources: [leveling(), scNormal(164), guide(336), scHell(156), rotwNightmare(8188), rotwHell(31)],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll endgame wants an Act 2 Might mercenary with The Reaper\'s Toll, while Maxroll leveling suggests an Act 1 Fire mercenary and the playthroughs used Act 2 Prayer or blessed aim with Insight before discussing Might or Holy Freeze in Hell. Use Prayer or blessed aim with Insight while leveling, then switch to Might with The Reaper\'s Toll.',
      sources: [maxroll(), leveling(), scNightmare(1966), scHell(4449), rotwNormal(3300), rotwHell(5951)],
    },
    {
      title: 'Level expectations',
      text: 'Maxroll targets level 31 after Cows, 40 after Act 1 Nightmare and 75 after Hell, while the softcore playthrough ended Normal at 29 to 30, Nightmare at 60 and Hell Baal at 71 and the RotW Hardcore run was 38 at the end of Normal, 67 at Hell entry and 74 at Baal. Level ranges are playstyle, so use Eldritch, Pindleskin or Nightmare Terror Zones to reach 75 if you are short.',
      sources: [leveling(), scNormal(12423), scNightmare(12400), scHell(10531), rotwNormal(10323), rotwNightmare(10184), rotwHell(6158)],
    },
    {
      title: 'Physical immunes and Grim Ward',
      text: 'War Cry cannot damage physical immunes in Hell, but its stun still works, so leave them to the mercenary or skip them. Grim Ward breaks exactly 100% physical resistance unless Find Potion is increased, cannot be cast on undead corpses, and makes monsters flee; The Reaper\'s Toll Decrepify and Bone Break cover the rest.',
      sources: [scHell(367), scHell(410), rotwHell(1027), rotwHell(1068), maxroll()],
    },
    {
      title: 'Hardcore and softcore differences',
      text: 'The RotW Hardcore run over-leveled to 38 at the end of Normal and 67 at the start of Hell, maxed Battle Orders before damage and had no Find Item points at 74. The softcore playthrough ended Hell at 71 with War Cry and Battle Cry maxed and 3 hard points in Natural Resistance, while Hardcore adds Stormshield with 130 Dexterity for 75% block.',
      sources: [rotwNormal(10323), rotwNightmare(10184), rotwHell(6363), rotwHell(6391), scHell(10890), scHell(10956), maxroll()],
    },
    {
      title: 'Points past 75 and full max',
      text: 'A full max of the damage skills, Battle Orders and one-point utilities takes about level 97 according to the RotW Hardcore run. If you are happy around 2500 life, you can respec some Battle Orders into damage later, and Find Item nearly doubles drops so it is worth one point.',
      sources: [rotwHell(521), rotwHell(6387), rotwHell(6404), maxroll(), guide(155)],
    },
    {
      title: 'Magic Find variant',
      text: 'The Maxroll Magic Find variant stacks Magic Find on the swap and charms, reaches the 200% Faster Cast Rate breakpoint and uses Find Item, which benefits from Magic Find. It also targets 2500 to 3500 life before shift-clicking Energy to sustain casting costs.',
      sources: [maxroll(), guide(584), guide(626), scNormal(6608)],
    },
    {
      title: 'War Cry mana cost',
      text: 'War Cry costs 40 mana at skill level 1 plus 0.75 per level, about 25.7 mana at skill level 22 with plus skills. Insight, flat mana, mana per kill and Battle Orders keep the spam going.',
      sources: [d2data(), scHell(11252), scHell(547), maxroll()],
    },
  ],
}
