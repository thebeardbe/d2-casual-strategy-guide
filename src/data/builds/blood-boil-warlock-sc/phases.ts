import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const icyOverview = (): SourceRef => src(SOURCE.icyOverview)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })
const derivedNote = (): SourceRef =>
  src(SOURCE.maxrollEndgame, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'miasma-bolt-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Miasma Bolt in Act 1 Normal',
    play: [
      'Clear the Den of Evil first for the skill point and the free Akara respec.',
      'Fire Miasma Bolt at packs and let Summon Goatman tank as soon as it is up.',
      'Hunt boss packs for the experience bonus; they are worth much more than white monsters.',
    ],
    wear: [
      'Wear whatever drops and use any dagger you find, especially one with +Warlock skills.',
      'Buy Tomes plus life and mana potions from Akara.',
    ],
    lookFor: [
      'Daggers with +Warlock skills from Akara or drops.',
      'Chipped gems to bank for cube rerolls.',
      'A bigger belt once you have 25 Strength.',
    ],
    derived: true,
    sources: [derivedNote(), normal(ts(0, 50)), normal(ts(2, 26)), normal(ts(7, 35)), normal(ts(8, 26)), normal(ts(9, 15)), icyOverview(), d2data()],
  },
  {
    id: 'two-goatmen-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Two Goatmen and the Countess',
    play: [
      'Two Goatmen hold the line while Miasma Bolt cleans up packs.',
      'Add Blood Oath and Death Mark as soon as they unlock.',
      'Farm Rakanishu on players 8 to about level 14 if you want a quick start before Act 2.',
    ],
    wear: [
      'Wear a 25 Strength belt once you have the points and put everything else into Vitality.',
      'Keep any resistance rings or amulets you find.',
    ],
    lookFor: [
      'Tal and Tir from the Countess for Stealth and Leaf.',
      'A gray non-magic 2-socket body armor and 2-socket helm from vendors.',
      'Always check dagger shops for +Warlock skills.',
    ],
    derived: true,
    sources: [derivedNote(), normal(ts(7, 35)), normal(ts(10, 2)), normal(ts(21, 34)), normal(ts(25, 25)), normal(ts(31, 30)), normal(ts(37, 46)), d2data()],
  },
  {
    id: 'tainted-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Summon Tainted and Stealth',
    play: [
      'Summon Tainted replaces Miasma Bolt as your main damage at level 12.',
      'Re-summon demons after every skill point because damage is set when you summon them.',
      'Fight Andariel on players 3 because she has -50% fire resistance, and kill Radament for the skill point.',
    ],
    wear: [
      'Make Stealth with Tal and Eth in a 2-socket gray body armor as soon as level 17 unlocks it.',
      'Keep FCR on rings and amulets when you find it.',
    ],
    lookFor: [
      'A gray 2-socket staff for Leaf at level 19.',
      'Resistance charms and a 3-socket shield base.',
      'Tir and Ral runes for Leaf.',
    ],
    derived: true,
    sources: [derivedNote(), normal(ts(19, 1)), normal(ts(22, 53)), normal(ts(24, 37)), normal(ts(25, 4)), normal(ts(38, 35)), normal(ts(47, 43)), normal(ts(50, 16)), normal(ts(79, 46)), d2data()],
  },
  {
    id: 'blood-boil-and-leaf',
    fromLevel: 18,
    toLevel: 23,
    title: 'Blood Boil and Leaf',
    play: [
      'Blood Boil unlocks at 18; without Engorge you have to re-summon demons after a burst.',
      'Use Death Mark to plant demons on packs and drag enemies together.',
      'Keep Tainted damage rolling and equip Leaf at 19; its +3 Fire skills boost both Tainted and Blood Boil.',
    ],
    wear: [
      'Equip Leaf in a 2-handed gray staff, plus Stealth and resistance gear.',
      'Keep your best +Warlock or +Fire skills dagger until Leaf is ready.',
    ],
    lookFor: [
      'Tal, Thul, Ort and Amn for Spirit later.',
      'A white or ethereal sword base in Act 5 so the item level rolls 4 sockets.',
      'A 2-socket gray Book or shield for Rhyme or Ancients\' Pledge.',
    ],
    derived: true,
    sources: [derivedNote(), normal(ts(40, 17)), normal(ts(48, 5)), normal(ts(52, 55)), normal(ts(53, 18)), normal(ts(59, 54)), d2data()],
  },
  {
    id: 'engorge-loop-and-normal-end',
    fromLevel: 24,
    toLevel: 29,
    title: 'Engorge and the Blood Boil loop',
    play: [
      'Engorge turns Blood Boil into a spam skill: cast about ten Blood Boils, then heal once.',
      'Keep demons spread out; overlapping demons only produce one Blood Boil explosion.',
      'Fight Mephisto and Diablo on players 1 and use Flayer Jungle or Battlemaid Sarina for catch-up levels.',
    ],
    wear: [
      'Wear Leaf, Stealth and resistance gear while you collect 45 to 48 Strength for a sword Spirit.',
      'Swap to a lower resist wand on bosses when you find one.',
    ],
    lookFor: [
      'A white or ethereal Broad Sword, Long Sword or Crystal Sword in Act 5 for Spirit.',
      'A 3-socket gray armor and a 2-socket gray Book or shield.',
      'Tal, Thul, Ort and Amn runes for Spirit.',
    ],
    derived: true,
    sources: [derivedNote(), normal(ts(64, 28)), normal(ts(75, 9)), normal(ts(75, 34)), normal(ts(78, 0)), normal(ts(95, 48)), normal(ts(99, 21)), normal(ts(102, 13)), normal(ts(111, 29)), normal(ts(112, 56)), d2data()],
  },
  {
    id: 'normal-end-and-nightmare-countess',
    fromLevel: 30,
    toLevel: 39,
    title: 'Normal end, Nightmare and the Countess',
    play: [
      'Clear the Arreat Summit and Baal waves, then start Nightmare; stand closer to Baal so Decrepify lands on you and not the demons.',
      'In Nightmare, make the Countess your rune stop for Spirit, Authority and Lore while you finish Summon Tainted.',
      'Kill the Countess on players 1; she is fire immune, so Blood Boil\'s physical half does the work.',
    ],
    wear: [
      'Wear Spirit in a Broad or Crystal Sword as soon as the runes exist, plus Stealth and Ancients\' Pledge or Rhyme in a Book.',
      'Keep Lightning and Fire resistance capped before Nightmare Act 4.',
    ],
    lookFor: [
      'Hel, Shael and Ral for Authority in a 3-socket light armor.',
      'Lum for Smoke and a lower resist wand.',
      'A 4-socket polearm for an Insight mercenary.',
    ],
    derived: true,
    sources: [derivedNote(), normal(ts(128, 45)), nightmare(ts(0, 15)), nightmare(ts(1, 6)), nightmare(ts(11, 29)), nightmare(ts(16, 35)), nightmare(ts(18, 21)), nightmare(ts(18, 32)), nightmare(ts(27, 7)), nightmare(ts(28, 6)), d2data()],
  },
  {
    id: 'nightmare-acts2-to5',
    fromLevel: 40,
    toLevel: 50,
    title: 'Nightmare Acts 2 to 5 and Blood Boil 20',
    play: [
      'Finish Summon Tainted, then push Blood Boil toward 20.',
      'Run Maggot Lair on players 8 once you can teleport demons past bad rooms.',
      'Keep Nightmare Act 4 on players 1 because of fire resistance and fire immunes, and use Death Mark constantly.',
    ],
    wear: [
      'Wear Spirit, Authority or Stealth, Ancients\' Pledge and a Rhyme Book.',
      'Add an Act 2 Insight mercenary if you want Meditation mana.',
    ],
    lookFor: [
      'A 4-open-socket polearm for Insight.',
      '3-socket armor and shield bases at Farah in Normal and 2-socket helms.',
      'Shael for Authority and Lum for Smoke.',
    ],
    derived: true,
    sources: [derivedNote(), nightmare(ts(16, 35)), nightmare(ts(16, 37)), nightmare(ts(17, 3)), nightmare(ts(46, 22)), nightmare(ts(67, 55)), nightmare(ts(68, 17)), nightmare(ts(87, 35)), nightmare(ts(95, 3)), hell(ts(6, 8)), d2data()],
  },
  {
    id: 'nightmare-end-and-hell-act1',
    fromLevel: 51,
    toLevel: 60,
    title: 'Nightmare end, Hell Act 1 and Demonic Mastery 20',
    play: [
      'Finish Demonic Mastery to 20 for the demons\' damage.',
      'Nightmare Frozen Tundra and Eldritch are strong catch-up farms up to the 70s.',
      'Do not enter Hell under-geared; there are far more fire immunes there.',
    ],
    wear: [
      'Wear Spirit, Lore, Authority and Ancients\' Pledge with resistance gear; Magefist found in Act 5 Hell is a strong upgrade.',
      'Cap Fire, Lightning and Cold resistance at 75% before Hell.',
    ],
    lookFor: [
      'Any +Warlock or +Fire skills item.',
      'Resistance rings, an Insight polearm and a Lore helm base.',
      'A Duriel\'s Shell for the mercenary.',
    ],
    derived: true,
    sources: [derivedNote(), nightmare(ts(95, 3)), nightmare(ts(96, 7)), nightmare(ts(107, 55)), nightmare(ts(108, 48)), hell(ts(0, 53)), hell(ts(1, 32)), hell(ts(75, 30)), d2data()],
  },
  {
    id: 'hell-acts1-to3',
    fromLevel: 61,
    toLevel: 68,
    title: 'Hell Acts 1 to 3',
    play: [
      'Run Hell on players 1 for fire immunes and turn on players 8 only in easy open stretches such as Dark Wood.',
      'Skip fire immunes or slow-roll them with Blood Boil\'s physical half.',
      'Andariel is the best early Hell target because she has -50% fire resistance; use a lower resist swap on Mephisto.',
    ],
    wear: [
      'Wear whatever caps resistances and keep FCR over 75% for your own casting.',
      'Keep an Insight mercenary or swap to a Holy Freeze mercenary before the Ancients.',
    ],
    lookFor: [
      'Levels from Eldritch in Nightmare or Hell Terror Zones.',
      'Resistance charms and a second resistance ring.',
      'A lower resist wand on weapon swap and a 3-socket shield or Book upgrade.',
    ],
    derived: true,
    sources: [derivedNote(), hell(ts(1, 22)), hell(ts(1, 30)), hell(ts(1, 41)), hell(ts(4, 26)), hell(ts(4, 38)), hell(ts(43, 51)), hell(ts(44, 47)), hell(ts(45, 48)), hell(ts(46, 54)), hell(ts(50, 30)), hell(ts(68, 43)), d2data()],
  },
  {
    id: 'hell-acts4-to5',
    fromLevel: 69,
    toLevel: 75,
    title: 'Hell Acts 4 and 5, Ancients and Baal',
    play: [
      'Clear River of Flame and Chaos Sanctuary on players 1; reset if a seal boss is immune to both physical and fire.',
      'For the Ancients, Talic is always fire immune; separate one out, avoid Stone Skin and let the Tainted carry boss damage.',
      'Use Engorge and Vitality the whole way and keep the Tainted alive through boss fights.',
    ],
    wear: [
      'Wear resistance-capped Spirit, Authority and Ancients\' Pledge with a lower resist wand on swap.',
      'Keep FCR over 75% and swap to Magefist or +Fire skills gear when it drops.',
    ],
    lookFor: [
      'Magefist and a fire sunder charm such as Crafted Flame Rift at level 75.',
      'Levels to 75 from Hell Eldritch or Terror Zones.',
      'Endgame upgrades such as Enigma, Obsession, Ars Tor\'Baalos and Wraithstep.',
    ],
    derived: true,
    sources: [derivedNote(), endgame(), hell(ts(50, 21)), hell(ts(60, 56)), hell(ts(62, 30)), hell(ts(64, 29)), hell(ts(65, 56)), hell(ts(67, 2)), hell(ts(73, 14)), hell(ts(73, 52)), hell(ts(75, 16)), d2data()],
  },
]
