import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollWarCry)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.barbGuide, at)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const scNightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const scHell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to All Skills and + to Warcries',
    why: 'Skills scale War Cry damage, Battle Orders and Battle Command buffs, durations and Natural Resistance. More plus to Warcries is always better for this build.',
    sources: [maxroll(), guide(626), scHell(1489), rotwHell(6292)],
  },
  {
    name: 'Faster Cast Rate to a breakpoint',
    why: 'War Cry uses Faster Cast Rate, with breakpoints at 37, 63, 105 and 200. Aim for 105% on the starter and standard setup and 200% on the Magic Find variant.',
    sources: [maxroll(), breakpoints(), scNightmare(6026), rotwNightmare(12000)],
  },
  {
    name: 'Flat mana and mana per kill',
    why: 'War Cry costs 40 mana at skill level 1 plus 0.75 per level, about 25.7 at skill level 22 with plus skills. Mana on wands, rings, Spirit and Shako plus mana per kill keeps the spam going.',
    sources: [maxroll(), scHell(11252), guide(763), d2data()],
  },
  {
    name: 'Elemental resistances',
    why: 'Push fire, lightning and cold toward 75% before Nightmare and Hell, then use Anya plus resistance boots, belts and gloves to cap them. Anya gives +10 all resistances in each difficulty.',
    sources: [leveling(), maxroll(), scNightmare(834), scHell(223), scHell(8699)],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Aim for the 48% Faster Hit Recovery breakpoint at 5 frames. Spirit supplies 55% Faster Hit Recovery and Stealth adds 25%, which is one reason Spirit is good early.',
    sources: [maxroll(), breakpoints(), guide(671)],
  },
  {
    name: 'Life and Vitality multiplied by Battle Orders',
    why: 'Barbarian Vitality gives 4 life per point, the best of any class, and Battle Orders multiplies that pool. Strength and Dexterity only unlock gear; the Magic Find variant targets 2500 to 3500 life before Energy.',
    sources: [maxroll(), leveling(), scNormal(140), d2data()],
  },
  {
    name: 'Crushing Blow for the boss swap',
    why: 'Black or Crushflange with Rhyme and Concentrate lowers act bosses and the Ancients before you finish with War Cry. Keep one 3-socket Flail and the runes ready.',
    sources: [leveling(), guide(197), scHell(4505), scHell(11019)],
  },
  {
    name: 'Cannot Be Frozen on the swap shield',
    why: 'Rhyme in a 25 Strength Bone Shield gives Cannot Be Frozen and resistances for the boss swap. Being frozen slows movement and casting, so it is worth a cheap 2-socket shield.',
    sources: [leveling(), scHell(11051)],
  },
  {
    name: 'Magic Find on the swap and charms',
    why: 'The Magic Find variant stacks Magic Find on the primary and secondary swap and uses Find Item, which benefits from it. Magic Find charms and Nagelring swaps trade some mana for more drops.',
    sources: [maxroll(), guide(584)],
  },
  {
    name: 'Faster Run/Walk and a teleport staff before Enigma',
    why: 'Faster Run/Walk on boots helps you move between packs and dodge danger. A Staff of Teleportation with charges covers mobility and escape until you can make Enigma.',
    sources: [scNightmare(147), leveling(), scNormal(7512), maxroll()],
  },
  {
    name: 'A few Energy points are not wasted',
    why: 'Each Energy point gives 1 mana and raises the chance for mana potions to crit for double mana. It is optional and the leveling plan keeps base 10 Energy, but a few points traded from Vitality help sustain War Cry.',
    sources: [guide(336), rotwNightmare(8188), rotwHell(31)],
  },
  {
    name: 'Mercenary survivability stats',
    why: 'Your mercenary needs max resistances, life leech, a high damage weapon, defense or damage reduction and Cannot Be Frozen. Ethereal gear is preferred when you can get it.',
    sources: [maxroll()],
  },
  {
    name: 'Damage reduction and physical survivability',
    why: 'Damage Reduced By x% is a desirable stat, and Bulwark gives up to 15% reduced physical damage taken. Hardcore adds Stormshield with 130 Dexterity for 75% block, while softcore dual-wields two weapons.',
    sources: [maxroll(), leveling(), scHell(10924)],
  },
]

