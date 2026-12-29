import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const guide = (minutes: number, seconds: number): SourceRef => src(SOURCE.kickGuide, ts(minutes, seconds))
const procsin = (minutes: number, seconds: number): SourceRef => src(SOURCE.procsin, ts(minutes, seconds))
const speedrun = (minutes: number, seconds: number): SourceRef => src(SOURCE.speedrun, ts(minutes, seconds))
const maxroll = (): SourceRef => src(SOURCE.maxrollKicksin)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Boot kick damage first',
    why: 'The boots are your weapon. Normal to exceptional to elite bases jump from 3-8 kick damage to 83-149 on Myrmidon Greaves, and the cube upgrade recipe pushes a unique or rare boot to the next base.',
    sources: [maxroll(), guide(15, 37), speedrun(40, 56), d2data()],
  },
  {
    name: 'Crushing Blow',
    why: 'Crushing Blow is a percentage of a monster\'s current life, so it carries high-health bosses and does almost nothing to small monsters.',
    sources: [maxroll(), speedrun(29, 46)],
  },
  {
    name: 'Open Wounds',
    why: 'Open Wounds ticks damage over about eight seconds on top of Crushing Blow, which is why Gore Rider and Duress matter.',
    sources: [speedrun(30, 18), maxroll()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Being frozen slows kicks and movement, so cover it with Raven Frost, Duriel\'s Shell, Kira\'s Guardian, Rhyme, The Spirit Shroud or the Death\'s Hand plus Death\'s Guard pair.',
    sources: [maxroll(), guide(12, 3)],
  },
  {
    name: 'Attack rating',
    why: 'Dragon Talon gives up to 685% attack rating; Angelic Halo plus Angelic Wings, Metalgrid, Claw Mastery and the Enchant merc fill the rest, and character level raises hit chance for Ubers.',
    sources: [maxroll(), guide(3, 10), speedrun(213, 33)],
  },
  {
    name: 'The weapon is a stat stick',
    why: 'Look for Crushing Blow, IAS, +skills, resistances or useful procs on the weapon, never weapon damage.',
    sources: [guide(6, 59), guide(10, 44), maxroll()],
  },
  {
    name: 'Deadly Strike is not a kick stat',
    why: 'Deadly Strike does not apply to kicks, so the deadly strike on Guillaume\'s Face and Gore Rider is not a damage source.',
    sources: [procsin(3, 47), maxroll()],
  },
  {
    name: 'IAS and weapon base drive kick speed',
    why: 'Kicks use IAS and weapon speed, never Faster Cast Rate. FCR only speeds up Teleport, Mind Blast and Cloak of Shadows.',
    sources: [maxroll(), guide(1, 3), procsin(1, 21)],
  },
  {
    name: 'Resistances and survivability while leveling',
    why: 'The build fights in melee range, so cap fire, lightning and cold resistance at 75% before Nightmare and Hell and take resistance gear over damage.',
    sources: [guide(14, 27), leveling()],
  },
  {
    name: 'Life recovery',
    why: 'Use a Life Tap wand on the swap until you have Dracul\'s Grasp, then its procs keep you alive.',
    sources: [maxroll()],
  },
  {
    name: '+skills still help',
    why: '+skills do not touch the kick itself but they raise Fade, Venom, Death Sentry, Shadow and Cloak, so Spirit, Lore, Angelic and Mara\'s are worth keeping.',
    sources: [maxroll(), guide(10, 49), guide(6, 51)],
  },
  {
    name: 'FHR, FBR and damage reduction',
    why: 'Aim for 48% FHR and 32% FBR with a shield, and use Stormshield, Verdungo\'s or String of Ears for physical damage reduction.',
    sources: [maxroll(), guide(7, 35), guide(8, 1)],
  },
  {
    name: 'Strength, Vitality and Energy',
    why: 'Strength unlocks gear, Vitality is your life stat at 3 life per point, and Energy stays at base 25. Do not over-invest Strength for a boot base you are not wearing yet.',
    derived: true,
    sources: [guide(4, 26), maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  'Boot bases with kick damage and Strength cost: Sharkskin Boots 28-50 (47 Str, level 25), Mesh Boots 23-52 (65 Str, level 25), Battle Boots 37-64 (95 Str, level 25), War Boots 39-80 (125 Str, level 25), Wyrmhide Boots 65-100 (50 Str, level 45), Scarabshell Boots 60-110 (91 Str, level 49), Boneweave Boots 69-118 (118 Str, level 54), Mirrored Boots 50-145 (163 Str, level 60) and Myrmidon Greaves 83-149 (208 Str, level 65).',
  'Unique and set boots worth keeping: Goblin Toe at level 22 for 25% Crushing Blow, Gore Rider at level 47 for Crushing Blow, Open Wounds and 30% faster run/walk, Shadow Dancer as a gear-list option, and Hsarus\' Iron Heel or Sander\'s Riprap for early faster run/walk.',
  'Rare boots with 30% faster run/walk, resistances and high base kick damage; you can upgrade rare boots with the Horadric Cube recipe like unique boots.',
  'Weapon bases for stat sticks: Flail (41 Str, 35 Dex) for Black and Strength, Scourge (125 Str, 77 Dex, level 57) for Stormlash, Berserker Axe (138 Str, 59 Dex, level 64) for Beast, Phase Blade (25 Str, 136 Dex) if a sword is needed, and Bone Knife (38 Str, 75 Dex) for Wizardspike.',
  'Claws only for the dual-claw Mosaic variant: Greater Talons (79/79 Str/Dex, level 37, speed -30, 3 sockets), Greater Claws (76/76, level 33, speed -20), Runic Talons (115/115, level 60, speed -30) and Blade Talons (50/50, level 0) as the cheap low-requirement claw.',
  'Spirit sword bases: Crystal Sword (43 Str) and Broad Sword (48 Str); Long Sword (55 Str, 39 Dex) is the fastest base but costs more stats.',
  'Shields: 3-socket Troll Nest (106 Str, level 57) for Sanctuary, Monarch (156 Str, level 54) for Stormshield or Spirit, 3-socket Large Shield (34 Str) or Kite Shield (47 Str) for Ancient\'s Pledge, and 2-socket Bone Shield (25 Str) or Grim Shield (58 Str, level 25) for Rhyme.',
  'Body armor bases: 2-socket gray armor for Stealth and Smoke, Dusk Shroud (77 Str, level 49) for Duress and Chains of Honor, and Mage Plate (55 Str, level 25) for Enigma.',
  'Helm bases: 2-socket Cap (0 Str) or any 2-socket helm for Lore, Winged Helm (115 Str, level 25) for Guillaume\'s Face, and Diadem (0 Str, level 64) for a Flickering Flame merc helm.',
  'Belts and gloves: any 3-row belt for the 25 Strength step, War Belt (110 Str, level 25) for Thundergod\'s Vigor, Demonhide Sash (20 Str, level 24) for String of Ears, Heavy Gloves with 20 IAS and resistances, and Vampirebone Gloves (50 Str, level 47) for Dracul\'s Grasp.',
  'Jewellery: Raven Frost for Cannot Be Frozen, Angelic Halo plus Angelic Wings for attack rating, and rare rings or amulets with resistances, life, attack rating or +Assassin skills.',
  'Charms: resist and life small charms, Martial Arts grand charms, and the unique charms Hellfire Torch and Annihilus.',
  'Keep 1 chipped gem and 1 Ort rune to repair Teleport and Life Tap charges. Do not keep plain high-damage weapons with no IAS, Crushing Blow or +skills, because they do nothing for kicks.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(3, 10),
  guide(4, 26),
  guide(6, 51),
  guide(7, 9),
  guide(8, 14),
  guide(8, 33),
  guide(11, 33),
  guide(12, 3),
  guide(13, 44),
  guide(14, 27),
  guide(15, 37),
  guide(16, 0),
  procsin(3, 47),
  speedrun(3, 31),
  speedrun(29, 46),
  speedrun(30, 18),
  speedrun(40, 56),
  speedrun(41, 34),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on boots, stat sticks, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the boot, weapon and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which boots and bases to keep',
  keepIntro: 'Keep these boot bases, stat sticks and socketed items for your kicks, shields and resistance fixes.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
