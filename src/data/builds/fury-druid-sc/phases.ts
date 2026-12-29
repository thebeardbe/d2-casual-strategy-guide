import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollFury)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.furyGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const scNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const scEndgame = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scEndgame, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))
const derivedNote = (): SourceRef =>
  src(SOURCE.maxrollFury, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'two-handers-act1',
    fromLevel: 1,
    toLevel: 11,
    title: 'Normal Act 1 with two-handers',
    play: [
      'Shift into Werewolf and attack with a two-handed weapon.',
      'Drop the starting shield; blocking is slow and unnecessary early on.',
      'Kill boss packs for the 500% experience bonus.',
      'Farm Rakanishu and the Stony Field if you feel weak; over-levelling helps chance to hit.',
    ],
    wear: [
      'Any two-handed axe gets the fast Druid frames; two-handed swords and spears do not.',
      'Wear Twitchthroe at 16 when it drops; it gives 20 IAS, 20 FHR, 10 Strength and 10 Dexterity.',
      'Use any armor, helm and boots you find.',
    ],
    lookFor: [
      'A 2-socket two-handed axe for Steel (Tir El) or a 3-socket one for Malice (Ith El Eth), both valued for Open Wounds.',
      'A chipped emerald in the weapon for poison early.',
      '3 Tal runes in a bow for a poison swap.',
      '2-socket white body armor and helms for Stealth and Lore later.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(6, 5),
      normal(15, 31),
      normal(15, 44),
      normal(16, 43),
      rotwNormal(18, 56),
      rotwNormal(21, 46),
      guide(4, 3),
      d2data(),
    ],
  },
  {
    id: 'feral-rage-stealth-countess',
    fromLevel: 12,
    toLevel: 17,
    title: 'Feral Rage, Stealth and the Countess',
    play: [
      'Use Feral Rage as the levelling attack from 12: hit a pack to build the red ball, then keep swinging.',
      'Refresh Feral Rage at least every 20 seconds.',
      'Run the Countess on players 1 for her rune drops.',
    ],
    wear: [
      'Make Stealth at 17 in any 2-socket white body armor with Tal and Eth.',
      'Wear Sigon\'s Sabot or Cow King\'s Hoofs if they drop.',
      'Keep resist charms and a bigger belt if you find them.',
    ],
    lookFor: [
      'Tal, Eth, Tir, El, Ith, Nef and Ral runes for Steel, Malice, Stealth and Lore.',
      'A second 2-socket axe base for Steel and a 3-socket base for Malice.',
      '2-socket body armor from Charsi or Gheed.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      guide(5, 40),
      rotwNormal(47, 24),
      rotwNormal(49, 15),
      d2data(),
    ],
  },
  {
    id: 'rabies-act2-act3-shopping',
    fromLevel: 18,
    toLevel: 25,
    title: 'Normal Acts 2 and 3, Rabies and teleport shopping',
    play: [
      'Rabies is the Fury prerequisite at 30 and adds poison damage on packs.',
      'Keep Feral Rage up as the main melee attack while you clear Act 2 and Act 3.',
      'Recast Oak Sage and Heart of Wolverine when they die.',
      'Shop Ormus just before level 24 for a red-backed teleport staff.',
    ],
    wear: [
      'Make Lore in a 2-socket helm or pelt if a Sol drops; otherwise use a 2-socket helm with resist runes.',
      'Wear Sigon\'s Sabot and a belt with life or resistances.',
      'Put the teleport staff on weapon swap at level 24.',
    ],
    lookFor: [
      'A Battle Staff of Teleportation from Ormus; enter town through a portal to reset his stock.',
      'A 3-socket maul base for Black later.',
      'The Horadric Cube in Act 2 and the Staff of Kings in Act 2.',
      '2-socket armor bases and resist charms for Act 3 and Act 4.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      guide(4, 3),
      rotwNormal(126, 50),
      normal(74, 20),
      endgame(),
      d2data(),
    ],
  },
  {
    id: 'normal-act4-act5-fury',
    fromLevel: 26,
    toLevel: 31,
    title: 'Acts 4 and 5 Normal with Fury online',
    play: [
      'Fury unlocks at 30 and becomes your payoff: use it for massive physical damage.',
      'Keep hitting with Feral Rage between Fury bursts to hold the red ball.',
      'Clear boss groups with Feral Rage plus your mercenary before moving on.',
      'Complete the Act 5 quest chain in order.',
    ],
    wear: [
      'Bonesnap (69 Strength) or Steeldriver (99 Strength) as the first big two-hander.',
      'Twitchthroe if it dropped and Death\'s Hand plus Death\'s Guard the moment both drop.',
      'Wear the best life and resistance gear you have.',
    ],
    lookFor: [
      'Save Larzuk\'s socket reward for the base you actually want.',
      'Talk to Anya at level 30 or later so the rare item can roll skills.',
      'Use the Charsi imbue on a white Druid pelt for a chance at +Druid or Shape Shifting skills.',
      'Watch two-handed drops for the Nightmare plan: Bill, Partizan and 3-socket mauls.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      normal(20, 1),
      rotwNormal(41, 52),
      normal(42, 57),
      normal(154, 52),
      d2data(),
    ],
  },
  {
    id: 'normal-farm-cow-king-nightmare-entry',
    fromLevel: 32,
    toLevel: 39,
    title: 'Normal farm, the Cow King and Nightmare entry',
    play: [
      'Farm Death\'s Hand and Death\'s Guard from the Cow King in Normal on players 1.',
      'Use the two-piece Death\'s set for 30 IAS, Cannot Be Frozen and 15 all resistances.',
      'Enter Nightmare around 36; farm a few levels first if it feels rough.',
    ],
    wear: [
      'Wear Death\'s Hand plus Death\'s Guard, Twitchthroe or Stealth, Sigon\'s Sabot and a resist helm.',
      'Keep Feral Rage spinning and refresh it every 20 seconds.',
      'Keep lore, life and resist gear until Nightmare drops arrive.',
    ],
    lookFor: [
      'Death\'s Hand (1 in 53) and Death\'s Guard (1 in 696) from the Cow King on players 1.',
      'A 4-socket Partizan from Normal cows for the mercenary Insight; Larzuk gives it 4 sockets.',
      'Runes for Black and Smoke.',
      'Your Normal Larzuk and Charsi quests if you have not used them yet.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      scNightmare(72, 18),
      scNightmare(74, 6),
      scNightmare(74, 21),
      rotwNormal(68, 13),
      scNightmare(154, 52),
      scEndgame(0, 36),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act1-act2-gear',
    fromLevel: 40,
    toLevel: 47,
    title: 'Nightmare Acts 1 and 2, Headstriker, Black and Insight',
    play: [
      'Clear Nightmare Act 1 slower and farm levels if it feels rough; the Nightmare Countess and Lower Kurast cover runes.',
      'Run the Nightmare Countess for Tal, Thul, Ort, Amn, Sol, Lem, Ko, Fal and Io runes.',
      'Hire an Act 2 mercenary with Might and give him Insight.',
      'Keep Feral Rage up and use Fury on packs and bosses.',
    ],
    wear: [
      'Make Black in a 3-socket maul for 40% crushing blow and 15 IAS.',
      'Make Insight in a 4-socket polearm for the Act 2 mercenary.',
      'Make Smoke in a 2-socket armor for 50 all resistances if resists are the problem.',
    ],
    lookFor: [
      'Headstriker (Battle Sword 92 Strength / 43 Dexterity, level 39) as the Nightmare weapon.',
      'A 3-socket maul for Black and a 3-socket axe base; Bearded Axe at 92 Strength is the sweet spot.',
      'Nightmare Countess runes for Treachery, Duress, Smoke and Hustle.',
      'A 3-socket helm or pelt for RotW helm runewords later.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      scEndgame(0, 36),
      rotwNormal(34, 33),
      hell(10, 6),
      hell(136, 52),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act2-act3-crescent-moon',
    fromLevel: 48,
    toLevel: 55,
    title: 'Nightmare Acts 2 and 3, the Forge and Crescent Moon',
    play: [
      'Aim for the 6.5 frame breakpoint with 70 total IAS on a Headstriker before you switch weapons.',
      'Build Crescent Moon in a 3-socket axe; Ignore Target\'s Defense removes the attack rating tax on regular monsters.',
      'Plan the Hell Forge rune before you use it: Um opens Crescent Moon or Duress, Lem opens Treachery, Ko opens Hustle, Lum opens Smoke and Fal opens Obedience.',
      'Run Lower Kurast on players 8 for runes and 3-socket bases.',
    ],
    wear: [
      'Crescent Moon (Shael Um Tir) in a 3-socket axe, sword or polearm.',
      'Use Twitchthroe or Smoke and dual Death\'s pieces while you learn the weapon.',
      'Keep an Insight mercenary in a 4-socket polearm.',
    ],
    lookFor: [
      'A 3-socket Bearded Axe (92 Strength, level 25) or Tabar (101 Strength) for Crescent Moon.',
      'A 3-socket armor for Duress (40 FHR, crushing blow, open wounds, 15 all res and 45 cold res).',
      'Um, Lem, Ko, Lum and Fal runes from the Forge and Nightmare Countess.',
      'Jalal\'s Mane, a resist pelt with +Shape Shifting and Gore Rider.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      hell(74, 36),
      hell(76, 21),
      hell(136, 52),
      hell(137, 27),
      hell(137, 50),
      hell(141, 53),
      hell(85, 48),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act4-act5-hell-prep',
    fromLevel: 56,
    toLevel: 63,
    title: 'Nightmare Acts 4 and 5 and Hell preparation',
    play: [
      'Finish Nightmare around 60 to 63 and fix the two Hell problems: resistances and Cannot Be Frozen.',
      'Craft a Coral ring or Prismatic amulet if your resistances are short.',
      'Run Oak Sage as the tanky Hell option if you want more life instead of Heart of Wolverine.',
      'Keep Death\'s set on if you still wear both pieces; it covers Cannot Be Frozen.',
    ],
    wear: [
      'Crescent Moon, Twitchthroe or Smoke, dual Death\'s or a resist belt, Sigon\'s Sabot and Insight on the mercenary.',
      'Use resist rings, amulets and charms to cap cold, fire and lightning before Hell.',
      'Keep Treachery and Duress ready as body armor upgrades.',
    ],
    lookFor: [
      'Elemental resist rings and amulets (Prismatic, Coral, amber).',
      'A Lem for Treachery, Hel runes to clear sockets and 3-socket helms for RotW runewords (Temper, Ground, Cure, Hearth, Bulwark).',
      'Jalal\'s Mane, Gore Rider, Guillaume\'s Face and Highlord\'s Wrath.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      scEndgame(9, 48),
      scEndgame(10, 33),
      scEndgame(11, 19),
      scEndgame(37, 27),
      scEndgame(168, 52),
      rotwHell(115, 3),
      d2data(),
    ],
  },
  {
    id: 'hell-act1-act2',
    fromLevel: 64,
    toLevel: 70,
    title: 'Hell Acts 1 and 2',
    play: [
      'Pick targets the build can kill; skip physical immunes unless your mercenary has Decrepify or you carry Bone Break.',
      'Watch the level versus monster level half of the hit formula and over-level in Acts 1 and 2 if Hell feels bad.',
      'Farm Hell Countess, The Pit, Andariel and Stony Tomb on players 1 as starter stops.',
      'Keep Oak Sage and Heart of Wolverine up and recast them when they die.',
    ],
    wear: [
      'Treachery (Shael Thul Lem) for 45 IAS and the Fade proc once a Lem arrives; Smoke until then.',
      'Jalal\'s Mane at 42 (65 Strength) is the helmet target.',
      'Wear Crescent Moon or a Ribcracker, Treachery or Duress and a resist ring.',
    ],
    lookFor: [
      'Jalal\'s Mane, a resist pelt with +Shape Shifting, Raven Frost and Highlord\'s Wrath.',
      'Gore Rider (125 Strength), Guillaume\'s Face (115 Strength), Lem and Ko runes.',
      'Bone Break for physical immunes and 5-socket polearms for Obedience.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      rotwNormal(33, 39),
      scEndgame(12, 17),
      rotwHell(115, 3),
      rotwHell(151, 37),
      d2data(),
    ],
  },
  {
    id: 'hell-act3-act5-endgame-kit',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 3 to 5 and the endgame kit',
    play: [
      'Run Lower Kurast for runes and 3-socket bases, then finish Hell Act 5 and Baal.',
      'Use the optional tanky switch to Oak Sage over Heart of Wolverine if you want more life.',
      'Recast Heart of Wolverine and Summon Grizzly whenever they die.',
      'Refresh the Metamorphosis Mark of the Bear with one Maul hit every 3 minutes once you wear it.',
    ],
    wear: [
      'Crescent Moon or a Ribcracker, Treachery or Duress, Jalal\'s Mane, Gore Rider, Highlord\'s Wrath, String of Ears or Verdungo\'s and Laying of Hands.',
      'Keep a teleport staff and a Lawbringer or Harmony swap for utility.',
      'Wear a Life Tap wand or Demon Limb on swap if you plan Ubers.',
    ],
    lookFor: [
      'Metamorphosis runes (Io, Cham, Fal) for a 3-socket pelt and Fortitude runes (El, Sol, Dol, Lo).',
      'The Reaper\'s Toll for the mercenary (Thresher 152 Strength / 118 Dexterity, level 75).',
      'An Archon Staff for Eternity (34 Strength, 5 sockets) or Breath of the Dying.',
      'Bone Break and the Ubers kit: Dracul\'s Grasp, Thundergod\'s Vigor, Demon Limb and a Life Tap wand.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      rotwHell(151, 37),
      rotwHell(168, 41),
      rotwHell(172, 36),
      scEndgame(9, 48),
      guide(15, 26),
      d2data(),
    ],
  },
]
