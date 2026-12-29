import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare1 = (at: number): SourceRef => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number): SourceRef => src(SOURCE.scNightmare2, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const ubersPrep = (at: number): SourceRef => src(SOURCE.ubersPrep, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)

const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements and throwing weapon damage values.',
  })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollEndgame, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Throw Javelins from range and switch to melee for anything that closes in.',
      'Clear the Den of Evil early for the skill point and the free Akara respec.',
      'Keep Strangling Gas potions for level 6 and sell spare drops for Javelin stacks.',
    ],
    wear: [
      'Any armor, helm and weapon that drops; Javelins are your main weapon.',
      'Buy Javelins from Akara as soon as gold allows because their throw damage is higher than early axes and knives.',
    ],
    lookFor: [
      '2-socket white body armor and 2-socket white helms from Charsi for Stealth and Nadir later.',
      'Any Javelins or Throwing Knives with damage mods, plus gold for gambles.',
      'Tomes, life potions, mana potions and gas potions on swap.',
    ],
    derived: true,
    sources: [derivedNoteSource(), guide(86), normal(355), normal(639), normal(684), normal(641), d2data()],
  },
  {
    id: 'mastery-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Throwing Mastery and the Countess',
    play: [
      'Open with Double Swing into packs while Throwing Mastery raises your damage and attack rating.',
      'Run the Countess on players 1 for Tal, Eth, Nef and Tir runes.',
      'Free Cain in Tristram and keep moving toward the Black Marsh waypoint.',
    ],
    wear: [
      'Stealth in a 2-socket body armor once Tal and Eth are in.',
      'Javelins or a good magic Throwing Axe; keep a stack of gas potions on swap.',
      'Any 2-socket helm for Nadir or Lore later.',
    ],
    lookFor: [
      'Tal, Eth, Nef and Tir runes from the Countess.',
      '2-socket white body armor and helms from Charsi and drops.',
      'Early attack rating and life rings or amulets.',
    ],
    derived: true,
    sources: [derivedNoteSource(), normal(1539), normal(1547), normal(2214), d2data()],
  },
  {
    id: 'double-throw-unlocks',
    fromLevel: 12,
    toLevel: 17,
    title: 'Double Throw unlocks',
    play: [
      'Fight at range with Double Throw and angle throws down corridors so pierce can hit a second target.',
      'Use Leap to cross walls and gaps and escape dangerous packs.',
      'Finish Act 1 and start Act 2; kill Radament for the skill point.',
    ],
    wear: [
      'Two stacks of Javelins, or a Javelin plus a Throwing Spear once you reach 65 Dexterity.',
      'Lore or Nadir in a 2-socket helm if the runes have dropped.',
      'A 2-socket body armor base for Peace or Myth.',
    ],
    lookFor: [
      'War Javelin at 25 Strength and 25 Dexterity from level 18 and Throwing Spear at 65 Dexterity.',
      'Balanced Knife at 51 Dexterity as a cheap early knife.',
      'Max damage and attack rating charms.',
      'A teleport-charge staff once you reach Ormus in Act 3.',
    ],
    derived: true,
    sources: [derivedNoteSource(), guide(151), normal(4482), rotwNormal(3116), leveling(), d2data()],
  },
  {
    id: 'acts-2-and-3-normal',
    fromLevel: 18,
    toLevel: 23,
    title: 'Acts 2 and 3 Normal',
    play: [
      'Keep Howl on the bar for tight rooms like the Maggot Lair and use it to scatter packs.',
      'Use Double Throw as your main attack and Battle Orders once it is up to raise your life pool.',
      'Push through Act 2 and Act 3 and free Izual on the way to the Hellforge.',
    ],
    wear: [
      'War Javelin or Francisca once you reach 80 Dexterity, or a magic rare throwing weapon.',
      'Sigon\'s Gage and Sigon\'s Wrap when both drop for attack speed and life steal.',
      'Boots with faster run/walk and resistances, plus mana per kill if you have it.',
    ],
    lookFor: [
      'Francisca, War Dart and Hurlbat rare or magic throwing weapons.',
      '2-socket and 3-socket body armor bases for Peace or Myth.',
      '3-socket helm bases for the ladder helm runewords.',
      'Resistance charms before Nightmare.',
    ],
    derived: true,
    sources: [derivedNoteSource(), normal(3862), rotwNormal(3116), hell2(3241), d2data()],
  },
  {
    id: 'acts-4-and-5-normal',
    fromLevel: 24,
    toLevel: 30,
    title: 'Acts 4 and 5 Normal',
    play: [
      'Stack Frenzy on a single monster before throwing so Double Throw fires faster while the buff lasts.',
      'Keep Battle Orders and Battle Command up and use Battle Cry on boss groups.',
      'Clear Act 4, kill the Ancients and Baal, and rescue Anya for the resistance scrolls.',
    ],
    wear: [
      'Sigon\'s Gage and Sigon\'s Wrap for attack speed and life steal.',
      'Peace in a 3-socket body armor if you have Shael, Thul and Amn.',
      'A 2-socket Lore helm and Blood crafted gloves from the Normal Hellforge ruby.',
    ],
    lookFor: [
      'Hurlbat, War Dart and Flying Axe rare or crafted throwing weapons.',
      'Amulets with barbarian skills and resistance charms.',
      'A 3-socket body armor base for Peace and runes for Myth or Lionheart.',
    ],
    derived: true,
    sources: [derivedNoteSource(), guide(127), hell2(3241), normal(8703), normal(10719), nightmare1(7370), d2data()],
  },
  {
    id: 'nightmare-act1',
    fromLevel: 31,
    toLevel: 40,
    title: 'Nightmare Act 1',
    play: [
      'Farm Nightmare Countess for Shael, Io, Thul, Amn and Sol runes.',
      'Throw from range, keep Battle Orders up and let the mercenary hold packs in place.',
      'Clear the Den of Evil and Radament for the skill points and keep pushing toward Andariel.',
    ],
    wear: [
      'Peace in a 3-socket body armor for the crit and Valkyrie.',
      'Lore helm, Sigon\'s pair and a rare exceptional throwing weapon.',
      'An Act 5 Frenzy mercenary or Act 2 Might mercenary with a cheap Insight or Hustle weapon.',
    ],
    lookFor: [
      'Shael, Io, Thul and Amn runes for Peace, Hearth and Bulwark.',
      'Ethereal throwing weapons once critical strike can replenish quantity.',
      'A 4-socket polearm for Insight and a 3-socket helm base for Hearth or Bulwark.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare1(64), nightmare1(334), nightmare1(1403), nightmare1(2266), nightmare1(7370), d2data()],
  },
  {
    id: 'nightmare-acts-2-to-4',
    fromLevel: 41,
    toLevel: 48,
    title: 'Nightmare Acts 2 to 4',
    play: [
      'Use Grim Ward on corpses to fear and slow packs and cut physical resistance.',
      'Use Battle Cry on Duriel, Mephisto and Diablo and keep your distance while throwing.',
      'Run Lower Kurast chests between quests for runes, charms and bases.',
    ],
    wear: [
      'Ethereal War Javelins or Harpoons once you meet the Dexterity requirements.',
      'Hearth or Bulwark helmet if the Shael and Io are in.',
      'Rare Hurlbat or War Dart if one drops.',
    ],
    lookFor: [
      'Io and Sol runes for Bulwark, Lem for Treachery and Flawless gems for Blood crafts.',
      '4-socket polearm bases for Insight and 3-socket armor bases for Duress.',
      'Elite throwing bases as they start dropping.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare2(968), nightmare2(6798), nightmare1(11330), nightmare2(1243), d2data()],
  },
  {
    id: 'nightmare-acts-4-and-5',
    fromLevel: 49,
    toLevel: 58,
    title: 'Nightmare Acts 4 and 5',
    play: [
      'Farm Nightmare Baal waves, Eldritch and Pindleskin for levels and gear.',
      'Keep Battle Orders and Battle Command up and use Grim Ward on dangerous packs.',
      'Kill the Ancients and Baal to open Hell.',
    ],
    wear: [
      'Lore, Peace, Sigon\'s pair and rare exceptional throwing weapons.',
      'Duress on the mercenary if Um dropped, plus Insight in a Bill for mana.',
      'Treachery as soon as a Lem drops.',
    ],
    lookFor: [
      'Elite throwing bases: Winged Axe 96 Strength and 122 Dexterity, Winged Knife 45 Strength and 142 Dexterity, Flying Axe 88 Strength and 108 Dexterity, Balrog Spear 127 Strength and 95 Dexterity.',
      'Shael for socketing and barbarian helms with Battle Orders or Increased Speed staff mods.',
      'Lacerator, Deathbit, The Scalper, Demon\'s Arch and Gimmershred as they drop.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare2(2300), nightmare2(2044), hell2(3305), rotwHell(14905), d2data()],
  },
  {
    id: 'hell-acts-1-to-5',
    fromLevel: 59,
    toLevel: 70,
    title: 'Hell Acts 1 to 5',
    play: [
      'Enter Hell at 65 or higher if you can and farm Hell Countess and Pindleskin for runes and keys.',
      'Use Lacerator\'s Amplify Damage, Atma\'s Scarab, Grim Ward or Bone Break for physical immunes.',
      'Keep Throwing Mastery and Double Throw maxed and start raising Double Swing as the damage synergy.',
    ],
    wear: [
      'Two high enhanced damage rare or crafted throwing weapons, or Lacerator and Warshrike as they drop.',
      'Lore, Peace, Sigon\'s pair, a magic find ring and a rare attack rating ring.',
      'Duress and Insight on the mercenary; keep a teleport staff on swap.',
    ],
    lookFor: [
      'Lacerator at 68 and other elite uniques: Demon\'s Arch, Gargoyle\'s Bite and Gimmershred.',
      'Blood crafted throwing axes on Hurlbat or Winged Axe bases.',
      'Imbue targets such as a white Harpoon or Winged Axe.',
      'Warshrike at 75 and the runes for Treachery and Hearth.',
    ],
    derived: true,
    sources: [derivedNoteSource(), hell1(208), hell2(3201), hell2(3218), hell1(1352), nightmare1(7824), d2data()],
  },
  {
    id: 'hell-farming-and-keys',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell farming and keys',
    play: [
      'Finish Hell if you have not already, then farm Hell Countess, Summoner and Nihlathak for keys.',
      'Run Eldritch for levels and use Lower Kurast or Travincal for runes and charms.',
      'Keep your two remaining respecs banked; use a Howl respec only if you plan to farm Nihlathak.',
    ],
    wear: [
      'Aim for the endgame list as pieces appear: ethereal Lacerator or Warshrike, Arreat\'s Face, Fortitude or Treachery, Laying of Hands, Razortail and Gore Rider.',
      'Keep a teleport staff or Harmony on swap and cover Cannot Be Frozen with Hearth or Raven Frost.',
    ],
    lookFor: [
      'Lacerator, Warshrike, Gore Rider, Razortail, Highlord\'s Wrath, Raven Frost and Atma\'s Scarab.',
      'Bone Break at level 75 for physical immunes.',
      'Runes for Treachery, Hearth, Fortitude and Enigma, plus key sets for Ubers.',
    ],
    derived: true,
    sources: [derivedNoteSource(), hell2(16160), ubersPrep(228), ubersPrep(3837), ubersPrep(10173), ubersPrep(12223), endgame(), d2data()],
  },
]
