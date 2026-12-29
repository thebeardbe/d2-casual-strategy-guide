import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src, ts } from './sources'

const guide = (minutes: number, seconds: number) => src(SOURCE.kickGuide, ts(minutes, seconds))
const procsin = (minutes: number, seconds: number) => src(SOURCE.procsin, ts(minutes, seconds))
const speedrun = (minutes: number, seconds: number) => src(SOURCE.speedrun, ts(minutes, seconds))
const maxroll = () => src(SOURCE.maxrollKicksin)
const leveling = () => src(SOURCE.maxrollLeveling)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Kicks use boot damage',
    text: 'Kick damage comes from your boots, not your weapon. The weapon is a stat stick for Crushing Blow, IAS, +skills and procs.',
    sources: [maxroll(), guide(15, 0), speedrun(40, 56), speedrun(41, 34), d2data()],
  },
  {
    level: 6,
    title: 'Burst of Speed and Fade cannot be up together',
    text: 'Burst of Speed is your leveling buff for run speed and attack speed. Fade gives resistances and damage reduction later, and the two cannot be active at the same time.',
    sources: [guide(14, 15), speedrun(39, 17), d2data()],
  },
  {
    level: 11,
    title: 'Boot tier is base damage',
    text: 'Normal to exceptional to elite boots jump from 3-8 to 83-149 kick damage. Upgrade boots with the Horadric Cube recipe and re-check boot kick damage while leveling.',
    sources: [maxroll(), guide(15, 37), speedrun(86, 4), d2data()],
  },
  {
    level: 15,
    title: 'Crushing Blow carries bosses',
    text: 'Crushing Blow takes a percentage of a monster\'s current life, so it carries high-health bosses and does almost nothing to small monsters.',
    sources: [maxroll(), speedrun(29, 46)],
  },
  {
    level: 22,
    title: 'Goblin Toe and Strength',
    text: 'Goblin Toe needs level 22 and 50 Strength for its Light Plated Boots base. The leveling plan reaches 50 Strength at 28, so move 15 points from Vitality earlier if it drops.',
    derived: true,
    sources: [maxroll(), d2data()],
  },
  {
    level: 25,
    title: 'Venom is added to kicks',
    text: 'Venom damage is added to your kicks even though the character screen does not show it.',
    sources: [guide(1, 39), maxroll()],
  },
  {
    level: 25,
    title: 'Spirit and Flail stats',
    text: 'Spirit in a Crystal Sword needs 43 Strength and a Broad Sword needs 48; the plan reaches 50 at 28. Flail and Black need 41 Strength and 35 Dexterity: Raven Frost covers the Dexterity from base 20, while Twitchthroe or Stealth only partially close the gap, so move 15 points from Vitality or make up the remainder.',
    derived: true,
    sources: [guide(10, 49), guide(11, 22), speedrun(38, 2), d2data()],
  },
  {
    level: 32,
    title: 'Nightmare Countess runes',
    text: 'Run the Nightmare Countess for 1 Tal, 1 Thul, 2 Ort, 1 Amn and 1 Sol for Spirit and Lore, plus a Shael for Rhyme.',
    sources: [leveling(), guide(13, 50)],
  },
  {
    level: 34,
    title: "Guillaume's Face",
    text: "Guillaume's Face gives 35% Crushing Blow, 30% FHR and +15 Strength on a Winged Helm, which needs 115 Strength and level 34. Its deadly strike does not apply to kicks.",
    sources: [maxroll(), procsin(3, 47), d2data()],
  },
  {
    level: 40,
    title: 'Death Sentry is online',
    text: 'Death Sentry needs five prerequisite points in Fire Blast, Shock Web, Charged Bolt Sentry and Lightning Sentry, then one point in Death Sentry. It blows up corpses while you kick.',
    sources: [guide(2, 1), d2data()],
  },
  {
    level: 47,
    title: 'Boot upgrade Strength conflict',
    text: 'MrLlamaSC quoted about 156 Strength for upgraded Gore Rider, but d2data lists Myrmidon Greaves at 208 Strength and level 65. Use 208 Strength for the upgraded boots.',
    sources: [guide(8, 19), speedrun(6, 43), d2data()],
  },
  {
    level: 50,
    title: 'Cap resistances before Hell',
    text: 'Have cold, fire and lightning resistance capped at 75% when you enter Hell. Thawing and antidote potions add 50 cold or poison resistance for 30 seconds.',
    sources: [guide(14, 27), leveling()],
  },
  {
    level: 54,
    title: 'Cannot Be Frozen',
    text: "Bring a Cannot Be Frozen source: Raven Frost, Duriel's Shell or Kira's Guardian. Rhyme, The Spirit Shroud and the Death's Hand plus Death's Guard pair also work.",
    sources: [maxroll(), guide(12, 3)],
  },
  {
    level: 57,
    title: 'Sanctuary and Troll Nest',
    text: 'Sanctuary runs Ko + Ko + Mal and works in a Grim Shield early or a 3-socket Troll Nest later. The Troll Nest base needs 106 Strength and level 57; the runes need level 49.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 60,
    title: 'Upgraded boots',
    text: 'The Horadric Cube recipe pushes a unique boot to the next base. Mirrored Boots need 163 Strength and level 60, and Myrmidon Greaves need 208 Strength and level 65.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 63,
    title: 'Laying of Hands',
    text: 'Laying of Hands gives 20 IAS and 50 fire resistance. Its 350% damage to demons does not apply to kicks.',
    sources: [guide(7, 45), guide(8, 7), maxroll(), d2data()],
  },
  {
    level: 65,
    title: 'Attack rating and Ubers level',
    text: 'Dragon Talon adds up to 685% attack rating, and Angelic Halo plus Angelic Wings, Metalgrid or the Enchant merc fill the rest. Maxroll recommends level 90 before Ubers because character level raises hit chance.',
    sources: [guide(3, 10), speedrun(213, 33), maxroll()],
  },
  {
    level: 70,
    title: 'Life Tap on the swap',
    text: "A Life Tap wand on the swap is your main life recovery until Dracul's Grasp at 76. Repair Teleport and Life Tap charges with one chipped gem and one Ort rune in the cube.",
    sources: [maxroll(), leveling()],
  },
  {
    level: 73,
    title: 'Stormshield or Sanctuary',
    text: 'Stormshield gives 35% damage reduction and 35% FBR on a Monarch base at 156 Strength and level 73. Sanctuary gives resistances and 20% FHR and FBR; pick by what you need.',
    sources: [guide(7, 9), maxroll(), d2data()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final gear, breakpoints, Ubers and farming spots.',
    derived: true,
    sources: [maxroll(), leveling(), d2data()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = {
  gear: [],
  shops: [],
  farms: [],
  quests: [],
  notes,
}
