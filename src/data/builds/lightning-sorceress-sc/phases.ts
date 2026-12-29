import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollLightning)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'charged-bolt-and-den',
    fromLevel: 1,
    toLevel: 5,
    title: 'Charged Bolt and the Den of Evil',
    play: [
      'Stand back and shotgun Charged Bolt into packs; step closer to focus the bolts on single monsters.',
      'Clear the Den of Evil on players 1 and pick up rings, amulets and charms to sell.',
      'Kill elite and boss packs over single monsters, which are worth far more experience.',
    ],
    wear: [
      'Wear whatever drops.',
      'Buy a Short Staff of Charged Bolt from Akara as soon as gold allows: +2 costs about 3,400 to 3,500 gold and +3 about 5,500 or more.',
      'Carry both tomes plus life, mana and stamina potions.',
    ],
    lookFor: [
      '2-socket white body armor and 2-socket white helms from Charsi for Stealth and Lore.',
      'A +Charged Bolt Short Staff, 10% Faster Cast Rate rings and amulets, chipped gems and gold.',
      'Strangling Gas potions for Rakanishu.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(148), normal(45), normal(226), normal(256), normal(592), normal(969)],
  },
  {
    id: 'static-field-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Static Field, Frost Nova and the Countess runes',
    play: [
      'Weaken packs with Static Field and slow them with Frost Nova before finishing with Charged Bolt.',
      'Static Field has a tiny radius at level 1 and becomes usable around skill level 3.',
      'Find the Black Marsh waypoint and farm the Countess on players 1, keeping the runes in the stash.',
    ],
    wear: [
      'Any 2-socket helm socketed with Ral for fire resist or Tir for mana per kill, whatever body armor you have, and a 10% FCR ring or amulet if you find one.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir runes from the Countess; a Tal rune is about a 50% drop there.',
      '2-socket white armor and helms from Charsi each run, a Wand of the Apprentice once you already have one 10% FCR piece, and a 3-row belt for 12 potion slots at 25 Strength.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(518), normal(1210), normal(1295), normal(1287), normal(3478), normal(89)],
  },
  {
    id: 'nova-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Nova carries Normal and Stealth comes online',
    play: [
      'Nova becomes your main clear once you have it; open on elites with Static Field, then Nova.',
      'Nova is mana hungry at level 12, so lean on Static Field until level 13.',
      'Drop to players 1 for Andariel and keep the Countess loop going so Tal and Eth are banked.',
    ],
    wear: [
      'Stealth in a 2-socket white body armor at level 17 for 25% FCR, 25% faster run/walk and 25% FHR.',
      'A Gemmed Cap with Ral or Tir and any 10% FCR jewellery; 37% FCR is the first comfortable breakpoint.',
      'Only grey socketed armor works for runewords, never blue or magic.',
    ],
    lookFor: [
      'Tal and Eth for Stealth, a 3-socket white shield, a 2-socket white helm that is not magic for Lore, gold for potions, and sapphires and Tir runes for mana.',
      'An Orb with +x Nova once you reach Act 2 and Act 3.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(1461), normal(1475), normal(2066), normal(1287), normal(2725)],
  },
  {
    id: 'teleport-and-act2-to-act3',
    fromLevel: 18,
    toLevel: 23,
    title: 'Teleport, Radament and the Act 2 to 3 push',
    play: [
      'Use Teleport from level 18 to skip walls and reposition.',
      'Kill Radament for the extra point, then play Act 3 with Static Field plus Nova.',
      'Act 2 beetles do not fire charged bolts when hit by Static Field, so use it freely on them.',
      'Aim for at least level 19.8 by the end of Act 3 and use the false Tal Rasha tombs if you need levels; start the Arcane Sanctuary as a line-up spot for Lightning.',
    ],
    wear: [
      'A belt from Farah for potion rows, a Gemmed Cap at 19 with Ral for fire resist, Stealth, and 37% FCR if you have it.',
      'A shopped wand or staff with +x to Lightning if gold allows; +1 Lightning costs about 16,000 gold.',
    ],
    lookFor: [
      "A 3-socket white shield, Large Shield 34 Strength or Kite Shield 47 Strength, for Ancient's Pledge.",
      'A 2-socket white helm for Lore and a Wand of the Magus from Ormus at 23 or later if it reaches 63% FCR.',
      'Strangling Gas potions, chipped gems for rerolling blue orbs and staves, and a blue Orb with 10 Energy.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(2473), normal(2548), normal(3356), normal(2714), normal(2725), normal(1216), normal(6064)],
  },
  {
    id: 'act4-to-act5-and-respec',
    fromLevel: 24,
    toLevel: 26,
    title: 'Act 4 to 5, the socket quest and the respec',
    play: [
      'Kill Izual before Diablo for the two extra points.',
      "Finish Act 5 quests 1 and 2 for the Larzuk socket and the Ancient's Pledge runes.",
      'Pick up a white Crystal Sword, Broad Sword or Long Sword in Act 5 or the Secret Cow Level and have Larzuk socket it for Spirit.',
      "Eldritch is an easy level stop that carries to the high 30s, and Baal waves give a final push to 26; then use Akara's free respec before Nightmare.",
    ],
    wear: [
      "Stealth, Gemmed Cap, Ancient's Pledge as soon as the runes and a Large Shield (34 Strength) or Kite Shield (47) are ready, Spirit sword at 25, 23% or 37% FCR with jewellery and the Anya item, and a Tir helm for mana per kill.",
    ],
    lookFor: [
      "White Crystal Sword (43 Strength, preferred), Broad Sword (48, MrLlama's favourite) or Long Sword (55 Strength, 39 Dexterity), and a 4-socket polearm or staff for Insight.",
      'A white Crystal Sword past Black Marsh in Nightmare rolls 6 sockets, so switch to Broad or Long Sword bases there.',
      'Skillers, any plus-skill amulet, magic find charms, and levels on Eldritch and Baal waves.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(5739), normal(5804), normal(5953), normal(6852), normal(6015), normal(6843), normal(6906), nightmare(718)],
  },
  {
    id: 'nightmare-act1-spirit-lore',
    fromLevel: 27,
    toLevel: 35,
    title: 'Nightmare Act 1, Spirit, Lore, Ancient\'s Pledge and the wand',
    play: [
      'Lightning and Chain Lightning are the damage now; Chain Lightning for spread packs, Lightning for single targets and straight lines.',
      'Open on elites with Static Field and use Frost Nova for crowd control.',
      'Do Nightmare quest 1 for the point, then farm the Nightmare Countess on players 1 for Tal, Thul, Ort, Amn and Sol.',
      'The Nightmare start is slow if you entered at 31; a few levels fix it.',
    ],
    wear: [
      "Spirit sword, Lore, Ancient's Pledge and Stealth as the runes and bases arrive, plus shopped Nightmare resistance gear: Coral Heavy Gloves, Garnet Belt of the Colossus, Coral Heavy Boots of Haste or similar.",
    ],
    lookFor: [
      "Tal Thul Ort Amn for Spirit, Ort Sol for Lore, Ral Ort Tal for Ancient's Pledge, and Ral Tir Tal Sol plus a 4-socket Bill or other polearm for the mercenary's Insight.",
      'A red-background Wand of Lower Resistance from Akara or Drognan in Nightmare, shopped from 30 and usable from 36, extra Ort runes to recharge the wand, Bulwark helm runes (Shael Io Sol), and a Sol for Lore.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(2337), nightmare(831), nightmare(261), nightmare(1058), nightmare(1788), nightmare(362), nightmare(407), nightmare(1365), nightmare(3997)],
  },
  {
    id: 'lightning-mastery-maxed',
    fromLevel: 36,
    toLevel: 50,
    title: 'Lightning Mastery maxed, Nightmare progress and the first Forge',
    play: [
      'Use the Lower Resist wand on tanky monsters and act bosses from 36.',
      'Keep pressing Nightmare: play Nightmare act bosses on players 3 for the drop bonus, and Nightmare Mephisto is where farming takes off for Oculus, Skin of the Vipermagi and other gear.',
      "Kill Radament and Izual for their points, collect Lam Esen's Tome, and take the Nightmare Hellforge.",
    ],
    wear: [
      "Spirit sword, Lore, Ancient's Pledge, Stealth, res-capped shopped gloves, boots and belt, the Anya resistance scroll, and the shopped lower resist wand in inventory or on swap.",
    ],
    lookFor: [
      "Shael Thul Lem for the mercenary's Treachery (level 15 Fade is 60 all res and 15% damage reduction), Shael Io Sol for Bulwark, a 3-socket helm, and Ko Ko Mal for a Sanctuary shield.",
      'Um for Crescent Moon, Skin of the Vipermagi, The Oculus, Magefist and Lidless Wall.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), maxroll(), nightmare(517), nightmare(2280), nightmare(4045), nightmare(4329), nightmare(3918), nightmare(4419), nightmare(4442), nightmare(4065), nightmare(4644), nightmare(4657), nightmare(4019), nightmare(5429)],
  },
  {
    id: 'nightmare-baal-and-hell-start',
    fromLevel: 51,
    toLevel: 62,
    title: 'Nightmare Baal, Terror Zones and the first steps of Hell',
    play: [
      'Thunder Storm is online and the last one-pointer is done.',
      'Take on the Ancients and Baal in Nightmare, rerolling the Ancients with a town portal if Madawc rolls lightning immune or lightning enchanted.',
      'Nightmare ends around 58; Nightmare Terror Zones are the safe way to reach 60 plus because Hell is brutal, and Nightmare Mephisto can be run up to 70.',
      'Enter Hell, run the Den of Evil because a lightning sorceress can clear it, and farm Hell Andariel on players 1; Terror Zone Andariel is the best magic find spot in the game.',
    ],
    wear: [
      "Spirit sword, Lore or a bought rare helm, Ancient's Pledge or a shopped resist shield, res-capped shopped gear, 52% FCR (the next Lightning breakpoint after 23%), the lower resist wand, and Insight on the mercenary until Infinity.",
    ],
    lookFor: [
      'A 4-socket Monarch (156 Strength, Hell only) for Spirit shield, Shako, Skin of the Vipermagi, Crescent Moon runes (Um), Treachery, and a 4-socket elite polearm.',
      'Hell 4-row belts (Plated Belt 60 Strength, Demonhide Sash, Sharkskin Belt), light-resistance charms and lightning skillers.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), maxroll(), nightmare(5676), nightmare(6238), nightmare(6243), nightmare(6268), nightmare(5098), hell(302), hell(1348), hell(1191), hell(4006), hell(6080), nightmare(2304), nightmare(6446), hell(3366)],
  },
  {
    id: 'hell-act2-to-act4-immunities',
    fromLevel: 63,
    toLevel: 70,
    title: 'Hell Act 2 to Act 4, immunities and Chaos',
    play: [
      "Switch Lightning onto single targets and Chain Lightning onto packs now that Lightning's damage has taken over.",
      'Act 3 is full of lightning immunes: lower resist can break some, but it is slow and often not worth it, so Teleport past.',
      'In the Chaos Sanctuary build a safe corner, pull packs out one at a time, and check the seal bosses before committing: if Infector of Souls or Lord de Seis rolls lightning immune, either reset or take the dual-element respec.',
      'Use Telekinesis on the seals. An Act 3 elemental mercenary or a second element is the answer for the Grand Vizier and De Seis fights.',
    ],
    wear: [
      "Spirit sword, a shopped or rare res helm, Ancient's Pledge or Sanctuary, res-capped shopped gear, 52% FCR then 78% if a 10% FCR ring or amulet and a Spirit roll allow it.",
      'The lower resist wand (about 160,000 gold or one Ort rune and a chipped gem to recharge), and an Insight or Obedience mercenary.',
    ],
    lookFor: [
      'Shako, Skin of the Vipermagi, Crescent Moon, Spirit Monarch base, Treachery and Bulwark runes, 4-socket elite polearm bases, and the Hell Hellforge rune.',
      'Lightning skillers and light-resistance charms, and a Crack of the Heavens sunder charm in Terror Zones.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), maxroll(), hell(441), hell(2387), hell(3247), hell(3596), hell(3774), hell(3196), hell(4038), hell(3943), hell(4235), hell(5951), hell(3366), hell(3133), hell(4421)],
  },
  {
    id: 'hell-act4-to-act5-and-endgame',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Act 5, Ancients, Baal and the endgame target',
    play: [
      'Get the Glacial Trail waypoint and reset the Worldstone Keep spawn if it has Burning Souls.',
      'The Ancients need care: Korlic is always cold immune, Talic always fire immune and Madawc always lightning immune, so let the mercenary kill Madawc; MrLlama uses the town portal wall trick to keep him separate and drops mana potions on the ground.',
      'Reroll the Ancients by town portal until the affixes are survivable.',
      'In the Baal waves, Static Field the wave bosses, keep resistance up, run away from the Clone and chug thawing potions; reset the throne if it rolls souls.',
    ],
    wear: [
      'Spirit sword, 156 Strength Spirit Monarch or Stormshield, a plus-skill helm, 117% FCR if the gear allows (the Lightning breakpoint) or the highest Lightning breakpoint you have (78% is workable), res-capped gear, and a Might mercenary with Insight then Infinity.',
    ],
    lookFor: [
      "Griffon's Eye (level 76, -15 to -20% enemy lightning resistance), Harlequin Crest, Mara's Kaleidoscope (67), Arachnid Mesh (80), Eschuta's Temper (72), Ormus' Robes (75), Crack of the Heavens (75), Hellfire Torch (75), Annihilus (70).",
      'Infinity runes (Ber Mal Ber Ist), and Treachery and Andariel\'s Visage for the mercenary.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), leveling(), hell(5412), hell(4664), hell(4715), hell(4785), hell(5633), hell(5914), hell(6080), hell(6023)],
  },
]
