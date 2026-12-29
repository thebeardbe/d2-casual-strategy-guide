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
const endgame = (): SourceRef => src(SOURCE.maxrollFury)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const attackSpeed = (): SourceRef => src(SOURCE.maxrollAttackSpeed)
const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.furyGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const scHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const scEndgame = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scEndgame, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))

const statTargets: EndgameStatTarget[] = [
  {
    stat: 'Strength',
    target: '125 total at level 75 with 110 allocated plus base 15. Push to 189 for a Colossus Blade or 196 for a Feral Axe, or spend 200 to 300 points on Strength for the damage variant.',
    note: 'The levelling plan stops at gear requirements: 35 Large Axe through 125 Gore Rider. Strength also adds physical damage to Fury, which is why Maxroll Standard and Magic Find spend 200 to 300 stat points on it, while the Starter and Ubers variants and the MrLlamaSC runs keep Strength for gear and put the rest into Vitality.',
    sources: [endgame(), guide(6, 33), rotwHell(0, 26), scEndgame(10, 10), d2data()],
  },
  {
    stat: 'Dexterity',
    target: '45 total at level 75 with 25 allocated plus base 20. 43 covers a Battle Sword or Bearded Axe, 103 a Cryptic Axe, 110 a Colossus Blade, 118 a Thresher and 136 a Phase Blade.',
    note: 'Dexterity unlocks weapons and adds attack rating, so a little early helps you hit. There is no block plan because shapeshifted block uses hit recovery frames; the Hardcore Grief Phase Blade plus Stormshield route needs 136 Dexterity and 75% block, which this Softcore plan does not use.',
    sources: [scHell(1, 2), normal(6, 15), rotwNormal(8, 36), rotwNormal(9, 12), endgame(), d2data()],
  },
  {
    stat: 'Vitality',
    target: '265 total at level 75 with 240 allocated plus base 25. The 10 Nightmare and Hell Lam Esen points take it to 275 total.',
    note: 'Vitality gives 2 life per point and is the dump stat. Lycanthropy adds 5% life per level and Oak Sage multiplies the total, so move points out only for a heavier gear base.',
    sources: [guide(6, 41), rotwNormal(31, 29), rotwNormal(31, 35), endgame(), d2data()],
  },
  {
    stat: 'Energy',
    target: 'Base 20 with 0 allocated points.',
    note: 'No points go into Energy. Mana from gear, potions and an Insight mercenary covers the small Fury cost, and both Maxroll and the MrLlamaSC runs spend none.',
    sources: [guide(6, 47), guide(6, 49), rotwHell(0, 26), endgame()],
  },
]

const breakpointList: Breakpoint[] = [
  {
    name: 'Attack speed (Fury and Werewolf)',
    target: 'No printed ladder; use the D2Planner. 70 total IAS on a Headstriker with 4 base Werewolf points gives 6.5 frames, and 6 Werewolf points with a Large Axe gives 10 frames with no IAS.',
    note: 'Fury is a rollback skill with different first, middle and last attack lengths, so Maxroll says to use the D2Planner. In werewolf form weapon IAS goes straight into the weapon speed modifier, so on-weapon IAS matters far more than off-weapon IAS.',
    sources: [attackSpeed(), breakpoints(), endgame(), scHell(85, 48), scHell(86, 53), rotwNormal(10, 5), rotwNormal(10, 19), rotwNormal(12, 20), scEndgame(2, 20)],
  },
  {
    name: 'Faster Hit Recovery (Werewolf)',
    target: '42% FHR for 4 frames; 86% FHR for 3 frames.',
    note: 'Werewolf FHR thresholds are 0 / 9 / 20 / 42 / 86 / 280 for 7 / 6 / 5 / 4 / 3 / 2 frames, and the guide target is 42% or 86%.',
    sources: [breakpoints(), endgame()],
  },
  {
    name: 'Faster Hit Recovery (human form)',
    target: 'Not a priority in werewolf form.',
    note: 'One-handed swinging weapons use 0 / 3 / 7 / 13 / 19 / 29 / 42 / 63 / 99 / 174 / 456 and other weapons use 0 / 5 / 10 / 16 / 26 / 39 / 56 / 86 / 152 / 377. This only matters if you swap out of form or carry a shield.',
    sources: [breakpoints()],
  },
  {
    name: 'Block rate',
    target: 'No block target.',
    note: 'A shapeshifted Druid uses hit recovery frames for blocking, which is slow, so shields are a liability and the plan runs two-handers. Only the Hardcore Stormshield route builds 75% block with 136 Dexterity.',
    sources: [rotwNormal(8, 36), rotwNormal(9, 12), rotwNormal(67, 1), rotwNormal(68, 0), endgame()],
  },
  {
    name: 'Feral Rage buff',
    target: '20 seconds at every level.',
    note: 'Refresh Feral Rage with one hit between Fury bursts to keep the red ball at maximum.',
    sources: [guide(5, 40), guide(5, 51), endgame()],
  },
  {
    name: 'Mark of the Wolf and Mark of the Bear',
    target: 'Refresh every 3 minutes (180 seconds).',
    note: 'Bear form plus one Maul hit gives Mark of the Bear, then shift back to wolf for the rest; reapply before the 3 minute timer runs out.',
    sources: [endgame()],
  },
]

