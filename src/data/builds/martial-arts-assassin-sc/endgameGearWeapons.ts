import type { EndgameGearSlot } from '../types'
import { maxroll, normal, nightmare, hell, rotwNormal, rotwHell, d2data, opt, slot } from './endgameGearUtil'

const weapon = slot('weapon', 'Weapon', [
  opt(
    'budget',
    'Pattern Blade Talons',
    '+15 all resistances, +6 Strength, +6 Dexterity, 30% faster block rate and elemental damage; the cheap leveling claw and the no-Mosaic option.',
    [normal(1755), nightmare(4668), d2data()],
    { base: 'Blade Talons', runewordId: 'pattern', sockets: 3 },
  ),
  opt(
    'budget',
    'Magic Greater Talons of +Martial Arts',
    '+Martial Arts tab with 3 sockets for staffmods; Greater Talons need 79/79 while Blade Talons need only 50/50.',
    [maxroll(), nightmare(1018), d2data()],
    { base: 'Greater Talons' },
  ),
  opt(
    'mid',
    'Mosaic Greater Talons',
    '50% chance for finishers not to consume charges, refreshes the stack timer, +2 Martial Arts, 20% IAS and elemental skill damage; disabled on Ladder in Season 16.',
    [maxroll(), rotwNormal(6079), d2data()],
    { base: 'Greater Talons', runewordId: 'mosaic', sockets: 3 },
  ),
  opt(
    'best',
    '2x Mosaic Greater Talons',
    'Two Mosaics give full charge uptime; look for 20% IAS, +2 Martial Arts and +Phoenix Strike, +Claws of Thunder, +Weapon Block or +Fade staffmods.',
    [maxroll(), d2data()],
    { base: 'Greater Talons', runewordId: 'mosaic', sockets: 3 },
  ),
  opt(
    'best',
    '2x Mosaic Runic Talons',
    'Runic Talons are speed -30 like Greater Talons but need 115/115, which is 36 more in each stat for the same 3 sockets.',
    [maxroll(), d2data()],
    { base: 'Runic Talons', runewordId: 'mosaic', sockets: 3 },
  ),
])


const offhand = slot('offhand', 'Off-hand claw or shield', [
  opt(
    'budget',
    'Second Pattern Blade Talons',
    'Dual claws build two charges and Dragon Claw spends two; fill both hands with Pattern if you have copies.',
    [normal(1755), d2data()],
    { base: 'Blade Talons', runewordId: 'pattern', sockets: 3 },
  ),
  opt(
    'budget',
    'Rhyme Bone Shield',
    'Cannot Be Frozen plus 25% block rate when you need a shield instead of a second claw.',
    [maxroll(), nightmare(4609), d2data()],
    { base: '2-socket Bone Shield', runewordId: 'rhyme', sockets: 2 },
  ),
  opt(
    'mid',
    'Second Mosaic Greater Talons',
    'Second Mosaic for full charge uptime; dual claws build two charges per attack except on Phoenix Strike, which builds one.',
    [maxroll(), normal(104), d2data()],
    { base: 'Greater Talons', runewordId: 'mosaic', sockets: 3 },
  ),
  opt(
    'best',
    'Plague Greater Talons',
    'Level 13 to 17 Cleansing, +1 to +2 all skills, 20% IAS and a Lower Resist proc on striking; a Maxroll alternative claw.',
    [maxroll(), d2data()],
    { base: 'Greater Talons', runewordId: 'plague', sockets: 3 },
  ),
  opt(
    'best',
    'Spirit Monarch',
    '+2 skills, FCR, mana and resistances on swap or the Magic Find setup; Monarch needs 156 Strength and level 54.',
    [maxroll(), d2data()],
    {
      base: '4-socket Monarch',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    },
  ),
  opt(
    'best',
    'Stormshield',
    'Damage reduction and block for Hardcore; softcore has no block plan, so this is only for a shield swap.',
    [maxroll(), d2data()],
    { unique: 'Stormshield' },
  ),
])


const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt(
    'budget',
    'Staff of Teleportation',
    'Teleport charges for escape and skipping walls; shop Ormus between level 20 and 23 and repair with an Ort rune and chipped gem.',
    [rotwNormal(4566), rotwNormal(4672), d2data()],
    { base: 'staff with Teleport charges' },
  ),
  opt(
    'budget',
    'Wand of Lower Resistance',
    'Lower Resist charges help on council and bosses; shop Ormus or Drognan in Nightmare and repair with a chipped gem and Ort.',
    [nightmare(2102), nightmare(2255), d2data()],
    {
      base: 'Bone Wand',
      requirement: 'Bone Wand base: no Strength or Dexterity requirement; shopped Lower Resistance wands need level 36',
    },
  ),
  opt(
    'mid',
    'Strength',
    'Crushing blow swap for bosses and Travincal; the SC Hell run kept it on swap.',
    [hell(6486), rotwHell(12031), d2data()],
    {
      base: '2-socket claw',
      requirement: '2-socket claw: Blade Talons 50 Str / 50 Dex; Strength requires level 25',
      requiredStrength: 50,
      requiredDexterity: 50,
    },
  ),
  opt(
    'best',
    'Call to Arms',
    'Battle Command and Battle Orders on swap for more life and skills.',
    [maxroll(), d2data()],
    { base: 'Crystal Sword', runewordId: 'call-to-arms', sockets: 5 },
  ),
  opt(
    'best',
    'Spirit Monarch',
    '+2 skills, FCR, mana and resistances on the swap shield with Call to Arms; Monarch needs 156 Strength and level 54.',
    [maxroll(), d2data()],
    {
      base: '4-socket Monarch',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    },
  ),
  opt(
    'best',
    'Wizardspike',
    'Faster cast rate and all resistances on the 105% FCR Magic Find swap.',
    [maxroll(), d2data()],
    { unique: 'Wizardspike' },
  ),
])


export const WEAPON_SLOTS: EndgameGearSlot[] = [weapon, offhand, weaponSwap]
