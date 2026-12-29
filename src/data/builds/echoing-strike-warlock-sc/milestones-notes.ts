import type { LevelNote } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const icyPhysical = () => src(SOURCE.icyPhysical)
const icyPhysicalGear = () => src(SOURCE.icyPhysicalGear)
const icyLevel = () => src(SOURCE.icyLevel)
const d2data = () => src(SOURCE.d2data)

export const LEVEL_NOTES: LevelNote[] = [
  {
    level: 1,
    title: 'Miasma Bolt from the start',
    text: 'Miasma Bolt is your starting skill and your only attack until Echoing Strike unlocks at level 12. Your base stats are 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    sources: [normal(ts(5, 49)), d2data()],
  },
  {
    level: 12,
    title: 'Echoing Strike uses Faster Cast Rate',
    text: 'Echoing Strike scales with Faster Cast Rate, not Increased Attack Speed. A big slow weapon is fine, and cast rate is the stat that speeds up your blades.',
    sources: [normal(ts(1, 51)), endgame()],
  },
  {
    level: 13,
    title: 'Hex Purge is the payoff',
    text: 'One point in Hex Purge turns your Hex Bane point into early area damage. It stays a one-point utility tool on the physical leveling tree.',
    sources: [normal(ts(23, 2)), normal(ts(23, 7))],
  },
  {
    level: 17,
    title: 'Stealth is the first breakpoint',
    text: 'Tal and Eth in a 2-socket Hard Leather Armor give faster run/walk, 25% Faster Cast Rate and Faster Hit Recovery from level 17.',
    sources: [normal(ts(35, 22)), normal(ts(36, 37))],
  },
  {
    level: 18,
    title: 'Blade Warp mobility',
    text: 'Blade Warp crosses bars, doorways and passable walls. Use it to travel between packs and escape danger until Enigma.',
    sources: [normal(ts(44, 53)), endgame()],
  },
  {
    level: 23,
    title: 'Ethereal weapons are free damage',
    text: 'Echoing Strike never loses weapon durability, so an ethereal weapon is a straight 50% damage upgrade. Weapon speed does not matter.',
    sources: [normal(ts(2, 7)), hell(ts(7, 39))],
  },
  {
    level: 24,
    title: 'Teleport staff timing',
    text: 'Shop a red-background staff with Teleport charges and equip it on swap at level 24. Recharge it with an Ort rune and a chipped gem.',
    sources: [normal(ts(81, 38)), normal(ts(82, 59))],
  },
  {
    level: 25,
    title: 'Normal Lam Esen points go into Strength',
    text: "Normal Lam Esen's Tome gives 5 stat points at level 25. Put them into Strength so you reach 65 total Strength for a Poleaxe and later Great Mauls.",
    derived: true,
    sources: [icyLevel(), normal(ts(75, 23)), d2data()],
  },
  {
    level: 30,
    title: 'Mirrored Blades waits for five points',
    text: 'Mirrored Blades adds its first extra echo at five points, so early points do not help until then. More echoes add area coverage, but they split the total damage.',
    sources: [normal(ts(133, 13)), normal(ts(133, 27)), nightmare(ts(44, 14))],
  },
  {
    level: 40,
    title: 'Level 40 respec',
    text: 'The respec uses 43 points: 39 level-up points and the four Normal quest points. It puts 20 into Echoing Strike, 4 into Mirrored Blades, 3 into Levitate and one into each prerequisite and demon skill.',
    derived: true,
    sources: [nightmare(ts(41, 43)), d2data()],
  },
  {
    level: 50,
    title: 'What Echoing Strike does and does not use',
    text: 'Life and mana leech work with Echoing Strike, along with deadly strike and prevent monster heal. Crushing blow, open wounds, on-strike effects, knockback and Grief added damage do not.',
    sources: [normal(ts(2, 20)), normal(ts(2, 37)), endgame()],
  },
  {
    level: 62,
    title: 'Aim far for bosses',
    text: 'Cursor distance sets the blade fan. Aim close for a wide fan on packs and far for a tight line on bosses so all blades pass through the target.',
    sources: [endgame(), normal(ts(2, 20))],
  },
  {
    level: 66,
    title: 'Hell players count',
    text: 'Hell on players 1 is comfortable once resistances are capped. Push to players 8 only in open areas where you can kite safely.',
    sources: [hell(ts(2, 19)), hell(ts(2, 57))],
  },
  {
    level: 67,
    title: 'Levitate solves Strength',
    text: 'Levitate lowers item requirements by 2% per level, capped at 50% at level 25. It stacks additively with a Hel rune and other -% requirements mods.',
    sources: [hell(ts(67, 18)), hell(ts(67, 45)), d2data()],
  },
  {
    level: 72,
    title: 'The bound demon is a tank',
    text: 'Bind Demon pulls bosses like Mephisto and holds packs in your blade fan. Keep Sigil Lethargy on elites and use Consume before big fights.',
    sources: [normal(ts(51, 5)), hell(ts(29, 15))],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, the Maxroll Hex Purge respec, final gear, breakpoints and farming spots.',
    derived: true,
    sources: [endgame(), icyPhysical(), icyPhysicalGear(), d2data()],
  },
]
