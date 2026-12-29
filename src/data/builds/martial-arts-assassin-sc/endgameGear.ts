import type { EndgameGearSlot } from '../types'
import { opt, slot, maxroll, rotwNightmare, hell, d2data } from './endgameGearUtil'
import { WEAPON_SLOTS } from './endgameGearWeapons'
import { ARMOR_SLOTS } from './endgameGearArmor'
import { JEWELRY_SLOTS } from './endgameGearJewelry'

export const PLAYER_GEAR: EndgameGearSlot[] = [
  ...WEAPON_SLOTS,
  ...ARMOR_SLOTS,
  ...JEWELRY_SLOTS,
]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt(
      'budget',
      'Insight',
      'Meditation aura and mercenary damage; a white Bill from Lower Kurast is the standard base.',
      [maxroll(), rotwNightmare(4737)],
      {
        base: '4-socket Bill',
        requirement: 'Bill base: 95 Str / level 25; Insight requires level 27',
        requiredStrength: 95,
      },
    ),
    opt(
      'mid',
      'Kelpie Snare',
      '75% slow on bosses such as Baal; keep it for a swap even if you normally run Insight.',
      [maxroll(), d2data()],
      { unique: 'Kelpie Snare' },
    ),
    opt(
      'best',
      'Infinity',
      'Conviction aura breaks immunities and boosts elemental damage; Maxroll calls it required for the full endgame setup.',
      [maxroll(), d2data()],
      { base: '4-socket Thresher', runewordId: 'infinity', sockets: 4 },
    ),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt(
      'budget',
      'Smoke',
      'Cheap resistances for the mercenary.',
      [maxroll(), d2data()],
      { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 },
    ),
    opt(
      'mid',
      'Duress',
      'Crushing blow, Open Wounds and resistances for cheap.',
      [maxroll(), d2data()],
      { base: '3-socket body armor', runewordId: 'duress', sockets: 3 },
    ),
    opt(
      'mid',
      'Treachery',
      'Fade, IAS and survivability on the mercenary; the Fade proc is not a problem on the merc.',
      [maxroll(), d2data()],
      { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 },
    ),
    opt(
      'best',
      'Fortitude',
      '300% enhanced damage and resistances; Maxroll endgame mercenary armor on a Sacred Armor base.',
      [maxroll(), d2data()],
      {
        base: 'Sacred Armor',
        requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59',
        requiredStrength: 232,
      },
    ),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt(
      'budget',
      'Bulwark',
      'Life leech, damage reduction, replenish life and life; used in the RotW runs.',
      [maxroll(), rotwNightmare(7009), hell(34)],
      {
        base: 'Winged Helm',
        requirement: 'Winged Helm base: 115 Str / level 25; Bulwark requires level 35',
        requiredStrength: 115,
      },
    ),
    opt(
      'mid',
      "Rockstopper or Tal Rasha's Horadric Crest",
      'Resistances and life leech on a cheap unique or set helm.',
      [maxroll(), d2data()],
      { unique: ['Rockstopper', "Tal Rasha's Horadric Crest"] },
    ),
    opt(
      'best',
      "Andariel's Visage",
      'Life leech, IAS and +2 skills for the mercenary; Maxroll endgame helm, socket it with a Ral rune for fire resistance.',
      [maxroll(), d2data()],
      { unique: "Andariel's Visage" },
    ),
  ]),
]
