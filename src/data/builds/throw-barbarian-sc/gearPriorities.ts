import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const attackSpeed = (): SourceRef => src(SOURCE.maxrollAttackSpeed)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare1 = (at: number): SourceRef => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number): SourceRef => src(SOURCE.scNightmare2, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const ubersPrep = (at: number): SourceRef => src(SOURCE.ubersPrep, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Weapon damage first, speed as the tie-break',
    why: 'The build is highly weapon dependent and has no throwing runewords, so compare average throw damage and weapon speed together. Winged Axe averages 33.5 damage at -10 speed, Winged Knife 31 at -20, and Flying Axe hits hardest at +10 but throws slower.',
    sources: [endgame(), hell1(10191), hell1(10296), d2data()],
  },
  {
    name: 'Amplify Damage access',
    why: 'Lacerator or Atma\'s Scarab procs Amplify Damage, which roughly doubles your physical damage and breaks most physical immunes.',
    sources: [endgame(), guide(517), guide(533), guide(558)],
  },
  {
    name: 'Pierce to 100%',
    why: 'Throwing Mastery gives up to 55% pierce, Razortail 33%, Wisdom 33% and Warshrike 50%; piercing throws re-hit in a line and can proc on-hit effects again.',
    sources: [endgame(), hell1(1483), nightmare2(977), d2data()],
  },
  {
    name: 'Increased Attack Speed and Frenzy stacks',
    why: 'Double Throw speed uses IAS on the primary weapon, the average weapon speed of both hands, and 0 to 50% skill IAS from Frenzy stacks. Faster throws multiply every other damage stat.',
    sources: [endgame(), attackSpeed(), guide(127), d2data()],
  },
  {
    name: 'Attack Rating and Dexterity',
    why: 'Throwing Mastery and Double Throw give big attack rating percentages at level 20, and Dexterity adds 5 attack rating per point plus 75% throw damage scaling. Angelic Halo and Angelic Wings are the budget attack rating fix while leveling.',
    sources: [endgame(), guide(946), guide(961), normal(41), normal(93), d2data()],
  },
  {
    name: 'Replenish quantity and no-consume',
    why: 'Throwing Mastery replenishes quantity on critical strikes and adds a chance not to consume quantity, which makes ethereal throwing weapons legal and keeps stacks full.',
    sources: [endgame(), nightmare1(7846), nightmare1(7865), d2data()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'There is no shield for Rhyme, so cover Cannot Be Frozen with Hearth, Wisdom, Death\'s Guard or Raven Frost; otherwise being frozen slows your throws and movement.',
    sources: [rotwNormal(8559), rotwNormal(8567), endgame()],
  },
  {
    name: 'Life and Vitality multiplied by Battle Orders',
    why: 'Vitality gives 4 life per point and Battle Orders multiplies the pool; when you stand still throwing, life is your buffer. Spare stat points go to Vitality unless Dexterity is needed for damage or gear.',
    sources: [guide(378), guide(384), guide(399), endgame(), d2data()],
  },
  {
    name: 'Damage reduction and resistances for late Hell',
    why: 'Hardcore adds Crown of Ages or Harlequin Crest, Verdungo\'s or String of Ears, a Stormshield swap and 175 total resistances in Hell. Softcore still wants resistances and life capped before Hell, and Thundergod\'s Vigor helps against Burning Souls.',
    sources: [endgame()],
  },
  {
    name: 'Crushing Blow and Open Wounds for bosses',
    why: 'Blood gloves give 5-10% crushing blow, Goblin Toe 25%, Guillaume\'s Face 35% and Duress 15% plus 33% Open Wounds. Boss fights are where a thrower needs extra single-target tools.',
    sources: [endgame(), normal(8703), ubersPrep(10737)],
  },
  {
    name: 'Deadly Strike stacks with the crit package',
    why: 'Throwing Mastery critical strike, Peace, Highlord\'s Wrath, Gore Rider and Warshrike\'s 50% Deadly Strike stack into a big multiplier.',
    sources: [guide(603), guide(629), endgame(), d2data()],
  },
  {
    name: 'Magic find on swap and Find Item, with zero cold damage',
    why: 'Find Item adds extra drops on top of your magic find, and the endgame guide swaps in Harlequin Crest, Chance Guards, Enigma and Ist weapons. Even 1 cold damage shatters corpses, so keep cold off your main gear and mercenary.',
    sources: [endgame(), guide(326)],
  },
  {
    name: '+Skills for the one-point wonders',
    why: 'A plus skill goes a long way because Battle Orders, Battle Command, Natural Resistance, Increased Speed, Frenzy and Grim Ward are one-point skills. Lore, Myth, Arreat\'s Face and Warcries skillers are the cheap ways to stack skills.',
    sources: [guide(1025), guide(1075), nightmare1(8353), rotwNightmare(833)],
  },
]

export const KEEP: string[] = [
  'Elite and exceptional throwing bases with good speed and requirements: Throwing Spear (0 Str / 65 Dex, -10), War Javelin (25/25, level 18, -10), Francisca (25/80, level 22, +10), Hurlbat (25/106, level 25, -10), Battle Dart (25/52, level 19, 0), War Dart (25/97, level 25, -20), Harpoon (25/118, level 25, -10), Great Pilum (25/88, level 25, 0), Flying Axe (88/108, level 42, +10), Winged Axe (96/122, level 60, -10), Winged Knife (45/142, level 57, -20), Winged Harpoon (76/145, level 65, -10), Balrog Spear (127/95, level 53, +10), Ghost Glaive (89/137, level 59, +20), Stygian Pilum (118/112, level 46, 0) and Hyperion Javelin (98/123, level 40, -10).',
  'White and ethereal exceptional or elite throwing bases for Charsi\'s imbue: Harpoon, Hurlbat, Flying Axe and Winged Axe. Imbue item level is character level plus 4, so higher level bases give a better rare pool.',
  'Magic or rare throwing weapons with IAS, enhanced damage, attack rating or chance to cast Amplify Damage on striking. These are your damage upgrades because throwing weapons cannot take runewords.',
  'Blood craft bases: Hurlbat and Winged Axe for 1-4% life steal, +10-20 life and +35-60% enhanced damage.',
  'Unique throwing weapons: Lacerator, Warshrike, Deathbit, The Scalper, Demon\'s Arch, Gimmershred, Gargoyle\'s Bite and Wraith Flight. Keep ethereal versions because Throwing Mastery restocks crits.',
  'Helm bases: 2-socket caps and helms for Lore or Nadir, 3-socket masks, crowns, great helms and winged helms for Hearth, Bulwark, Wisdom or Cure, and barbarian helms with Battle Orders or Increased Speed staff mods. Larzuk can add sockets to a white base, but never to a throwing weapon.',
  'Body armor bases: 2-socket Quilted to Ring Mail for Stealth or Smoke, 3-socket Breast Plate to Mage Plate for Peace, Myth, Lionheart, Treachery or Hustle, and 4-socket Dusk Shroud 77 Str, Wyrmhide 84 Str, Scarab Husk 95 Str, Archon Plate 103 Str or Wire Fleece 111 Str for Fortitude or Enigma.',
  'Swap bases: a staff with Teleport charges, a Phase Blade (25 Str / 136 Dex, level 54) for Hustle pre-buff, a Flail (41 Str / 35 Dex) for Heart of the Oak, a bow for Harmony, a Monarch (156 Str, level 54) for Spirit, a Bone Knife (38 Str / 75 Dex, level 61) for Wizardspike and a Destroyer Helm (151 Str, level 54) for Coven.',
  'Belts: Razortail (Sharkskin Belt 20 Str, level 32) is the pierce keep, plus String of Ears, Verdungo\'s Hearty Cord, Thundergod\'s Vigor, Nosferatu\'s Coil, Goldwrap and any belt with life and fire or lightning resistance.',
  'Boots: Gore Rider (War Boots 125 Str, level 47) and War Traveler (Battle Boots 95 Str, level 42) are the keeps, plus Goblin Toe, Aldur\'s Advance, Natalya\'s Soul, Hsarus\' Iron Heel and shopped 30-40% FRW boots with resistances.',
  'Gloves: Laying of Hands (Bramble Mitts 50 Str, level 63), Sigon\'s Gage (Gauntlets 60 Str), Bloodfist, Death\'s Hand, Trang-Oul\'s Claws, Magefist, Immortal King\'s Forge and Heavy Gloves bases for Blood crafts.',
  'Jewellery: Highlord\'s Wrath, The Cat\'s Eye, Atma\'s Scarab, Mara\'s Kaleidoscope, Saracen\'s Chance, The Mahim-Oak Curio and Seraph\'s Hymn; Raven Frost, Dwarf Star, Bul-Kathos\' Wedding Band, Nagelring, Manald Heal, Nature\'s Peace and Wisp; Angelic Halo plus Angelic Wings as a budget pair.',
  'Charms: maximum damage, attack rating, life and resistance small and grand charms, Warcries skiller grand charms, Gheed\'s Fortune, Hellfire Torch, Annihilus and Bone Break at level 75.',
  'Rune keeps for the core recipes: Tal and Eth for Stealth, Ort and Sol for Lore, Shael Thul Amn for Peace, Shael Thul Lem for Treachery, Shael Um Thul for Duress, Shael Io Thul for Hearth, Shael Io Sol for Bulwark, Pul Ith Eld for Wisdom, Ral Tir Tal Sol for Insight, Hel Ko Thul Eth Fal for Obedience, Amn Lem Ko for Lawbringer and Ohm Jah Lem Eld for Faith.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  guide(517),
  guide(564),
  guide(799),
  normal(2889),
  normal(8703),
  nightmare1(7846),
  nightmare1(8353),
  hell1(10191),
  hell1(10296),
  hell1(1352),
  hell1(1373),
  rotwNormal(8559),
  rotwHell(14905),
  rotwNightmare(14656),
  ubersPrep(12633),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on throwing weapons, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the throwing weapon and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which throwing weapons and gear to keep',
  keepIntro: 'Keep these bases, uniques and runes for your throwing weapons, armor, mercenary and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
