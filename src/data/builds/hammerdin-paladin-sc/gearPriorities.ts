import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollHammerdin)
const guide = (at: number) => src(SOURCE.hammerGuide, at)
const paladinLv = (at: number) => src(SOURCE.paladinLeveling, at)
const blockGuide = (at: number) => src(SOURCE.paladinBlock, at)
const breakpoints = () => src(SOURCE.maxrollBreakpoints)
const d2data = () => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to All Skills, Paladin Skills and Combat Skills',
    why: 'Extra skill levels raise hammer damage through Blessed Hammer, the synergies and Concentration, and make Holy Shield and the utilities stronger.',
    sources: [endgame(), guide(544)],
  },
  {
    name: 'Faster Cast Rate: 75% minimum, 125% next',
    why: 'Hammer speed uses Faster Cast Rate. Aim for 75% or 125%; below 75% is not worth it. Two Spirits plus 30% FCR jewellery guarantees 75%.',
    sources: [endgame(), breakpoints(), leveling(), guide(721)],
  },
  {
    name: 'Faster Hit Recovery: at least 86%',
    why: 'Each Spirit gives 55% FHR, so two Spirits give 110% and cover the 86% breakpoint. One Spirit still gives 55% for the 5-frame step.',
    sources: [endgame(), breakpoints(), d2data()],
  },
  {
    name: 'Resistances: cap Cold, Fire and Lightning at 75%',
    why: 'Paladin shields roll up to 45 all resistances. Smoke, Ancients\' Pledge, Rhyme, Skin of the Vipermagi and shopped Nightmare gear cover the leveling gaps.',
    sources: [leveling(), guide(666), endgame()],
  },
  {
    name: 'Life, Vitality and attributes',
    why: 'Every remaining stat point and charm slot goes into life. Vitality gives 3 life per point and is your main defense behind Holy Shield.',
    sources: [endgame(), guide(395), d2data()],
  },
  {
    name: 'Mana, mana per kill and mana regen',
    why: 'Hammers cost mana. Lore gives mana per kill, Spirit gives 89-112 mana and Insight on the mercenary supplies Meditation.',
    sources: [endgame(), guide(989), guide(1120)],
  },
  {
    name: 'Strength and Dexterity only for gear and 75% block',
    why: 'Strength unlocks gear bases and Dexterity reaches 75% Chance to Block with Holy Shield active. Neither stat scales hammer damage.',
    sources: [blockGuide(306), endgame(), d2data()],
  },
  {
    name: 'Damage reduction and defense for survivability',
    why: 'Damage reduction on helms, body armor and the mercenary helps in Hell. Shaftstop, String of Ears, Verdungo, Crown of Ages and Treachery Fade are the common sources.',
    sources: [endgame(), d2data()],
  },
  {
    name: 'Magic Find is optional',
    why: 'Magic Find is a bonus, not a requirement. The Magic Find variant uses Harlequin Crest, Chance Guards, Goldwrap, Nagelring, War Traveler and Gheed\'s Fortune.',
    sources: [endgame(), guide(881), guide(1053)],
  },
  {
    name: 'Mercenary survivability stats',
    why: 'Your mercenary needs max resistances, life leech, high damage, defense or damage reduction and Cannot Be Frozen. Ethereal gear is preferred.',
    sources: [endgame(), guide(1080), guide(1158)],
  },
  {
    name: 'Movement speed and a teleport staff',
    why: 'Faster Run/Walk on boots and Vigor or Charge save time between packs. A Staff of Teleportation covers walls and escape until Enigma.',
    sources: [endgame(), leveling(), guide(1050)],
  },
  {
    name: 'Weapon-swap utility',
    why: 'Call to Arms supplies Battle Command and Battle Orders. Use a teleport staff early and a magic find swap later when you want it.',
    sources: [endgame(), leveling(), d2data()],
  },
  {
    name: 'Paladin shield base over Monarch',
    why: 'Paladin shields have intrinsic resistances and lower Strength and Dexterity needs. Sacred Targe is the recommended Spirit base at 86 Strength and 30 block.',
    sources: [endgame(), guide(654), d2data()],
  },
]

