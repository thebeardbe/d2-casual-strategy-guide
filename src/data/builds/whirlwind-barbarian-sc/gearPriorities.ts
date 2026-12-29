import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollEndgame)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.barbGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare1 = (at: number): SourceRef => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number): SourceRef => src(SOURCE.scNightmare2, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHellPrep = (at: number): SourceRef => src(SOURCE.rotwHellPrep, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Weapon damage on the actual base',
    why: 'Whirlwind is item dependent and the weapon is the most important slot. Grief adds flat damage, so base speed and sockets matter more once you have it.',
    sources: [maxroll(), guide(472), d2data()],
  },
  {
    name: 'Increased Attack Speed to the 4-frame tick',
    why: '4 frames is the fastest one-handed Whirlwind tick: a Phase Blade needs 13% IAS, a -10 base 8% and a 0 base 20%. All gear IAS counts since patch 2.4.3.',
    sources: [nightmare1(511), nightmare1(366), nightmare1(524), maxroll()],
  },
  {
    name: 'Attack Rating and character level',
    why: 'Chance to hit scales with your character level as well as attack rating, and low attack rating is the build\'s common complaint. Look for attack rating, bonus attack rating and Ignore Target Defense.',
    sources: [normal(321), hell(15201), guide(1313), maxroll()],
  },
  {
    name: 'A mana solution',
    why: 'Whirlwind costs 12.5 to 13 mana per spin and potions are locked while spinning. Insight\'s Meditation aura, mana leech and plus mana charms make the build comfortable.',
    sources: [normal(221), nightmare1(1623), nightmare1(1690), maxroll()],
  },
  {
    name: 'Capped elemental resistances',
    why: 'You take hits while spinning through packs, so cap fire, cold and lightning resistance before Hell. Smoke, Rockstopper, resist charms and Anya cover gaps.',
    sources: [maxroll(), normal(9312)],
  },
  {
    name: 'Life and Vitality multiplied by Battle Orders',
    why: 'Allocate enough Strength and Dexterity for gear and put the rest into Vitality. Vitality gives 4 life per point and Battle Orders multiplies that pool.',
    sources: [maxroll(), guide(313), guide(330), d2data()],
  },
  {
    name: 'Crushing Blow for bosses and the Ancients',
    why: 'Crushing blow speeds up act bosses, the Ancients and Hell Diablo and Baal. Obedience, Black, Goblin Toe, Gore Rider, Duress, Strength and Guillaume\'s Face all supply it.',
    sources: [hell(15602), hell(15689), guide(545), d2data()],
  },
  {
    name: 'Deadly Strike and Open Wounds',
    why: 'Highlord\'s Wrath and Gore Rider add deadly strike, and Gore Rider adds open wounds. Both scale your physical damage without needing more skill points.',
    sources: [maxroll(), guide(631), d2data()],
  },
  {
    name: 'Cannot Be Frozen, optional but preferred',
    why: 'Being frozen slows your spin and can add ticks, so Cannot Be Frozen is optional on Whirlwind, but MrLlamaSC still prefers it. Raven Frost, Duriel\'s Shell, Trang-Oul\'s Girth, Rhyme and Wisdom cover it.',
    sources: [guide(557), hell(15201), hell(16250), d2data()],
  },
  {
    name: 'Physical immunity answers',
    why: 'One point Berserk, a Bone Break sunder, Grim Ward and the mercenary\'s Decrepify from The Reaper\'s Toll handle physical immunes. Bone Break leaves monsters at 95% resistance, so pair it with Grim Ward or Decrepify.',
    sources: [maxroll(), hell(15134), rotwHell(1713), d2data()],
  },
  {
    name: 'Magic find on top of a working kit',
    why: 'Early magic find pays for itself and Skullder\'s plus Nagelring carried the Nightmare farming runs. Maxroll has a dedicated Magic Find variant, but damage and resistances come first.',
    sources: [normal(1396), nightmare2(136), maxroll()],
  },
  {
    name: 'Faster Run/Walk and a teleport staff before Enigma',
    why: 'FRW boots help while leveling and shopping targets FRW plus resistances. A Staff of Teleportation from 24 handles walls and travel before Enigma.',
    sources: [nightmare2(263), normal(5918), maxroll(), d2data()],
  },
  {
    name: 'Faster Hit Recovery to 27% and Faster Cast Rate to 63%',
    why: 'Aim for at least 27% FHR for survivability and 63% FCR for Battle Orders, Battle Command and Teleport. FCR does nothing for Whirlwind itself.',
    sources: [maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  'White 4-socket polearms for Insight: Bill (95 Str, 4 max sockets, guaranteed from Larzuk), Battle Scythe (82 Str / 82 Dex), Partizan (113 Str / 67 Dex), Grim Scythe (140 Str / 140 Dex), Thresher (152 Str / 118 Dex, level 53), Cryptic Axe (165 Str / 103 Dex, level 59), Giant Thresher (188 Str / 140 Dex, level 66), Great Poleaxe (179 Str / 99 Dex, level 63).',
  'White 5-socket polearms and spears for Honour or Obedience: Partizan (113 Str / 67 Dex), Thresher (152 Str / 118 Dex), Cryptic Axe (165 Str / 103 Dex), Giant Thresher (188 Str / 140 Dex), Great Poleaxe (179 Str / 99 Dex).',
  'White 6-socket swords for Unbending Will: Phase Blade (25 Str / 136 Dex, level 54), Executioner Sword (170 Str / 110 Dex, level 25), Colossus Blade (189 Str / 110 Dex, level 63).',
  'White 5-socket swords for Grief or 4-socket swords for Oath: Phase Blade (25 Str / 136 Dex), Legend Sword (175 Str / 100 Dex, level 44), Executioner Sword (170 Str / 110 Dex), Colossus Blade (189 Str / 110 Dex), Cryptic Sword (99 Str / 109 Dex), Conquest Sword (142 Str / 112 Dex), Champion Sword (163 Str / 103 Dex), Balrog Blade (185 Str / 87 Dex), Highland Blade (171 Str / 104 Dex).',
  'Berserker Axe (138 Str / 59 Dex, level 64) for Grief, Beast or Breath of the Dying, plus 3-socket Flails (41 Str / 35 Dex) for Black and 2 or 3-socket Flails for Strength or Malice.',
  'White 4-socket Crystal Sword (43 Str), Broad Sword (48 Str) or Long Sword (55 Str / 39 Dex) only if you want Spirit weapons; spend Larzuk on a Bill or elite polearm first.',
  '2-socket body armor for Stealth or Smoke and 3-socket body armor for Treachery, Duress, Lionheart or Hustle: Quilted 12 Str, Leather 15, Hard Leather 20, Mage Plate 55 (level 25), Dusk Shroud 77 (level 49), Archon Plate 103 (level 63), Wire Fleece 111 (level 53).',
  '2 and 3-socket helm bases for Lore, Nadir, Bulwark, Wisdom and Coven: Cap 0 Str, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Casque 59 (level 25), Demonhead 102 (level 55), Destroyer Helm 151 (level 54), Winged Helm 115. Prefer barbarian helms with +Mace or Blade Mastery, +Warcries or +Barbarian skills.',
  'Set pieces worth keeping: Sigon\'s Gage, Visor, Shelter, Wrap and Sabot (level 6 each), Death\'s Hand and Death\'s Guard (level 6), Sanders Riprap (Heavy Boots 18 Str, level 20), Angelic Sickle, Halo, Mantle and Wings (level 12 each), Immortal King\'s Will, Forge, Detail and Pillar (level 29 to 47), Aldur\'s Advance (Battle Boots 95 Str, level 45).',
  'Helm, body and boot uniques worth keeping: Arreat\'s Face (42), Rockstopper (31), Peasant Crown (28), Crown of Thieves (49), Vampire Gaze (41), Tal Rasha\'s Horadric Crest (66), Guillaume\'s Face (34), Gore Rider (47), Goblin Toe (22), Waterwalk (32), Infernostride (29), Natalya\'s Soul (25), War Traveler (42), Twitchthroe (16), Duriel\'s Shell (41), Shaftstop (38), Skullder\'s Ire (42), Ironpelt (33), Guardian Angel (45), Stormshield (73, Hardcore).',
  'Gloves, belt, jewellery and weapon uniques worth keeping: Bloodfist (9), Chance Guards (15), Lava Gout (42), Steelrend (70), Laying of Hands (63), Dracul\'s Grasp (76), String of Ears (29), Goldwrap (27), Bladebuckle (29), Verdungo\'s Hearty Cord (63), Thundergod\'s Vigor (47), Trang-Oul\'s Girth (47), Raven Frost (45), Bul-Kathos\' Wedding Band (58), Nagelring (7), Manald Heal (15), Stone of Jordan (29), Dwarf Star (45), Wisp (76), Mahim-Oak Curio (25), Saracen\'s Chance (47), Atma\'s Scarab (60), Highlord\'s Wrath (65), Mara\'s Kaleidoscope (67), Bloodletter (30), Bonehew (64), Tomb Reaver (84), The Grandfather (81), The Reaper\'s Toll (75), Minotaur Ancient Axe (125, Hardcore), Bone Break (75), Hellfire Torch (75), Annihilus (70), Gheed\'s Fortune (62).',
  'Rune keeps for core recipes: Tal and Eth (Stealth), Nef and Tir (Nadir), Ith, El and Eth (Malice), Ral, Tir, Tal and Sol (Insight), Amn, El, Ith, Tir and Sol (Honour), Amn and Tir (Strength), Thul, Io and Nef (Black), Nef and Lum (Smoke), Shael, Thul and Lem (Treachery), Shael, Ko and Eld (Hustle), Hel, Ko, Thul, Eth and Fal (Obedience), Fal, Io, Ith, Eld, El and Hel (Unbending Will), Shael, Pul, Mal and Lum (Oath), Shael, Um and Thul (Duress), Pul, Ith and Eld (Wisdom), Ist, Ral and Io (Coven), El, Sol, Dol and Lo (Fortitude), Jah, Ith and Ber (Enigma), Eth, Tir, Lo, Mal and Ral (Grief), Ber, Tir, Um, Mal and Lum (Beast), Jah, Mal, Jah, Sur, Jah and Ber (Last Wish).',
  'Base quality notes: runewords need white or grey bases, never blue magic items. Larzuk always gives the maximum socket count, so any white Bill is worth picking up and a dropped 4-socket Crystal Sword saves a socket quest.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(472),
  guide(451),
  guide(557),
  guide(953),
  guide(1040),
  normal(2664),
  normal(2669),
  normal(3847),
  normal(4157),
  normal(4447),
  nightmare1(2790),
  nightmare1(2896),
  nightmare1(3352),
  nightmare1(1045),
  nightmare2(196),
  nightmare2(263),
  hell(15201),
  hell(15255),
  hell(17102),
  rotwNormal(3031),
  rotwNightmare(105),
  rotwHellPrep(1060),
  rotwHell(4934),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on swords, polearms, axes, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the sword, polearm and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which swords, polearms and gear to keep',
  keepIntro: 'Keep these weapon, armor and mercenary bases for your Whirlwind weapons and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
