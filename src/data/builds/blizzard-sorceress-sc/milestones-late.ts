import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, ShopWindow } from '../types'
import { SOURCE, src, ts } from './sources'
import { runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollBlizzard)
const guide = (minutes: number, seconds: number) => src(SOURCE.blizzardGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.hell, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number) => src(SOURCE.rotwNightmare, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number) => src(SOURCE.rotwHell, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 59,
    slot: 'merc-armor',
    item: 'Fortitude',
    base: '4-socket body armor',
    runewordId: 'fortitude',
    runes: 'El + Sol + Dol + Lo',
    sockets: 4,
    ...runewordRequirement('4-socket body armor', 'fortitude'),
    statCheck: 'Mercenary item: the 4-socket body armor base needs 77 to 111 Strength on the mercenary, and Fortitude requires level 59.',
    note: 'Mercenary damage and survivability; the strongest armor upgrade for cold immune kills.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    ...uniqueSetRequirement('Harlequin Crest'),
    note: '+2 skills, life, mana, damage reduction and magic find.',
    sources: [guide(9, 22), maxroll(), d2data()],
  },
  {
    level: 63,
    slot: 'body',
    item: 'Chains of Honor',
    base: '4-socket Dusk Shroud',
    runewordId: 'chains-of-honor',
    runes: 'Dol + Um + Ber + Ist',
    sockets: 4,
    requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
    requiredStrength: 77,
    note: '+2 skills, resistances and Strength on a cheap-for-casters armor.',
    sources: [guide(7, 36), maxroll(), d2data()],
  },
  {
    level: 63,
    slot: 'merc-weapon',
    item: 'Infinity',
    base: '4-socket Thresher',
    runewordId: 'infinity',
    runes: 'Ber + Mal + Ber + Ist',
    sockets: 4,
    requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
    requiredStrength: 152,
    requiredDexterity: 118,
    statCheck: 'Mercenary item: the Thresher base needs 152 Strength and 118 Dexterity at level 53 on the mercenary, and Infinity runes need level 63.',
    note: 'Conviction breaks some cold immunities; use Insight instead if you equip Cold Rupture.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 64,
    slot: 'boots',
    item: 'Sandstorm Trek',
    base: 'Scarabshell Boots',
    requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64',
    requiredStrength: 91,
    note: 'Faster hit recovery, Strength, Vitality and poison resistance.',
    sources: [guide(8, 2), maxroll(), d2data()],
  },
  {
    level: 67,
    slot: 'helm',
    item: "Nightwing's Veil",
    base: 'Spired Helm',
    requirement: "Spired Helm base: 192 Str / level 59, reduced 50% to 96 Str; Nightwing's Veil requires level 67",
    requiredStrength: 96,
    note: '+2 skills, +8 to 15% cold damage and half freeze.',
    sources: [guide(7, 32), maxroll(), d2data()],
  },
  {
    level: 67,
    slot: 'amulet',
    item: "Mara's Kaleidoscope",
    ...uniqueSetRequirement("Mara's Kaleidoscope"),
    note: '+2 skills, 20 to 30 all resistances and stats.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 73,
    slot: 'weapon',
    item: "Death's Fathom",
    base: 'Dimensional Shard',
    requirement: "Dimensional Shard base: no Strength or Dexterity requirement / level 66; Death's Fathom requires level 73",
    requiredStrength: 0,
    requiredDexterity: 0,
    note: '+3 skills, 20% FCR and +15 to 30% cold damage; the best damage weapon.',
    sources: [guide(7, 29), maxroll(), d2data()],
  },
  {
    level: 74,
    slot: 'offhand',
    item: 'Spirit Monarch',
    base: '4-socket Monarch',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25',
    requiredStrength: 156,
    derived: true,
    note: 'Second Spirit gives +2 skills, FCR, FHR and mana; the plan reaches 156 Strength at level 74.',
    sources: [guide(6, 10), rotwNightmare(16, 33), d2data()],
  },
  {
    level: 75,
    slot: 'body',
    item: "Ormus' Robes",
    base: 'Dusk Shroud',
    requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
    requiredStrength: 77,
    note: '+3 skills, 20% FCR and extra cold skill damage.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Cold Rupture',
    requirement: 'No Strength or Dexterity requirement; Cold Rupture requires level 75',
    requiredStrength: 0,
    requiredDexterity: 0,
    note: 'Breaks all cold immunities and brings them to 95% resistance; max Cold Mastery with it.',
    sources: [maxroll(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-hell-res-fill',
    fromLevel: 60,
    toLevel: 70,
    npc: 'Charsi',
    location: 'Act 1 Hell',
    difficulty: 'hell',
    what: 'Gloves with cold resistance, life belts and resistance boots.',
    note: 'Top up missing resistances with cheap shopped rares.',
    derived: true,
    sources: [hell(1, 50), hell(2, 2)],
  },
]

function farm(
  id: string,
  fromLevel: number,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: FarmStop['sources'],
  extra: Partial<FarmStop> = {},
): FarmStop {
  return {
    id,
    fromLevel,
    toLevel: 75,
    name,
    difficulty: 'hell',
    act,
    target,
    why,
    derived: true,
    ...extra,
    sources,
  }
}

const farms: FarmStop[] = [
  farm('hell-mephisto', 60, 'Mephisto', 3, 'Uniques, sets and jewellery.', 'A starter spot and a top gear farm; use players 1 while gear is weak.', [maxroll(), rotwHell(17, 37), rotwHell(38, 7)], { starter: true, players: 'players 1 while gear is weak' }),
  farm('hell-ancient-tunnels', 60, 'Ancient Tunnels', 2, 'All item types and max area level.', 'A starter spot with no natural cold immunes and a good Terror Zone while leveling.', [maxroll(), normal(113, 32), leveling()], { starter: true }),
  farm('hell-stony-tombs', 60, 'Stony Tombs', 2, 'All item types and max area level.', 'A starter spot with dense packs for Blizzard.', [maxroll()], { starter: true }),
  farm('hell-mausoleum', 60, 'Mausoleum', 1, 'All item types and max area level.', 'A starter spot close to the Act 1 waypoint.', [maxroll()], { starter: true }),
  farm('hell-cows', 60, 'The Secret Cow Level', 5, 'Runes, runeword bases, charms, gems and jewels.', 'A starter spot with dense packs and base drops.', [maxroll()], { starter: true }),
  farm('hell-lower-kurast', 60, 'Lower Kurast', 3, 'Runes, bases, charms, jewels and gold.', 'A starter spot for super chests and runeword bases.', [maxroll()], { starter: true }),
  farm('hell-arachnid-lair', 60, 'Arachnid Lair', 3, 'All item types.', 'A starter spot with easy access from the waypoint.', [maxroll()], { starter: true }),
  farm('hell-summoner', 60, 'The Summoner', 2, 'Key of Hate.', 'A starter spot for key farming.', [maxroll()], { starter: true }),
  farm('hell-countess', 60, 'The Countess', 1, 'Runes and Key of Terror.', 'Cold immune Countess is left to the mercenary, so it is not a starter spot.', [maxroll(), hell(12, 20), hell(16, 36)], { players: 'players 1 or 3' }),
  farm('hell-chaos', 60, 'Chaos Sanctuary', 4, 'All item types, max area level and levels.', 'Seal bosses can spawn cold immune, so it is not a starter spot.', [maxroll(), leveling()]),
  farm('hell-baal', 70, 'Baal and waves', 5, 'Uniques, sets, max area level and levels 97 to 99.', 'The waves are difficult at 75, so it is not a starter spot.', [maxroll(), hell(82, 21), hell(77, 25)], { players: 'players 1' }),
  farm('hell-terror-zones', 70, 'Terror Zones', 5, 'Sunder charms and levels.', 'Sunder charms drop often on players 8 in Terror Zones; level here to 80 after finishing Hell.', [maxroll(), hell(82, 53), rotwHell(73, 37)], { starter: true, players: 'players 8', note: 'Black Marsh was named as fine and the Tower discouraged.' }),
]

const notes: LevelNote[] = [
  {
    level: 58,
    title: 'Hell cold immunes',
    text: 'Cold-only Hell has to skip cold immunes: Stony Field has none, Cold Plains has many and the Den has some. Use Telekinesis stun and the mercenary.',
    sources: [rotwHell(8, 56), rotwHell(16, 32)],
  },
  {
    level: 64,
    title: 'Ancients immunities',
    text: 'Korlic is always cold immune, Talic always fire immune and Madawc always lightning immune; each can roll one extra immunity. Reset with a town portal until Talic and Madawc are not cold immune.',
    sources: [leveling(), hell(58, 19), nightmare(40, 2)],
  },
  {
    level: 64,
    title: 'Second respec for cold immunes',
    text: 'MrLlama respecs at Nightmare Akara at 64 for Fire Wall, with Fire Mastery 1 and Fire Wall around 16 base points. Maxroll plans Meteor instead and this plan keeps the level 75 endgame respec.',
    sources: [hell(42, 9), leveling()],
  },
  {
    level: 75,
    title: 'Endgame respec and quest points',
    text: 'The 8 Nightmare and Hell quest points fund the pure cold endgame list: 86 points at 75 once all quests are done.',
    derived: true,
    sources: [maxroll(), leveling()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests: [], notes }
