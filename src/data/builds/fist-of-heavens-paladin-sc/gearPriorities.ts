import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const mpE = () => src(SOURCE.maxrollEndgame)
const mpL = () => src(SOURCE.maxrollLeveling)
const mpBP = () => src(SOURCE.maxrollBreakpoints)
const d2data = () => src(SOURCE.d2data)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const rbFoh = () => src(SOURCE.rbFoh)

const PRIORITIES: GearPriority[] = [
  {
    name: '+ to All Skills, Paladin Skills and Combat Skills',
    why: 'Extra skill levels raise Fist of the Heavens, Holy Bolt, Conviction and Holy Shield together and are listed first on most slots.',
    sources: [mpE(), hcHell(8762)],
  },
  {
    name: 'Faster Cast Rate: 75% minimum, 125% next',
    why: 'Aim for at least 75% FCR. Dual Spirit plus one 10% FCR piece reaches 76%, and 125% is the next target; 2026 run stopped at 76%.',
    sources: [mpE(), mpBP(), hcNm(1958), hcNm(1974), hcNm(3493), hcNm(3525)],
  },
  {
    name: 'Faster Hit Recovery: at least 48%',
    why: 'One Spirit gives 55% FHR and covers the 48% breakpoint on its own. Bloodfist, Smoke, Stealth and Rockstopper are the leveling sources.',
    sources: [mpE(), mpBP(), d2data()],
  },
  {
    name: 'Resistances: cap Cold, Fire and Lightning at 75%',
    why: 'The Hell entry penalty is -100 all resistances. Ancients\' Pledge, Smoke, Vipermagi, Paladin shield resistances and Nokozan Relic cover the leveling gaps.',
    sources: [hcHell(171), hcHell(174), hcHell(8768), mpL()],
  },
  {
    name: '+Lightning Skill Damage and -Enemy Lightning Resistance after 125% FCR',
    why: 'Prioritise lightning damage and enemy lightning resistance after the 125% FCR breakpoint. Griffon\'s Eye, Rainbow Facets and lightning facets on a rare helm are the sources.',
    sources: [mpE()],
  },
  {
    name: 'Life, Vitality and attributes',
    why: 'Every remaining stat point and charm slot goes into life. Vitality gives 3 life per point and is your main defense behind Holy Shield.',
    sources: [mpE(), hcNm(9294), d2data()],
  },
  {
    name: 'Mana, mana per kill and mana regen',
    why: 'Fist of the Heavens costs 25 mana per cast. Lore gives mana per kill, Spirit gives 89-112 mana and Insight on the mercenary supplies Meditation.',
    sources: [scNormal(10490), mpE(), d2data()],
  },
  {
    name: 'Strength and Dexterity only for gear and 75% block',
    why: 'Strength unlocks gear bases and Dexterity reaches 75% Chance to Block with Holy Shield on. Neither stat scales Fist of the Heavens or Holy Bolt damage.',
    sources: [mpE(), hcNm(5724), rbFoh(), d2data()],
  },
  {
    name: 'Crushing Blow and Smite only on the Tri-Brid',
    why: 'Heaven\'s Light or Astreon\'s Iron Ward plus Gore Rider gives about 48% Crushing Blow for the Tri-Brid boss killer. The main Fist of the Heavens build does not need it.',
    sources: [mpE()],
  },
  {
    name: 'Magic Find is a swap, not a requirement',
    why: 'Use a Mask or Gothic Plate with perfect topazes, Nagelring, Chance Guards, Goldwrap, War Traveler, Gheed\'s Fortune, Blade of Ali Baba or Gull when you want magic find.',
    sources: [mpE()],
  },
  {
    name: 'Mercenary gear: max resistances, life leech, high damage, defense or DR, Cannot Be Frozen',
    why: 'Your mercenary kills animal lightning immunes for you and needs max resistances, life leech, damage, defense or damage reduction and Cannot Be Frozen. Ethereal gear is preferred.',
    sources: [mpE()],
  },
  {
    name: 'Movement: Vigor and Charge, then Enigma',
    why: 'Vigor and Charge are your mobility options while you level, and Teleport covers walls and obstacles once you have Enigma.',
    sources: [mpE(), hcHell(2124)],
  },
  {
    name: 'Paladin shields over Monarch',
    why: 'Paladin shields have intrinsic resistances and lower Strength and Dexterity needs. Sacred Targe is the recommended Spirit base at 86 Strength and 30 block.',
    sources: [mpE(), d2data()],
  },
]

