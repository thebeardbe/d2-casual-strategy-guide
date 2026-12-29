import type { EndgameGearSlot, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { charmReq, craftedReq, noReq, opt, slot } from './endgameGearUtil'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const AMULET: EndgameGearSlot = slot('amulet', 'Amulet', [
  opt('budget', 'Angelic Wings', 'With Angelic Halo rings it gives large attack rating and life.', [maxroll(), d2data()], { base: 'Amulet', requirement: 'level 12' }),
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling(), rotwHell(87), nightmare(3446)], { requirement: noReq }),
  opt('mid', 'Prismatic Amulet (crafted)', 'Crafted 16 all resistance amulet from a magic amulet and perfect gems when resistances are short.', [rotwHell(87), rotwHell(10771), nightmare(3446), maxroll()], { requirement: craftedReq }),
  opt('mid', 'Cunning Amulet of the Whale', '+Traps skills and big life on a shopped magic amulet.', [maxroll()], { requirement: noReq }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; top resist amulet.', [maxroll(), d2data()], { base: 'Amulet', unique: "Mara's Kaleidoscope" }),
  opt('best', "Highlord's Wrath", '+1 skills, 20% IAS and deadly strike.', [maxroll(), d2data()], { base: 'Amulet', requirement: "Amulet: level 65" }),
  opt('best', "Atma's Scarab", 'Amplify Damage on striking breaks physical immunes and raises physical damage.', [maxroll(), d2data()], { base: 'Amulet', requirement: "Amulet: level 60" }),
])

export const RINGS: EndgameGearSlot = slot('ring', 'Rings', [
  opt('budget', 'Angelic Halo', 'Pairs with Angelic Wings for attack rating and life; two rings stack even more attack rating.', [maxroll(), d2data()], { base: 'Ring', requirement: 'Ring: level 12' }),
  opt('budget', 'Nagelring', 'Magic find and attack rating on a cheap ring.', [nightmare(131), maxroll(), d2data()], { base: 'Ring', requirement: 'Ring: level 7' }),
  opt('mid', 'Rare resistance ring', 'Resistances, life and attack rating on a rare ring; the SC run carried 106 to 117 attack rating rings and an 80 attack rating Nagelring.', [nightmare(10053), rotwHell(132), maxroll()], { requirement: noReq }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, attack rating, Dexterity and cold absorb.', [maxroll(), d2data()], { base: 'Ring', unique: 'Raven Frost' }),
  opt('best', "Stone of Jordan or Bul-Kathos' Wedding Band", "+1 skills with mana on Stone of Jordan or life steal and life per level on Bul-Kathos' Wedding Band.", [maxroll(), d2data()], { unique: ['Stone of Jordan', "Bul-Kathos' Wedding Band"] }),
  opt('best', 'Rare FCR, leech and resistance ring', 'Maxroll Standard uses a rare ring with FCR, life steal, Strength, life, all resistance and magic find.', [maxroll()], { requirement: noReq }),
])

export const CHARMS: EndgameGearSlot = slot('charms', 'Charms', [
  opt('budget', 'Resist and life small charms', 'Fill resistance and life gaps with small charms; Maxroll Starter uses 30 resist and 132 attack rating small charms.', [maxroll(), leveling()], { requirement: charmReq }),
  opt('mid', '1 to 2 cold damage small charm', 'One 1 to 2 cold damage small charm makes every blade apply cold for slowing.', [normal(1859), normal(2532)], { requirement: charmReq }),
  opt('mid', 'Attack rating and max damage grand charms', 'Attack rating and max damage grand charms raise blade hit chance and damage.', [maxroll(), hell1(725), hell2(7300)], { requirement: charmReq }),
  opt('mid', '+1 Traps grand charms', '+1 Traps grand charms help Death Sentry, not the blade skills.', [maxroll()], { requirement: charmReq }),
  opt('best', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll(), d2data()], { base: 'Charm', unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch and Annihilus', 'Assassin torch and Annihilus add skills, attributes and resistances.', [maxroll(), d2data()], { unique: ['Hellfire Torch', 'Annihilus'] }),
  opt('best', 'Bone Break', "Breaks all physical immunes to 95% resistance; pair it with Atma's Scarab or The Reaper's Toll Decrepify.", [maxroll(), d2data()], { base: 'Charm', requirement: 'Charm: level 75' }),
])
