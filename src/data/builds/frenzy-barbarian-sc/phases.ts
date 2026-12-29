import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.barbGuide, at)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const scNightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const scHell = (at: number): SourceRef => src(SOURCE.scHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Attack with a Scepter in each hand and start on players 8 for the early levels.',
      'Clear the Den of Evil early for the skill point and sell spare rings, amulets, charms and staves to Akara for gold.',
      'Focus elite groups for experience because single monsters give far less.',
    ],
    wear: [
      'Two white Scepters from Akara; one or two sockets let you add chipped gems.',
      'Any armor and helm that drops while you save gold for the first upgrades.',
    ],
    lookFor: [
      'Chipped damage gems or low jewels for your Scepter sockets.',
      'Strangling Gas potions, 2-socket non-magic body armor and a 2-socket helm from Charsi.',
      'Stamina potions so you do not run dry in the first areas.',
    ],
    sources: [scNormal(101), scNormal(232), scNormal(287), scNormal(570), scNormal(897), leveling(), d2data()],
  },
  {
    id: 'double-swing-and-rakanishu',
    fromLevel: 6,
    toLevel: 11,
    title: 'Double Swing and Rakanishu',
    play: [
      'Switch to Double Swing at 6 with two one-handed weapons.',
      'Throw Strangling Gas potions at elite groups before you close in.',
      'Farm Rakanishu and his stone circle, kill the Countess for runes, and fight Andariel with antidote potions.',
    ],
    wear: [
      'Two Scepters until about level 10, then gambled Morning Stars for more base damage.',
      'Shop a belt, boots and gloves with resistances from Act 1 vendors.',
    ],
    lookFor: [
      'Morning Stars from Gheed once you have about level 10 and 5,000 gold.',
      'Tal, Eth, Ith, El, Tir, Nef and Ral runes for Stealth, Malice, Steel, Nadir and a Tal flail.',
      'Attack rating, damage, life and resistance charms.',
    ],
    sources: [scNormal(372), scNormal(661), scNormal(1031), scNormal(1100), scNormal(1499), scNormal(3640), leveling(), d2data()],
  },
  {
    id: 'flails-and-radament',
    fromLevel: 12,
    toLevel: 17,
    title: 'Flails and Radament',
    play: [
      'Keep using Double Swing with the best two one-handed weapons you own.',
      'Fight Andariel and Duriel on players 1 and hire the Act 2 mercenary in Lut Gholein.',
      'Clear the Halls of the Dead for Radament and shop Fara for Flails.',
    ],
    wear: [
      'Malice in a 3-socket Flail with a Tal flail, or two Tal flails, once you reach 41 Strength and 35 Dexterity.',
      'Stealth in a 2-socket grey body armor at 17 for faster run/walk, FHR, FCR and Dexterity.',
      'Nadir or two Ral in a 2-socket helm, plus shopped resistance belt, gloves and boots.',
    ],
    lookFor: [
      '3-socket and 4-socket Flails from Fara and drops.',
      'A 2-socket body armor for Smoke later and a 2-socket helm for Nadir or Lore.',
      'Attack rating rings and charms plus Tal, Eth, Ith, Nef, Ral and Tir runes.',
    ],
    sources: [scNormal(1238), scNormal(1499), scNormal(2044), scNormal(2651), scNormal(2295), scNormal(3674), leveling(), d2data()],
  },
  {
    id: 'acts-2-to-4-normal',
    fromLevel: 18,
    toLevel: 23,
    title: 'Acts 2 to 4 Normal',
    play: [
      'Keep Battle Cry on packs and bosses once you have it and use Leap Attack for mobility.',
      'Clear the Maggot Lair, Arcane Sanctuary and Duriel, then Travincal and Mephisto on players 1.',
      'Clear the Chaos Sanctuary and Diablo with thawing potions and free Izual on the way to the Hellforge.',
      'Shop Malah in Act 5 for a teleport staff before you reach level 24.',
    ],
    wear: [
      'Malice plus a Tal flail, Stealth, and Nadir or a 2 Ral helm.',
      'Keep a 2-socket body armor for Smoke later and wear shopped resistance boots, gloves and belt.',
      'Attack rating rings and charms to help Double Swing land hits.',
    ],
    lookFor: [
      'A Staff of Teleportation with charges from Malah while you are level 23; red-backed staves need level 24.',
      'Cheap staves and chipped gems to cube and sell for gold toward the teleport staff.',
      '3-socket Flails and Sol, Amn and Tir runes for Honour and Strength later.',
    ],
    sources: [scNormal(4770), scNormal(5850), scNormal(5946), scNormal(6010), scNormal(6220), leveling(), d2data()],
  },
  {
    id: 'frenzy-unlocks',
    fromLevel: 24,
    toLevel: 30,
    title: 'Frenzy unlocks',
    play: [
      'Run Frenzy on one mouse button and Double Swing on the other: build Frenzy stacks, then spend them on Double Swing.',
      'Refresh Frenzy every 6.4 seconds so the stacks do not drop.',
      'Keep Battle Orders and Battle Cry up, and drop the gas potions from your belt.',
      'For Baal waves, chip wave two for a hit and drag wave five out of the room if it is dangerous.',
    ],
    wear: [
      'Malice plus a Tal flail, Stealth, and Nadir or a 2 Ral helm.',
      'Teleport staff on weapon swap for walls and travel.',
      'Belt, gloves and boots with fire and lightning resistance for Act 5, plus Attack Rating rings and charms.',
      'Strength in a 2-socket melee weapon on swap for crushing blow on bosses when the runes drop.',
    ],
    lookFor: [
      'Honour runes: Amn, El, Ith, Tir and Sol for 160% enhanced damage, +1 skills, deadly strike, attack rating and life steal.',
      'Myth, King\'s Grace, Strength and a 5-socket War Scepter or Knout base.',
      'Sol, Amn and Lem runes from the Nightmare Countess later.',
    ],
    sources: [scNormal(6587), scNormal(6805), scNormal(6866), scNormal(9441), scNormal(9528), scNormal(11601), guide(546), d2data()],
  },
  {
    id: 'nightmare-act1-and-countess',
    fromLevel: 31,
    toLevel: 38,
    title: 'Nightmare Act 1 and Countess',
    play: [
      'Take the Ancients at 31, kill Baal at 32, then do one more Frigid Highlands run for 33.',
      'Return to Normal Cows for Death\'s Guard and Death\'s Hand if you still need them, then enter Nightmare at 33 to 34.',
      'Farm the Nightmare Countess for runes and clear the Nightmare Den of Evil.',
    ],
    wear: [
      'Malice plus a Tal flail until your first Honour goes online, with Stealth.',
      'Lore or a 2-socket resistance helm, and Nightmare-shopped boots, gloves and belt with resistances and faster run/walk.',
    ],
    lookFor: [
      'Nightmare Countess runes for Honour, Black, Lore, Smoke, Treachery and Duress.',
      'A 5-socket War Scepter, Divine Scepter or Knout base for Honour and a 5-socket sword for Honour.',
      'Lore runes Ort and Sol and Smoke runes Nef and Lum.',
    ],
    sources: [scNormal(10455), scNormal(12189), scNormal(12280), scNightmare(177), scNightmare(2390), scNightmare(5314), scNightmare(3223), scNightmare(6156), leveling(), d2data()],
  },
  {
    id: 'nightmare-acts-2-to-5',
    fromLevel: 39,
    toLevel: 48,
    title: 'Nightmare Acts 2 to 5',
    play: [
      'Clear Nightmare Acts 2 to 5 on players 1 for bosses and use Taunt to pull packs apart.',
      'Kill the Nightmare Ancients and Baal, then level in Nightmare Terror Zones and at Eldritch.',
      'Switch to Honour maces once Strength and Dexterity meet the Knout 82/73 and Divine Scepter 103 requirements.',
    ],
    wear: [
      'First Honour in a War Scepter base as soon as a Sol drops, socketed at Larzuk.',
      'Bulwark helm for life steal and damage reduction, and Insight on the mercenary in an ethereal Partizan.',
      'Dual Sanders gloves and boots for IAS, life, FRW and attack rating, plus Death\'s Guard or Darksight Helm for Cannot Be Frozen.',
    ],
    lookFor: [
      'Sol and Io runes for Honour and Bulwark, and Lem runes for Treachery.',
      '5-socket Divine Scepter and Knout bases plus a 4-socket polearm for Insight.',
      'A 3-socket barbarian helm for Bulwark if a second Io drops.',
    ],
    sources: [scNightmare(6864), scNightmare(14641), scNightmare(14825), scNightmare(15073), scNightmare(15340), scNightmare(16824), scNightmare(17643), scNightmare(18064), scHell(192), scHell(223), d2data()],
  },
  {
    id: 'nightmare-farming-and-dual-honour',
    fromLevel: 49,
    toLevel: 60,
    title: 'Nightmare farming and dual Honour',
    play: [
      'Keep farming Nightmare Terror Zones and Eldritch rather than entering Hell early.',
      'Level to about 60 or 61 before Hell because Hell monsters are level 67 and up.',
      'Use Taunt to split dangerous packs and keep Battle Orders up for you and the mercenary.',
    ],
    wear: [
      'Dual Honour in a Knout and a Divine Scepter at level 60, with Lore +2 Battle Orders and Skin of the Vipermagi for 29 all resistances.',
      'Dual Sanders, Death\'s Guard, teleport staff on swap, and resistance, life and attack rating charms.',
      'Mercenary with Insight, Bulwark and any life armor.',
    ],
    lookFor: [
      'A second Amn, El, Ith, Tir and Sol set for the second Honour.',
      'Lum, Shael and Thul for Treachery, Ko for Hustle, Lem for Treachery and a second Io for Bulwark.',
      '5-socket scepters and Knout bases for Honour.',
    ],
    sources: [scNightmare(17533), scNightmare(17567), scNightmare(20233), scNightmare(20386), scNightmare(20484), scNightmare(20580), scNightmare(20801), scNightmare(463), endgame(), d2data()],
  },
  {
    id: 'hell-acts-1-and-2',
    fromLevel: 61,
    toLevel: 70,
    title: 'Hell Acts 1 and 2',
    play: [
      'Enter Hell at 61 on players 1, clear the Den of Evil and farm the Hell Countess for runes.',
      'Pop Lower Kurast chests, racks and skeletons on players 8 for runes and bases.',
      'Fight Andariel when she is terrorized, Taunt archers and pull packs one at a time, and use Battle Cry on bosses.',
    ],
    wear: [
      'Dual Honour in a Divine Scepter and Knout, Skin of the Vipermagi, Lore +2 Battle Orders and dual Sanders.',
      'Death\'s Guard, rare resistance rings and life, resistance and attack rating charms.',
      'Keep Strength on swap for crushing blow on bosses.',
    ],
    lookFor: [
      'Lo for Grief, Mal, Lum, Pul and Shael for Oath, Ko and Fal for Obedience, Fal and Io for Unbending Will.',
      'Um for Crescent Moon, Lem and Ko for Lawbringer, and a 5-socket Phase Blade or Berserker Axe.',
      'Elite polearms for the mercenary and a 3-socket armor for Treachery.',
    ],
    sources: [scHell(0), scHell(321), scHell(1058), scHell(1827), scHell(1958), scHell(3478), scHell(4600), scHell(6093), scHell(6614), scHell(6925), scHell(8444), endgame(), d2data()],
  },
  {
    id: 'hell-acts-3-to-5-and-farming',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 3 to 5 and farming',
    play: [
      'Clear Act 3, reset a bad Travincal pull and farm Mephisto, then clear the Chaos Sanctuary and Diablo.',
      'Push Act 5, reroll bad Ancients modifiers and pull them apart, and use Taunt to split Throne waves.',
      'Level 71 to 75 comes from farming The Pit, Stony Tombs, Chaos Sanctuary, Worldstone Keep and Terror Zones.',
    ],
    wear: [
      'Keep the Hell kit from Act 1 and 2, and swap one Honour for Strength on bosses for crushing blow.',
      'Use one point Berserk for physical immunes and carry Bone Break if you find one.',
    ],
    lookFor: [
      'Anya\'s resistance reward, the Hell Izual skill points and the Larzuk socket quest.',
      'Ko for Hustle, Lem, Shael and Thul for Treachery, and a second Io for Bulwark.',
      'Hellfire Torch and Annihilus when they are affordable.',
    ],
    derived: true,
    sources: [scHell(6624), scHell(6925), scHell(12970), scHell(12974), scHell(13244), scHell(13128), src(SOURCE.maxrollEndgame, undefined, { derived: true, note: 'Levels 71 to 75 are derived from the Maxroll farming list because the playthrough ends around level 70.' }), d2data()],
  },
]