export const KEEP: string[] = [
  '4-socket sword bases for Spirit: Crystal Sword 43 Str (preferred), Broad Sword 48 Str and Long Sword 55 Str and 39 Dex. Act 5 Normal bases get four sockets at Larzuk.',
  '4-socket Paladin shields with high all resistances for Spirit: Sacred Targe 86 Str / level 47 / block 30 is best, then Sacred Rondache 109 / 52 / 28, Royal Shield 114 / 41 / 25, Zakarum Shield 142 / 61 / 22, Vortex Shield 148 / 66 / 19, Gilded Shield 89 / 38 / 22, Protector Shield 69 / 34 / 20, Akaran Rondache 59 / 30 / 15 and Akaran Targe 44 / 26 / 10.',
  '3-socket Paladin shields for Ancients\' Pledge (Ral Ort Tal, level 21) and 2-socket Paladin shields for Rhyme (Shael Eth, level 29): Targe 16 Str / level 3, Rondache 26 / 6, Heraldic 40 / 12, Aerin 50 / 15 and Crown 65 / 18. Also Kite Shield 47 Str, Large Shield 34 Str and Gothic Shield 60 Str.',
  '4-socket Flail (41 Str and 35 Dex) for Heart of the Oak and 5-socket War Scepter (55 Str) for Call to Arms. Other weapon bases: Burnt Wand 25 Str for Suicide Branch, Bone Knife 38 Str and 75 Dex for Wizardspike, Divine Scepter 103 Str for Hand of Blessed Light, Mighty Scepter 125 Str and 65 Dex for Heaven\'s Light and Caduceus 97 Str and 70 Dex for Astreon\'s Iron Ward.',
  'Body armor bases: 2-socket Quilted 12 / Leather 15 / Hard Leather 20 / Breast Plate 30 Str for Stealth and Smoke; 3-socket Breast Plate 30 / Light Plate 41 / Mage Plate 55 (level 25) for Principle and Enigma; 4-socket Dusk Shroud 77 (level 49) / Wyrmhide 84 (level 50) / Archon Plate 103 (level 63) / Wire Fleece 111 (level 53) for Fortitude and Chains of Honor.',
  'Helm bases: 2-socket Cap 0 / Skull Cap 15 / Helm 26 / Mask 23 Str for Lore; 3-socket Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 for Bulwark, Temper, Ground and Cure. Diadem 0 Str level 64 and Shako 50 Str level 43.',
  '4-socket polearms for Insight (Ral Tir Tal Sol, level 27): Colossus Voulge 210 / Stygian Pike 168 / Thresher 152 Str and 118 Dex / Cryptic Axe 165 Str and 103 Dex / Giant Thresher 188 Str and 140 Dex / Mancatcher 132 Str and 134 Dex / Great Poleaxe 179 Str and 99 Dex.',
  'Gloves: Magefist Light Gauntlets 45 Str level 23, Bloodfist Heavy Gloves 0 Str level 9, Chance Guards Chain Gloves 25 Str level 15, Trang-Oul\'s Claws Heavy Bracers 58 Str set level 45 and Garnet Gloves of Fortune.',
  'Belts: Arachnid Mesh Spiderweb Sash 50 Str level 80, Gheed\'s Wager Troll Belt 151 Str level 71, Verdungo\'s Hearty Cord Mithril Coil 106 Str level 63, Thundergod\'s Vigor War Belt 110 Str level 47, Tal Rasha\'s Fire-Spun Cloth Mesh Belt 58 Str set level 53, Goldwrap Heavy Belt 45 Str level 27 and rare or crafted belts.',
  'Boots: Waterwalk Sharkskin Boots 47 Str level 32, Sandstorm Trek Scarabshell Boots 91 Str level 64, War Traveler Battle Boots 95 Str level 42, Aldur\'s Advance Battle Boots 95 Str set level 45, Silkweave Mesh Boots 65 Str level 36 and rare FRW boots.',
  'Helms, armor and jewelry: Harlequin Crest Shako 50 Str level 62, Griffon\'s Eye Diadem 0 Str level 76, Crown of Ages Corona 174 Str level 82, Peasant Crown War Hat 20 Str level 28, Rockstopper Sallet 43 Str level 31, Tarnhelm Skull Cap 15 Str level 15, Skin of the Vipermagi Serpentskin Armor 43 Str level 29, Skullder\'s Ire Russet Armor 97 Str level 42, Mara\'s Kaleidoscope 67, Seraph\'s Hymn 65, Telling of Beads set 30, Stone of Jordan 29, Bul-Kathos\' Wedding Band 58, Sling 50, Opalvein 50, Wisp Projector 76, Nature\'s Peace 69 and Raven Frost 45 for the Tri-Brid.',
  'Paladin shields and off-hands: Spirit Sacred Targe, Herald of Zakarum Gilded Shield 89 Str level 42, Rhyme, Ancients\' Pledge, Lidless Wall Grim Shield 58 Str level 41 and Moser\'s Blessed Circle Round Shield 53 Str level 31 for leveling.',
  'Charms and runes: keep +Combat Skills grand charms, life, resistance, FHR and FRW charms, Gheed\'s Fortune level 62, Hellfire Torch Paladin level 75, Annihilus level 70 and Black Cleft or Renewed Black Cleft level 75. Hoard runes for Spirit, Lore, Insight, Stealth, Smoke, Rhyme, Ancients\' Pledge, Principle, Heart of the Oak, Call to Arms, Enigma, Fortitude, Treachery, Duress, Chains of Honor, Bulwark, Temper, Ground and Cure.',
  'Mercenary keepers: Insight polearm bases, Reaper\'s Toll Thresher level 75 for the Tri-Brid, Smoke, Lionheart, Treachery, Duress, Shaftstop, Duriel\'s Shell, Guardian Angel, Fortitude, Bulwark, Cure, Temper, Ground, Undead Crown, Tal Rasha\'s Horadric Crest Death Mask 55 Str level 66, Guillaume\'s Face Winged Helm 115 Str level 34, Vampire Gaze Grim Helm 58 Str level 41, Crown of Thieves Grand Crown 103 Str level 49, Stealskull Casque 59 Str level 35, Kira\'s Guardian Tiara 0 Str level 77, Rockstopper Sallet 43 Str level 31 and Andariel\'s Visage Demonhead 102 Str level 83.',
]

export const KEEP_SOURCES: SourceRef[] = [
  mpE(),
  mpL(),
  hcNormal(3121),
  hcNormal(7532),
  hcNm(81),
  hcNm(97),
  hcHell(8932),
  hcHell(8762),
  d2data(),
]

export const SCEPTERS: string[] = [
  'Buy a plain white Scepter from Akara or Charsi after the Den of Evil early on.',
  'Reroll blue Scepters with 1 blue Scepter plus 3 gems and keep +Holy Bolt, +Vigor, +Concentration or +skills.',
  'Keep staffmod Scepters until Heart of the Oak or Spirit sword takes over; later Scepters need 103 or 125 Strength.',
  'A +Holy Bolt or +Paladin skills Scepter is useful through Normal and Nightmare.',
]

export const SCEPTER_SOURCES: SourceRef[] = [
  hcNormal(243),
  hcNormal(3121),
  hcNormal(3211),
  mpE(),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on Fist of the Heavens gear, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the bases your runewords still need.',
  priorities: PRIORITIES,
  keepTitle: 'Which scepters and gear to keep',
  keepIntro: 'Keep these bases, socketed items and drop targets for Spirit, Conviction and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}

export const GEAR_PRIORITIES = PRIORITIES
