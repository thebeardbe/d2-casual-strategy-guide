import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollSentry)
const guide = (at: number): SourceRef => src(SOURCE.trapGuide, at)
const startGuide = (at: number): SourceRef => src(SOURCE.assassinLeveling, at)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1 Normal',
    play: [
      'Clear the Den of Evil on players 1 for the skill point and the free Akara respec.',
      'Aim Fire Blast at the middle of a pack and focus elites for better experience.',
      'Use players 8 in open areas and players 1 in the Den.',
    ],
    wear: [
      'Buy and equip a Dagger from Charsi; wear any armor and helm you find.',
      'Carry both Tomes plus life, mana and stamina potions.',
    ],
    lookFor: [
      '2-socket non-magic body armor and 2-socket helms at Charsi for Stealth and Lore later.',
      'A Short Staff from Akara for Leaf; it must be a Short Staff, not a Long Staff.',
      'Sellables such as rings, amulets, charms, daggers, wands and staves, plus chipped gems for the stash.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(450), normal(408), normal(273), normal(303), d2data()],
  },
  {
    id: 'burst-of-speed-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Burst of Speed and the Countess',
    play: [
      'Keep Burst of Speed up and recast it after each level; it speeds up running and trap laying.',
      'Finish elites with Fire Blast.',
      'Run to the Black Marsh waypoint and farm the Countess on players 1 for rune drops and speed, even if the area spawned on players 8.',
    ],
    wear: [
      'Wear a 2-socket helm with a Ral rune if you find one.',
      'Equip a 3-row belt at 25 Strength when you find one.',
      'Keep Strangling Gas potions on weapon swap for elites.',
    ],
    lookFor: [
      'Tal, Eth, Tir and Ral from the Countess, plus an optional extra Ral.',
      '2-socket non-magic body armor and 2-socket helms from Charsi.',
      'A 2-socket Short Staff from Akara for Leaf.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(960), normal(1184), normal(303), startGuide(333), d2data()],
  },
  {
    id: 'wake-of-fire-carries',
    fromLevel: 12,
    toLevel: 19,
    title: 'Wake of Fire carries Normal',
    play: [
      'Set Wake of Fire traps in front of packs and let them clear; add Fire Blast on single targets and bosses.',
      'In the Maggot Lair and Arcane Sanctuary place Wake of Fire in the middle of the corridor and use Fire Blast on the stairs.',
      'Farm the Countess on players 1 for missing runes and experience.',
    ],
    wear: [
      'Stealth at level 17 in a 2-socket non-magic body armor with Tal and Eth.',
      'Leaf at level 19 in a 2-socket Short Staff with Tir and Ral.',
      'A belt from Farah and a 3-socket Kite Shield or Large Shield; Kite Shield has no movement penalty.',
    ],
    lookFor: [
      'The Horadric Cube in Act 2.',
      'Charsi imbue on boots at 19 or later; the SC Nightmare run saved its imbue for a higher level.',
      'Tir, Ral, Tal and Eth for Leaf and Stealth if the Countess has not dropped them yet.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(213), normal(960), normal(1184), normal(2741), normal(303), d2data()],
  },
  {
    id: 'act2-to-act4-normal',
    fromLevel: 20,
    toLevel: 26,
    title: 'Acts 2 to 4 Normal',
    play: [
      'Keep Wake of Fire up through Acts 2 to 4; kill Radament first in Act 2 and free Izual in Act 4 for two skill points before Diablo.',
      'Hire an Act 2 mercenary after entering Act 4 and give him a Pike from Halbu for Grandvizier of Chaos and Colenzo wave 1.',
      'Shop Ormus between level 20 and 23 for a red-backed staff with Teleport charges, equip it at 24 and keep it on swap.',
    ],
    wear: [
      'Leaf Short Staff, Stealth and a resistance helm; put the teleport staff on swap at level 24.',
      'Ancient\'s Pledge in a 3-socket Kite Shield once you have the runes and 48 Strength.',
      'Keep the fire setup and a resistance helm.'
    ],
    lookFor: [
      'Crystal Sword or Broad Sword from Normal Cows for Spirit; keep the Act 5 Quest 1 Larzuk socket reward for it.',
      'Ral, Ort and Tal for Ancient\'s Pledge, and Tal, Thul, Ort and Amn for Spirit.',
      'A 3-socket Kite Shield or Large Shield from Farah and a belt upgrade.',
      'Run Throne waves to level 26 before Nightmare, skipping wave 5 if it is tricky and refilling at Malah.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(2882), normal(4289), normal(7668), normal(8166), normal(8273), d2data()],
  },
  {
    id: 'end-of-normal',
    fromLevel: 27,
    toLevel: 31,
    title: 'End of Normal and Cows',
    play: [
      'Finish Wake of Fire and keep Fire Blast for bosses while you clear Act 5 Normal.',
      'Complete Act 5 and open the Secret Cow Level after Baal for a Spirit base and runes.',
      'Optionally run Eldritch the Rectifier on players 8 for extra levels before Nightmare.',
    ],
    wear: [
      '3-socket Kite Shield for Ancient\'s Pledge and Lore in a 2-socket Cap or helm.',
      'Hsarus\' boots, Sanders gloves and Nokozan amulet if you find them.',
      'Keep the teleport staff on swap and refill charges with repair or an Ort rune and chipped gem in the cube.',
    ],
    lookFor: [
      'Use Larzuk on a Cow Crystal Sword or Broad Sword for a 4-socket Spirit base.',
      'A shopped 3-socket shield and resistance rings or charms.',
      'Countess runes and bases for Lore, Spirit and Ancient\'s Pledge if you are still missing them.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(7503), normal(7668), normal(7715), normal(8166), normal(8293), normal(6670), normal(8336), d2data()],
  },
  {
    id: 'nightmare-act1-to-3',
    fromLevel: 32,
    toLevel: 38,
    title: 'Nightmare Act 1 to 3',
    play: [
      'Keep Wake of Fire through Act 3 Nightmare while you clear Nightmare Act 1 on players 8 and farm the Countess.',
      'Spend 10 to 15 minutes at Nightmare vendors for Heavy Gloves of Readiness, a Coral Belt of the Mammoth and Russet Heavy Boots of Haste.',
      'Shop a Wand of Lower Resistance with charges from Akara or Drognan between level 30 and 35, and use it on Act bosses from 36.',
    ],
    wear: [
      'Spirit Crystal Sword and Lore Cap as soon as runes exist; keep the fire setup.',
      'Resistance gloves, boots and belt from Nightmare vendors; resistances priority is fire and lightning.',
      'Keep the teleport staff on swap and the Lower Resist wand on swap.',
    ],
    lookFor: [
      'Nightmare Countess runes: 1 Tal, 1 Thul, 2 Ort, 1 Amn and 1 Sol for Spirit and Lore, plus an optional extra Ort for wand and staff repairs.',
      'A Drognan wand with charges, not a +2 Lower Resist wand; the SC Nightmare run reset the Act 2 map so he faces top-right.',
      'Fire and lightning resistance charms and bases to cap resistances before Act 4 Nightmare.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), nightmare(487), nightmare(1546), nightmare(2559), nightmare(2608), nightmare(4011), nightmare(5461), nightmare(5519), d2data()],
  },
  {
    id: 'lightning-switch-act4',
    fromLevel: 39,
    toLevel: 45,
    title: 'Lightning switch and Act 4 Nightmare',
    play: [
      'Stack five Lightning Sentry traps on one spot for focused fire, then add two or three Death Sentries once the first enemies die.',
      'Keep Burst of Speed up; use Cloak of Shadows and Mind Blast to blind, stun and convert packs.',
      'Cast Lower Resist from the wand on tanky or lightning-immune enemies, especially seal bosses; Grandvizier is always lightning immune.',
      'Pre-build corpses, drag bosses onto them and use Death Sentry, or reset the area when a seal boss is lightning immune.',
    ],
    wear: [
      'Spirit sword plus Ancient\'s Pledge or Spirit shield, Lore, teleport staff on swap and Lower Resist wand on swap.',
      'Keep resistance gloves, boots and belt from Nightmare vendors.',
      'Insight on the Act 2 mercenary and a Holy Freeze mercenary hired in Nightmare Act 2.',
    ],
    lookFor: [
      'Runes and bases for Spirit shield or Smoke if your resistances are short.',
      'A 2-socket Bone Shield with Shael and Eth if you want Rhyme for Cannot Be Frozen.',
      'A 4-socket polearm for Insight and a 3-socket Winged Helm for Bulwark.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), endgame(), nightmare(2608), nightmare(4908), nightmare(5017), nightmare(5193), nightmare(3074), nightmare(3487), d2data()],
  },
  {
    id: 'nightmare-to-hell-entry',
    fromLevel: 46,
    toLevel: 55,
    title: 'Act 5 Nightmare and Hell preparation',
    play: [
      'Clear Act 5 Nightmare and the Ancients: drop one or two inventories of potions in the arena, repair the Lower Resist wand and reset if an Ancient has Magic Resistant, Lightning Enchanted or Spectral Hit, or if Madawc has Teleport.',
      'Kite Madawc behind a pillar and cast Lower Resist constantly; add Fire Blast when the angle allows.',
      'Farm Nightmare Flayer Jungle, Lower Kurast or the Secret Cow Level for levels and charms, then use Nightmare Terror Zones to reach Hell entry level.',
    ],
    wear: [
      'Cap cold, fire and lightning resistance at 75%; drink thawing and antidote potions for 50 cold or poison resistance for 30 seconds.',
      'Craft a Cobalt Ring or Prismatic Amulet if resistances are short.',
      'Keep Spirit, Ancient\'s Pledge, Lore, the teleport staff and the Lower Resist wand on swap.',
    ],
    lookFor: [
      'Charms from Nightmare Flayer Jungle or Secret Cow Level; Hell entry target is 65 or higher, and the SC Nightmare run finished at 61.',
      'Runes for Smoke or Skin of the Vipermagi; Stealth is weak by Hell.',
      'Nightmare Terror Zones for safe leveling; Nightmare Eldritch can take you to level 70 if you want.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), hell(5746), hell(6357), nightmare(4011), nightmare(4383), nightmare(6461), nightmare(7631), hell(197), hell(232), d2data()],
  },
  {
    id: 'hell-act1-to-3',
    fromLevel: 56,
    toLevel: 65,
    title: 'Hell Act 1 to 3',
    play: [
      'Enter Hell with fire and lightning resistance capped; fix cold with thawing potions or a crafted Cobalt Ring and skip lightning immunes and dolls.',
      'Use Mind Blast to convert packs and drop Death Sentries for corpse explosions on lightning immunes.',
      'Reset maps with bad spawns, especially Burning Souls when lightning resistance is low.',
    ],
    wear: [
      'Keep Spirit and Ancient\'s Pledge; upgrade Stealth to Smoke or Skin of the Vipermagi when you can.',
      'Shop 30 cold resistance gloves, big life belts and resistance rings; craft a Cobalt Ring or Prismatic Amulet if needed.',
      'Keep a lightning resistance ring swap for areas such as Chaos Sanctuary and the Ancients.',
    ],
    lookFor: [
      'Mephisto and Andariel as gear farms; cheese Mephisto across the bridge on players 3.',
      'Eldritch as a fast reset farm and Lower Kurast chests for runes, bases and gems.',
      'A 19 lightning resistance ring or other resistance swaps for Hell areas.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), endgame(), hell(104), hell(197), hell(232), hell(1506), hell(268), hell(544), hell(3266), hell(4050), hell(4189), hell(5166), d2data()],
  },
  {
    id: 'hell-act4-to-5',
    fromLevel: 66,
    toLevel: 75,
    title: 'Hell Acts 4 and 5',
    play: [
      'In Chaos Sanctuary convert at least one monster per pack, not all, and kill lightning-immune seal bosses with Death Sentry corpse explosions.',
      'Keep the teleport staff for Diablo and the cage, and save and exit if trapped.',
      'For the Ancients reset on Lightning Enchanted, Magic Resistant or Spectral Hit, especially Madawc; block him behind a pillar and cast Lower Resist.',
      'In Worldstone reset bad Soul spawns; wave 5 cannot be converted, only stunned or knocked back; despawn the Baal clone by running far or to town.',
      'Farm Mephisto, Eldritch, Pindleskin, Terror Zones and Forgotten Tower Terror Zone; the SC Hell run cleared at level 70.',
    ],
    wear: [
      'The SC Hell run finished with the same gear it started with, only swapping a 19 lightning resistance ring.',
      'Endgame upgrades are on the Endgame page; keep resistance and life gear until a clear upgrade drops.',
    ],
    lookFor: [
      'Mephisto, Andariel, Cows, Arcane Sanctuary, Lower Kurast and Eldritch for gear and runes.',
      'Endgame pieces such as Cunning claws, Heart of the Oak, Enigma, Griffon\'s Eye, Arachnid Mesh and Mara\'s; check the Endgame gear list.',
    ],
    derived: true,
    sources: [derivedNoteSource(), endgame(), hell(5746), hell(5904), hell(6357), hell(5166), hell(5317), hell(5422), hell(7208), hell(7238), hell(7275), hell(7277), hell(7340), d2data()],
  },
]
