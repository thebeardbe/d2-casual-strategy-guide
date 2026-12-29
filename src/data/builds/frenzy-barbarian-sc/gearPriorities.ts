import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const attackSpeed = () => src(SOURCE.maxrollAttackSpeed)
const breakpoints = () => src(SOURCE.maxrollBreakpoints)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const d2data = () => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Enough Strength and Dexterity for gear, rest Vitality',
    why: 'Strength and Dexterity mostly unlock bases, and every spare point goes into Vitality where 4 life per point and Battle Orders multiply your pool.',
    sources: [maxroll(), guide(317), scNormal(6659), d2data()],
  },
  {
    name: 'Weapon damage on the actual base',
    why: 'Frenzy is item dependent and Grief adds 340 to 400 flat damage, so base speed and sockets matter more once you have it; Honour carries the self-found route.',
    sources: [maxroll(), guide(570), scNormal(9441), d2data()],
  },
  {
    name: 'Attack Rating and character level',
    why: 'Frenzy hit checks use attack rating and your level, and a missed first swing makes the second swing use the first weapon speed and hit values.',
    sources: [maxroll(), scNormal(764), scNightmare(17665), attackSpeed(), d2data()],
  },
  {
    name: 'Increased Attack Speed and weapon speed',
    why: 'Frenzy uses both weapons and Double Swing averages them; a Phase Blade has -30 weapon speed, so it reaches fast frames with little IAS.',
    sources: [maxroll(), attackSpeed(), breakpoints(), scHell(2990), d2data()],
  },
  {
    name: 'Crushing Blow and Deadly Strike',
    why: 'Crushing blow speeds up act bosses and the Ancients, and deadly strike doubles physical hits; Gore Rider, Goblin Toe, Guillaume\'s Face, Black, Strength and Highlord\'s Wrath supply them.',
    sources: [guide(510), guide(550), guide(632), maxroll(), d2data()],
  },
  {
    name: 'Double Swing and Taunt levels scale Frenzy',
    why: 'Frenzy damage percent is 90 plus 5 per Frenzy level plus 8% per Double Swing level and 8% per Taunt level.',
    sources: [guide(75), scHell(7823), scHell(7830), d2data()],
  },
  {
    name: 'Resistances and Cannot Be Frozen',
    why: 'Cap fire, lightning, cold and poison before Hell; Cannot Be Frozen comes from Death\'s Guard, Darksight Helm or Raven Frost.',
    sources: [maxroll(), scNightmare(20484), scHell(192), scHell(13096), d2data()],
  },
  {
    name: 'Life steal, mana per kill and Insight',
    why: 'Honour life steal, Lore mana per kill, Insight Meditation and Double Swing\'s free cast at skill level 9 keep both pools up.',
    sources: [scNormal(927), scNightmare(20580), scHell(160), scHell(165), d2data()],
  },
  {
    name: 'Huge life and Battle Orders',
    why: 'Vitality gives 4 life per point and Battle Orders multiplies it; the playthrough reaches almost 2,400 life early in Hell.',
    sources: [guide(330), scHell(73), scHell(1512), d2data()],
  },
  {
    name: '+Skills and FCR on weapon swap',
    why: 'FCR speeds up Battle Orders, Battle Command, Battle Cry, Shout, Taunt and Teleport, and Maxroll aims for 63% FCR on swap; Echoing weapons and Heart of the Oak help.',
    sources: [maxroll(), breakpoints(), guide(446), scHell(13046)],
  },
  {
    name: 'Physical immunity answers',
    why: 'One point Berserk, a Bone Break sunder, Grim Ward and the mercenary Reaper\'s Toll Decrepify cover physical immunes; Bone Break leaves them at 95% resistance.',
    sources: [maxroll(), scHell(1864), scHell(13018), d2data()],
  },
  {
    name: 'Faster Hit Recovery to 27%',
    why: 'Maxroll aims for at least 27% FHR, and anything beyond that is optional; Stealth gives 25%, Smoke and Duress give 20% and Guillaume\'s Face gives 30%.',
    sources: [maxroll(), breakpoints(), d2data()],
  },
  {
    name: 'One weapon mastery family',
    why: 'Dual-wield two weapons from the same family so one mastery covers both hands, such as Mace Mastery for Flails and scepters, Blade Mastery for Phase Blades or Axe Mastery for Berserker Axes.',
    sources: [guide(384), guide(273), maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  'Phase Blade: 25 Str / 136 Dex / level 54, 6 max sockets and -30 weapon speed. Keep white or ethereal 5 or 6-socket bases for Grief, Last Wish and Unbending Will.',
  'Berserker Axe: 138 Str / 59 Dex / level 64, 6 max sockets and 0 weapon speed. Grief, Beast, Eternity and Breath of the Dying base.',
  'Balrog Blade: 185 Str / 87 Dex / level 53, 4 max sockets and 0 weapon speed. Oath base for the Budget variant; it is a 1-handed-capable sword.',
  'Dimensional Blade: 85 Str / 60 Dex / level 25, 6 max sockets and 0 weapon speed. Unbending Will base before a Phase Blade.',
  'Executioner Sword: 170 Str / 110 Dex / level 25, 6 max sockets and +10 weapon speed. Six-socket sword base for Unbending Will.',
  'Mace bases: War Scepter 55 Str, 5 max sockets; Knout 82 Str / 73 Dex level 25, 5 max sockets; Divine Scepter 103 Str level 25, 5 max sockets; Flail 41 Str / 35 Dex, 5 max sockets. Honour, Black and Malice bases, and scepters make guaranteed 5-socket Larzuk bases.',
  'Sword and axe bases in general: Rune Sword 103 Str / 79 Dex level 25; Conquest Sword 142 Str / 112 Dex level 58; Cryptic Sword 99 Str / 109 Dex level 61; Champion Sword 163 Str / 103 Dex level 57; Highland Blade 171 Str / 104 Dex level 49; Legend Sword 175 Str / 100 Dex level 44; Colossus Blade 189 Str / 110 Dex level 63; Ettin Axe 145 Str / 45 Dex level 52; War Spike 133 Str / 54 Dex level 59; Small Crescent 115 Str / 83 Dex level 45; Champion Axe 167 Str / 59 Dex level 61. Every 5-socket sword is an Honour base.',
  '3-socket barbarian helms with +Battle Orders or +skills: Jawbone Cap 25 Str level 3; Fanged Helm 35 Str level 6; Horned Helm 45 Str level 12; Assault Helmet 55 Str level 15; Avenger Guard 65 Str level 18; Savage Helmet 103 Str level 32; Slayer Guard 118 Str level 40. Lore, Bulwark and Coven bases.',
  '2 to 4-socket body armors: Quilted 12 Str, Leather 15, Studded Leather 27, Light Plate 41, Mage Plate 55 Str level 25, Dusk Shroud 77 Str level 49, Wyrmhide 84 Str level 50, Scarab Husk 95 Str level 51, Archon Plate 103 Str level 63, Wire Fleece 111 Str level 53, Sacred Armor 232 Str level 66.',
  'Mercenary polearms: 4-socket Bill 95 Str level 25, Partizan 113 Str / 67 Dex level 23, Battle Scythe 82 Str / 82 Dex level 25 and Colossus Voulge 210 Str / 55 Dex level 48 for Insight; 5-socket Thresher 152 Str / 118 Dex level 53, Cryptic Axe 165 Str / 103 Dex level 59, Great Poleaxe 179 Str / 99 Dex level 63, Giant Thresher 188 Str / 140 Dex level 66 and Mancatcher 132 Str / 134 Dex level 55 for Obedience or Insight.',
  'Rune keeps for core recipes: Tal and Eth (Stealth), Nef and Tir (Nadir), Ith, El and Eth (Malice), Amn and Tir (Strength), Amn, El, Ith, Tir and Sol (Honour), Ort and Sol (Lore), Thul, Io and Nef (Black), Shael, Io and Sol (Bulwark), Nef and Lum (Smoke), Shael, Thul and Lem (Treachery), Shael, Um and Thul (Duress), Shael, Um and Tir (Crescent Moon), Amn, Lem and Ko (Lawbringer), Fal, Io, Ith, Eld, El and Hel (Unbending Will), Shael, Pul, Mal and Lum (Oath), Eth, Tir, Lo, Mal and Ral (Grief), El, Sol, Dol and Lo (Fortitude), Jah, Ith and Ber (Enigma), Dol, Um, Ber and Ist (Chains of Honor), Jah, Mal, Jah, Sur, Jah and Ber (Last Wish), Ber, Tir, Um, Mal and Lum (Beast), Amn, Ber, Ist, Sol and Sur (Eternity), Vex, Hel, El, Eld, Zod and Eth (Breath of the Dying), Ral, Tir, Tal and Sol (Insight), Hel, Ko, Thul, Eth and Fal (Obedience), Shael, Ko and Eld (Hustle), Pul, Ith and Eld (Wisdom) and Ist, Ral and Io (Coven).',
  "Set and unique keeps: Death's Hand and Death's Guard (level 6); Sigon's Gage, Visor, Sabot, Wrap and Shelter (level 6); Angelic Halo, Wings, Mantle and Sickle (level 12); McAuley's Paragon, Riprap and Taboo (Sander's pieces, level 25, 20 and 28); Immortal King's Detail, Pillar, Forge and Will (level 29 to 47); Guillaume's Face (level 34), Laying of Hands (level 63), Aldur's Advance (level 45), Bloodfist (level 9), Chance Guards (level 15), Goldwrap (level 27), String of Ears (level 29), Rockstopper (level 31), Stealskull (level 35), Darksight Helm (level 38), Vampire Gaze (level 41), Duriel's Shell (level 41), Shaftstop (level 38), Crown of Thieves (level 49), Gore Rider (level 47), Goblin Toe (level 22), War Traveler (level 42), Waterwalk (level 32), Infernostride (level 29), Natalya's Soul (level 25), Sandstorm Trek (level 64), Raven Frost (level 45), Dwarf Star (level 45), Nagelring (level 7), Bul-Kathos' Wedding Band (level 58), Highlord's Wrath (level 65), Mara's Kaleidoscope (level 67), Arreat's Face (level 42), Crown of Ages (level 82), Veil of Steel (level 73), Andariel's Visage (level 83), Tal Rasha's Horadric Crest (level 66), The Reaper's Toll (level 75), The Gladiator's Bane (level 85), Gheed's Fortune (level 62), Hellfire Torch (level 75), Annihilus (level 70) and Bone Break (level 75).",
  'Base quality notes: runewords need white or grey bases, never blue magic items. Larzuk gives the maximum socket count, so white War Scepters and Knouts are worth picking up, and a dropped 5-socket Phase Blade saves a socket quest.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  attackSpeed(),
  guide(384),
  guide(570),
  guide(630),
  scNormal(9441),
  scNormal(1238),
  scNightmare(17567),
  scNightmare(20580),
  scHell(192),
  scHell(1989),
  scHell(2627),
  scHell(2990),
  scHell(8444),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on maces, swords, axes, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the mace, sword, axe and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which maces, swords, axes and gear to keep',
  keepIntro: 'Keep these weapon, armor and mercenary bases for Honour, Grief, Oath and your resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
