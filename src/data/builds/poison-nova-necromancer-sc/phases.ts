import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const lam = (): SourceRef => src(SOURCE.purediabloLam)
const d2data = (): SourceRef => src(SOURCE.d2data)

const boundary = (): SourceRef => src(SOURCE.mrLeveling, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1 Normal',
    play: [
      'Kill with the starting wand and Teeth; Teeth fires one projectile at one target and does not shotgun.',
      'Clear the Den of Evil for the reward and Akara\'s free respec.',
      'Run players 8 in the Blood Moor and pop the super chest again for gold and chipped gems.',
      'Switch to players 1 for the Den itself and collect Strangling Gas Potions for levels 6 to 10.',
    ],
    wear: [
      'Use whatever armor drops and a fast dagger or wand.',
      'Carry Tomes and life, mana and stamina potions.',
    ],
    lookFor: [
      'Chipped gems, a fast dagger base and gold for gambling a rare dagger. Attack speed matters because the poison comes from the skill.',
      '2-socket gray body armor for Stealth and a 2-socket gray helm for Lore later.',
    ],
    derived: true,
    sources: [boundary(), leveling(), normal(ms(3, 44)), normal(ms(6, 37)), normal(ms(8, 4)), normal(ms(11, 44)), normal(ms(11, 38)), normal(ms(12, 20)), normal(ms(18, 42))],
  },
  {
    id: 'poison-dagger-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Poison Dagger and the Countess',
    play: [
      'Poison Dagger carries single targets once it unlocks; drop to players 1 until its ranks climb.',
      'Farm Rakanishu and elite packs on players 8 for fast early experience.',
      'Farm the Countess for Tal and Eth plus extra Ral and Ort runes.',
    ],
    wear: [
      'Poison Dagger with a fast dagger and a chipped gem helm or any resistance gear.',
      'Bank Tal and Eth for Stealth at level 17.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Ort for Stealth, Ancient\'s Pledge, Lore and the teleport staff repair trick; Ort plus a chipped gem repairs charges for about 76,000 gold.',
      '2-socket gray armor and 3-socket kite shield bases.',
    ],
    derived: true,
    sources: [boundary(), normal(ms(8, 40)), normal(ms(21, 3)), normal(ms(22, 2)), normal(hms(4, 6, 14)), d2data()],
  },
  {
    id: 'andariel-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Andariel and Stealth',
    play: [
      'Use Clay Golem and Iron Maiden on bosses and keep re-summoning the golem next to them; Iron Maiden plus Clay Golem can take any Normal boss.',
      'Corpse Explosion unlocks at 17 for corpse clearing and the Poison Explosion prerequisite.',
      'Pick up resistance gear from vendors as you reach the desert.',
    ],
    wear: [
      'Stealth in a 2-socket gray body armor as soon as Tal and Eth land at level 17.',
      'Resistance gloves, boots and belt from shops; belts, boots and gloves are the best things to shop.',
    ],
    lookFor: [
      'A 25 Strength belt for 12 potions.',
      'Tal runes to socket into a dagger for flat poison damage.',
      'A 4-socket polearm for Insight later.',
    ],
    derived: true,
    sources: [boundary(), normal(hms(1, 0, 6)), normal(hms(1, 1, 24)), normal(ms(40, 22)), normal(hms(1, 9, 11)), normal(hms(1, 19, 8)), normal(hms(1, 19, 24)), normal(hms(1, 31, 3)), normal(ms(11, 38))],
  },
  {
    id: 'act2-normal-and-poison-explosion',
    fromLevel: 18,
    toLevel: 23,
    title: 'Act 2 Normal and Poison Explosion',
    play: [
      'Poison Explosion comes online at 18 and does the heavy lifting in packs.',
      'Drag groups together and let poison and explosion chains clear them.',
      'Kill Radament in the Sewers for the reward.',
      'Shop an Act 3 teleport staff from level 20 and sell spare magic wands for gold.',
    ],
    wear: [
      'Poison Explosion, Stealth, and a 3-socket kite shield base ready for Ancient\'s Pledge.',
      'Keep life, mana and stamina potions stocked.',
    ],
    lookFor: [
      'A 3-open-socket Kite Shield (47 Strength) from the Act 2 shield vendor; Kite Shield avoids the Large Shield movement penalty.',
      'A Horadric Cube and chipped gems for wand rerolls.',
      'Sol runes for Lore.',
    ],
    derived: true,
    sources: [boundary(), normal(hms(1, 46, 35)), normal(hms(2, 5, 0)), normal(hms(2, 11, 6)), normal(hms(2, 28, 2)), normal(hms(2, 24, 5)), normal(hms(4, 14, 22)), leveling(), d2data()],
  },
  {
    id: 'act3-and-act4-normal',
    fromLevel: 24,
    toLevel: 30,
    title: 'Act 3 and Act 4 Normal',
    play: [
      'Shop Ormus for a teleport staff: only look at red, level 24 staves, buy a 16,000 to 65,000 gold one and reset the vendor by leaving and re-entering.',
      'Pick up Lam Esen\'s Tome in the Ruined Temple in Kurast Bazaar for the quest stat reward.',
      'Kill Izual before Diablo for his reward and save Anya in Act 5 for +10 all resistances.',
      'Farm Normal Cows to 30 or 31 for experience, bases and gold.',
    ],
    wear: [
      'Teleport staff on weapon swap at 24; it is the build\'s only escape tool because Lower Resist leaves no crowd control.',
      'Stealth and Ancient\'s Pledge as soon as Ral, Ort and Tal are in hand.',
    ],
    lookFor: [
      'A 4-socket Crystal Sword, Broad Sword or Long Sword for Spirit; any of them from Normal Cows gets 4 sockets from Larzuk.',
      'Ral, Ort, Tal, Sol and Amn runes.',
    ],
    derived: true,
    sources: [boundary(), normal(hms(2, 24, 5)), normal(hms(2, 28, 50)), lam(), normal(ms(6, 55)), normal(hms(3, 20, 3)), normal(hms(3, 50, 59)), normal(hms(3, 51, 15)), normal(hms(3, 53, 3)), guide(ms(4, 8)), d2data()],
  },
  {
    id: 'end-of-normal-and-respec',
    fromLevel: 31,
    toLevel: 37,
    title: 'End of Normal and Nightmare Act 1',
    play: [
      'Use Akara\'s free respec at 31 to bring Lower Resist online alongside Poison Nova.',
      'In Nightmare Act 1, drop to players 1 for the Countess and farm Tal, Thul, Ort, Amn, Sol, Ral and Tir.',
      'Build and wear Spirit and Lore as soon as the runes land; Spirit beats White for this build.',
    ],
    wear: [
      'Spirit sword in a Crystal Sword (43 Strength), Broad Sword (48 Strength) or Long Sword (55 Strength and 39 Dexterity).',
      'Lore, Stealth and Ancient\'s Pledge, with Insight on the mercenary and Bulwark once Shael, Io and Sol are ready.',
    ],
    lookFor: [
      'A 4-socket Bill (95 Strength) or other 4-socket polearm for Insight.',
      'A 2-socket gray necromancer head for Rhyme.',
      'Ort and Sol for Lore, plus Tal, Thul, Ort and Amn for Spirit.',
    ],
    derived: true,
    sources: [boundary(), normal(hms(4, 12, 4)), nightmare(ms(0, 51)), nightmare(ms(14, 3)), nightmare(ms(14, 26)), nightmare(ms(14, 37)), nightmare(ms(14, 53)), guide(ms(15, 56)), d2data()],
  },
  {
    id: 'nightmare-act2-and-might',
    fromLevel: 38,
    toLevel: 49,
    title: 'Nightmare Act 2 and Might mercenary',
    play: [
      'Curse every pack with Lower Resist and keep Poison Nova up; the first levels give -31% then -37%, then +skills do the work.',
      'Hire the Act 2 Nightmare Might mercenary from Greiz and give him Insight.',
      'Drag large groups together before casting and skip poison-resistant packs and undead zombies.',
      'Ignore golem damage; the golem is only a blocker and you do not invest in summons.',
    ],
    wear: [
      'Spirit sword, Lore, Stealth or resistance gear, and Ancient\'s Pledge.',
      '78% faster cast rate in the Nightmare setup from Spirit, Stealth, a 10% FCR amulet and an FCR ring.',
    ],
    lookFor: [
      'Homunculus (Heirophant Trophy 58 Strength, level 42) and Trang-Oul\'s Claws (Heavy Bracers 58 Strength, level 45).',
      'FCR rings and amulets with resistances.',
      'A 2-socket necromancer head with +skills for Rhyme or Splendor.',
    ],
    derived: true,
    sources: [boundary(), guide(ms(12, 27)), nightmare(ms(2, 12)), nightmare(ms(11, 1)), nightmare(ms(18, 51)), nightmare(ms(8, 6)), nightmare(ms(39, 20)), nightmare(hms(2, 29, 28)), d2data()],
  },
  {
    id: 'nightmare-act5-to-hell',
    fromLevel: 50,
    toLevel: 59,
    title: 'Nightmare Act 5 and Hell prep',
    play: [
      'Level to at least 60 in Nightmare before Hell; the playthrough entered Hell at 53 and called it under-levelled.',
      'Farm Nightmare Cows, shop Elzix for resistance gear and run Rocky Waste on players 8.',
      'Bosses are the weak spot, so use a lower player count and teleport charges.',
    ],
    wear: [
      'Keep fire, cold and lightning positive into Hell; the playthrough had Spirit, Lore, Ancient\'s Pledge, Stealth, 28 fire and 25 poison resistance gloves, an FCR ring and 30 FRW boots with 14 cold resistance.',
      'Cap fire, cold and lightning at 75 before Hell if you can.',
    ],
    lookFor: [
      'Resistance charms from Nightmare Cows or Flayer Jungle.',
      'An Amn from 3 Tal runes plus a chipped topaz, and Io for Bulwark.',
      'A 4-socket Bill or Partizan for Insight, or Trang-Oul\'s Wing or Homunculus at 50 to 58 Strength.',
    ],
    derived: true,
    sources: [boundary(), nightmare(hms(2, 29, 16)), nightmare(hms(2, 30, 0)), nightmare(ms(45, 18)), nightmare(ms(46, 7)), hell(ms(3, 16)), hell(ms(5, 31)), hell(ms(29, 39)), hell(ms(1, 44)), hell(ms(50, 38)), d2data()],
  },
  {
    id: 'hell-act1-to-act3',
    fromLevel: 60,
    toLevel: 67,
    title: 'Hell Act 1 to Act 3',
    play: [
      'Use Corpse Explosion for packs and for Andariel; poison alone is slow on her.',
      'Farm Lower Kurast on players 8 for runes and super chests; Mal and Ohm drop here.',
      'Skip poison-immune packs or drag them to corpses for Corpse Explosion.',
    ],
    wear: [
      'Spirit sword, Lore, Ancient\'s Pledge, Stealth and shopped resistance rares.',
      'Keep a teleport staff on swap because crowd control is weak.',
    ],
    lookFor: [
      'An Ohm and Mal for Call to Arms or Bramble; Bramble wants Ral, Ohm, Sur and Eth.',
      '5/5 poison facets and FCR rings with resistances.',
      'A 4-socket Monarch only if you plan to reach 156 Strength.',
    ],
    derived: true,
    sources: [boundary(), hell(ms(29, 50)), hell(hms(1, 3, 26)), hell(hms(1, 9, 8)), hell(hms(1, 9, 37)), hell(ms(8, 9)), hell(ms(24, 26)), hell(ms(4, 20)), d2data()],
  },
  {
    id: 'hell-act4-and-act5',
    fromLevel: 68,
    toLevel: 75,
    title: 'Hell Act 4 and Act 5',
    play: [
      'Level at Eldritch next to the Frigid waypoint, in the Flayer Jungle and in the Chaos Sanctuary.',
      'In Act 5 waves, drag poison immunes out or use Amplify Damage plus the mercenary, then Corpse Explosion.',
      'Bosses stay slow; the build is a poor boss killer and an Act 3 lightning mercenary for Static Field is an option.',
    ],
    wear: [
      'Spirit sword, Lore, Ancient\'s Pledge, Stealth and shopped resistance rares.',
      'Keep the teleport staff on swap for crowd control.',
    ],
    lookFor: [
      'Upgrades from the closeout list: Spirit shield, Trang-Oul\'s Claws, three-piece Trang-Oul\'s, a +3 Poison and Bone amulet, Harlequin Crest, Enigma and Death\'s Web.',
      'A 4-socket Monarch only if you commit 156 Strength.',
      'Death\'s Web (Unearthed Wand 25 Strength, level 64) is the build definer with -40 to -50% enemy poison resistance.',
    ],
    derived: true,
    sources: [boundary(), hell(hms(1, 44, 31)), hell(hms(1, 24, 20)), hell(hms(1, 44, 31)), hell(hms(2, 12, 15)), hell(ms(0, 33)), hell(ms(50, 22)), hell(hms(2, 36, 44)), hell(hms(2, 36, 6)), hell(hms(2, 37, 14)), guide(ms(7, 33)), d2data()],
  },
]