export const KEEP: string[] = [
  'White 4-socket swords for Spirit: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity; later Dimensional Blade 85 Strength and 60 Dexterity at level 25 and Phase Blade 25 Strength and 136 Dexterity at level 54. Any white Crystal Sword from Normal Cows goes to Larzuk for 4 sockets, and keep 6-socket Crystal Swords for the 6x Ist Magic Find swap.',
  'White 4-socket Flails for Heart of the Oak (req 55) and 3-socket Flails for Black (req 35): Flail needs 41 Strength and 35 Dexterity and is shoppable at Fara Normal from level 14. Larger mace bases are Knout 82 Strength and 73 Dexterity at level 25 and Scourge 125 Strength and 77 Dexterity at level 57.',
  '4-socket Polearms for Insight (req 27): Bill 95 Strength at level 25, Partizan 113 Strength and 67 Dexterity at level 23, Grim Scythe 140 Strength and 140 Dexterity at level 25, War Scythe 80 Strength and 80 Dexterity, Scythe 41 Strength and 41 Dexterity, Thresher 152 Strength and 118 Dexterity at level 53, Cryptic Axe 165 Strength and 103 Dexterity at level 59, Great Poleaxe 179 Strength and 99 Dexterity at level 63, Giant Thresher 188 Strength and 140 Dexterity at level 66.',
  'Monarch with 4 sockets for Spirit shield is Hell only and needs 156 Strength at level 54, lower than Aegis at 219 Strength and level 59. Keep one only if you are ready to invest the Strength.',
  '2-socket shields for Rhyme need a Bone Shield at 25 Strength from Drognan Normal or a Grim Shield at 58 Strength and level 25. 3-socket shields for Ancients\' Pledge: Kite Shield 47 Strength, Large Shield 34, Tower Shield 75, Bone Shield 25.',
  '2-socket body armor for Stealth (req 17) and Smoke (req 37), 3-socket armor for Myth (req 25), Lionheart (req 41), Treachery (req 43), Duress (req 47) and Wealth (req 43): Quilted 12 Strength, Leather 15, Hard Leather 20, Breast Plate 30, Light Plate 41, Mage Plate 55 at level 25, Dusk Shroud 77 at level 49, Wyrmhide 84 at level 50, Wire Fleece 111 at level 53, Archon Plate 103 at level 63, Gothic Plate 70 for mercenary resistance runes.',
  '2-socket helms for Lore (req 27) and Nadir (req 13), 3-socket helms for Bulwark, Ground, Temper, Hearth and Cure (req 35 each) and Coven (req 51): Cap 0 Strength, Skull Cap 15, Helm 26, Mask 23, Bone Helm 25, Casque 59 at level 25, Horned Helm 45 at level 12, Demonhead 102 at level 55, Destroyer Helm 151 at level 54. Prefer barbarian helms with +Warcry, +Battle Orders or +Barbarian skills.',
  'Blue wands with +mana for the early Nightmare stat stick, and magical or Life Everlasting staves for Teleport charges.',
  'Throwing weapons and spears with +Warcries, such as a Sounding Javelin or Echoing Short Spear, as plus skills stat sticks.',
  'Amulets and rings with plus barbarian skills, Faster Cast Rate, life, mana or resistances for crafting and imbuing. Caster amulets use Ral, Amethyst and a jewel; imbue a white Sharkskin Belt or Demonhide Sash for a belt upgrade.',
  'Charms: +Warcries grand charms are the damage priority, and small charms with resistances, life, mana or magic find fill gaps. Keep Gheed\'s Fortune (level 62), Bone Break (level 75), Hellfire Torch (level 75) and Annihilus (level 70).',
  'Keep runes for the core recipes: Tal and Eth for Stealth, Ort and Sol for Lore, Ral Tir Tal Sol for Insight, Tal Thul Ort Amn for Spirit, Shael and Eth for Rhyme, Thul Io Nef for Black, Amn and Tir for Strength, Ral Ort Tal for Ancients\' Pledge, Nef and Lum for Smoke, Hel Amn Nef for Myth, Hel Lum Fal for Lionheart, Shael Thul Lem for Treachery, Dol Um Ber Ist for Chains of Honor, Jah Ith Ber for Enigma, and Ko Vex Pul Thul for Heart of the Oak.',
  'Keep perfect gems, jewels and magic jewellery for caster and Blood crafts, and keep 3-row belts with life and resistances.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(626),
  scNormal(7512),
  scNightmare(4059),
  scNightmare(5300),
  scNightmare(1514),
  scHell(11038),
  scHell(11051),
  scHell(10966),
  rotwNightmare(6370),
  rotwNightmare(7833),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on caster gear, plus the bases and runes to keep.',
  intro: 'Check new gear against these stats first, then keep the bases and runes your runewords still need.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which flails, swords and gear to keep',
  keepIntro: 'Keep these bases, runes and stat sticks for Spirit, Heart of the Oak, Insight and the boss swap.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
