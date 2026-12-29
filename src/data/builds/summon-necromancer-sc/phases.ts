import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.mlHcNormal, at)
const hcHell = (at: number): SourceRef => src(SOURCE.mlHcHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const summoner = (): SourceRef => src(SOURCE.mrSummoner)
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
      'Summon skeletons from the first corpse and let them and your starting wand do the work.',
      'Clear the Den of Evil for the skill point and the free Akara respec.',
      'Kill elite packs only while leveling; single monsters give far less experience.',
      'Pick up every chipped gem and stash it, and sell rings, amulets and charms for gold.',
    ],
    wear: [
      'Use the starting Raise Skeleton wand and whatever armor drops.',
      'Carry Tomes and life, mana and stamina potions.',
    ],
    lookFor: [
      'A wand or head with +Raise Skeleton; Preserved Head needs 12 Strength and level 3, Zombie Head 14 Strength and level 6.',
      '2-socket gray body armor and a 2-socket gray helm for Stealth and Lore later.',
    ],
    derived: true,
    sources: [boundary(), leveling(), normal(hms(1, 38, 16)), d2data()],
  },
  {
    id: 'clay-golem-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Clay Golem and the Countess',
    play: [
      'Put Clay Golem down as a blocker next to dangerous monsters and bosses.',
      'Curse packs with Amplify Damage as soon as it is available; it doubles physical damage for skeletons and the mercenary.',
      'Farm Rakinishu for early levels; he is a tight loop for several quick levels.',
      'Drop to players 1 before the Countess kill and farm her for Tal and Eth, plus extra Ral and Tir.',
    ],
    wear: [
      'Keep Clay Golem out and wear any armor and helm you find.',
      'Bank Tal and Eth for Stealth at level 17.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir from the Countess.',
      '2-socket gray body armor and 2-socket gray helms at Charsi each run.',
      'Chipped gems for the stash.',
    ],
    derived: true,
    sources: [
      boundary(),
      guide(145),
      normal(1693),
      normal(391),
      normal(872),
      normal(1758),
      leveling(),
    ],
  },
  {
    id: 'andariel-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Andariel and Stealth',
    play: [
      'Hire the Act 1 fire mercenary at level 12 and give them a 3-socket bow with rubies for Exploding Arrow.',
      'Keep summoning skeletons from every pack and let the army clear.',
      'On Normal bosses, curse with Iron Maiden and re-summon Clay Golem next to them, or use an Iron Maiden wand instead.',
      'Equip Stealth as soon as you reach level 17.',
    ],
    wear: [
      'Stealth in a 2-socket gray body armor once Tal and Eth are ready.',
      'A +Raise Skeleton wand and head; a chipped gem helm is fine.',
    ],
    lookFor: [
      'A 3-socket bow for the fire mercenary.',
      'A 2-socket white or gray helm for Lore later.',
      'Chipped gems and early resistance or life gear.',
    ],
    derived: true,
    sources: [
      boundary(),
      guide(153),
      normal(305),
      normal(2017),
      normal(2047),
      normal(5797),
      normal(2729),
      normal(2601),
      d2data(),
    ],
  },
  {
    id: 'act2-normal-and-cube',
    fromLevel: 18,
    toLevel: 23,
    title: 'Act 2 Normal and the Cube',
    play: [
      'Kill Radament in the Sewers for the skill point and unlock the Lost City waypoint.',
      'Pick up the Horadric Cube and reroll magic wands: buy a wand for 750 gold or less in Act 1, cube it with 3 chipped gems, and keep it if it rolls +skills.',
      'Save 3 Tal runes and one chipped topaz for an Amn rune for Spirit.',
      'Shop Farah for a belt and a 3-socket Kite Shield for Ancient\'s Pledge, and shop Drognan for a white Bone Wand with +Bone Spear and 0 or 2 sockets.',
      'Kill Duriel with Clay Golem and Iron Maiden.',
    ],
    wear: [
      'Ancient\'s Pledge once Ral, Ort and Tal are in hand and your Strength meets the shield base; Large Shield needs 34 Strength and Kite Shield 47.',
      'Stealth and a belt.',
    ],
    lookFor: [
      'A 3-socket Kite Shield or Large Shield from Farah.',
      'A 4-socket polearm for Insight later.',
      'Heads with +Raise Skeleton or +Corpse Explosion, plus chipped gems.',
    ],
    derived: true,
    sources: [
      boundary(),
      leveling(),
      normal(5896),
      normal(5900),
      normal(5966),
      normal(3242),
      normal(5797),
      d2data(),
    ],
  },
  {
    id: 'act3-and-act4-normal',
    fromLevel: 24,
    toLevel: 29,
    title: 'Act 3 and Act 4 Normal',
    play: [
      'Shop Ormus in Act 3 for a Staff of Teleportation; put it on swap when you can equip it at level 24 and use it to gather your army.',
      'Pick up Lam Esen\'s Tome in the Ruined Temple in Kurast Bazaar for 5 stat points; the temple faces bottom-left.',
      'Kill Izual in Act 4 for 2 skill points before Diablo.',
      'In Act 5, save the barbarians for Ral, Ort and Tal and use Larzuk\'s socket quest on your white Bone Wand base.',
    ],
    wear: [
      'Teleport staff on weapon swap.',
      'Ancient\'s Pledge and Lore as soon as Ort and Sol drop at level 27.',
    ],
    lookFor: [
      'An Iron Maiden wand as an option for Normal bosses.',
      'Ral, Ort and Tal for Ancient\'s Pledge, plus Ort and Sol for Lore.',
      'Heads and amulets with +skills.',
    ],
    derived: true,
    sources: [
      boundary(),
      leveling(),
      normal(2841),
      normal(6001),
      normal(6075),
      normal(7625),
      lam(),
      normal(8351),
      d2data(),
    ],
  },
  {
    id: 'end-of-normal',
    fromLevel: 30,
    toLevel: 37,
    title: 'End of Normal and Nightmare Act 1',
    play: [
      'Keep summoning from Act 5 corpses, then finish the Ancients and Baal to unlock Nightmare.',
      'In Nightmare Act 1, drop to players 1 for the Countess and farm Tal, Thul, Ort and Amn for Spirit plus Ort, Sol and Ral, Tir, Tal, Sol for Lore and Insight.',
      'Build Spirit as soon as you have the runes and a 4-socket sword base.',
    ],
    wear: [
      'Spirit sword in a Crystal Sword (43 Strength), Broad Sword (48 Strength) or Long Sword (55 Strength and 39 Dexterity) when ready.',
      'Lore, Stealth and Ancient\'s Pledge.',
    ],
    lookFor: [
      'A 4-socket sword base; a Crystal Sword from Normal Cows always gets 4 sockets at Larzuk, and any Long, Broad or Crystal Sword from Act 5 except Baal waves gets 4 sockets.',
      'A 4-socket Scythe (41 Strength and Dexterity, level 0) or Bill (95 Strength, level 25) for Insight.',
      'Runes for Spirit, Lore and Insight from Nightmare Countess.',
    ],
    derived: true,
    sources: [
      boundary(),
      normal(hms(2, 53, 13)),
      normal(hms(3, 3, 58)),
      leveling(),
      nightmare(1870),
      nightmare(3940),
      hcNormal(hms(2, 34, 10)),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act2-and-might',
    fromLevel: 38,
    toLevel: 49,
    title: 'Nightmare Act 2 and Might mercenary',
    play: [
      'Hire the Act 2 Nightmare Offensive mercenary from Greiz for the Might aura and give him Insight.',
      'Curse packs with Amplify Damage and let skeletons, the mercenary and revives kill.',
      'Use Corpse Explosion once you have Spirit mana and enough radius, and take Urdar revives for Crushing Blow when you find them.',
      'Farm Nightmare Cows and the Countess for bases, charms and gems.',
    ],
    wear: [
      'Spirit sword, Lore, Stealth or Smoke and Ancient\'s Pledge.',
      'Insight on the Might mercenary.',
    ],
    lookFor: [
      'Amn from 3 Tal runes and a chipped topaz, and Lum for Smoke at level 37.',
      'Sol and Shael for Bulwark later, and 3-socket helm bases such as Cap, Skull Cap, Mask (23 Strength) or Death Mask (55 Strength).',
      '4-socket polearms for Insight and later Infinity.',
    ],
    derived: true,
    sources: [
      boundary(),
      nightmare(hms(1, 47, 50)),
      nightmare(hms(1, 48, 51)),
      guide(907),
      guide(108),
      nightmare(860),
      nightmare(1375),
      summoner(),
      leveling(),
      normal(5900),
    ],
  },
  {
    id: 'nightmare-act4-and-act5',
    fromLevel: 50,
    toLevel: 62,
    title: 'Nightmare Act 4 and Act 5',
    play: [
      'Take the Hellforge rune and kill Diablo with Clay Golem plus Decrepify or Amplify Damage.',
      'Use the Nihlathak portal and Reanimated Horde for instant skeleton setup once Anya is saved.',
      'Save Anya for +10 all resistances and Pindleskin access, then farm Eldritch next to the Frigid waypoint, Pindleskin and Nightmare Terror Zones.',
      'Cap fire, cold and lightning resistance at 75% before Hell.',
    ],
    wear: [
      '3-socket helm with resistance runes if needed, such as Ral Ral Ort.',
      'Resistance boots, gloves and belt from Nightmare shops; put Ancient\'s Pledge back on if resistances are short.',
    ],
    lookFor: [
      'Resistance charms from Nightmare Cows or Flayer Jungle.',
      'Sol for Bulwark at level 35 and Lum for Smoke.',
      'A 4-socket polearm for Insight or Infinity, and a Spirit Monarch base only if you plan to reach 156 Strength.',
    ],
    derived: true,
    sources: [
      boundary(),
      normal(hms(2, 28, 3)),
      summoner(),
      hcNormal(hms(2, 37, 5)),
      hcHell(ms(0, 47)),
      hcHell(ms(2, 49)),
      hcHell(ms(8, 55)),
      hcHell(ms(7, 37)),
      leveling(),
    ],
  },
  {
    id: 'hell-act1',
    fromLevel: 63,
    toLevel: 69,
    title: 'Hell Act 1 and Corpse Explosion',
    play: [
      'Enter Hell around level 60 to 66 and use Corpse Explosion on packs once the first corpse drops.',
      'Farm Hell Countess on players 1 and level 70 to 74 areas only when your gear allows; the Pit, Mausoleum, Stony Tombs, Lower Kurast and Mephisto are the starter stops.',
      'Hell Andariel is not a starter stop; bring revives and re-summon Clay Golem next to her.',
    ],
    wear: [
      'Use whatever resistance gear you have; if resistances are bad, Ancient\'s Pledge on a Kite Shield adds about 48 all resistances.',
      'Tri-resistance boots over faster run/walk boots when resistances are short.',
    ],
    lookFor: [
      'Shael, Io and Sol for Bulwark.',
      'Shael, Ko and Eld for Hustle at level 39, and Ko, Vex, Pul and Thul for Heart of the Oak at level 55 if you get a Vex.',
    ],
    derived: true,
    sources: [
      boundary(),
      nightmare(hms(3, 47, 51)),
      hell(ms(14, 52)),
      hell(ms(22, 33)),
      summoner(),
      hell(ms(24, 2)),
      hell(ms(10, 36)),
      hell(ms(27, 11)),
      d2data(),
    ],
  },
  {
    id: 'hell-act2-and-act3',
    fromLevel: 70,
    toLevel: 75,
    title: 'Hell Acts 2 and 3 and the final tree',
    play: [
      'Collect Hell Radament and Izual quest points, run Arcane Sanctuary and the Summoner for the Key of Hate, and level to 75 at the starter stops.',
      'Re-summon skeletons before every boss pull and Tele-stomp with the teleport staff on swap.',
      'At level 75 use Akara\'s free respec and check the Endgame page for the final tree and stat target.',
    ],
    wear: [
      'Spirit sword, Lore or a +necro skills head, Stealth or Smoke or Skin of the Vipermagi, and the teleport staff on swap.',
      'Mercenary Might with Hustle at level 39, Treachery at level 43 and Bulwark at level 35.',
    ],
    lookFor: [
      'A 4-socket Monarch (156 Strength, level 54) for Spirit Monarch after the respec.',
      'A Heart of the Oak base (Flail 41 Strength and 35 Dexterity) and 4-socket polearms for Insight.',
      '3-socket body armors such as Mage Plate (55 Strength, level 25) and Dusk Shroud (77 Strength, level 49) for Treachery and Enigma.',
    ],
    derived: true,
    sources: [
      boundary(),
      summoner(),
      hell(ms(17, 31)),
      hell(ms(18, 10)),
      nightmare(hms(2, 13, 42)),
      hell(ms(18, 10)),
      d2data(),
    ],
  },
]