const notes: EndgameNote[] = [
  {
    title: 'Unavailable video and chapter note',
    text: "MrLlamaSC's Hardcore Nightmare video for RotW (aIHhK6Llw1Q) is unavailable, so the 2026 Hardcore Nightmare stage is not cited. The 2026 Hardcore Hell video (6f_d9Yogsk0) has no chapters, so its timestamps are raw times.",
    sources: [endgame(), rotwHell(0, 26)],
  },
  {
    title: 'Strength for gear or for damage',
    text: 'Maxroll Standard and Magic Find put 200 to 300 stat points into Strength for Fury damage. Maxroll Starter and Ubers plus the MrLlamaSC runs stop at gear requirements and put the rest into Vitality; this plan follows the gear-only rule and lists the Strength line as an endgame option.',
    sources: [endgame(), guide(6, 33), rotwHell(0, 26)],
  },
  {
    title: 'Heart of Wolverine or Oak Sage',
    text: 'Maxroll Standard maxes Heart of Wolverine while its Hardcore section advises maxing Oak Sage for extra tankiness. Both MrLlamaSC Hell runs respec to Oak Sage for survival, so treat Oak Sage as the tanky Hell option.',
    sources: [endgame(), scEndgame(9, 48), rotwHell(172, 36)],
  },
  {
    title: 'Hidden prerequisites',
    text: 'Fury requires one point in Rabies, and Summon Grizzly costs 5 points in total: Raven 1, Oak Sage 1, Summon Spirit Wolf 1, Summon Dire Wolf 1 and Summon Grizzly 1. Maxroll leaves Rabies off its printed list and lists Grizzly as one point; Oak Sage is already on the level pages and the 8 Endgame quest points finish the chain.',
    sources: [d2data(), endgame()],
  },
  {
    title: 'Skill order and Feral Rage',
    text: 'Maxroll prints Werewolf, Lycanthropy, Fury, Feral Rage and Heart of Wolverine last, while MrLlamaSC maxes Fury first. This plan maxes Werewolf, Fury, Lycanthropy and then gives Feral Rage the leftover points; the 2026 Hardcore Hell run calls 7 to 8 points in Feral Rage a solid amount.',
    sources: [endgame(), scHell(71, 11), rotwHell(0, 53), rotwHell(1, 0)],
  },
  {
    title: 'Levelling guide is the caster route',
    text: "Maxroll's Fury page points at the Druid leveling guide, but that guide is the Fire and Wind caster route. Every MrLlamaSC Fury run levels melee from level 1 with Werewolf, Lycanthropy and Feral Rage and no mandatory respec.",
    sources: [endgame(), leveling(), normal(5, 2), rotwNormal(19, 49)],
  },
  {
    title: 'Mercenary aura and weapon',
    text: "Maxroll Standard uses an Act 2 Might mercenary with Pride, Starter uses an Act 5 Frenzy mercenary with two Lawbringers, and MrLlamaSC prefers an Act 2 mercenary with The Reaper's Toll for Decrepify. Maxroll warns the mercenary lags behind in werewolf form and cannot be repositioned, so Might plus Insight then Reaper's Toll or Pride is the practical path.",
    sources: [endgame(), guide(15, 16), guide(15, 26), leveling()],
  },
  {
    title: 'Best weapon conflict',
    text: 'Maxroll ranks Breath of the Dying in an Archon Staff close to the highest overall DPS while its Standard and Ubers variants list Eternity Archon Staff. MrLlamaSC\'s favourites are an ethereal upgraded Ribcracker and, in the 2025 runs, Headstriker into Crescent Moon; use Crescent Moon or Ribcracker until the top runes arrive.',
    sources: [endgame(), guide(10, 4), scHell(136, 52)],
  },
  {
    title: 'Shield or no shield',
    text: 'Maxroll lists an off-hand column with Phoenix, Stormshield and Sanctuary, while the MrLlamaSC runs refuse shields because a shapeshifted block uses slow hit recovery frames. This plan runs two-handers and only uses Rhyme as an optional Cannot Be Frozen crutch.',
    sources: [endgame(), rotwNormal(67, 1), rotwNormal(68, 0)],
  },
  {
    title: 'Hardcore differences',
    text: 'Hardcore keeps the same skills but maxes Oak Sage instead of Heart of Wolverine, stacks resistances to 85 over cap in Hell, uses Thundergod\'s Vigor against Burning Souls and builds damage reduction with Metamorphosis plus String of Ears, Crown of Ages or Grief plus Stormshield.',
    sources: [endgame(), rotwNormal(66, 54), rotwNormal(68, 52), rotwHell(0, 26)],
  },
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Fury Werewolf that levels as a melee Druid from level 1 with no mandatory respec, maxes Werewolf, Fury, Lycanthropy and Feral Rage, and finishes Hell with cheap two-handers, Death\'s set and Crescent Moon before upgrading into Jalal\'s Mane, Metamorphosis, Fortitude and Eternity or Breath of the Dying. It has no block target, so spare points go into Vitality and the 8 Nightmare and Hell quest points finish the Grizzly chain.',
  summarySources: [endgame(), guide(1, 30), rotwNormal(19, 49), scEndgame(9, 48)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Werewolf, 20 Lycanthropy, 20 Fury, 15 Feral Rage, 1 Rabies, 1 Oak Sage and 1 Heart of Wolverine, for 78 points spent.',
    finalTarget:
      'With the 8 Nightmare and Hell quest points: 20 Werewolf, 20 Lycanthropy, 20 Fury, 15 Feral Rage, 3 Heart of Wolverine, 1 Rabies, 1 Werebear, 1 Maul, 1 Oak Sage, 1 Raven, 1 Summon Spirit Wolf, 1 Summon Dire Wolf and 1 Summon Grizzly, for 86 points total. After that, max Heart of Wolverine last and put spare points into Summon Dire Wolf for more Grizzly life.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) go into the missing summon and shapeshifting one-pointers: Raven 1, Summon Spirit Wolf 1, Summon Dire Wolf 1, Summon Grizzly 1, Werebear 1, Maul 1 and Heart of Wolverine +2. Oak Sage is already at 1 on the level pages, so the full Grizzly chain costs 5 points: Raven, Oak Sage, Summon Spirit Wolf, Summon Dire Wolf and Summon Grizzly; Nightmare and Hell Lam Esen's Tome also adds 10 stat points (5 per difficulty) for Vitality.",
    differenceNote:
      "Maxroll's printed max order is Werewolf, Lycanthropy, Fury, Feral Rage and Heart of Wolverine last, and it omits the Rabies prerequisite and treats Grizzly as one point. The level pages max Werewolf, Fury and Lycanthropy first, keep Rabies at 1 and leave Feral Rage at 15, then the Endgame points finish the Grizzly chain and add Werebear and Maul for Metamorphosis marks; no respec is needed on the default path and the optional Hell Oak Sage switch is the tanky alternative.",
    sources: [endgame(), guide(1, 30), guide(6, 18), scHell(71, 11), rotwHell(172, 36), d2data()],
  },
  statTargets,
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might.',
    note: 'Might boosts your physical damage and your Grizzly, and Insight solves mana early. Upgrade to The Reaper\'s Toll for Decrepify or Pride for more damage once you have the runes.',
    differenceNote: "Maxroll's Starter variant uses an Act 5 Frenzy mercenary with two Lawbringers for Decrepify and Sanctuary, and says an Act 2 Might mercenary with Hustle works if you wear Unbending Will. Maxroll warns the mercenary lags behind in werewolf form and cannot be repositioned, so use Decrepify as a bonus rather than a requirement.",
    sources: [endgame(), guide(15, 16), guide(15, 26), leveling(), normal(5, 2)],
    gear: MERC_GEAR,
  },
  breakpoints: breakpointList,
  farmingSpots: FARMING_SPOTS,
  notes,
}
