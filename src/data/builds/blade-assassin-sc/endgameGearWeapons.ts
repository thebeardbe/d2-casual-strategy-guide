import type { EndgameGearSlot, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { opt, slot } from './endgameGearUtil'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const WEAPON: EndgameGearSlot = slot('weapon', 'Weapon', [
  opt('budget', "Cleglaw's Tooth", "Starter set weapon with knockback, deadly strike, crushing blow and mana steal when paired with Cleglaw's Claw; socket an Eth rune for -target defense on Blade Fury.", [maxroll(), d2data()], { base: 'Long Sword', requirement: 'Long Sword: 55 Str / 39 Dex / level 4', requiredStrength: 55, requiredDexterity: 39 }),
  opt('budget', 'Strength', '35% crushing blow on Blade Fury for bosses; Amn + Tir in a 2-socket Barbed Club.', [nightmare(1961), d2data()], { base: 'Barbed Club', requirement: 'Barbed Club base: 30 Str / level 20; Strength requires level 25', requiredStrength: 30 }),
  opt('budget', 'Black', '40% crushing blow alternative for bosses; Thul Io Nef in a 3-socket Battle Hammer.', [hell1(107), rotwNightmare(284), d2data()], { base: 'Battle Hammer', requirement: 'Battle Hammer: 100 Str / level 25; Black requires level 35', requiredStrength: 100 }),
  opt('budget', 'Fleshrender', 'Unique Barbed Club with crushing blow, deadly strike and open wounds; the SC run used it from 38 to Hell end.', [nightmare(791), d2data()], { base: 'Barbed Club', requirement: 'Barbed Club: 30 Str / level 38', requiredStrength: 30 }),
  opt('mid', 'Honor', 'RotW HC main weapon with enhanced damage, deadly strike, attack rating, +1 skills and life steal; Amn El Ith Tir Sol in a Twin Axe.', [rotwNightmare(262), rotwNightmare(2227), d2data()], { base: 'Twin Axe', requirement: 'Twin Axe: 85 Str / level 25; Honor requires level 27', requiredStrength: 85 }),
  opt('mid', 'Lawbringer', 'Level 15 Decrepify on striking, Sanctuary aura and -target defense; more for an Act 5 mercenary than self-wield.', [rotwNightmare(8203), rotwNightmare(8406), d2data()], { base: 'Crystal Sword', requirement: 'Crystal Sword: 43 Str; Lawbringer requires level 43', requiredStrength: 43 }),
  opt('mid', 'Crescent Moon', '-35% enemy lightning resistance on a cheap Crystal Sword; a fun alternative.', [rotwNightmare(8094), rotwHell(6610), d2data()], { base: 'Crystal Sword', requirement: 'Crystal Sword: 43 Str; Crescent Moon requires level 47', requiredStrength: 43 }),
  opt('mid', 'Pattern', 'Cheap claw runeword with enhanced damage, attack rating, elemental damage and 15 all resistance; Tal Ort Thul in D2R.', [nightmare(1940), nightmare(2051), d2data()], { base: 'Greater Talons', requirement: 'Greater Talons: 79 Str / 79 Dex / level 37; Pattern requires level 23', requiredStrength: 79, requiredDexterity: 79 }),
  opt('best', 'Plague', 'Best in slot with +1 to 2 all skills, Cleansing aura, Lower Resist proc and high damage; ethereal so never cast Blade Shield.', [maxroll(), rotwNightmare(8797), d2data()], { base: '3-socket Scissors Suwayyah', requirement: 'Scissors Suwayyah: 118 Str / 118 Dex / level 64; Plague requires level 67', requiredStrength: 118, requiredDexterity: 118 }),
  opt('best', 'Death', "Uber variant weapon with 100% crushing blow when paired with Guillaume's Face and Gore Rider.", [maxroll(), hell2(6992), d2data()], { base: 'Ettin Axe', requirement: 'Ettin Axe: 145 Str / 45 Dex / level 52; Death requires level 55', requiredStrength: 145, requiredDexterity: 45 }),
  opt('best', 'Fleshripper', 'Unique Fanged Knife with crushing blow and open wounds; needs 86 Dexterity.', [maxroll(), d2data()], { base: 'Fanged Knife', requirement: 'Fanged Knife: 42 Str / 86 Dex / level 68', requiredStrength: 42, requiredDexterity: 86 }),
  opt('best', 'Eternity', 'High damage axe option listed by Maxroll; needs 138 Strength, 59 Dexterity and level 64.', [maxroll(), d2data()], { base: 'Berserker Axe', requirement: 'Berserker Axe: 138 Str / 59 Dex / level 64; Eternity requires level 64', requiredStrength: 138, requiredDexterity: 59 }),
  opt('best', 'Stormlash', 'The 2026 HC run calls an ethereal Stormlash a best-in-slot option; it needs 125 Strength, 77 Dexterity and level 82.', [rotwNightmare(8797), d2data()], { base: 'Scourge', requirement: 'Scourge: 125 Str / 77 Dex / level 82', requiredStrength: 125, requiredDexterity: 77 }),
  opt('best', 'Unbending Will', 'Cheap high damage sword option in a Phase Blade; needs 136 Dexterity.', [maxroll(), d2data()], { base: 'Phase Blade', requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Unbending Will requires level 41', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Cunning Feral Claws of Piercing', 'Magic claw with +Traps skills and piercing; Feral Claws and Runic Talons are the best low requirement bases.', [maxroll(), d2data()], { base: 'Feral Claws', requirement: 'Feral Claws: 113 Str / 113 Dex / level 58', requiredStrength: 113, requiredDexterity: 113 }),
  opt('best', 'Rare Scissors Suwayyah', 'Rare claw option with staffmods such as +Blade Fury, +Blade Shield or +Death Sentry.', [maxroll(), d2data()], { base: 'Scissors Suwayyah', requirement: 'Scissors Suwayyah: 118 Str / 118 Dex / level 64', requiredStrength: 118, requiredDexterity: 118 }),
])

export const OFFHAND: EndgameGearSlot = slot('offhand', 'Shield or off-hand claw', [
  opt('budget', "Cleglaw's Claw", "Completes the Cleglaw's set for knockback, crushing blow, deadly strike and mana steal; socket a diamond or resistance jewel.", [maxroll(), d2data()], { base: 'Small Shield', requirement: 'Small Shield: 22 Str / level 4', requiredStrength: 22 }),
  opt('budget', "Ancient's Pledge", "48 all resistances in a Kite Shield with no movement penalty; Large Shield needs 34 Strength but has 5%.", [nightmare(2670), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25% magic find and block; optional on Softcore because there is no block target.', [nightmare(1264), nightmare(1321), d2data()], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('mid', 'Lidless Wall', '+1 skills, FCR and mana on a cheap unique shield; needs 58 Strength and level 41.', [maxroll(), d2data()], { base: 'Grim Shield', requirement: 'Grim Shield: 58 Str / level 41', requiredStrength: 58 }),
  opt('mid', 'Lance Guard', 'Cheap unique Barbed Shield option with 65 Strength and level 35.', [maxroll(), d2data()], { base: 'Barbed Shield', requirement: 'Barbed Shield: 65 Str / level 35', requiredStrength: 65 }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, mana and resistances on a 156 Strength Monarch; Spirit runes need level 25.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Phoenix Monarch', 'Redemption aura, enhanced damage and fire absorb; Maxroll top off-hand on a 156 Strength Monarch.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch: 156 Str / level 54; Phoenix requires level 65', requiredStrength: 156 }),
  opt('best', 'Stormshield', 'Defensive Monarch option with high block and damage reduction; needs 156 Strength and level 73.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch: 156 Str / level 73', requiredStrength: 156 }),
  opt('best', 'Cunning Feral Claws of Piercing (off-hand)', 'Second +skills claw for a dual-claw setup; low requirement claws are ideal and Feral Claws or Runic Talons are best.', [maxroll(), d2data()], { base: 'Feral Claws', requirement: 'Feral Claws: 113 Str / 113 Dex / level 58', requiredStrength: 113, requiredDexterity: 113 }),
])

export const WEAPON_SWAP: EndgameGearSlot = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and skipping walls; refill charges with an Ort rune and chipped gem in the cube.', [normal(4073), normal(4549), rotwNormal(8300), d2data()], { base: 'staff with Teleport charges' }),
  opt('mid', 'Demon Limb', 'Casts Enchant for a large attack rating boost that lasts over 11 minutes; Maxroll calls prebuffing with it crucial.', [maxroll(), d2data()], { base: 'Tyrant Club', requirement: 'Tyrant Club: 133 Str / level 63', requiredStrength: 133 }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills; Maxroll uses it in the endgame swap on a Crystal Sword.', [maxroll(), d2data()], { base: 'Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Spirit Monarch', '+2 skills, mana and resistances on the swap shield with Call to Arms; needs a 156 Strength Monarch.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const MERC_WEAPON: EndgameGearSlot = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation aura ends mana problems and the polearm still does damage; the SC run made it in an ethereal Bill.', [leveling(), nightmare(2525), nightmare(2783), maxroll(), d2data()], { base: 'Bill', requirement: 'Bill: 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
  opt('mid', 'Obedience', 'Cheap high damage, crushing blow and resistances for the mercenary on a Thresher.', [maxroll(), d2data()], { base: 'Thresher', requirement: 'Thresher: 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
  opt('best', "The Reaper's Toll", '33% chance to cast Decrepify on striking; slows enemies, raises physical damage and breaks some physical immunities.', [maxroll(), d2data()], { base: 'Thresher', requirement: 'Thresher: 152 Str / 118 Dex / level 75', requiredStrength: 152, requiredDexterity: 118 }),
])