export const KEEP: string[] = [
  '4-socket sword bases for Spirit: Crystal Sword 43 Str (preferred), Broad Sword 48 Str and Long Sword 55 Str and 39 Dex. Cow-level swords get 4 sockets at Larzuk.',
  '4-socket Paladin shields with high all resistances for Spirit Targe: Sacred Targe 86 Str / level 47 / block 30 is best, then Sacred Rondache 109 / 52 / 28, Royal Shield 114 / 41 / 25, Zakarum Shield 142 / 61 / 22, Vortex Shield 148 / 66 / 19, Gilded Shield 89 / 38 / 22, Protector Shield 69 / 34 / 20, Akaran Rondache 59 / 30 / 15 and Akaran Targe 44 / 26 / 10.',
  '3-socket Paladin shields for Ancients\' Pledge (Ral Ort Tal) and 2-socket Paladin shields for Rhyme (Shael Eth): Targe 16 Str / level 3, Rondache 26 / 6, Heraldic 40 / 12, Aerin 50 / 15 and Crown 65 / 18. Also Kite Shield 47 Str, Large Shield 34 Str and Gothic Shield 60 Str.',
  '4-socket Flail (41 Str and 35 Dex) for Heart of the Oak and 5-socket War Scepter (55 Str) for Call to Arms. Other weapon bases: Burnt Wand 25 Str for Suicide Branch, Bone Knife 38 Str and 75 Dex for Wizardspike and Caduceus 97 Str and 70 Dex for Astreon\'s Iron Ward.',
  'Body armor bases: 2-socket Quilted 12 Str, Leather 15, Hard Leather 20 and Breast Plate 30 for Stealth and Smoke. 3-socket Breast Plate 30, Light Plate 41 and Mage Plate 55 (level 25) for Treachery, Duress, Principle and Enigma; 4-socket Dusk Shroud 77, Wyrmhide 84, Archon Plate 103 and Wire Fleece 111 for Fortitude and Chains of Honor.',
  'Helm bases: 2-socket Cap 0 Str, Skull Cap 15, Mask 23 and Helm 26 for Lore; 3-socket Mask 23, Crown 55, Great Helm 63 and Winged Helm 115 for Bulwark, Temper, Ground and Cure. Rare Diadem circlets use 0 Str at level 64.',
  '4-socket polearms for Insight (Ral Tir Tal Sol, level 27): Colossus Voulge 210 Str and 55 Dex, Stygian Pike 168 Str and 97 Dex, Thresher 152 Str and 118 Dex, Cryptic Axe 165 Str and 103 Dex, Giant Thresher 188 Str and 140 Dex, Mancatcher 132 Str and 134 Dex and Great Poleaxe 179 Str and 99 Dex.',
  'Gloves: Magefist Light Gauntlets 45 Str level 23, Bloodfist Heavy Gloves 0 Str level 9, Chance Guards Chain Gloves 25 Str level 15, Trang-Oul\'s Claws Heavy Bracers 58 Str set level 45 and Frostburn Gauntlets 60 Str level 29.',
  'Belts: Arachnid Mesh Spiderweb Sash 50 Str level 80, Gheed\'s Wager Troll Belt 151 Str level 71, Verdungo\'s Hearty Cord Mithril Coil 106 Str level 63, Thundergod\'s Vigor War Belt 110 Str level 47, String of Ears Demonhide Sash 20 Str level 29, Goldwrap Heavy Belt 45 Str level 27, Nightsmoke Belt 25 Str level 20 and Immortal King\'s Detail War Belt 110 Str set level 29.',
  'Boots: War Traveler Battle Boots 95 Str level 42, Waterwalk Sharkskin Boots 47 Str level 32, Sandstorm Trek Scarabshell Boots 91 Str level 64, Aldur\'s Advance Battle Boots 95 Str set level 45, Hsarus\' Iron Heel Chain Boots 30 Str set level 3, Natalya\'s Soul Mesh Boots 65 Str set level 25 and Infernostride Demonhide Boots 20 Str level 29.',
  'Helms, armor and jewellery: Harlequin Crest Shako 50 Str level 62, Crown of Ages Corona 174 Str level 82, Rockstopper Sallet 43 Str level 31, Tarnhelm Skull Cap 15 Str level 15, Skin of the Vipermagi Serpentskin Armor 43 Str level 29, Skullder\'s Ire Russet Armor 97 Str level 42, Que-Hegan\'s Wisdom Mage Plate 55 Str level 51, Mara\'s Kaleidoscope 67, Seraph\'s Hymn 65, Stone of Jordan 29, Bul-Kathos\' Wedding Band 58, Sling 50, Opalvein 50, Wisp Projector 76 and Raven Frost 45.',
  'Charms and runes: keep +Combat Skills grand charms, life, resistance, FHR and FRW charms, Gheed\'s Fortune level 62, Hellfire Torch Paladin level 75, Annihilus level 70 and Black Cleft or Renewed Black Cleft level 75. Hoard runes for Spirit, Lore, Insight, Stealth, Smoke, Rhyme, Ancients\' Pledge, Heart of the Oak, Call to Arms, Enigma, Fortitude, Treachery, Duress, Chains of Honor, Bulwark, Temper, Ground, Cure and Principle.',
]

export const KEEP_SOURCES: SourceRef[] = [
  leveling(),
  endgame(),
  guide(654),
  guide(666),
  guide(1011),
  guide(1104),
  paladinLv(636),
  d2data(),
]

export const SCEPTERS: string[] = [
  'Buy a plain white Scepter from Akara after the Den of Evil early on.',
  'Keep magic or rare Scepters with +Paladin skills, +Combat skills or +Blessed Hammer.',
  'Reroll magic Scepters with 1 Magic Scepter plus 3 Chipped Gems once you have the Horadric Cube.',
  'A Scepter with +Blessed Hammer or 10-20% Faster Cast Rate works until the Spirit sword.',
]

export const SCEPTER_SOURCES: SourceRef[] = [
  leveling(),
  paladinLv(457),
  guide(793),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on hammers, shields and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the bases your runewords still need.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which shields, scepters and gear to keep',
  keepIntro: 'Keep these bases, socketed items and drop targets for Spirit, resistances and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
