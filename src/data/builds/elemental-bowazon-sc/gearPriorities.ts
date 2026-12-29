import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const frostmaiden = (at: number): SourceRef => src(SOURCE.frostmaiden, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNightmare = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)
const maxFreezing = (): SourceRef => src(SOURCE.maxFreezing)
const maxExploding = (): SourceRef => src(SOURCE.maxExploding)
const maxLeveling = (): SourceRef => src(SOURCE.maxLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Plus to bow and crossbow skills',
    why: 'Every extra level adds damage to Freezing Arrow and Immolation Arrow. A +3 bow and crossbow skills base made into Melody can reach +4 to +6.',
    sources: [guide(336), nightmare(1450), hell(7324), hcNightmare(226), d2data()],
  },
  {
    name: 'Increased attack speed',
    why: 'The damage comes from skill levels, so shoot faster with more plus skills. Gloves, armor and bow sockets are the IAS slots.',
    sources: [guide(503), frostmaiden(786), hcHell(32), d2data()],
  },
  {
    name: 'Attack rating for piercing',
    why: 'The explosions always land, but the arrow still rolls a hit check to pierce. Attack rating on gear and charms helps arrows pierce more targets.',
    sources: [guide(235), maxFreezing(), d2data()],
  },
  {
    name: 'Mana sustain',
    why: 'Freezing Arrow costs 36 plus 1 per level and Exploding Arrow 20 plus 1 per level. Mana per kill, mana after each kill and Insight keep the bow firing.',
    sources: [guide(573), nightmare(1437), maxFreezing(), d2data()],
  },
  {
    name: 'Piercing attack and Pierce percentage',
    why: 'Pierce lets every Freezing Arrow proc hit more targets. Six base points reach 67% with Peace and 69% with Peace plus Lore; Razortail adds 33% more.',
    sources: [guide(359), maxFreezing(), maxExploding(), d2data()],
  },
  {
    name: 'Added fire damage',
    why: 'Flat fire damage on gear greatly increases Exploding Arrow and Immolation Arrow explosions. Rubies in a bow are the cheap version and Horazon\'s Hold adds 140 to 270 fire damage.',
    sources: [normal(452), hcNightmare(10317), maxExploding(), d2data()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'A bow uses both hands, so there is no shield slot to cover Cannot Be Frozen. Hearth, Wisdom, Raven Frost, Horazon\'s Legacy and Duriel\'s Shell fill the gap.',
    sources: [normal(2602), guide(555), frostmaiden(809), hell(7464), d2data()],
  },
  {
    name: 'Resistances, fire and lightning first',
    why: 'Sacking the shield slot makes resistances tight. Buy or find fire and lightning resistance first, then fill the rest with charms and Anya\'s +10 all resistances.',
    sources: [normal(86), hell(150), hcHell(16125), nightmare(58), d2data()],
  },
  {
    name: 'Cold skill damage and enemy cold resistance',
    why: 'The cold side scales on cold skill damage and -enemy cold resistance. Nightwing\'s Veil, Ice and Cold Rupture are the main sources.',
    sources: [frostmaiden(581), maxFreezing(), d2data()],
  },
  {
    name: 'Faster run/walk',
    why: 'A bow Amazon has no cheap Teleport. Shop boots with 25% to 40% faster run/walk plus resistances.',
    sources: [guide(644), frostmaiden(1004), hell(15829), maxFreezing(), d2data()],
  },
  {
    name: 'Life and Vitality',
    why: 'Every spare stat point goes into Vitality for 3 life per point. The build is squishy and can get stuck in hit recovery without a tank nearby.',
    sources: [normal(139), guide(277), maxFreezing(), d2data()],
  },
  {
    name: 'Magic find is a nice extra while leveling',
    why: 'Magic find pieces help while you level and farm, but it is not a target on the level page. Keep it as a swap or bonus affix.',
    sources: [hcNormal(9119), nightmare(7488), d2data()],
  },
  {
    name: 'Bow base speed over bow damage',
    why: 'The elemental damage is the damage, not the bow\'s physical number. Lower bases like Hunter\'s Bow and Stag Bow are fine when they are fast and socketed.',
    sources: [normal(10604), hcHell(37), d2data()],
  },
]

