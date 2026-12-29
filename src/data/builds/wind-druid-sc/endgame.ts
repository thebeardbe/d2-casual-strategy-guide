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
const endgame = (): SourceRef => src(SOURCE.maxrollWind)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)
const windGuide = (minutes: number, seconds: number): SourceRef => src(SOURCE.windGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef => src(SOURCE.nightmare, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef => src(SOURCE.rotwNightmare, ts(minutes, seconds))

const statTargets: EndgameStatTarget[] = [
  {
    stat: 'Strength',
    target: 'Enough for gear only: 48 for a Broad Sword Spirit, 50 Shako, 65 Jalal\'s Mane, 91 Sandstorm Trek, 95 War Traveler or Aldur\'s Advance, 156 Spirit Monarch.',
    note: 'Strength never raises Tornado, Hurricane or Cyclone Armor damage. The plan reaches 48 by level 26 and keeps 33 points at the level 38 respec for 48 total; move points from Vitality when a new base needs more Strength.',
    sources: [windGuide(3, 54), endgame(), leveling(), d2data()],
  },
  {
    stat: 'Dexterity',
    target: 'Base 20 with 0 allocated points. Add 15 points for 35 if you use a Flail, or 55 points for 75 if you use Wizardspike.',
    note: 'Dexterity is gear only on Softcore because there is no block plan. A Flail for Heart of the Oak or Call to Arms needs 35 Dexterity, Wizardspike needs 75, and Stormshield plus 75% block is a Hardcore-only rule.',
    sources: [windGuide(4, 19), nightmare(25, 52), endgame(), d2data()],
  },
  {
    stat: 'Vitality',
    target: 'All remaining points, reaching 367 Vitality at level 75 with 342 points allocated.',
    note: 'Vitality is the only life stat at 2 life per point, and Oak Sage multiplies maximum life by 5% per level for you, your mercenary and your summons. Take points out only when a gear base needs Strength or Dexterity.',
    sources: [normal(0, 56), windGuide(1, 42), endgame(), d2data()],
  },
  {
    stat: 'Energy',
    target: 'Base 20 with 0 allocated points.',
    note: 'Spirit and Insight cover your mana, so put no points into Energy. Carry mana potions if your pool feels small.',
    sources: [windGuide(4, 3), nightmare(25, 55), endgame()],
  },
]

const breakpointList: Breakpoint[] = [
  {
    name: 'Faster Cast Rate (FCR)',
    target: '99% on the starter kit and 163% on the full setup.',
    note: 'Human-form Druid thresholds are 0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163. Use 30, 46, 68, 99 and 163 as the practical ladder. FCR only speeds the animation, not cast delays.',
    sources: [endgame(), breakpoints(), rotwNightmare(63, 11)],
  },
  {
    name: 'Faster Hit Recovery (FHR)',
    target: 'At least 42% FHR with a one-handed swinging weapon such as a Flail or sword.',
    note: 'One-handed swinging weapon thresholds are 0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456. The other-weapon table is 0, 5, 10, 16, 26, 39, 56, 86, 152 and 377.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Faster Block Rate (FBR)',
    target: '52% FBR on Hardcore only.',
    note: 'Human-form FBR thresholds are 0, 6, 13, 20, 32, 52 and 86. Softcore has no block plan.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Cast delays',
    target: 'Hurricane 6s, Fissure 2s, Molten Boulder 2s, Volcano 4s, Armageddon 6s and Firestorm 0.6s.',
    note: 'Faster Cast Rate does not reduce these cooldowns.',
    sources: [breakpoints(), endgame()],
  },
]

const notes: EndgameNote[] = [
  {
    title: 'Physical immunes and Decrepify',
    text: 'Skip physical immunes until your mercenary has The Reaper\'s Toll for Decrepify or you carry Bone Break. A unique immune to physical and cold needs mercenary Decrepify.',
    sources: [endgame(), windGuide(15, 13)],
  },
  {
    title: 'Infinity versus Reaper\'s Toll',
    text: 'Maxroll lists Infinity, but Tornado is physical damage so Conviction only helps Hurricane. Treat Infinity as optional and The Reaper\'s Toll as the default.',
    sources: [endgame(), windGuide(14, 27)],
  },
  {
    title: 'Respec timing conflict',
    text: 'Maxroll places the respec at level 38 before Nightmare Mephisto. Older runs respec around level 33 to 35 or early Act 1 Nightmare around 36; the level 38 plan leaves more points for Cyclone Armor.',
    sources: [leveling(), windGuide(2, 52), nightmare(23, 49), nightmare(4, 57)],
  },
  {
    title: 'FCR thresholds not frame counts',
    text: 'Maxroll\'s breakpoint page lists 18 frames at 0 FCR, which differs from the classic ladder. Use the threshold list and the 99 and 163 targets.',
    sources: [breakpoints(), endgame(), rotwNightmare(63, 11)],
  },
  {
    title: 'Summon timing option',
    text: 'The level plan takes the 5 summon points at the respec so every level page balances. You can move them to Hell Act 3 or later if you keep the points banked.',
    sources: [leveling(), nightmare(24, 26)],
  },
  {
    title: 'Hardcore differences',
    text: 'Hardcore adds Stormshield at 156 Strength, Dexterity to 75% block, Thundergod\'s Vigor for Souls and stacked resistances to 85 over cap. The RotW Hardcore respec still takes only Strength for gear and Vitality.',
    sources: [endgame(), rotwNightmare(98, 15)],
  },
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A wind Druid that levels with fire, respecs at 38 into Tornado and Hurricane, and clears Hell with physical and cold damage plus Oak Sage, Grizzly and Cyclone Armor. Cheap starter gear works, and Enigma turns it into a fast farmer.',
  summarySources: [endgame(), leveling(), windGuide(1, 30)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Tornado, 20 Hurricane, 20 Cyclone Armor, 12 Twister, 1 Arctic Blast, 1 Raven, 1 Oak Sage, 1 Spirit Wolf, 1 Dire Wolf and 1 Grizzly, for 78 points spent.',
    finalTarget:
      'Max Tornado, Hurricane, Cyclone Armor and Twister, with one point each in Arctic Blast, Raven, Oak Sage, Spirit Wolf, Dire Wolf and Grizzly. After level 75, max Oak Sage last and put leftover points into Summon Dire Wolf to raise Grizzly life.',
    remaining:
      'The 8 Nightmare and Hell quest points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) are not on the level pages. Put those 8 points into Twister to take it from 12 to 20 for 86 total, then max Oak Sage last and put spare points into Summon Dire Wolf. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) also belong here and go into Vitality.',
    differenceNote:
      'Maxroll\'s printed 41-point respec leaves 5 points unallocated and omits Arctic Blast, Twister, Raven, Oak Sage, Spirit Wolf and Dire Wolf. The level 38 plan includes those prerequisites and takes Cyclone Armor from 14 to 10 so the points fit exactly.',
    sources: [endgame(), leveling(), windGuide(1, 30)],
  },
  statTargets,
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Might boosts the mercenary and Grizzly damage, and Hurricane already supplies the slow Holy Freeze would give. Use Insight, Smoke and Bulwark for the starter kit, then The Reaper\'s Toll, Treachery and Guillaume\'s Face for the standard setup.',
    differenceNote:
      'Maxroll also allows an Act 5 Frenzy mercenary with one or two Lawbringers for Decrepify and Sanctuary against undead. Do not run Infinity by default because Tornado is physical, so Conviction only boosts Hurricane.',
    sources: [windGuide(13, 46), windGuide(14, 27), endgame(), leveling()],
    gear: MERC_GEAR,
  },
  breakpoints: breakpointList,
  farmingSpots: FARMING_SPOTS,
  notes,
}
