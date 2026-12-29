import type {
  Breakpoint,
  BuildEndgame,
  EndgameNote,
  EndgameStatTarget,
  SourceRef,
} from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { FARMING_SPOTS } from './endgameFarms'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFissure)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)
const fireGuide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))

const statTargets: EndgameStatTarget[] = [
  {
    stat: 'Strength',
    target: '60 total at level 75 with 45 allocated plus base 15. Raise to 113 for Ravenlore, 91 to 106 for heavier boots and belts, or 156 only for a Monarch.',
    note: 'Strength only unlocks gear and never raises fire or physical skill damage. The planned 60 covers a Crystal Sword, Kite Shield, Mage Plate and Hell shop gear; move points from Vitality if you commit to a heavier base.',
    sources: [fireGuide(4, 7), endgame(), leveling(), d2data(), hell(3, 28)],
  },
  {
    stat: 'Dexterity',
    target: 'Base 20 with 0 allocated points. Add 15 points for 35 if you use a Flail; a 50% block Monarch setup is an optional endgame variant.',
    note: 'Softcore has no block plan because blocking interrupts running and casting. Maxroll prose asks Standard and Magic Find for 50% block while its planner records 179 hard Dexterity; treat block as optional and keep Dexterity gear-only.',
    sources: [normal(1, 20), normal(2, 19), fireGuide(4, 44), endgame()],
  },
  {
    stat: 'Vitality',
    target: '340 allocated at endgame, for 365 total with base 25. At level 75 on the pages it is 330 allocated for 355 total.',
    note: 'Vitality gives 2 life per point and Oak Sage multiplies maximum life by a percentage. Put the 10 Nightmare and Hell Lam Esen points here and take points out only for gear requirements.',
    sources: [fireGuide(3, 4), normal(72, 9), endgame(), d2data(), nightmare(102, 58)],
  },
  {
    stat: 'Energy',
    target: 'Base 20 with 0 allocated points.',
    note: 'Tir runes in Leaf or Spirit, Lore mana per kill, Fissure\'s low cost and Insight on the mercenary cover mana. Carry potions instead of spending points.',
    sources: [normal(38, 8), nightmare(1, 25), endgame()],
  },
]

const breakpointList: Breakpoint[] = [
  {
    name: 'Faster Cast Rate (FCR)',
    target: '99% on the Standard kit; the Starter kit already sums to about 100%.',
    note: 'Human form Druid thresholds are 0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163. FCR speeds the animation but not the fire skill cooldowns.',
    sources: [endgame(), breakpoints(), rotwNightmare(62, 32), nightmare(61, 30)],
  },
  {
    name: 'Faster Hit Recovery (FHR)',
    target: 'At least 29% FHR; the Standard kit reaches 42 and a Spirit sword plus Stealth already gives 80.',
    note: 'One-handed swinging weapon thresholds are 0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456. The other-weapon table is 0, 5, 10, 16, 26, 39, 56, 86, 152 and 377.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Faster Block Rate (FBR)',
    target: '52% FBR on Hardcore only.',
    note: 'Human form FBR thresholds are 0, 6, 13, 20, 32, 52 and 86. Softcore has no block plan.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Cast delays',
    target: 'Firestorm 0.6s, Molten Boulder 2s, Fissure 2s, Volcano 4s, Armageddon 6s and Hurricane 6s.',
    note: 'Faster Cast Rate does not reduce these cooldowns. Maxroll skills text says Molten Boulder is 1s while the breakpoints page lists 2s; plan with 2s.',
    sources: [breakpoints(), endgame()],
  },
]

