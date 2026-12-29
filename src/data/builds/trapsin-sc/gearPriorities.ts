import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollSentry)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.trapGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+Skills and trap staffmods',
    why: '+skills raise trap damage and Lightning Sentry range, which is 8 + 2 per skill level. Cunning claws, amulets, circlets and Lore are the easy sources.',
    sources: [maxroll(), leveling()],
  },
  {
    name: 'Claw staffmods to check',
    why: 'Claws can roll +Lightning Sentry, +Death Sentry, +Fade and +Weapon Block. Check these before you keep or socket a claw base.',
    derived: true,
    sources: [maxroll()],
  },
  {
    name: '-x% Enemy Lightning Resistance',
    why: 'Since patch 2.6, -enemy lightning resistance applies to traps, making Griffon\'s Eye, Rainbow Facets and Crescent Moon top damage stats. The 2021 guide says the opposite, which is outdated advice.',
    sources: [maxroll(), normal(110), guide(641)],
  },
  {
    name: 'Trap-laying speed (IAS and weapon speed)',
    why: 'Trap laying uses IAS and weapon speed, never Faster Cast Rate. Burst of Speed covers most of the need, and a faster claw or sword base lays traps faster.',
    sources: [guide(65), maxroll(), rotwHell(285)],
  },
  {
    name: 'Burst of Speed covers IAS',
    why: 'Burst of Speed supplies enough IAS that gear IAS is a leveling nicety; at endgame +skills beat extra attack speed.',
    derived: true,
    sources: [rotwNormal(572), maxroll()],
  },
  {
    name: 'Faster claw bases',
    why: 'Faster claw bases such as Greater Talons at -30 speed and Runic Talons lay traps faster at the same IAS.',
    derived: true,
    sources: [d2data(), maxroll()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Being frozen slows trap laying and movement, so cover it with Hearth, Rhyme, Raven Frost or thawing potions when gear slots are tight.',
    sources: [maxroll(), guide(726)],
  },
  {
    name: 'Resistances',
    why: 'Resistances come before damage before Nightmare and Hell, so aim for cold, fire and lightning at 75%. Thawing and antidote potions add 50 resistance for 30 seconds.',
    sources: [leveling(), maxroll(), hell(232), rotwHell(92)],
  },
  {
    name: 'Mana and belt slots',
    why: 'Traps are minions, so mana per kill does nothing and mana is tight. Carry mana potions and keep a 3-row belt for potions and a rejuvenation slot.',
    sources: [guide(802), rotwNormal(2267), nightmare(290)],
  },
  {
    name: 'Faster Cast Rate for Teleport only',
    why: 'FCR speeds up Teleport, Mind Blast and Cloak of Shadows, not trap laying. The sourced targets are 65% on the Standard package and 102% on the Magic Find package.',
    derived: true,
    sources: [maxroll()],
  },
  {
    name: 'Faster Hit Recovery and Faster Block Rate',
    why: 'Maxroll aims for at least 48% Faster Hit Recovery. Faster Block Rate only matters if you invest in block, and Softcore has no block target.',
    sources: [maxroll(), nightmare(5272)],
  },
  {
    name: 'Strength and Dexterity minimums',
    why: 'Raise only enough Strength and Dexterity for the gear you wear, then put the rest into Vitality for 3 life each. Softcore has no block target, so Dexterity is gear-only.',
    sources: [leveling(), maxroll(), guide(331), hell(224)],
  },
  {
    name: 'Light shield bases and modest magic find',
    why: 'Kite Shield has no movement penalty while Large Shield has 5%. Modest magic find pays off while leveling, and around 100% is a realistic Hell Mephisto target.',
    derived: true,
    sources: [rotwNightmare(2785), maxroll(), hell(4050)],
  },
]

export const KEEP: string[] = [
  'Greater Talons (79 Strength and 79 Dexterity, level 37, speed -30, 3 sockets) and Greater Claws (76/76, level 33, speed -20, 3 sockets) are the best claw bases for their low requirements.',
  'Other claw bases worth keeping: Quhab (57/57, level 21), Blade Talons (50/50, level 0), Scissors Quhab (82/82, level 40), Suwayyah (99/99, level 44), Battle Cestus (110/110, level 54), Feral Claws (113/113, level 58) and Runic Talons (115/115, level 60, speed -30).',
  'Magic claws with Cunning (+Traps skills) and of Quickness (40% IAS) with +Lightning Sentry, +Death Sentry or +Weapon Block staffmods; shop Anya in Nightmare or Hell, and a Larzuk socket has a 50/50 chance at 2 sockets.',
  'Spirit sword bases: Crystal Sword (43 Strength), Broad Sword (48 Strength) and Long Sword (55 Strength, 39 Dexterity, fastest for trap laying).',
  'A Phase Blade (25 Strength, 136 Dexterity, level 54) for Crescent Moon, the fastest base for that swap.',
  'A 4-socket Monarch (156 Strength, level 54) for Spirit Monarch only when you are ready for the Strength cost.',
  'A 3-socket Kite Shield (47 Strength, no movement penalty) for Ancient\'s Pledge; Large Shield (34 Strength) only if you have no Kite because it has a 5% penalty.',
  'A 2-socket Bone Shield (25 Strength) or Grim Shield (58 Strength, level 25) for Rhyme.',
  '2-socket Cap (0 Strength), War Hat (20 Strength, level 22) or any 2-socket non-magic helm for Lore; a 3-socket Winged Helm (115 Strength, level 25) for Bulwark.',
  '2-socket non-magic body armor for Stealth and Smoke: Quilted 12, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36 Strength; a 3-socket Mage Plate (55 Strength, level 25) for Enigma.',
  'Circlet-class bases (Circlet level 16, Coronet level 39, Tiara level 52, Diadem level 64, 0 Strength) for Cunning Circlets of the Magus and 20% FCR rare circlets.',
  '4-socket polearms for Insight and Infinity: Bill (95 Strength, level 25), Partizan (113 Strength and 67 Dexterity, level 23) and Thresher (152 Strength and 118 Dexterity, level 53).',
  'Magic and crafted jewellery for resistance fixes: blue amulets for a Prismatic Amulet, magic rings for Cobalt and Coral crafts, 10% FCR rings and amulets, and 30 cold or lightning resistance or 11 all resistance rare rings.',
  'Resistance, life, faster run/walk and IAS boots, gloves and belts plus charm upgrades: Entrapping Grand Charms of Vita, Shimmering Small Charms of Vita, resist and life small charms, and magic find small charms. Keep 1 chipped gem and 1 Ort rune for recharging Lower Resist and Teleport items, and do not cube Crude or Damaged weapons.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(65),
  guide(726),
  guide(802),
  normal(408),
  normal(8166),
  normal(8273),
  nightmare(2559),
  nightmare(5193),
  nightmare(5461),
  rotwNightmare(2785),
  rotwNightmare(5992),
  rotwHell(5282),
  hell(104),
  hell(197),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on claws, shields, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the claw and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which claws and gear to keep',
  keepIntro: 'Keep these bases and socketed items for your traps, shields, mercenary and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
