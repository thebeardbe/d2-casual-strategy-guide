import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const guide = (at: number): SourceRef => src(SOURCE.javazonGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)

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
      'Focus on elite packs and boss groups for experience; trash monsters give little.',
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
    sources: [derivedNoteSource(), leveling(), rotwNormal(257), normal(470), d2data()],
  },
  {
    id: 'poison-javelin-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Poison Javelin and the Countess',
    play: [
      'Use Poison Javelin as your main skill: throw the cloud in front of melee packs and beside ranged monsters, then move so they walk through it.',
      'Farm the Forgotten Tower with the player count at 1 for the Countess; you can push to about level 17 before experience falls off.',
      'Kill elite packs through the Black Marsh for experience.',
    ],
    wear: [
      'Any life and resistance gear the tower drops, and a 12-slot Belt once Strength reaches 25.',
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
      normal(708),
      normal(1577),
      normal(1621),
      normal(2141),
      normal(491),
      rotwNormal(1410),
      guide(591),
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
      'Gemmed Hunter\'s Bow with your highest rubies, and a Gemmed Cap with Ral or Tir.',
      'Stealth Studded Leather from level 17 for faster run/walk.',
    ],
    lookFor: [
      '2-socket Studded Leather and 2-socket helm bases from Charsi.',
      'Tir and Ral runes for a Gemmed Cap.',
      'Boots and gloves with resistances, and a 2-socket Bone Shield from Drognan.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(470),
      normal(2562),
      rotwNormal(2278),
      d2data(),
    ],
  },
  {
    id: 'acts2-to-5-normal',
    fromLevel: 18,
    toLevel: 25,
    title: 'Acts 2 to 5 Normal and the Cow Level',
    play: [
      'Kill Radament first in Act 2 for the skill point, then shop a Battle Staff of Teleportation at Ormus between level 20 and 23; only check red-background staves because they need level 24.',
      'Hire an Act 2 mercenary in Act 4 and give him a Pike from Halbu for the Chaos Sanctuary and Colenzo.',
      'Find Lam Esen\'s Tome in the Ruined Temple in Kurast Bazaar and return it to Alkor for 5 stat points, then run the Secret Cow Level to 25 and start killing Eldritch the Rectifier at 25.',
    ],
    wear: [
      'Stealth, Gemmed Cap, a bought belt from Farah, and Ancient\'s Pledge in a 3-socket shield once the runes are ready.',
      'Battle Staff of Teleportation on swap from level 24; recharge it with one chipped gem and one Ort rune in the cube.',
    ],
    lookFor: [
      'Ral, Ort and Tal for Ancient\'s Pledge, and a 3-socket Kite, Large or Bone Shield from Drognan.',
      'A plain white pair of boots and an Amazon-only javelin for the Charsi imbue.',
      'A 2-socket Bone Shield for Rhyme and bases and runes from the Cow Level and Act 5.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(6212),
      normal(3583),
      normal(9572),
      normal(8582),
      normal(1878),
      normal(6618),
      d2data(),
    ],
  },
  {
    id: 'normal-end-nightmare-start',
    fromLevel: 26,
    toLevel: 30,
    title: 'Finish Normal and enter Nightmare',
    play: [
      'Reach level 26 so Nightmare vendors sell the large potions, then finish Normal Baal.',
      'Start Nightmare, clear the Den of Evil for the skill point and farm the Nightmare Countess for Shael, Eth, Ort and Sol.',
      'Check Anya in Normal Act 5 for javelins with 20% or 30% increased attack speed or +Javelin and Spear skills.',
    ],
    wear: [
      'Lore Cap as soon as Ort and Sol are banked.',
      'Keep Stealth and Ancient\'s Pledge until the Nightmare runewords exist, and shop Heavy Gloves of Readiness, Coral Belt of the Mammoth and Russet Heavy Boots of Haste in Nightmare.',
    ],
    lookFor: [
      'Shael, Eth, Thul, Amn, Sol and Ort for Rhyme, Peace, Lore and Insight.',
      'A 2-socket Bone Shield for Rhyme and a 3-socket Breast Plate for Peace.',
      'Javelin stacks with attack speed or +Javelin and Spear skills from Anya, plus extra stacks for quantity cycling.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      rotwNormal(7677),
      guide(952),
      nightmare(1014),
      d2data(),
    ],
  },
  {
    id: 'nightmare-runewords-respec',
    fromLevel: 31,
    toLevel: 38,
    title: 'Nightmare runewords and the respec',
    play: [
      'Keep farming Nightmare Countess for Peace and Rhyme runes and check Charsi or Gheed in Nightmare Act 1 for resistance gloves, boots and belt.',
      'Shop a Wand of Lower Resistance at Akara or Drognan between level 30 and 35; only check red-background wands and look for Level x Lower Resist charges.',
      'Buy 2 to 3 stacks of Javelin of Swiftness in Normal Act 5 for the 50% Charged Strike attack speed cap, then clear to Act 4 Nightmare and take the free respec at level 38 when Exploding Arrow hits fire immunes.',
    ],
    wear: [
      'Lore, Stealth or Peace, Rhyme, and shopped Coral Belt of the Mammoth, Russet Heavy Boots of Haste and Heavy Gloves of Readiness.',
      'Keep the Wand of Lower Resistance ready for bosses and lightning immunes.',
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
      nightmare(56),
      nightmare(470),
      nightmare(1014),
      nightmare(3736),
      nightmare(1472),
      d2data(),
    ],
  },
  {
    id: 'lightning-fury-nightmare',
    fromLevel: 39,
    toLevel: 48,
    title: 'Lightning Fury in Nightmare Act 4 and 5',
    play: [
      'Group monsters before throwing Lightning Fury, then use Charged Strike on stragglers, bosses and single targets.',
      'Cast Lower Resist from the wand on bosses and lightning immunes, and skip lightning immunes that do not break.',
      'Use the teleport staff for maze-like areas and to skip walls.',
    ],
    wear: [
      'Peace, Rhyme, Lore and Titan\'s Revenge from level 42 if you have the 109 Dexterity; otherwise keep an imbued or fast javelin.',
      'Shopped 20% increased attack speed gloves open at 41 on Heavy Gloves and at 44 on all gloves.',
      'Keep the Wand of Lower Resistance and the Staff of Teleportation on swap.',
    ],
    lookFor: [
      '2/20 or 3/20 gloves, +Javelin and Spear skills on javelins, and a 4-socket polearm for Insight.',
      'Shael and Lum for Smoke, and a second set of javelins for quantity cycling.',
      'Cold, fire and lightning resistance charms.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      endgame(),
      nightmare(3736),
      nightmare(7706),
      nightmare(7688),
      hell(71),
      hell(178),
      hell(3039),
      guide(493),
      guide(929),
      guide(1882),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act5-baal',
    fromLevel: 49,
    toLevel: 58,
    title: 'Ancients and Baal in Nightmare',
    play: [
      'Clear the Ancients and Baal in Nightmare and expect to finish around level 66.',
      'Refresh Valkyrie from Peace before packs, split the Ancients up and remember Madawc is always lightning immune.',
      'Keep the Lower Resist wand ready for the Ancients and for lightning immunes.',
    ],
    wear: [
      'Full Peace, Rhyme and Lore core, with resistances capped at 75 for Nightmare.',
      'Raven Frost or Rhyme for Cannot Be Frozen, and boots with 30 to 40% faster run/walk.',
    ],
    lookFor: [
      'Charms, jewels and runes from Nightmare cows; leave the Cow King alive.',
      'Lum and Ko runes, and a 4-socket Monarch if you plan to use Spirit.',
      'A second pair of Maiden Javelins to imbue.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      hell(17),
      hell(112),
      guide(1263),
      d2data(),
    ],
  },
  {
    id: 'nightmare-farms-hell-act1',
    fromLevel: 59,
    toLevel: 68,
    title: 'Nightmare farms into Hell Act 1',
    play: [
      'Run Nightmare cows at players 8 for charms, runes, gems and bases, and leave the Cow King alive.',
      'Enter Hell only with fire, cold and lightning resistances at 75%, then run past lightning immunes instead of fighting them.',
      'Use the wand and teleport staff on swap and keep monster density high by kiting packs together.',
    ],
    wear: [
      'Smoke or Peace, Rhyme, Lore, a shopped 3/20 glove if you find one, boots with fire and lightning resistance, and the wand and teleport staff on swap.',
      'Wear Cannot Be Frozen from Raven Frost or Rhyme; being frozen slows throwing and running, though teleport frames do not change.',
    ],
    lookFor: [
      'Shako, Titan\'s Revenge, 2/20 or 3/20 gloves, Shael and Lum, and a second pair of Maiden Javelins to imbue.',
      'Small Charms with life and resistances, and a 4-socket Monarch for Spirit if you are ready for 156 Strength.',
      'A lower-resistance wand with full charges before each Hell act boss.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      hell(17),
      hell(36),
      hell(71),
      hell(112),
      hell(178),
      nightmare(7688),
      rotwNormal(7431),
      normal(9665),
      guide(1263),
      guide(929),
      d2data(),
    ],
  },
  {
    id: 'hell-progression-farms',
    fromLevel: 69,
    toLevel: 75,
    title: 'Hell progression and first farms',
    play: [
      'Farm Hell Countess, the Pit, Arcane Sanctuary and cows; keep packs grouped for Lightning Fury and kite them together.',
      'Thunderstroke opens at 69 and upgrades your damage against lightning immunes and bosses, so finish Hell quests for the remaining quest rewards.',
      'Aim at 52% increased attack speed and 100% pierce with Razortail.',
    ],
    wear: [
      'Wear the 52% increased attack speed setup, Razortail when it drops, a Spirit Monarch if you have 156 Strength, and one source of Cannot Be Frozen.',
      'Keep the wand and teleport staff on swap and use Lower Resist on bosses.',
    ],
    lookFor: [
      'Razortail, Thunderstroke, Highlord\'s Wrath, Griffin\'s Eye, Javelin and Spear skill grand charms and Shimmering small charms.',
      'Ber and Mal for the mercenary\'s Infinity, and a Crack of the Heavens lightning sunder charm.',
      'Resistance and life charms to keep cold, fire and lightning capped in Hell.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      endgame(),
      guide(662),
      guide(800),
      guide(1263),
      guide(1478),
      guide(1744),
      guide(1882),
      normal(793),
      d2data(),
    ],
  },
]
