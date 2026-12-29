import type { LevelNote } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = () => src(SOURCE.maxrollSummoner)
const planner = () => src(SOURCE.maxrollPlanner)
const abyss = () => src(SOURCE.maxrollAbyssLeveling)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

export const LEVEL_NOTES: LevelNote[] = [
  {
    level: 1,
    title: 'Your first demon carries the early game',
    text: 'Your only tool is Summon Goatman; the Warlock itself pokes with the starting dagger. Base stats are 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy, and each Vitality point gives 3 life.',
    sources: [normal(ts(1, 56)), normal(ts(0, 51)), d2data()],
  },
  {
    level: 5,
    title: 'Goatman rank snapshots at summon time',
    text: 'Goatman learns Stun at 2, Berserk at 3, Frenzy at 4 and Cleave at 5. Re-summon him after every new rank and after any skill shrine so he keeps the higher skill level.',
    sources: [normal(ts(8, 32)), normal(ts(12, 8)), normal(ts(5, 49)), normal(ts(22, 58))],
  },
  {
    level: 12,
    title: '25 Strength belt',
    text: 'At 25 Strength you can wear a 12-slot belt, which helps on long Countess and Act 2 runs.',
    sources: [normal(ts(25, 38)), normal(ts(49, 33))],
  },
  {
    level: 12,
    title: 'Countess runs on players 1',
    text: 'Run the Countess on players 1 for a better rune drop chance and use players 8 only for open-field experience.',
    sources: [normal(ts(27, 6)), normal(ts(27, 22))],
  },
  {
    level: 18,
    title: 'Blood Boil is a one-point tool',
    text: 'Blood Boil costs 15% of a demon life per cast and is only the Engorge prerequisite here. Do not spam it before Engorge exists, or your Goatman dies.',
    sources: [normal(ts(47, 37)), normal(ts(48, 5)), maxroll()],
  },
  {
    level: 24,
    title: 'Teleport-charge staff timing',
    text: 'Shop Ormus between level 20 and 23 for a red-bordered staff with Teleport charges, then equip it on weapon swap at level 24. It is not +Teleport skill.',
    sources: [normal(ts(95, 49)), normal(ts(96, 37)), normal(ts(99, 5))],
  },
  {
    level: 25,
    title: 'Normal Lam Esen points go into Strength',
    text: "Normal Lam Esen's Tome gives 5 stat points at level 25. Put them into Strength to reach 47 total for a Crystal Sword and Kite Shield.",
    derived: true,
    sources: [abyss(), normal(ts(183, 50)), d2data()],
  },
  {
    level: 30,
    title: 'Bind Demon pet rules',
    text: 'A bound demon persists between games and keeps its stats and affixes. Hover over it with Consume or Unsummon to read its affixes; you lose it if it dies or you respec.',
    sources: [nightmare(ts(41, 28)), nightmare(ts(54, 15)), nightmare(ts(3, 2)), nightmare(ts(131, 36)), nightmare(ts(184, 50))],
  },
  {
    level: 30,
    title: 'Demon cap conflict',
    text: 'Current data and Maxroll put the extra demons at 5 and 10 hard Demonic Mastery points, while the February video says 10 and 20. Newest data wins; verify in game whether +skills can reach the caps.',
    sources: [maxroll(), d2data(), normal(ts(3, 8)), normal(ts(36, 43))],
  },
  {
    level: 40,
    title: 'Books hold two sockets',
    text: 'Every Book caps at 2 sockets, so Rhyme, Splendor and Vigilance all fit a Book. Keep any 2-socket white Book and any Book with +Warlock skills.',
    sources: [nightmare(ts(69, 54)), hell(ts(54, 23)), hell(ts(75, 54)), d2data()],
  },
  {
    level: 45,
    title: 'Bind Demon hard-point gates',
    text: 'Maxroll gates binding at 10 hard points for Champions, 15 for Uniques and 20 for Super Uniques. The February video bound Hephasto with one point before the nerf; newest rules win.',
    sources: [maxroll(), hell(ts(99, 3)), normal(ts(197, 39)), nightmare(ts(208, 58)), d2data()],
  },
  {
    level: 50,
    title: 'A Cursed bound demon is the top prize',
    text: 'Cursed adds Amplify Damage, which breaks physical immunes for your physical demons. Keep an eye out for Cursed plus Fanaticism or Holy Freeze on a Unique or Super Unique.',
    sources: [hell(ts(4, 37)), hell(ts(29, 8)), hell(ts(89, 22)), maxroll()],
  },
  {
    level: 58,
    title: 'Demon composition by target',
    text: 'Lister the Tormentor plus two Defilers is strong for density, while two Goatmen are better single target. A bound Flare Shaman brings its own extra summons for the game.',
    sources: [hell(ts(99, 3)), hell(ts(47, 24)), maxroll(), d2data()],
  },
  {
    level: 62,
    title: 'Leave the mercenary home when he cannot leech',
    text: 'In Hell on players 8 the mercenary often cannot leech from undead and dies quickly, so leave him at home or keep him out of packs until he has life leech and capped resistances.',
    sources: [hell(ts(10, 47)), hell(ts(11, 4)), nightmare(ts(222, 14))],
  },
  {
    level: 65,
    title: 'Books from bookshelves',
    text: 'A Warlock Book can drop from popable bookshelves such as those in the Jail. Check bookshelves in every area.',
    sources: [hell(ts(42, 18)), hell(ts(42, 37))],
  },
  {
    level: 67,
    title: 'Sigil Death is optional',
    text: 'Maxroll prose lists Sigil Death at one point but the Starter planner omits it. Sigil Death needs Sigil Rancor first, so it is an optional two-point swap later; the playthrough swaps Sigil Death and Sigil Lethargy by feel.',
    sources: [maxroll(), planner(), hell(ts(78, 20)), d2data()],
  },
  {
    level: 71,
    title: 'Top up to 75 after Hell',
    text: 'The playthrough finished Hell at level 71, so top up to 75 on Hell Eldritch or Terror Zones on players 8.',
    sources: [hell(ts(102, 55)), hell(ts(103, 3)), abyss()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final gear, breakpoints and farming spots.',
    sources: [maxroll(), planner(), d2data()],
  },
]
