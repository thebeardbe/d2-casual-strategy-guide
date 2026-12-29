import type { LevelNote } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const icyBB = () => src(SOURCE.icyBB)
const icyOverview = () => src(SOURCE.icyOverview)
const icySkills = () => src(SOURCE.icySkills)
const d2data = () => src(SOURCE.d2data)

export const LEVEL_NOTES: LevelNote[] = [
  {
    level: 1,
    title: 'Miasma Bolt from the start',
    text: 'Miasma Bolt is your starting skill and your only attack until Summon Tainted and Blood Boil come online. Boss packs are worth 500% experience and their minions share the bonus.',
    sources: [icyOverview(), normal(ts(2, 43)), normal(ts(7, 35)), normal(ts(44, 26)), d2data()],
  },
  {
    level: 11,
    title: '25 Strength belt',
    text: 'At 25 Strength you can wear a bigger belt, which helps on long Countess and Act 2 runs.',
    sources: [normal(ts(21, 34)), d2data()],
  },
  {
    level: 12,
    title: 'Summon Tainted damage snapshots',
    text: 'Always re-summon demons after a skill point or a level; damage is set when you summon them.',
    sources: [normal(ts(24, 37)), normal(ts(25, 4))],
  },
  {
    level: 17,
    title: 'Stealth then Leaf are the first spikes',
    text: 'Stealth at 17 and Leaf at 19 are the two biggest early power spikes. Leaf gives +3 Fire skills, which boosts both Summon Tainted and Blood Boil.',
    sources: [normal(ts(38, 35)), normal(ts(52, 55)), nightmare(ts(2, 43))],
  },
  {
    level: 18,
    title: 'Blood Boil without Engorge',
    text: 'Blood Boil without Engorge is a burst you pay for with re-summons. Spread demons out because overlapping demons only produce one explosion.',
    sources: [normal(ts(48, 5)), normal(ts(75, 9)), endgame()],
  },
  {
    level: 24,
    title: 'Engorge unlocks the loop',
    text: 'With Engorge you can cast about ten Blood Boils and then heal once. Engorge heals a demon, adds damage reduction, life steal and attack speed.',
    sources: [normal(ts(75, 34)), normal(ts(78, 0)), normal(ts(129, 5)), d2data()],
  },
  {
    level: 25,
    title: 'Normal Lam Esen points go into Vitality',
    text: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; you still reach 48 Strength from level-up points alone.",
    derived: true,
    sources: [d2data(), endgame()],
  },
  {
    level: 30,
    title: 'Baal waves and Decrepify',
    text: 'Stand closer to Baal so his Decrepify lands on you instead of your demons, and drag out waves you do not want to fight.',
    sources: [normal(ts(128, 45)), normal(ts(131, 42))],
  },
  {
    level: 30,
    title: 'Demonic Mastery demon cap',
    text: 'Current data and Maxroll put the extra demons at 5 and 10 hard Demonic Mastery points. Icy Veins says 10 and 20, and the playthrough maxes Demonic Mastery to 20 for the damage; 5 hard gives the second demon and 10 gives the third.',
    sources: [endgame(), icyBB(), icyOverview(), normal(ts(2, 6)), normal(ts(2, 34)), d2data()],
  },
  {
    level: 31,
    title: 'Tainted are the boss killers',
    text: 'Blood Boil is weak on bosses; the Tainted do the boss damage. Against fire immunes like the Countess, Blood Boil\'s physical half does the work.',
    sources: [normal(ts(37, 15)), nightmare(ts(18, 21)), hell(ts(65, 56)), d2data()],
  },
  {
    level: 40,
    title: 'Synergies use hard points',
    text: 'Blood Boil synergies scale with hard points in Engorge and Blood Oath only; +skills still raise the base skill and the demon passives.',
    sources: [nightmare(ts(5, 36)), nightmare(ts(5, 44)), d2data()],
  },
  {
    level: 50,
    title: 'FCR and Blood Boil',
    text: 'Blood Boil has no cast delay and is sped up by FCR. The Tainted\'s own attack rate uses their IAS.',
    sources: [nightmare(ts(103, 7)), hell(ts(68, 43)), endgame()],
  },
  {
    level: 60,
    title: 'Hell fire immunes and sunder',
    text: '-% enemy fire resistance and +% fire damage affect Blood Boil but not the Tainted\'s fireballs, while sunder charms do work for the Tainted.',
    sources: [nightmare(ts(4, 10)), nightmare(ts(103, 31)), nightmare(ts(104, 15)), hell(ts(49, 12))],
  },
  {
    level: 65,
    title: 'Pure Blood Boil alternative',
    text: 'The playthrough tried a pure Blood Boil variant with 10 Demonic Mastery, Defilers and Consume on a Tainted for a fire damage buff and no max Tainted. Summoning the third Tainted removes the Consume buff, so treat this as an optional variant.',
    sources: [hell(ts(76, 26)), hell(ts(78, 54))],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final gear, breakpoints and farming spots.',
    sources: [endgame(), icySkills(), d2data()],
  },
]