export const KEEP: string[] = [
  'Bow bases must be white or grey, never blue magic unless it rolls bow skills. Keep Hunter\'s Bow (28 Dex, 4 sockets, -10 speed), Stag Bow (30 Str / 45 Dex, 5 sockets), Reflex Bow (35 / 60, 5 sockets), Razor Bow (25 / 62), Double Bow (58 / 73), Ashwood Bow (56 / 77), Ceremonial Bow (73 / 110), Blade Bow (76 / 119), Matriarchal Bow (87 / 187, 5 sockets, -10) and Grand Matron Bow (108 / 152, 5 sockets).',
  'Keep any 2 to 5 socket white or grey bow with zero or negative speed for Zephyr, Edge, Melody, Harmony, Insight, Faith, Ice and Mist.',
  'Keep bows with +bow and crossbow skills even on an ordinary base. A +3 bow skills Reflex Bow or Zephyr carried both the 2022 and 2026 Hell runs.',
  'Scepters and claws are not relevant. Off-weapon items are a Teleport staff, a Lower Resist wand, and a Call to Arms sword with Lidless Wall or Spirit on swap.',
  'Body armor bases: 2-socket Studded Leather 27 Str for Stealth, 2-socket body armor for Smoke, 3-socket Breast Plate 30 Str for Peace, 3-socket Mage Plate 55 Str for Treachery, and 4-socket Dusk Shroud 77 Str or Wire Fleece 111 Str for Fortitude, Chains of Honor or Enigma.',
  'Helm bases: any 2-socket helm for Lore, any 3-socket white helm for Hearth, Bulwark, Wisdom, Ground, Temper or Ral, Ort and Thul resistances, and a Diadem 0 Str at level 64 for Flickering Flame or jeweled helms.',
  'Belt and boot bases: Sharkskin Belt 20 Str for Razortail, Plated Belt 60 Str for shopped 80+ life belts, Vampirefang Belt 50 Str for Nosferatu\'s Coil, Mesh Boots 65 Str, Battle Boots 95 Str and Mirrored Boots 163 Str.',
  'Gloves bases: Demonhide Gloves 20 Str for Horazon\'s Hold, Bramble Mitts 50 Str for Laying of Hands, Battle Gauntlets 88 Str for Lava Gout and M\'avina\'s Icy Clutch, and any Heavy Gloves for cheap 20% IAS shop rolls.',
  'Mercenary bases: 4-socket Partizan 113 Str / 67 Dex, Bill 95 Str, Scythe 41 / 41, 5-socket Thresher 152 / 118 and Cryptic Axe 165 / 103, plus a 3-socket helm for Bulwark.',
  'Charms to keep: bow and crossbow skill grand charms, resistance and life charms of any size, faster run/walk charms, added fire damage charms, and Cold Rupture or Renewed Flame Rift as the sunder charm.',
  'Set and unique pieces to keep: Sigon\'s, Death\'s, Angelic and Hsarus\' early pieces, Horazon\'s Hold and the rest of Horazon\'s Splendor, M\'avina\'s pieces, Rockstopper, Peasant Crown, Tarnhelm, Stealskull, Vampire Gaze, Crown of Thieves and Tal Rasha\'s Horadric Crest.',
  'Bank every rune from El upward. The shopping list spans Edge, Zephyr, Melody, Harmony, Insight, Faith, Mist, Ice, Peace, Lore, Smoke, Treachery, Duress, Hearth, Bulwark, Wisdom, Ground, Temper, Cure, Flickering Flame, Chains of Honor, Enigma, Fortitude, Call to Arms and Spirit.',
  'Cube and quest reminders: one chipped gem plus one Ort repairs and recharges a charged item, Ral plus amethyst plus a white weapon rolls random sockets, and Larzuk\'s socket quest guarantees the maximum sockets.',
  'Keep on swap forever: a Teleport staff, a Lower Resist wand, a Call to Arms with Lidless Wall, and a Hustle or Mania bow for Burst of Speed once you have them.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxFreezing(),
  maxExploding(),
  maxLeveling(),
  guide(336),
  guide(359),
  guide(676),
  guide(694),
  frostmaiden(653),
  normal(452),
  normal(5484),
  nightmare(4353),
  hcNightmare(226),
  hcNightmare(3479),
  hcHell(16040),
  hcHell(16080),
  hcHell(16273),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on bows, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the bow and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which bows and gear to keep',
  keepIntro: 'Keep these bow, armor and mercenary bases for your elemental bow skills, runewords and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
