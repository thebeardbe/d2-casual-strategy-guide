import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollLightningStrike)
const guide = (at: number): SourceRef => src(SOURCE.javazonGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const ubersPrep1 = (at: number): SourceRef => src(SOURCE.ubersPrep1, at)
const ubersPrep2 = (at: number): SourceRef => src(SOURCE.ubersPrep2, at)
const javazon2025Normal = (at: number): SourceRef => src(SOURCE.javazon2025Normal, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Throw javelins from range; a thrown javelin does far more damage than a basic attack.',
      'Clear the Den of Evil for the skill point and the free Akara respec.',
      'Chase boss packs and their minions for experience; they are worth far more than lone trash.',
    ],
    wear: [
      'Wear your starting javelins and buckler, plus any life or resistance gear you find.',
      'Carry both tomes, life, mana and stamina potions.',
    ],
    lookFor: [
      'White or grey 2-socket Caps and 2-socket Studded Leather from Charsi; never magic items.',
      'Chipped rubies for a Gemmed Hunter\'s Bow and every rune you see.',
      'Extra javelin stacks and gold for potions.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(550), normal(1754), d2data()],
  },
  {
    id: 'poison-javelin-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Poison Javelin and the Countess',
    play: [
      'Use Poison Javelin as your main skill: throw the cloud in front of melee packs and beside ranged monsters, then move so they walk through it.',
      'Farm the Forgotten Tower with the player count at 1 for the Countess; stay at players 8 elsewhere for experience.',
      'Kill elite packs through the Black Marsh for experience.',
    ],
    wear: [
      'Any life and resistance gear the tower drops, and a 3-row Belt once Strength reaches 25.',
      'Gemmed Cap with Tir or Ral if you have the runes.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir from the Countess.',
      '2-socket armour and helm bases at Charsi.',
      'Pairs of white javelins to cycle for quantity, and an extra stack for when a throw runs dry.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(778),
      normal(1539),
      normal(1605),
      normal(6033),
      normal(1292),
      d2data(),
    ],
  },
  {
    id: 'exploding-arrow-online',
    fromLevel: 12,
    toLevel: 17,
    title: 'Exploding Arrow comes online',
    play: [
      'Switch to Exploding Arrow at level 12 for single targets and packs; keep Poison Javelin on swap for fire-resistant packs.',
      'Push through Act 1 into Act 2 and pick up a Bone Shield from Drognan for later runewords.',
      'Use the Countess for missing Tal, Eth, Ral and Tir runes on the way.',
    ],
    wear: [
      'Gemmed Hunter\'s Bow with your highest rubies, and a Gemmed Cap with Tir or Ral.',
      'Stealth Studded Leather from level 17 for faster run/walk.',
    ],
    lookFor: [
      '2-socket Studded Leather and 2-socket helm bases from Charsi.',
      'Tir and Ral runes for a Gemmed Cap.',
      'Boots and gloves with resistances, and a 2-socket Bone Shield from Drognan.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(778), normal(2523), d2data()],
  },
  {
    id: 'acts2-to-4-normal',
    fromLevel: 18,
    toLevel: 24,
    title: 'Acts 2 to 4 Normal',
    play: [
      'Kill Radament first in Act 2 for the skill point, then shop a Battle Staff of Teleportation at Ormus between level 20 and 23; only check red-background staves because they need level 24.',
      'Hire an Act 2 mercenary in Act 4 and give him a Pike from Halbu for the Chaos Sanctuary and Colenzo.',
      'Kill Izual for two skill points and be level 25 before Act 5.',
    ],
    wear: [
      'Stealth, Gemmed Cap, a bought belt from Farah, and Ancient\'s Pledge in a 3-socket shield once the runes are ready.',
      'Battle Staff of Teleportation on swap from level 24; recharge it with one chipped gem and one Ort rune in the cube.',
    ],
    lookFor: [
      'Ral, Ort and Tal for Ancient\'s Pledge, and a 3-socket Kite, Large or Bone Shield from Drognan.',
      'A plain white pair of boots and an Amazon-only javelin for the Charsi imbue.',
      'A 2-socket Bone Shield for Rhyme and bases and runes from Act 5.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(5431),
      normal(5124),
      normal(5646),
      normal(9719),
      hell(2580),
      normal(2408),
      d2data(),
    ],
  },
  {
    id: 'acts-4-5-normal',
    fromLevel: 25,
    toLevel: 30,
    title: 'Acts 4 and 5 Normal and the Cow Level',
    play: [
      "Find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar and return it to Alkor for 5 stat points.",
      'Kill the Cow King in the Secret Cow Level for Death\'s Hand and Death\'s Guard, and start Eldritch the Rectifier at 25.',
      'Rescue Anya in Act 5 for the resistance scroll before the Ancients.',
    ],
    wear: [
      'Dual Death\'s (Death\'s Hand and Death\'s Guard) for 30% increased attack speed, 15 all resistances and Cannot Be Frozen.',
      'Peace in a 3-socket Breast Plate, Rhyme or Ancient\'s Pledge, Lore, and shopped boots with faster run/walk and resistances.',
    ],
    lookFor: [
      'Shael, Thul, Amn, Sol, Ort and Eth for Peace, Rhyme, Lore and Insight.',
      'A 2-socket Bone Shield, 3-socket Breast Plate and 3-socket shield base.',
      'Anything with + to Javelin and Spear skills, and javelin stacks from Anya.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      javazon2025Normal(6618),
      normal(10158),
      normal(10172),
      normal(11495),
      normal(10959),
      normal(9708),
      normal(9719),
      hell(777),
      d2data(),
    ],
  },
  {
    id: 'normal-end-respec',
    fromLevel: 31,
    toLevel: 38,
    title: 'Finish Normal, shop the wand and respec',
    play: [
      'Keep running Normal Cows and the Cow King for levels and the Death\'s pieces; stop at level 38 and take the free Akara respec into Charged Strike and Lightning Strike.',
      'In Nightmare, shop a Wand of Lower Resistance at Akara or Drognan between level 30 and 35; only check red-background wands and look for Level x Lower Resist charges.',
      'Check Anya in Normal Act 5 for javelins with 20% or 30% increased attack speed or +Javelin and Spear skills.',
    ],
    wear: [
      'Lore, Peace, Rhyme or Ancient\'s Pledge, and dual Death\'s.',
      'Shop Nightmare Act 1 vendors for resistance gloves, boots and belt, and keep the Lower Resist wand ready for bosses and lightning immunes.',
    ],
    lookFor: [
      'Shael, Eth, Ort, Sol, Thul and Amn runes.',
      'A 2-socket Bone Shield, a 3-socket Breast Plate and a 4-socket polearm for Insight.',
      'Any 20% increased attack speed gloves or javelins.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      nightmare(1056),
      normal(13420),
      normal(10158),
      normal(11495),
      hell(100),
      hell(5204),
      d2data(),
    ],
  },
  {
    id: 'nightmare-lightning',
    fromLevel: 39,
    toLevel: 48,
    title: 'Charged Strike and Lightning Strike in Nightmare',
    play: [
      'Group monsters before Lightning Strike, then use Charged Strike on bosses, stragglers and single targets.',
      'Use the Lower Resist wand on bosses and lightning immunes, and skip immunes that do not break.',
      'Run the Nightmare Countess at players 1 for runeword runes and shop resistance gear in Nightmare Act 1.',
    ],
    wear: [
      'Peace, Rhyme, Lore and dual Death\'s; Titan\'s Revenge from level 42 if you have the 109 Dexterity, otherwise keep an imbued or fast javelin.',
      'Shopped 20% increased attack speed gloves open at 41 on Heavy Gloves and at 44 on all gloves.',
      'Keep the Wand of Lower Resistance and the Staff of Teleportation on swap.',
    ],
    lookFor: [
      '2/20 or 3/20 gloves, +Javelin and Spear skills on javelins, and a 4-socket polearm for Insight.',
      'Shael and Lum for Smoke, and a second set of javelins for quantity cycling.',
      'Cold, fire and lightning resistance charms and Superior Maiden Javelins.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      endgame(),
      nightmare(1056),
      nightmare(1280),
      hell(100),
      hell(5204),
      normal(9708),
      normal(10172),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act5-cows',
    fromLevel: 49,
    toLevel: 61,
    title: 'Nightmare Act 5 and Cows',
    play: [
      'Use Charged Strike on bosses and Lightning Strike on packs, dropping Lower Resist on Act bosses.',
      'Hire a Holy Freeze Act 2 mercenary if you can and give him Insight or Malice plus life leech; feed him potions with shift plus 1 to 4.',
      'Run Nightmare Cows to the high 50s with charms and bases falling, and refresh Valkyrie from Peace before packs.',
    ],
    wear: [
      'Peace for the level 15 Valkyrie proc, Lore, Rhyme or Ancient\'s Pledge, and 20% increased attack speed gloves when shopped.',
      'Boots with 30 to 40% faster run/walk, and Raven Frost or Rhyme for Cannot Be Frozen.',
    ],
    lookFor: [
      'A 4-socket polearm for Insight, Bulwark, Hearth and Cure helm runes, and Titan\'s Revenge if you have not found one.',
      'Shimmering and life small charms, plus a second pair of Maiden Javelins to imbue.',
      'Lum, Ko, Ral, Ort, Tal, Thul and Amn for the next runewords.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      nightmare(6957),
      nightmare(1556),
      nightmare(2382),
      nightmare(7133),
      hell(232),
      hell(3684),
      guide(1022),
      d2data(),
    ],
  },
  {
    id: 'hell-act1-3',
    fromLevel: 62,
    toLevel: 69,
    title: 'Hell Act 1 to Act 3',
    play: [
      'Carry the Lower Resist wand on swap, poke bosses and lightning immunes with Charged Strike, and skip Unique monsters that are both lightning and physical immune.',
      'Drop to players 1 where lightning immune packs are slow, and run Hell Countess for runes and keys, then Travincal and Mephisto for gear.',
      'Thawing potions give +50 cold resistance and +10 maximum cold resistance for 30 seconds before Duriel or cold packs.',
    ],
    wear: [
      'Wear the Peace, Lore, Rhyme or Ancient\'s Pledge and dual Death\'s core; swap the amulet and boots for lightning resistance before the Throne of Destruction.',
      'Harlequin Crest from 62 and Thunderstroke from 69 if you meet the Strength and Dexterity requirements.',
    ],
    lookFor: [
      'Harlequin Crest, a white 3-socket Monarch for Larzuk, Superior Maiden Javelins with +Javelin and Spear skills, and a second source of Cannot Be Frozen.',
      'Spirit runes, Lum, Ko, Ber and Mal for the mercenary, Thundergod\'s Vigor and Stormshield.',
      'Keys, charms with life and resistances, and a Crack of the Heavens lightning sunder charm.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      endgame(),
      hell(613),
      hell(789),
      hell(5084),
      hell(5204),
      hell(3322),
      ubersPrep1(757),
      ubersPrep1(812),
      d2data(),
    ],
  },
  {
    id: 'hell-act4-5-ubers',
    fromLevel: 70,
    toLevel: 75,
    title: 'Hell Act 4 and 5 and Ubers prep',
    play: [
      'Clear room in the Chaos Sanctuary before pulling seal bosses, grab the Arreat Summit waypoint before the Ancients, and split the three so Talic and Korlic die first.',
      'Pop a safety portal and use Lower Resist on Baal himself.',
      'After Hell Baal, start the Ubers prep chain with Hell Countess, Summoner and Nihlathak.',
    ],
    wear: [
      'Harlequin Crest, +Javelin and Spear Maiden Javelins, Ancient\'s Pledge, dual Death\'s, triple-resistance boots with faster hit recovery and a lightning resistance amulet.',
      'Spirit Monarch only if you have the 156 Strength; keep Treachery and Thundergod\'s Vigor ready for Ubers.',
    ],
    lookFor: [
      'Keys (Key of Terror, Key of Hate, Key of Destruction), Hone Sundan or another Crushing Blow spear for the Impale Uber style, Thundergod\'s Vigor and Stormshield.',
      'Treachery for the Fade pre-buff, Crack of the Heavens, Tokens of Absolution, Hellfire Torch and Annihilus.',
      'A second source of Cannot Be Frozen for the Ubers prep.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      endgame(),
      hell(1229),
      hell(4553),
      ubersPrep1(1601),
      ubersPrep1(1836),
      ubersPrep2(31),
      ubersPrep2(941),
      d2data(),
    ],
  },
]
