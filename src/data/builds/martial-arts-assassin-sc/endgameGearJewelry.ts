import type { EndgameGearSlot } from '../types'
import { maxroll, hell, rotwNormal, d2data, opt, slot, noReq, craftedReq } from './endgameGearUtil'

const amulet = slot('amulet', 'Amulet', [
  opt(
    'budget',
    'Rare life and resistance amulet',
    'Life, resistances and skills on a rare amulet while you wait for a target piece.',
    [maxroll(), d2data()],
    { requirement: noReq },
  ),
  opt(
    'budget',
    'Angelic Wings',
    'Attack rating boost with Angelic Halo; Maxroll lists it as a budget amulet.',
    [maxroll(), d2data()],
    { requirement: 'Amulet: no Strength or Dexterity requirement; Angelic Wings requires level 12' },
  ),
  opt(
    'mid',
    'Rare +Assassin skills amulet',
    '+Assassin skills with life or resistances on a shopped or crafted rare amulet.',
    [maxroll(), d2data()],
    { requirement: noReq },
  ),
  opt(
    'mid',
    'Blood crafted amulet',
    'Blood craft adds life, life leech and faster run/walk; a cheap mid option.',
    [maxroll()],
    { requirement: craftedReq },
  ),
  opt(
    'best',
    "Mara's Kaleidoscope",
    '+2 all skills and 20 to 30 all resistances; top amulet target.',
    [maxroll(), d2data()],
    { unique: "Mara's Kaleidoscope" },
  ),
])


const rings = slot('ring', 'Rings', [
  opt(
    'budget',
    'Angelic Halo',
    'Attack rating boost with Angelic Wings; the SC Hell run wanted dual Angelic rings for attack rating.',
    [maxroll(), hell(16240), d2data()],
    { requirement: 'Ring: no Strength or Dexterity requirement; Angelic Halo requires level 12' },
  ),
  opt(
    'budget',
    'Rare magic find, Strength and lightning resistance ring',
    'Resistances, life, Strength or magic find on a rare ring while you wait for a target piece.',
    [maxroll(), rotwNormal(8766)],
    { requirement: noReq },
  ),
  opt(
    'mid',
    'Raven Frost',
    'Cannot Be Frozen, Dexterity, attack rating and cold absorb; Maxroll Budget and Standard ring.',
    [maxroll(), d2data()],
    { unique: 'Raven Frost' },
  ),
  opt(
    'best',
    'Stone of Jordan',
    '+1 skills and mana; Maxroll Standard ring paired with Raven Frost.',
    [maxroll(), d2data()],
    { unique: 'Stone of Jordan' },
  ),
  opt(
    'best',
    "Bul-Kathos' Wedding Band",
    '+1 skills and life; a Maxroll alternative ring.',
    [maxroll(), d2data()],
    { unique: "Bul-Kathos' Wedding Band" },
  ),
  opt(
    'best',
    'Rare FCR, resistance and life ring',
    'Used in the Ubers variant for faster cast rate, resistances and life; keep resistance swaps for Hell.',
    [maxroll(), hell(34)],
    { requirement: noReq },
  ),
])


const charms = slot('charms', 'Charms', [
  opt(
    'budget',
    'Life and resistance small charms',
    'Resist and life small charms fill resistance and life gaps.',
    [maxroll(), d2data()],
    { requirement: noReq },
  ),
  opt(
    'budget',
    "Gheed's Fortune",
    'Experience, gold and magic find on one charm; Magic Find variant.',
    [maxroll(), d2data()],
    { unique: "Gheed's Fortune" },
  ),
  opt(
    'mid',
    'Martial Arts grand charms',
    'One or more Grand Charms of Martial Arts add charge-up skill levels; 45 life or 12 FHR are the endgame suffixes.',
    [maxroll(), d2data()],
    { requirement: noReq },
  ),
  opt(
    'best',
    'Hellfire Torch and Annihilus',
    'Assassin torch and Annihilus add skills, stats and resistances.',
    [maxroll(), d2data()],
    { unique: ['Hellfire Torch', 'Annihilus'] },
  ),
  opt(
    'best',
    'Crack of the Heavens',
    'Lightning sunder charm lets lightning damage apply to normally immune monsters; Maxroll lists it with the Mosaic endgame sets.',
    [maxroll(), d2data()],
    { unique: 'Crack of the Heavens' },
  ),
  opt(
    'best',
    'Magic Find small charms',
    "Magic Find variant runs Gheed's Fortune plus 23 small charms with 7% magic find.",
    [maxroll(), d2data()],
    { requirement: noReq },
  ),
])


export const JEWELRY_SLOTS: EndgameGearSlot[] = [amulet, rings, charms]
