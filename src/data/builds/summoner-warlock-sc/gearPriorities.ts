import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollSummoner)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const hcPlanner = (): SourceRef => src(SOURCE.maxrollHcPlanner)
const abyss = (): SourceRef => src(SOURCE.maxrollAbyssLeveling)
const icyMagic = (): SourceRef => src(SOURCE.icyMagic)
const icyRotw = (): SourceRef => src(SOURCE.icyRotw)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to Warlock and Demon skills above everything',
    why: 'Every skill rank lifts Goatman, Demonic Mastery, Bind Demon, Death Mark, Blood Oath, Engorge and the sigil radius at once.',
    sources: [maxroll(), normal(ts(9, 30)), nightmare(ts(125, 3)), d2data()],
  },
  {
    name: 'Hard points in Bind Demon for the best pets',
    why: 'Ten hard points bind Champions, 15 bind Uniques and 20 bind Super Uniques such as Lister the Tormentor; gear +skills do not replace these gates.',
    sources: [maxroll(), hell(ts(99, 3)), d2data()],
  },
  {
    name: 'Attack speed and FCR do not scale demon damage',
    why: 'The summoner does not care about IAS or FCR for damage; FCR only speeds Teleport, Blade Warp, sigils and Death Mark.',
    sources: [maxroll(), normal(ts(9, 30)), icyMagic()],
  },
  {
    name: 'FCR to 75% or 125%',
    why: 'Aim for 75% on Starter and Magic Find setups and 125% on the Standard setup once resistances are capped.',
    sources: [maxroll(), planner(), icyMagic()],
  },
  {
    name: 'FHR toward 86%',
    why: 'The Warlock FHR ladder has a useful breakpoint at 86%, so chase it once damage and resistances are set.',
    sources: [maxroll(), icyMagic()],
  },
  {
    name: 'All resistances first',
    why: 'Cap fire, lightning and cold at 75% before Hell; Hardcore overcaps them against Conviction and Lower Resist.',
    sources: [maxroll(), normal(ts(189, 43)), hell(ts(8, 30)), icyRotw()],
  },
  {
    name: 'Life and Vitality',
    why: 'Vitality gives 3 life per point and is your main defense behind demons, Blood Oath and Sigil Lethargy.',
    sources: [d2data(), normal(ts(0, 51)), maxroll()],
  },
  {
    name: 'Strength for gear only and zero Dexterity in Softcore',
    why: 'Strength unlocks bases and Dexterity handles gear or block only; every Softcore item in this plan has no Dexterity requirement.',
    sources: [maxroll(), planner(), normal(ts(196, 39)), d2data()],
  },
  {
    name: '+Demon skill charms and +skill jewelry',
    why: 'Demon skiller grand charms, +skill amulets and rare Diadems add ranks to every Demon skill at once; the planner uses a +3 Demon amulet and a +2 skills Diadem.',
    sources: [planner(), maxroll(), d2data()],
  },
  {
    name: 'A Cursed pet plus an aura for physical immunes',
    why: 'Cursed adds Amplify Damage that breaks physical immunes, and Fanaticism or Holy Freeze adds far more than any gear stat; Bone Break covers the rest.',
    sources: [maxroll(), hell(ts(4, 37)), hell(ts(29, 8)), d2data()],
  },
  {
    name: 'Mana from potions and Insight, never Energy',
    why: 'Drink mana potions early and let the mercenary Insight and Spirit solve mana later; no source allocates Energy for this build.',
    sources: [nightmare(ts(4, 9)), normal(ts(28, 3)), hell(ts(55, 46)), maxroll()],
  },
  {
    name: 'Crushing Blow comes from Death Mark points',
    why: 'Goatman has 5% Crushing Blow plus 1% per hard Death Mark point, so the stat comes from skills rather than gear.',
    sources: [d2data(), normal(ts(110, 23)), hell(ts(63, 7))],
  },
  {
    name: 'Magic Find only on the Magic Find variant',
    why: 'Keep resistances, life and skill ranks first; the Magic Find setup swaps in Harlequin Crest, Chance Guards, War Traveler, Gheed\'s Fortune and Sling.',
    sources: [planner(), maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  'Daggers: keep white and magic daggers with +Summon Goatman, +Demonic Mastery or any +Warlock skills roll because daggers carry +2 Warlock skills; a Kriss (45 Dexterity) is the high-tier base.',
  'Books: keep every white 2-socket Book for Rhyme, Splendor or Vigilance and every +skills Book; bases run from Compendium (20 Strength, level 15) and Grimoire (25 Strength, level 18) up to Occult Tome (82 Strength, level 49) and Blasphemous Compendium (95 Strength, level 60).',
  'Swords: keep 4-socket or unsocketed Crystal Sword (43 Strength), Broad Sword (48 Strength) and Long Sword (55 Strength, 39 Dexterity); a 2-hand Spirit base or Call to Arms base is worth keeping too.',
  'Staves: keep Archon Staff (34 Strength, level 66, 6 sockets) for Obsession and Battle Staff or Gnarled Staff with Teleport charges for weapon swap.',
  'Shields: keep 3-socket Kite (47 Strength) or Large (34 Strength) for Ancients\' Pledge, and only keep a 4-socket Monarch (156 Strength, level 54) when you are ready for a Spirit swap.',
  'Body armor bases: keep 2-socket Quilted 12, Leather 15, Hard Leather 20, Studded 27 or Ring Mail 36 for Stealth, 3-socket Mage Plate 55 Strength level 25 for Authority and Enigma, and 4-socket Archon Plate 103 Strength level 63 for a mercenary Fortitude.',
  'Helm bases: keep 2-socket Skull Cap 15 Strength for Lore, and 3-socket Mask 23, Crown 55, Death Mask 55 or Great Helm 63 for Bulwark, Temper, Ground and Cure; late rare Diadems need level 64 and no Strength.',
  'Polearms: keep 4-socket Partizan (113 Strength, 67 Dexterity, level 23) for early Insight, and Giant Thresher (188 Strength, 140 Dexterity, level 66) or Cryptic Axe (165 Strength, 103 Dexterity, level 59) for Infinity or Pride.',
  'Runes to keep: Tal and Eth for Stealth; Ort and Sol for Lore; Ral, Ort and Tal for Ancients\' Pledge; Tal, Thul, Ort and Amn for Spirit; Shael and Eth for Rhyme; Eth and Lum for Splendor; Hel, Shael and Ral for Authority; Ral, Tir, Tal and Sol for Insight; Shael, Io and Sol for Bulwark; Shael, Thul and Lem for Treachery; Nef and Lum for Smoke; Dol and Gul for Vigilance; Jah, Ith and Ber for Enigma; Amn, Ral, Mal, Ist and Ohm for Call to Arms; Zod, Ist, Lem, Lum, Io and Nef for Obsession; Ber, Mal, Ber and Ist for Infinity; El, Sol, Dol and Lo for Fortitude; Ko, Vex, Pul and Thul for Heart of the Oak; Cham, Sur, Io and Lo for Pride.',
  'Crafting and cube recipes: 3 chipped gems reroll a magic item for +skills on daggers and Books; 2 skulls plus a Spiked Club and a magic shield or Book reroll it; Ral plus a perfect sapphire and a white helm adds sockets; save a Perfect Amethyst for caster belt, amulet or boot crafts.',
  'Charms: keep +Demon skiller grand charms with life, resistance and life small charms, Gheed\'s Fortune, a Warlock Hellfire Torch, Annihilus and a Bone Break physical sunder charm.',
  'Jewelry keeps: +2 or +3 Warlock or Demon skills amulets with FCR, 10 FCR rings with resistances or Strength, Stone of Jordan, Sling, Opalvein, Entropy Locket and Mara\'s Kaleidoscope.',
  'Sets to watch: Horazon\'s Splendor pieces (Hold level 48, Dominion 55, Secrets 57, Countenance 62, Legacy 67) and Bane\'s Garments at level 8 (Bane\'s Oathmaker Kriss, Bane\'s Wraithskin Hard Leather Armor, Bane\'s Authority Light Belt).',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  planner(),
  hcPlanner(),
  abyss(),
  icyMagic(),
  icyRotw(),
  normal(ts(2, 12)),
  normal(ts(9, 14)),
  normal(ts(47, 37)),
  normal(ts(95, 49)),
  nightmare(ts(119, 7)),
  nightmare(ts(121, 47)),
  nightmare(ts(124, 3)),
  hell(ts(15, 10)),
  hell(ts(53, 10)),
  hell(ts(54, 23)),
  hell(ts(99, 3)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on daggers, Books, armor and jewelry, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the dagger, Book and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which daggers, books and gear to keep',
  keepIntro: 'Keep these bases, runes and crafts for your Demon skills, resistance fixes and mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
