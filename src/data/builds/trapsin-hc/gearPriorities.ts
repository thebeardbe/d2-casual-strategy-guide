import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollSentry)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.trapGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Trap-laying speed (IAS and weapon speed)',
    why: 'Trap laying uses IAS and weapon speed, never Faster Cast Rate. Burst of Speed covers most of it, and a faster claw or sword base lays traps faster.',
    sources: [guide(65), maxroll(), normal(445), nightmare(2265)],
  },
  {
    name: '+Skills and trap staffmods',
    why: '+skills raise trap damage and Lightning Sentry range, which is 8 + 2 per skill level. Cunning claws, amulets, circlets and Lore are the easy sources, and claws can roll +Lightning Sentry, +Death Sentry, +Fade and +Weapon Block.',
    derived: true,
    sources: [maxroll(), leveling(), nightmare(1647)],
  },
  {
    name: '-x% Enemy Lightning Resistance',
    why: 'Maxroll applies -enemy lightning resistance to traps since patch 2.6, making Griffon\'s Eye, Rainbow Facets and Crescent Moon top damage stats. The 2021 guide says the opposite, which is outdated advice.',
    sources: [maxroll(), guide(641)],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Being frozen slows trap laying and movement, so cover it with Hearth, Rhyme, Raven Frost or Death\'s Guard and Hand. Thawing potions are the fallback when gear slots are tight.',
    sources: [maxroll(), guide(726), nightmare(5265), hell(92)],
  },
  {
    name: 'Resistances',
    why: 'Maxroll Hardcore puts resistances first and wants cold, fire and lightning at 75% before Nightmare and Hell. Thawing and antidote potions add 50 resistance for 30 seconds.',
    sources: [leveling(), maxroll(), hell(46), hell(92)],
  },
  {
    name: 'Mana and belt slots',
    why: 'Traps are minions, so mana per kill does nothing and mana is tight. Carry mana potions and keep a 3-row belt for potions and a rejuvenation slot.',
    sources: [guide(802), normal(2267), normal(2692), nightmare(37)],
  },
  {
    name: 'Faster Cast Rate for Teleport only',
    why: 'FCR speeds up Teleport, Mind Blast and Cloak of Shadows, not trap laying. The sourced targets are 65% on the Hardcore and Standard packages and 102% on the Magic Find package.',
    derived: true,
    sources: [maxroll(), hell(285), hell(6783)],
  },
  {
    name: 'Faster Hit Recovery and Faster Block Rate',
    why: 'Maxroll aims for 48% FHR, and 32% FBR on Hardcore if you use a block shield setup. RotW Hardcore runs did not invest in block.',
    sources: [maxroll(), hell(6783)],
  },
  {
    name: 'Faster Run/Walk',
    why: 'Faster run/walk is a survivability stat in Hardcore, from Stealth, boots and Burst of Speed. The Hell run also valued faster hit recovery on an imbued belt.',
    derived: true,
    sources: [normal(147), normal(1212), hell(6790)],
  },
  {
    name: 'Strength and Dexterity minimums',
    why: 'Raise only enough Strength and Dexterity for the gear you wear, then put the rest into Vitality. Energy gets no points after the respec.',
    sources: [leveling(), maxroll(), guide(331), hell(6783)],
  },
  {
    name: 'Light shield bases',
    why: 'Kite Shield has no movement penalty while Large Shield has a 5% penalty, so prefer Kite Shield for Ancient\'s Pledge. Only move to Monarch when you are ready for Spirit Monarch at 156 Strength.',
    derived: true,
    sources: [nightmare(2785), maxroll(), d2data()],
  },
  {
    name: 'Magic find in small amounts',
    why: 'Modest magic find pays off while leveling, and around 100% is a realistic Hell Mephisto target. The Hell run stacked 100 to 150 magic find for Mephisto runs.',
    sources: [nightmare(459), hell(3235)],
  },
  {
    name: 'Life, resistance and trap skiller charms',
    why: 'Entrapping grand charms of Vita and resistance small charms with life are the endgame charm targets. Maxroll swaps magic find small charms out for Entrapping charms of Vita at high player counts.',
    derived: true,
    sources: [maxroll(), leveling(), hell(6783)],
  },
]

export const KEEP: string[] = [
  'Greater Talons (79 Strength and 79 Dexterity, level 37, speed -30, 3 sockets) and Greater Claws (76/76, level 33, speed -20, 3 sockets) are the best claw bases for their low requirements.',
  'Quhab (57/57, level 21, 3 sockets) and Scissors Quhab (82/82, level 40) are mid-game claw bases; Blade Talons (50/50, 3 sockets) is the cheapest early 3-socket claw.',
  'Runic Talons (115/115, level 60, speed -30) is the fastest claw but steep; Suwayyah (99/99), Scissors Suwayyah (118/118), Feral Claws (113/113) and Battle Cestus (110/110) cost a lot of stat points.',
  'Magic claws with Cunning (+Traps skills) and of Quickness (IAS) are worth shopping at Anya in Nightmare or Hell; a Larzuk socket has a 50/50 shot at 2 sockets.',
  'Keep 3-socket claws and 3-socket helms for Lore and cube socket recipes. Do not cube a Crude or Damaged weapon because item level drops to 1 and caps sockets at 3.',
  'Spirit sword bases: Long Sword (55 Strength, 39 Dexterity) is fastest for trap laying, while Broad Sword (48 Strength) and Crystal Sword (43 Strength) are cheaper to equip. A Tower level 3 Crystal Sword gets 4 sockets at Larzuk.',
  'Keep 3-socket Kite Shields (47 Strength, no movement penalty) for Ancient\'s Pledge and 2-socket Bone Shields (25 Strength) for Rhyme. Only keep a 4-socket Monarch (156 Strength, level 54) when you are ready for Spirit Monarch.',
  'Keep 2-socket body armors and 2-socket or 3-socket helms for Stealth, Smoke, Lore, Hearth, Bulwark and other helm runewords.',
  'Keep Cunning Circlets and Coronets of the Magus, rare circlets with 20% FCR, and any 2-socket circlet class for Lore or a resist and FCR helm.',
  'Keep 4-socket polearms for Insight; a white Bill (95 Strength, level 25) from Lower Kurast is the standard. Keep Kelpie Snare for a boss-slowing mercenary swap.',
  'Keep 3-socket Winged Helms (115 Strength, level 25) for Bulwark if you have Shael, Io and Sol.',
  'Keep magic and crafted jewellery for resistance fixes: blue amulets for a Prismatic Amulet, magic rings for Cobalt and Coral crafts, and any 10% FCR ring or amulet for the Teleport breakpoint.',
  'Keep boots, gloves and belts whose job is dual resistances plus life, faster run/walk or IAS; 20 IAS gloves with light resistance are a good find.',
  'Keep trap skiller grand charms with life and shimmering or resistance small charms with life for the endgame.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(620),
  guide(726),
  normal(2265),
  normal(3326),
  nightmare(564),
  nightmare(1647),
  nightmare(2265),
  nightmare(2785),
  nightmare(5303),
  nightmare(5992),
  nightmare(7622),
  nightmare(9135),
  hell(3391),
  hell(3723),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on claws, shields, armour and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the claw and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which claws and gear to keep',
  keepIntro: 'Keep these bases and socketed items for your traps, shields, mercenary and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
