import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwHellPrep = (at: number) => src(SOURCE.rotwHellPrep, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Melee stretch before Whirlwind',
    text: 'Levels 1 to 30 are a melee stretch with no Whirlwind: Double Swing with scepters then flails, and Frenzy from 24.',
    sources: [normal(489), guide(180), rotwNormal(351)],
  },
  {
    level: 6,
    title: 'Countess rune odds',
    text: 'Kill the Countess on players 1 because her rune drops fall as player count rises; general tower kills can use players 7 or 8.',
    sources: [normal(1843), normal(1415)],
  },
  {
    level: 12,
    title: 'Fire mercenary for levels',
    text: 'The Act 1 fire mercenary at 12 adds exploding arrow area damage while you level and is cheap to re-hire.',
    sources: [normal(2296), normal(3941)],
  },
  {
    level: 17,
    title: 'Patch 2.4 Whirlwind changes',
    text: 'Patch 2.4 raised Whirlwind baseline damage to +30% with +5% per level and added +50% baseline attack rating, so Whirlwind is playable at 30.',
    sources: [normal(78), nightmare1(33), d2data()],
  },
  {
    level: 18,
    title: 'Patch 2.4.3 IAS changes',
    text: 'Patch 2.4.3 made all gear IAS count for Whirlwind, made the 4-frame tick hit with both weapons when dual wielding, and capped two-handers at 5 frames.',
    sources: [nightmare1(188), nightmare1(366), nightmare1(276)],
  },
  {
    level: 24,
    title: 'Whirlwind has no synergies',
    text: 'Whirlwind has no synergies, which frees skill points for Battle Orders, utility and Find Item.',
    sources: [normal(227)],
  },
  {
    level: 31,
    title: 'Whirlwind switch at 31',
    text: 'Level as Double Swing and Frenzy to 30, take Whirlwind at 30 and use the free level 31 respec to lock in the endgame mastery; 2 respecs stay in reserve.',
    sources: [guide(180), nightmare1(1154), normal(10946), hell(10361)],
  },
  {
    level: 33,
    title: 'Whirlwind damage per level slows',
    text: 'Whirlwind damage per level drops from 8% to 5% around character level 33, so weapon upgrades matter more from here.',
    sources: [nightmare1(115), normal(8682)],
  },
  {
    level: 40,
    title: 'Flail stat benchmark',
    text: '41 Strength and 35 Dexterity is the Flail requirement and why the early stat plan moves Dexterity at 8 to 10 and Strength at 11 to 13.',
    sources: [normal(701), rotwNormal(156), d2data()],
  },
  {
    level: 41,
    title: 'Whirlwind procs nothing on hit',
    text: 'Crescent Moon Static Field and Lawbringer Decrepify do not fire on Whirlwind, but Obedience Enchant does because it triggers on kill.',
    sources: [nightmare1(748), hell(16177), hell(16188)],
  },
  {
    level: 45,
    title: 'Cannot Be Frozen is optional but preferred',
    text: 'Being frozen slows your spin through packs and can add ticks, so Cannot Be Frozen is optional on Whirlwind, but MrLlamaSC still prefers it.',
    sources: [guide(557), hell(16250)],
  },
  {
    level: 50,
    title: 'Mana is the real limiter',
    text: 'Whirlwind costs 12.5 to 13 mana per spin and potions are locked while spinning, so Insight, mana leech and plus mana charms carry the build.',
    sources: [normal(221), nightmare1(1623), endgame()],
  },
  {
    level: 55,
    title: 'Attack rating and character level',
    text: 'Chance to hit scales with your character level as well as attack rating, so being over-leveled helps more than gear alone.',
    sources: [normal(321), rotwHell(5384), hell(15201)],
  },
  {
    level: 58,
    title: 'Short whirlwinds hit frames 4 and 8',
    text: 'Short whirlwinds always land hits on frames 4 and 8 regardless of weapon speed, so tight triangles work even with a slow weapon while long spins want IAS.',
    sources: [guide(1325), nightmare1(200)],
  },
  {
    level: 60,
    title: 'Physical immunity answers',
    text: 'One point Berserk, Bone Break, Grim Ward and the mercenary Decrepify handle physical immunes.',
    sources: [hell(15134), rotwHell(1713), endgame()],
  },
  {
    level: 61,
    title: 'Enter Hell around 60 to 64',
    text: 'The playthrough entered Hell at 59 to 60 and finished at 64; Hell\'s lowest area is level 67, so extra Nightmare levels or Terror Zones make it smoother.',
    sources: [hell(437), rotwHellPrep(781), rotwHell(196), nightmare2(9823)],
  },
  {
    level: 63,
    title: 'Obedience requirements line',
    text: 'MrLlamaSC says Obedience has minus 20% requirements, which matches the Hel rune; treat it as unconfirmed and do not plan Strength around it.',
    sources: [hell(177), d2data()],
  },
  {
    level: 70,
    title: 'Hardcore differences',
    text: 'Hardcore adds Stormshield 75% block, Crown of Ages, Verdungo\'s or Thundergod\'s, Dwarf Star or Wisp and overcapped resistances against Conviction; the softcore plan has none of that.',
    sources: [endgame(), rotwHellPrep(3841), rotwHell(3680)],
  },
  {
    level: 75,
    title: 'Level 75 totals and Endgame page',
    text: 'At level 75 the level pages have 78 skill points and 375 stat points spent, including the 5 Normal Lam Esen points; the Endgame page covers the 8 Nightmare and Hell skill quest points and the 10 Nightmare and Hell Lam Esen stat points.',
    sources: [endgame(), leveling(), d2data()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests: [], notes }
