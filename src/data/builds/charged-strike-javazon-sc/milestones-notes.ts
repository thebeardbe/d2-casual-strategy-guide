import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollLightningStrike)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const ubersPrep1 = (at: number) => src(SOURCE.ubersPrep1, at)
const javazon2025Normal = (at: number) => src(SOURCE.javazon2025Normal, at)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Elite packs give the most experience',
    text: 'Boss packs and their minions are worth 500% experience and champions 300%, so chase elite groups instead of lone trash.',
    sources: [normal(550), normal(1754)],
  },
  {
    level: 6,
    title: 'Poison Javelin carries early levels',
    text: 'Poison Javelin is the strongest early skill, and one point is also the prerequisite chain entry for Lightning Bolt and Charged Strike.',
    sources: [normal(412), normal(778), d2data()],
  },
  {
    level: 12,
    title: 'Exploding Arrow prerequisites',
    text: 'Exploding Arrow needs one point in Fire Arrow and one in Multiple Shot, which is why the Magic Arrow point from the Den of Evil matters.',
    sources: [leveling(), d2data()],
  },
  {
    level: 17,
    title: 'Stealth comes online',
    text: 'Stealth opens at exactly level 17 and gives faster run/walk, cast rate and hit recovery from two cheap runes.',
    sources: [normal(2523), leveling(), d2data()],
  },
  {
    level: 18,
    title: 'Charged Strike unlocks',
    text: 'Charged Strike unlocks at 18 and its bolts always release and cannot be blocked, though the bow path waits for the level 38 respec to use it.',
    sources: [normal(2408), normal(2468), guide(418), leveling()],
  },
  {
    level: 24,
    title: 'Teleport staff for travel only',
    text: 'The teleport staff is usable at 24, but the Amazon has poor cast frames, so use it for travel and escape instead of combat.',
    sources: [guide(493), normal(5124), d2data()],
  },
  {
    level: 25,
    title: "Lam Esen's Tome",
    text: "Lam Esen's Tome in Act 3 Normal gives 5 stat points; put them into Vitality, and they carry into the level 38 respec.",
    derived: true,
    sources: [javazon2025Normal(6618), leveling()],
  },
  {
    level: 38,
    title: 'Respec at level 38',
    text: 'Maxroll assumes level 38 and calls it the earliest level for the respec; the softcore playthrough finished Normal at 38 and respecs at the start of Nightmare.',
    sources: [leveling(), nightmare(1056), normal(13420)],
  },
  {
    level: 42,
    title: "Titan's Revenge costs Dexterity",
    text: "Titan's Revenge is usable at 42, but a Ceremonial Javelin needs 109 Dexterity, which takes a lot of points out of Vitality.",
    sources: [leveling(), hell(1173), hell(2064), d2data()],
  },
  {
    level: 45,
    title: 'Raven Frost frees the shield slot',
    text: "Raven Frost gives Cannot Be Frozen at 45, which lets you replace Rhyme with Ancient's Pledge for more resistances.",
    sources: [leveling(), normal(9708), d2data()],
  },
  {
    level: 62,
    title: 'Harlequin Crest is usable',
    text: 'Harlequin Crest is usable at 62 and adds +2 all skills, life, mana and magic find on one helm for 50 Strength.',
    sources: [hell(3322), ubersPrep1(707), d2data()],
  },
  {
    level: 69,
    title: 'Thunderstroke opens at 69',
    text: 'Thunderstroke is usable at 69 and adds -x% enemy lightning resistance for lightning immunes and bosses, but it needs 107 Strength and 151 Dexterity.',
    sources: [endgame(), d2data()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points allocated, including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final targets, gear, breakpoints and farming spots.',
    sources: [endgame(), leveling(), javazon2025Normal(6618), d2data()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests: [], notes }
