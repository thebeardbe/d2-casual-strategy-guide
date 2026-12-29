import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollWind)
const d2data = (): SourceRef => src(SOURCE.d2data)
const windGuide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.windGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to skills first',
    why: '+skills raise Tornado, Hurricane, Cyclone Armor and the Oak Sage life aura at the same time, so a skill helm, amulet or Spirit sword is a real damage and defence upgrade.',
    sources: [windGuide(9, 3), windGuide(1, 1), endgame()],
  },
  {
    name: 'Faster Cast Rate to a breakpoint',
    why: 'Aim for 99% FCR on the starter kit and 163% FCR on the full setup. FCR gloves, rings and amulet are how you reach the breakpoint.',
    sources: [endgame(), windGuide(9, 59), windGuide(10, 14)],
  },
  {
    name: 'Resistances, especially fire and lightning',
    why: 'Cap fire and lightning first, then cold and poison, and aim for 75% all resistances before Nightmare and Hell.',
    sources: [leveling(), endgame(), d2data()],
  },
  {
    name: 'Life and Vitality',
    why: 'Vitality gives 2 life per point, and Oak Sage multiplies maximum life by 5% per level. Every spare stat point goes into Vitality after gear requirements.',
    sources: [d2data(), endgame(), normal(0, 56)],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Target at least 42% FHR on the one-handed swinging weapon table. The Druid has slow hit recovery frames, so FHR helps you escape stun locks.',
    sources: [endgame(), windGuide(1, 5)],
  },
  {
    name: 'Mana per kill, then mana',
    why: 'Even 2 mana per kill keeps Tornado spam going while you clear packs. Spirit and Lore supply it, and Insight on the mercenary covers the rest.',
    sources: [windGuide(11, 43), windGuide(11, 59)],
  },
  {
    name: 'Strength only to unlock gear',
    why: 'Strength never adds spell damage. Put in only what your bases need and send everything else to Vitality.',
    sources: [windGuide(4, 35), endgame()],
  },
  {
    name: 'Dexterity only for Flail or Wizardspike',
    why: 'Base 20 Dexterity covers your swords and shields. A Flail needs 35 Dexterity and Wizardspike needs 75, so add Dexterity only for those, never for its own sake.',
    sources: [windGuide(4, 19), nightmare(25, 52), endgame()],
  },
  {
    name: 'Magic find after survival',
    why: 'Once your resistances and skills are set you can easily reach 300% magic find and still keep good damage. Chance Guards, Goldwrap, Shako, War Traveler and Nagelring are the slots.',
    sources: [windGuide(8, 22), windGuide(7, 53)],
  },
  {
    name: 'Teleport changes the build',
    why: 'Enigma is the single biggest upgrade because teleporting onto a pack fixes Tornado aiming. Until then use a Staff of Teleportation on weapon swap.',
    sources: [endgame(), leveling()],
  },
  {
    name: 'Physical damage support',
    why: 'Reaper\'s Toll Decrepify on the mercenary and Bone Break on you let the build kill physical immunes. Tornado is physical damage, so this is the answer to the immunity wall.',
    sources: [endgame(), windGuide(15, 13)],
  },
  {
    name: 'Open sockets are part of the gear',
    why: 'A +Tornado pelt with sockets takes Ral and Ort runes to balance resistances. Keep every 2-socket white helm and 2-socket body armor for Lore and Stealth.',
    sources: [nightmare(136, 41), leveling()],
  },
]

export const KEEP: string[] = [
  '4-socket Crystal Sword (43 Strength) and Broad Sword (48 Strength) are the two Spirit sword targets. A Cow Level Crystal Sword always gets 4 sockets from Larzuk, while a Wave 5 Crystal Sword can roll 5.',
  '4-socket Monarch (156 Strength, base level 54) is the endgame Spirit shield base. It costs a lot of stat points, so only keep one when you are ready to commit.',
  '3-socket Kite Shield (47 Strength) or Large Shield (34 Strength) for Ancients\' Pledge. Kite Shield moves faster than Large Shield.',
  '2-socket shields for Rhyme, plus Grim Shield (58 Strength), Round Shield (53 Strength) and Bone Shield (25 Strength) if you are shopping Lidless Wall, Moser\'s Blessed Circle or Splendor.',
  '4-socket Flail (41 Strength, 35 Dexterity) for Heart of the Oak and 5-socket Flail for Call to Arms.',
  '2-socket white body armor for Stealth, 2-socket for Smoke, 3-socket light armor such as Mage Plate (55 Strength) or Dusk Shroud (77 Strength) for Enigma, and 4-socket armor for Fortitude on the mercenary.',
  '2-socket white helm or pelt for Lore, and 3 white pelts saved for the Charsi imbue.',
  'Every Druid pelt you see. Check it for +Fissure, +Tornado and +Hurricane; a +3 Tornado pelt with sockets is the best rare helm. Pelt bases: Wolf Head 16 Strength, Hawk Helm 20, Antlers 24, Falcon Mask 28, Spirit Mask 30, Totemic Mask 65.',
  '2-socket Short Staff (0 Strength), Long Staff or Gnarled Staff for Leaf, and a Battle Staff of Teleportation from Ormus before level 24.',
  '4-socket polearms for Insight on the mercenary: Colossus Voulge 210 Strength and 55 Dexterity, Thresher 152 and 118, Cryptic Axe 165 and 103, Ogre Axe 195 and 75. A white Bill socketed at Larzuk is the cheap route.',
  'FCR rings, +Druid skills amulets and a 19% FCR caster crafted amulet, which is what pushes the full setup to 163% FCR.',
  'Resistance and life charms such as Natural grand charms of vita, Shimmering charms and small charms of good luck. Keep all gems and jewels: chipped gems repair the teleport staff with one Ort rune in the cube, and perfect gems feed crafting.',
  'Runewords do not work in magic items, so only white or grey bases with the right sockets will take them.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  leveling(),
  d2data(),
  windGuide(10, 44),
  windGuide(11, 7),
  windGuide(7, 8),
  windGuide(7, 23),
  windGuide(9, 36),
  normal(95, 54),
  normal(106, 52),
  normal(108, 20),
  normal(120, 1),
  normal(123, 29),
  nightmare(136, 41),
  rotwNightmare(35, 1),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, armour and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the pelts, swords and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which pelts, staves and bases to keep',
  keepIntro: 'Keep these bases, pelts and socketed items for Spirit, Heart of the Oak, Enigma and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
