import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const poison = (): SourceRef => src(SOURCE.mrPoison)
const breakpoints = (): SourceRef => src(SOURCE.mrBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+Skills first',
    why: 'Every +1 skill raises Poison Nova, both poison synergies, Lower Resist and Corpse Explosion radius at once.',
    sources: [hell(ms(23, 23)), guide(ms(1, 24)), guide(ms(14, 0))],
  },
  {
    name: '-x% to enemy poison resistance',
    why: 'It is the biggest poison damage multiplier: Death\'s Web gives -40 to -50%, 5/5 poison facets add more, and three-piece Trang-Oul\'s adds -25% on the helm.',
    sources: [guide(ms(7, 33)), guide(ms(11, 49)), nightmare(ms(26, 39)), poison()],
  },
  {
    name: '+% poison skill damage',
    why: 'Trang-Oul\'s Claws give +25%, Bramble gives 25 to 50% and poison facets add more on top of +skills.',
    sources: [guide(ms(14, 41)), guide(ms(13, 39)), poison()],
  },
  {
    name: 'Faster Cast Rate to a breakpoint',
    why: 'Aim for 75% FCR on the Starter setup and 125% on the Standard endgame. Spirit sword and Stealth are the cheap first steps.',
    sources: [poison(), guide(ms(11, 9)), guide(ms(5, 56)), breakpoints()],
  },
  {
    name: 'Resistances before Hell',
    why: 'Cap fire, cold and lightning at 75 before Hell; Ancient\'s Pledge plus shopped gloves, boots and belt is the budget answer.',
    sources: [leveling(), normal(hms(1, 19, 8)), normal(hms(1, 31, 3)), hell(ms(1, 44))],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Aim for at least the 39% FHR breakpoint; Spirit sword already gives 55 FHR.',
    sources: [poison(), nightmare(ms(6, 28)), breakpoints()],
  },
  {
    name: 'Life and Vitality',
    why: 'Vitality is the only stat after gear Strength, and Spirit adds +22 Vitality and 89 to 112 mana.',
    sources: [poison(), nightmare(ms(5, 43)), guide(ms(5, 4))],
  },
  {
    name: 'Mana sustain from gear',
    why: 'Spirit mana, Lore\'s +10 Energy and an Insight mercenary or Insight Iron Golem cover mana so you need no Energy points.',
    sources: [guide(ms(15, 56)), poison(), d2data()],
  },
  {
    name: 'Teleport before Enigma',
    why: 'A teleport staff on swap is the only escape tool because casting Lower Resist leaves you with no crowd control.',
    sources: [hell(ms(24, 26)), poison()],
  },
  {
    name: 'Corpse Explosion is fire and physical',
    why: 'Lower Resist, Amplify Damage and Infinity\'s Conviction all feed Corpse Explosion, but Conviction never lowers poison resistance.',
    sources: [poison(), guide(ms(15, 30)), hell(ms(26, 8))],
  },
  {
    name: 'Sunder charms for immunes',
    why: 'Rotting Fissure removes poison immunity, Flame Rift fire immunity and Bone Break physical immunity for the rotation.',
    sources: [poison(), d2data()],
  },
  {
    name: 'Magic Find is a late luxury',
    why: 'Favor magic find small charms, Ist runes and jewelry only once the Pit is comfortable.',
    sources: [poison(), guide(ms(9, 49))],
  },
  {
    name: 'Mercenary survival stats',
    why: 'The mercenary needs max resistances, life leech, high damage, defense or damage reduction and Cannot Be Frozen to keep auras and Insight alive.',
    sources: [poison(), guide(ms(16, 42))],
  },
]

