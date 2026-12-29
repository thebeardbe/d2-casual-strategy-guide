import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollStrafe)
const maxrollMulti = (): SourceRef => src(SOURCE.maxrollMultiShot)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nm1 = (at: number): SourceRef => src(SOURCE.nightmare1, at)
const nm2 = (at: number): SourceRef => src(SOURCE.nightmare2, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.rotwHcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.rotwHcNightmare, at)
const hcHellPrep = (at: number): SourceRef => src(SOURCE.rotwHcHellPrep, at)
const hcHell = (at: number): SourceRef => src(SOURCE.rotwHcHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Attack rating',
    why: 'The whole physical tree leans on it: Penetrate is maxed, Strafe adds up to 200% attack rating, and hit rate is the recurring complaint in every run.',
    derived: true,
    sources: [guide(306), nm1(5331), hcNm(4005), src(SOURCE.hell2, 8730), d2data()],
  },
  {
    name: 'Increased attack speed',
    why: 'IAS is what you focus on for gloves and armor. Strafe reaches the 4/2/6 maximum with level 12 Fanaticism, Hustle and 19% off-weapon IAS, and Treachery\'s 45% IAS is why you wear it.',
    sources: [guide(789), maxroll(), nm2(3762), d2data()],
  },
  {
    name: 'Flat damage, not plus skills',
    why: 'You want a lot of damage added rather than plus skills. Max damage charms, Laying of Hands and Fortitude\'s 300% enhanced damage all beat extra skill levels on a physical bow.',
    sources: [guide(378), nm1(8904), d2data()],
  },
  {
    name: 'Chance to pierce',
    why: 'Pierce to 69% plus Razortail\'s 33% reaches 100% and multiplies every Strafe volley. It is one of the biggest efficiency multipliers the build has.',
    sources: [maxroll(), maxrollMulti(), nm1(4848), d2data()],
  },
  {
    name: 'Mana sustain',
    why: 'Multiple Shot costs 4 mana plus 1 per level and Guided Arrow starts at 32, so Insight\'s Meditation, mana steal on a ring or bow and mana per kill carry the build.',
    sources: [guide(549), nm2(116), normal(9723), d2data()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Being frozen slows your shooting and running. Death\'s Guard, Hearth, Raven Frost and Duriel\'s Shell cover it, and it is the defensive stat called out most often.',
    sources: [nm1(7240), guide(671), hcNm(5084), d2data()],
  },
  {
    name: 'Resistances, fire and lightning first',
    why: 'Shopping priority in Nightmare is fire and lightning resistance first because thawing potions cover cold. Maxroll Hardcore wants cold, fire and lightning at 75% before Nightmare and Hell.',
    sources: [nm2(1554), hcHellPrep(5411), leveling()],
  },
  {
    name: 'Faster run/walk',
    why: 'The Amazon cannot comfortably add Teleport to her kit, so she relies on boots and armor for movement. Shop for 25% to 40% faster run/walk boots.',
    sources: [maxroll(), nm2(1554), d2data()],
  },
  {
    name: 'Crushing blow and open wounds',
    why: 'Duress, Guillaume\'s Face, Goblin Toe, Gore Rider and Horazon\'s Hold show up because crushing blow is a percentage of monster life and is how the build bosses.',
    sources: [normal(12157), guide(653), maxroll(), d2data()],
  },
  {
    name: 'Knockback',
    why: 'Windforce and Cliffkiller bring knockback, and Hit Power crafted gloves add it on the multiple shot spec. It keeps packs off you and is valued on higher player settings.',
    sources: [guide(453), hcHellPrep(5480), maxrollMulti(), d2data()],
  },
  {
    name: 'Life and Vitality',
    why: 'Every spare stat point and gear affix goes into life because the build is a glass cannon with no shield. Vitality gives 3 life per point.',
    sources: [guide(324), maxroll(), d2data()],
  },
  {
    name: 'Faster hit recovery at 32%',
    why: 'Maxroll aims for at least 32% faster hit recovery, and Smoke or Duress give 20% as the cheap route there. The multiple shot guide calls FHR optional but useful at early breakpoints.',
    sources: [maxroll(), maxrollMulti(), d2data()],
  },
  {
    name: 'Magic find is a late, low priority',
    why: 'Cheap magic find boots and gloves from Elzix are fine for Mephisto runs, but the Shako and Nagelring swap belongs to Maxroll\'s dedicated magic find variant.',
    sources: [nm2(2636), maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  'Bow bases must be white or grey, never blue magic. Keep Hunter\'s Bow (28 Dex, 4 sockets, -10 speed), Razor Bow (25/62), Double Bow (58/73), Cedar Bow (53/49), Short Siege Bow (65/80), Long Siege Bow (80/95), Rune Bow (73/103), Gothic Bow (95/118), Ballista (110/80), Blade Bow (76/119), Spider Bow (64/143), Great Bow (121/107), Diamond Bow (89/132), Ward Bow (72/146), Crusader Bow (97/121), Hydra Bow (134/167), Grand Matron Bow (108/152) and Matriarchal Bow (87/187).',
  'Keep any 3 to 5 socket white or grey bow with negative or zero speed for Zephyr, Edge, Insight, Harmony, Faith, Mist, Eternity and Mania.',
  'Scepters and claws are not relevant to this build. The only off-weapon items you hold are a Teleport staff, a Call to Arms sword and a Spirit or Lidless shield on swap.',
  'Body armor bases: 2-socket Studded Leather 27 Str for Stealth, 2-socket any body for Smoke, 3-socket Breast Plate 30 Str for Peace, 3-socket Mage Plate 55 Str or Dusk Shroud 77 Str for Treachery or Duress, and 4-socket Dusk Shroud 77 Str or Archon Plate 103 Str for Fortitude, Chains of Honor or Enigma.',
  'Helm bases: any 2-socket helm for Lore or two Tal runes, any 3-socket white helm for Hearth, Bulwark, Wisdom or Ral, Ort and Thul resistances, and a Diadem 0 Str at level 64 for jeweled endgame helms.',
  'Swap bases: 2-socket Grim Shield 58 Str for Rhyme, 3-socket Kite 47 Str or Large 34 Str or Bone 25 Str for Ancient\'s Pledge, 4-socket Monarch 156 Str for Spirit, and 4-socket Crystal Sword 43 Str for Call to Arms.',
  'Mercenary bases: 4-socket Partizan 113 Str / 67 Dex and level 23, Thresher 152 Str / 118 Dex and level 53, Cryptic Axe 165 Str / 103 Dex and level 59, Giant Thresher 188 Str / 140 Dex and level 66, plus a 3-socket helm for Bulwark.',
  'Charms to keep: grand charms with max damage and attack rating, small charms with max damage, life or resistances, and every resistance charm. A 6 max damage / 45 attack rating grand charm was called worth more than a Shael rune in the 2026 run.',
  'Set and unique pieces to keep: Sigon\'s Gage, Visor, Sabot and Wrap (level 6, 60 to 70 Str), Death\'s Hand and Death\'s Guard (level 6), Angelic Halo and Angelic Wings (level 12), Hsarus\' Iron Heel, Iron Stay and Iron Fist (level 3), Horazon\'s Hold (level 48) and M\'avina\'s pieces.',
  'Bank every rune from El upward. The bowazon shopping list spans 17 runewords, so Tal, Eth, Ral, Tir, Ort, Sol, Shael, Io, Thul, Amn, Dol, Hel, Lum, Ko, Lem, Fal, Pul, Um, Mal, Ist, Ohm, Lo, Jah, Ber, Sur and Cham all matter.',
  'Cube reminders: one chipped gem plus one Ort rune repairs and recharges a charged item like the teleport staff, and three Ort runes plus a chipped gem upgrades runes toward Shael and Sol. A flawless gem plus a white helm rolls sockets with a 66% chance of three sockets. Socket pure enhanced damage jewels before enhanced damage jewels with min or max damage or the enhancement is lost.',
  'Keep on swap forever: a Teleport staff, a Harmony or Mania bow for run speed, and a Call to Arms plus a +skills shield once you have them.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  maxrollMulti(),
  guide(378),
  guide(453),
  guide(575),
  guide(549),
  normal(4035),
  normal(13723),
  nm1(7087),
  nm1(7364),
  nm1(9404),
  hcNormal(10324),
  hcNm(1274),
  hcNm(8153),
  hcHellPrep(10481),
  hcHellPrep(11442),
  hcHell(15119),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on bows, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the bow and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which bows and gear to keep',
  keepIntro: 'Keep these bow, armor and mercenary bases for your physical bow skills, runewords and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