const notes: EndgameNote[] = [
  {
    title: 'Armageddon before Molten Boulder',
    text: 'Maxroll prints Molten Boulder fourth and Armageddon fifth, but every planner profile leaves Molten Boulder at 1 and maxes Armageddon. This plan follows the planner.',
    sources: [endgame(), hell(168, 32), nightmare(86, 55)],
  },
  {
    title: 'Block is optional on Softcore',
    text: 'Maxroll prose asks for 50% block while its planner records 179 hard Dexterity and the 2022 run uses 0 Dexterity. Treat block as an optional endgame shield variant, not a leveling rule.',
    sources: [endgame(), normal(1, 20), fireGuide(4, 44)],
  },
  {
    title: 'Mercenary aura conflict',
    text: 'Maxroll variant text says Act 2 Might with Infinity, while the Mercenary section says Holy Freeze with Infinity. Pick Might for damage or Holy Freeze to slow enemies inside Fissure.',
    sources: [endgame(), fireGuide(14, 4)],
  },
  {
    title: 'Magic Find variant',
    text: 'The Magic Find profile swaps Phoenix for a 4 Ist Gemmed Monarch and keeps Enigma, Heart of the Oak, Magefist, Arachnid Mesh, War Traveler, SoJ and FCR jewelry.',
    sources: [endgame()],
  },
  {
    title: 'Mephisto Starter status',
    text: 'Maxroll does not mark Hell Mephisto as a Starter spot, but the 2022 Softcore run farms him with Lower Resist cheese. Use him after a Lower Resist wand, not as a first Starter farm.',
    sources: [endgame(), hell(103, 37)],
  },
  {
    title: 'Pure fire versus wind in Hell',
    text: 'Softcore pure fire cleared Hell while the 2026 Hardcore runs switch to wind because pure fire is harder. Expect fire-immunity workarounds and stronger gear for full potential.',
    sources: [hell(168, 11), rotwNightmare(0, 40), rotwHell(40, 6)],
  },
  {
    title: 'Hardcore differences',
    text: 'Hardcore adds Stormshield at 156 Strength, Dexterity for 75% block, max Oak Sage before extra Armageddon and resistances stacked to 85 over cap. Thundergod\'s Vigor helps against Burning Souls.',
    sources: [endgame()],
  },
  {
    title: 'Cyclone Armor and summons',
    text: 'The 2021 guide liked 20 Cyclone Armor and 20 Oak Sage, while the 2022 Softcore run skips Cyclone Armor and Maxroll uses one point in each summon. One late point in Cyclone Armor is optional.',
    sources: [fireGuide(1, 24), endgame(), hell(111, 53)],
  },
  {
    title: 'No respec needed',
    text: 'Pure fire levels with the same tree it ends on. The level 38 respec is only a point reset if you misplaced points or tried another tree early.',
    sources: [normal(5, 3), hell(168, 32), leveling()],
  },
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A pure fire Druid that clears packs with Fissure, adds Firestorm and Volcano for bosses, and uses Armageddon plus one point in each summon for the endgame. Cheap Spirit, Lore, Stealth and Ancients\' Pledge gear carries the campaign, then Flickering Flame, Heart of the Oak, Enigma and Infinity finish it.',
  summarySources: [endgame(), leveling(), normal(146, 17), fireGuide(1, 24)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Firestorm, 20 Fissure, 20 Volcano, 12 Armageddon, 1 Molten Boulder, 1 Raven, 1 Oak Sage, 1 Spirit Wolf, 1 Dire Wolf and 1 Grizzly, for 78 points spent.',
    finalTarget:
      'Match the 86-point planner Starter tree: 20 Firestorm, 20 Fissure, 20 Volcano, 20 Armageddon, 1 Molten Boulder and 1 in each of Raven, Oak Sage, Spirit Wolf, Dire Wolf and Grizzly. After 86, max Oak Sage last or put spare points into Molten Boulder with one optional point in Cyclone Armor.',
    remaining:
      'The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) are not on the level pages. Put all 8 into Armageddon to take it from 12 to 20 for 86 total. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) also belong here and go into Vitality.',
    differenceNote:
      'Maxroll\'s printed max order puts Molten Boulder fourth and Armageddon fifth, but every planner profile leaves Molten Boulder at 1 and maxes Armageddon, which this plan follows. Pure fire needs no respec; the level 38 respec is only a point reset.',
    sources: [endgame(), leveling(), hell(168, 32), fireGuide(1, 24)],
  },
  statTargets,
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might or Holy Freeze aura.',
    note: 'Might boosts mercenary and Grizzly damage, while Holy Freeze slows enemies inside Fissure. Hire in Nightmare for the aura you want and give him Insight, Treachery and Bulwark first.',
    differenceNote:
      'Maxroll variant text says Might with Infinity while the Mercenary section says Holy Freeze with Infinity. Both work; Insight carries mana early and Infinity lowers enemy fire resistance endgame.',
    sources: [fireGuide(14, 4), endgame(), leveling(), normal(118, 44)],
    gear: MERC_GEAR,
  },
  breakpoints: breakpointList,
  farmingSpots: FARMING_SPOTS,
  notes,
}