export const KEEP: string[] = [
  '4-socket sword bases for Spirit or Plague: Crystal Sword 43 Str / level 0 (6 sockets max, so only 4-socket ones or a Normal Cows Crystal Sword at Larzuk), Broad Sword 48 Str (4 max) and Long Sword 55 Str / 39 Dex (4 max). Never a Phase Blade unless you have 136 Dexterity.',
  'White or gray 3-socket sword or knife bases for Plague: Crystal Sword 43 Str or Fanged Knife 42 Str / 86 Dex / level 62. White or gray 2-socket Bone Wands (0 Str, level 0) with +2 or +3 Poison Nova for White.',
  'Magic wands with +Poison Nova, +Poison and Bone Skills, +Lower Resist, +Decrepify or +Iron Maiden to keep or reroll; sell spare magic wands for gold toward the teleport staff.',
  '2-socket necromancer heads for Rhyme or Splendor: Preserved Head 12 Str / level 3, Zombie Head 14 / level 6, Unraveller Head 18 / level 12, Gargoyle Head 20 / level 15, Demon Head 25 / level 18. Keep heads with +Poison and Bone, +Poison Nova, +Lower Resist or +Corpse Explosion; all heads cap at 2 sockets, so they never take Ancient\'s Pledge.',
  '3-socket shields for Ancient\'s Pledge: Kite Shield 47 Str / level 0 (preferred over Large Shield for the movement penalty), Large Shield 34 Str, Gothic Shield 60 Str and Dragon Shield 91 Str / level 25. 2-socket shields or heads for Rhyme and Splendor; 4-socket Monarch 156 Str / level 54 for Spirit only if you plan 156 Str.',
  '4-socket polearms for Insight and Infinity: Scythe 41/41 / level 0, Battle Scythe 82/82 / level 25, Bill 95 Str / level 25, Partizan 113/67 / level 23, Thresher 152/118 / level 53, Colossus Voulge 210/55 / level 48, Cryptic Axe 165/103 / level 59.',
  '2-socket gray body armor for Stealth or Smoke: Quilted 12 Str, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36, Breast Plate 30, Light Plate 41.',
  '3-socket and 4-socket body armor for Enigma, Bramble, Treachery, Duress, Bone, Lionheart and Fortitude: Mage Plate 55 Str / level 25, Dusk Shroud 77 / level 49, Archon Plate 103 / level 63, Serpentskin Armor 43 / level 24, Demonhide Armor 50 / level 25, Chaos Armor 140 / level 25.',
  '2-socket helms for Lore: Cap 0 Str, Skull Cap 15, Mask 23, Helm 26, Crown 55, Great Helm 63. 3-socket helms for Bulwark, Cure, Ground, Temper or Coven: Cap 0, Skull Cap 15, Mask 23, Crown 55, Death Mask 55 / level 25, Great Helm 63, Demonhead 102 / level 55.',
  'Staff of Teleportation bases: any staff, required level 24, such as Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0. Check Ormus in Act 3 Normal and reset his stock.',
  'Trang-Oul\'s pieces: Claws (Heavy Bracers 58 Str, set 45), Wing (Cantor Trophy 50 Str, set 54), Guise (Bone Visage 106 Str, set 65), Scales (Chaos Armor 140 Str, set 49) and Girth (Troll Belt 151 Str, set 47). The three-piece bonus carries -25% enemy poison resistance on the helm.',
  'Gems and facets: 5/5 poison Rainbow Facets, perfect gems for crafting, 3 Tal runes plus a chipped topaz for an Amn, and a chipped gem plus an Ort rune to repair teleport staff charges for about 76,000 gold.',
  'Runes to stash: Tal, Eth, Ral, Ort, Thul, Amn, Sol, Shael, Dol, Io, Lum, Ko, Fal, Lem, Pul, Um, Mal, Ist, Gul, Vex, Ohm, Lo, Sur, Ber, Jah and Cham. Countess and Lower Kurast drive Spirit, Lore, Insight, Stealth, Ancient\'s Pledge, Smoke, Bulwark, Treachery, Call to Arms, Bramble, Enigma and Heart of the Oak.',
  'Charms: Fungal grand charms (+Poison and Bone), Shimmering and Emerald small charms of Vita or Balance, Gheed\'s Fortune, Hellfire Torch, Annihilus, and the three sunders Rotting Fissure, Flame Rift and Bone Break.',
]

export const KEEP_SOURCES: SourceRef[] = [
  poison(),
  leveling(),
  guide(ms(7, 33)),
  guide(ms(8, 44)),
  guide(ms(10, 48)),
  guide(ms(11, 49)),
  guide(ms(13, 20)),
  guide(ms(13, 24)),
  guide(ms(13, 39)),
  guide(ms(14, 41)),
  normal(ms(11, 38)),
  normal(hms(2, 24, 5)),
  normal(hms(3, 51, 15)),
  normal(hms(4, 6, 14)),
  nightmare(ms(14, 3)),
  nightmare(ms(14, 26)),
  nightmare(ms(15, 8)),
  nightmare(ms(17, 38)),
  hell(hms(1, 3, 26)),
  hell(hms(2, 36, 49)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on wands, heads, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the wands, heads and runeword bases your poison necromancer still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which wands, heads and gear to keep',
  keepIntro: 'Keep these bases and socketed items for poison damage, shields, mercenary runewords and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
