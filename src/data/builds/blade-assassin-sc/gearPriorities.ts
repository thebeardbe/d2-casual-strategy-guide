import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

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

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Weapon damage is the damage stat',
    why: 'Blade Fury and Blade Sentinel both deal 75% of weapon damage, so weapon base damage and Enhanced Damage come first. A one-hander beats a two-hander, which takes a 3/8 damage penalty.',
    sources: [normal(122), normal(501), rotwNormal(723), rotwNormal(733), maxroll()],
  },
  {
    name: 'Off-weapon Enhanced Damage and Attack Modifiers',
    why: "Blade skill damage is applied before off-weapon Enhanced Damage, so Maxroll's three goals are +skills, off-weapon Enhanced Damage and attack modifiers.",
    sources: [maxroll(), rotwNightmare(2930)],
  },
  {
    name: '+skills are blade damage',
    why: '+All Skills, +Assassin Skills and claw staffmods for Blade Fury, Blade Shield or Death Sentry raise the blade skills and their synergies.',
    sources: [maxroll(), rotwNightmare(8309)],
  },
  {
    name: 'Attack Rating is the real bottleneck',
    why: "Blade Sentinel gets no Claw Mastery attack rating bonus and misses often. Stack flat attack rating from Hsarus' two-piece, Angelic Halo and Angelic Wings, Sigon's pieces, rings, charms, Wisdom and Demon Limb Enchant.",
    sources: [hell1(900), hell1(725), nightmare(7282), maxroll()],
  },
  {
    name: 'Attack modifiers work on Blade Fury, not Blade Sentinel',
    why: 'Blade Fury applies crushing blow, open wounds, leech, knockback, slows target, freeze, prevent monster heal, chance to cast on striking or on kill and mana or life after kill. Blade Sentinel applies only damage, critical and deadly strike, elemental damage, attack rating, minus monster defense, gold and magic find.',
    sources: [rotwNormal(2432), rotwNormal(2480), normal(1625), rotwNightmare(3144)],
  },
  {
    name: 'Crushing blow is a Blade Fury stat',
    why: "Cleglaw's set, Strength, Black, Fleshrender, Fleshripper, Guillaume's Face, Gore Rider, Duress and crafted Blood gloves all add crushing blow. It does nothing for Blade Sentinel.",
    sources: [rotwNormal(1375), hell1(97), maxroll()],
  },
  {
    name: 'Strength and Dexterity unlock gear, Vitality is the sink',
    why: 'Claws carry 0.75% enhanced damage per point of Strength and Dexterity, and Dexterity also raises attack rating. Vitality gives 3 life per point and Energy stays at base 25.',
    sources: [maxroll(), normal(233), normal(252), d2data()],
  },
  {
    name: 'Life leech and mana sustain on Blade Fury',
    why: 'Mana steal, mana per kill and life leech work on Blade Fury but not Blade Sentinel. Use Wisdom, a 4-row belt, Insight on the mercenary and rejuvenation potions.',
    sources: [hell1(317), hell1(399), nightmare(3990), hell1(2982)],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Being frozen slows movement and casting, so cover it with Rhyme, Wisdom, Raven Frost, Death\'s Guard, Hearth or thawing potions.',
    sources: [nightmare(1321), nightmare(2246), maxroll()],
  },
  {
    name: 'Never Blade Shield an ethereal weapon',
    why: 'Blade Shield is the only blade skill that consumes weapon durability and can brick an ethereal runeword. Leave Blade Shield off ethereal Plague and max it for synergy damage only.',
    sources: [maxroll(), rotwNormal(9388), rotwNightmare(3199)],
  },
  {
    name: 'Weapon speed only matters for Blade Sentinel and setup',
    why: 'Blade Fury is a fixed 5 frames per attack with a wind-up, and Burst of Speed supplies the IAS the build needs. Gear IAS is a leveling nicety and +skills beat it at endgame.',
    sources: [rotwNormal(8086), rotwNightmare(8680), rotwHell(3522), maxroll()],
  },
  {
    name: 'Resistances, life and damage reduction before Hell',
    why: 'Cap cold, fire and lightning resistance at 75% and use Fade or the Treachery Fade proc plus thawing and antidote potions for gaps.',
    sources: [maxroll(), hell1(3121), rotwNightmare(8257)],
  },
  {
    name: 'Keep a physical-immunity answer',
    why: "Decrepify from The Reaper's Toll, Amplify Damage from Atma's Scarab or a Bone Break sunder charm breaks physical immunes, and Bone Break pairs with a curse.",
    sources: [maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  '3-socket claws for Plague and Pattern: Greater Talons 79/79 at level 37, Greater Claws 76/76 at level 33, Quhab 57/57 at level 21, Scissors Quhab 82/82 at level 40, Suwayyah 99/99 at level 44, Feral Claws 113/113 at level 58, Runic Talons 115/115 at level 60 and Scissors Suwayyah 118/118 at level 64.',
  '2-socket claws for Strength and early 3-socket claws for Malice and Pattern: Claws 46/46 at level 0 and Blade Talons 50/50 at level 0; 3-socket claws cannot be shopped.',
  'Magic claws with Cunning (+Traps) or of Quickness (40% IAS) and +Blade Fury, +Blade Shield, +Death Sentry, +Claw Mastery or +Fade staffmods; Cunning Feral Claws of Piercing is the Maxroll magic option.',
  'One-handed swords: Crystal Sword 43 Strength for Spirit, Lawbringer, Crescent Moon and Voice of Reason; Broad Sword 48 Strength; Long Sword 55 Strength and 39 Dexterity; Phase Blade 25 Strength and 136 Dexterity at level 54 for Crescent Moon, Lawbringer and Unbending Will.',
  'One-handed axes and maces: Twin Axe 85 Strength at level 25 and Naga 121 Strength at level 25 for Honor; Flail 41 Strength and 35 Dexterity; Barbed Club 30 Strength at level 20 for Fleshrender; Battle Hammer 100 Strength at level 25 for Black; Ettin Axe 145 Strength and 45 Dexterity at level 52 for Death; Berserker Axe 138 Strength and 59 Dexterity at level 64 for Eternity; Scourge 125 Strength and 77 Dexterity at level 57 for Stormlash.',
  'Shields: 3-socket Kite Shield 47 Strength with no movement penalty over Large Shield 34 Strength with 5% and Tower Shield 75 Strength with 10%; 2-socket Bone Shield 25 Strength or Grim Shield 58 Strength at level 25 for Rhyme; 4-socket Monarch 156 Strength at level 54 for Spirit, Phoenix and Stormshield.',
  '3-socket non-magic body armor for Treachery at level 43, Duress at level 47 and Hustle or Hysteria at level 39: Quilted 12, Leather 15, Hard Leather 20, Studded Leather 27, Breast Plate 30, Ring Mail 36, Light Plate 41 and Mage Plate 55 Strength at level 25; 4-socket Archon Plate 103 Strength at level 63 for Fortitude and Chains of Honor.',
  '3-socket non-magic helms for Wisdom at level 45: Mask 23, Crown 55, Great Helm 63, Tiara 0 at level 52 and Diadem 0 at level 64; 2-socket Cap 0, Mask 23 or Great Helm 63 for Lore; Circlet at level 16, Coronet at level 39, Tiara at level 52 and Diadem at level 64 bases for rare or magic circlets.',
  '4-socket polearms for Insight and Obedience: Bill 95 Strength at level 25, Partizan 113 Strength and 67 Dexterity at level 23, Thresher 152 Strength and 118 Dexterity at level 53 for The Reaper\'s Toll.',
  "Attack rating and magic find gear: Angelic Halo rings at level 12 and Angelic Wings amulet at level 12, Hsarus' Iron Stay Belt 25 Strength and Iron Heel Chain Boots 30 Strength, Sigon's Gage Gauntlets 60 Strength with Wrap or Sabot, Death's Hand and Death's Guard at level 6 for Cannot Be Frozen, 30% IAS and 15 all resistance, Nagelring at level 7, rare attack rating rings and charms and one 1 to 2 cold damage small charm.",
  'Runeword runes to hold: Eth for Fleshrender or Cleglaw\'s Tooth; Tal, Ith, El, Tir, Nef, Ort, Ral, Thul, Amn, Sol, Shael, Dol, Hel, Io, Lum, Ko, Fal, Lem, Pul, Um, Mal, Ist, Gul, Vex, Ohm, Lo, Sur, Ber, Jah and Cham; keep one chipped gem and one Ort rune to recharge a Teleport staff.',
  "Charms and jewels: resist, life and attack rating small charms, attack rating and max damage grand charms, +1 Traps grand charms for Death Sentry, Gheed's Fortune at level 62, Annihilus at level 70, Hellfire Torch at level 75, Bone Break at level 75 and jewels with enhanced damage, max damage or IAS.",
  'Do not keep Grief, ethereal weapons you intend to use Blade Shield with, or two-handed weapons as a main weapon.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  normal(122),
  normal(501),
  normal(1859),
  nightmare(1321),
  hell1(317),
  hell2(2918),
  rotwNormal(919),
  rotwNormal(3949),
  rotwNormal(9388),
  rotwNormal(9771),
  rotwNightmare(354),
  rotwNightmare(3199),
  rotwNightmare(8797),
  rotwHell(79),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on claws, swords, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the claw, sword and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which claws and gear to keep',
  keepIntro: 'Keep these bases and socketed items for Plague, Strength, Spirit, Wisdom and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
