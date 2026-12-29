import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.barbGuide, at)
const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 6,
    title: 'Double Swing mana',
    text: 'Double Swing costs 8 mana with a minus 1 per level cost, so it is free at skill level 9 and gives mana back at level 10.',
    sources: [scNormal(927), d2data()],
  },
  {
    level: 13,
    title: 'Flail stat benchmark',
    text: '41 Strength and 35 Dexterity is the Flail requirement and the reason the early stat plan moves Strength and Dexterity at levels 8 to 13.',
    sources: [scNormal(1238), d2data()],
  },
  {
    level: 17,
    title: 'Battle Cry needs two prerequisites',
    text: 'Battle Cry needs Taunt, which needs Howl; Battle Orders needs Shout, which also needs Howl.',
    sources: [d2data()],
  },
  {
    level: 23,
    title: 'Izual points and the respec',
    text: 'Normal Izual gives two points and the level 24 respec needs 27 points total: 23 level-up points plus the 4 Normal quest points.',
    derived: true,
    sources: [scNormal(5460), scNormal(6587), d2data()],
  },
  {
    level: 24,
    title: 'Frenzy unlocks at 24',
    text: 'Frenzy needs Double Throw at level 12, which needs Double Swing at 6, which needs Bash. The legal first Frenzy point costs four points including its prerequisites.',
    derived: true,
    sources: [guide(190), scNormal(6587), d2data()],
  },
  {
    level: 26,
    title: 'Frenzy stack timer',
    text: 'Frenzy stacks last 6.0 seconds plus 0.4 seconds per Increased Stamina level, which is 6.4 seconds with one point in Increased Stamina.',
    sources: [scNormal(6866), scNormal(7751), d2data()],
  },
  {
    level: 30,
    title: 'Battle Orders level correction',
    text: 'The 2021 guide first said Battle Orders at 18 then corrected it to 24; game data requires level 24 and Shout first.',
    sources: [guide(177), guide(201), d2data()],
  },
  {
    level: 31,
    title: 'Attack rating and character level',
    text: 'Chance to hit depends on attack rating against monster defense and your level against monster level, so being over-leveled matters as much as gear.',
    sources: [scNormal(764), scNormal(797), scNightmare(17665), d2data()],
  },
  {
    level: 35,
    title: 'Missed first Frenzy swing',
    text: 'If the first Frenzy swing misses, the second swing uses the first weapon speed and hit values, so attack rating is doubly valuable.',
    sources: [src(SOURCE.maxrollAttackSpeed), d2data()],
  },
  {
    level: 39,
    title: 'Taunt pulls one monster',
    text: 'Taunt drags one monster out of a pack and does not work on elites or bosses; use it to split dangerous groups.',
    sources: [scNightmare(16824), scHell(1827), endgame()],
  },
  {
    level: 46,
    title: 'Honour mace requirements',
    text: 'A Knout needs 82 Strength and 73 Dexterity, and a Divine Scepter needs 103 Strength; the playthrough reaches 90 base Strength plus 13 from gear and 73 Dexterity here.',
    sources: [scNightmare(14641), scNightmare(14684), scHell(2627), d2data()],
  },
  {
    level: 47,
    title: 'Honour runes and bonuses',
    text: 'Honour is Amn, El, Ith, Tir and Sol at rune level 27 and gives 160% enhanced damage, +1 skills, deadly strike, attack rating, Strength and life steal.',
    sources: [scNormal(9441), scNightmare(17567), d2data()],
  },
  {
    level: 54,
    title: 'Phase Blade speed',
    text: 'The Phase Blade has -30 weapon speed and needs 136 Dexterity; a Colossus Blade can reach the same Frenzy frames but needs far more IAS.',
    sources: [scHell(2627), scHell(2990), scHell(3015), d2data()],
  },
  {
    level: 60,
    title: 'Enter Hell over-leveled',
    text: 'The playthrough farms Nightmare to about 60 or 61 before Hell because Hell monsters are level 67 and up.',
    sources: [scNightmare(20233), scNightmare(20801), scHell(321)],
  },
  {
    level: 63,
    title: 'Taunt and Howl limits',
    text: 'Taunt does not affect elites or bosses, and Howl only works when skill level plus one is greater than the monster level.',
    sources: [scHell(12293), scHell(12302), d2data()],
  },
  {
    level: 65,
    title: 'Grief level',
    text: 'Grief needs a Lo rune at rune level 59, and a Phase Blade base is level 54, so Grief comes online at 59 or later.',
    sources: [scHell(6614), scHell(6629), d2data()],
  },
  {
    level: 68,
    title: 'Physical immunes',
    text: 'Use Berserk, a Bone Break sunder, Grim Ward or the mercenary Decrepify from the Reaper\'s Toll against physical immunes.',
    sources: [scHell(1848), endgame(), d2data()],
  },
  {
    level: 70,
    title: 'Levels 71 to 75 come from farming',
    text: 'The playthrough stops around level 70 in Act 5 Hell, so levels 71 to 75 come from The Pit, Stony Tombs, Chaos Sanctuary, Worldstone Keep and Terror Zones.',
    derived: true,
    sources: [scHell(12970), scHell(12974), scHell(12996), endgame()],
  },
  {
    level: 75,
    title: 'Level 75 totals and Endgame page',
    text: 'At level 75 the level pages have 78 skill points and 375 stat points spent, including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell skill quest points and the 10 Nightmare and Hell Lam Esen stat points.',
    derived: true,
    sources: [endgame(), leveling(), d2data()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests: [], notes }
