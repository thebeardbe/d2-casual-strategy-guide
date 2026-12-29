import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.leveling)
const endgame = (): SourceRef => src(SOURCE.meteorb)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))

function derivedNoteSource(): SourceRef {
  return src(SOURCE.leveling, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'fire-bolt-and-den',
    fromLevel: 1,
    toLevel: 5,
    title: 'Fire Bolt and the Den of Evil',
    play: [
      'Open with Fire Bolt from range: it is the safer starter, with no melee range or shotgun aim.',
      'Clear the Den of Evil and pick up rings, amulets, jewels and charms to sell.',
      'Kill elite groups instead of single monsters for more experience.',
    ],
    wear: [
      'Wear whatever drops and buy potions and both tomes when gold allows.',
    ],
    lookFor: [
      '2-socket white helms and 2-socket white body armor from Charsi.',
      'Gold for potions, chipped gems, and a fire-skill staff or orb if one drops.',
    ],
    derived: true,
    sources: [derivedNoteSource(), fire(1, 46), normal(6, 0), guide(2, 30), normal(3, 39)],
  },
  {
    id: 'static-field-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Static Field, the Countess and the first runeword bases',
    play: [
      'Static Field arrives at 6; its level 1 radius is tiny, so close in before casting.',
      'Fire Bolt stays the damage skill; keep moving and use the terrain when packs run at you.',
      'Farm the Countess for runes and keep them in the stash.',
    ],
    wear: [
      'A 2-socket helm socketed with Tir for mana after each kill or Ral for fire resist, any body armor, and a 3-row belt if one drops.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir runes from the Countess.',
      '2-socket white body armor and a 2-socket white helm from Charsi, a 2-socket staff for Leaf, and 10% Faster Cast Rate rings and amulets.',
    ],
    derived: true,
    sources: [derivedNoteSource(), fire(1, 54), leveling(), normal(14, 49)],
  },
  {
    id: 'fire-ball-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Fire Ball, Stealth and the Countess loop',
    play: [
      'Fire Ball at 12 is the power spike: it clears packs in Normal and costs more mana than Fire Bolt.',
      'Keep the Countess loop going until Tal and Eth are banked.',
      'Mana can be tight before Spirit; lean on potions and a Tir helm until the level 30 respec.',
    ],
    wear: [
      'Stealth in a 2-socket white body armor at 17 for 25% FCR, 25% faster run/walk and 25% FHR.',
      'A Gemmed Cap with Ral or Tir and any 10% Faster Cast Rate jewellery.',
    ],
    lookFor: [
      'Tal and Eth for Stealth, and a 2-socket staff with +Fire Ball or +Fire Bolt for Leaf.',
      "A 3-socket white shield for Ancient's Pledge, a second non-magic 2-socket helm for Lore, sapphires and Tir runes.",
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      normal(43, 5),
      normal(43, 22),
      leveling(),
      guide(8, 14),
    ],
  },
  {
    id: 'teleport-and-act2-to-act3',
    fromLevel: 18,
    toLevel: 23,
    title: 'Teleport, Radament and the Act 2 to 3 push',
    play: [
      'Teleport at 18 changes the pace: use it to skip walls, reposition and pull the mercenary along.',
      'Use Telekinesis for knockback stun and to grab objects before Teleport comes online.',
      'Fire Ball clears Act 2 and Act 3 packs; keep Static Field for elites.',
    ],
    wear: [
      'Stealth, a Gemmed Cap, a belt with potion rows, Magefist if one drops, and a Leaf staff once you have a 2-socket base.',
    ],
    lookFor: [
      "A 3-socket white shield (Large Shield 34 Strength, Kite Shield 47) for Ancient's Pledge.",
      'Runes for Leaf, a 2-socket white helm for Lore, 10% FCR rings, and Ral runes for fire resist in Act 3 and 4.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      normal(72, 26),
      normal(93, 57),
      fire(2, 5),
      fire(2, 10),
      guide(7, 25),
    ],
  },
  {
    id: 'act4-to-act5-and-respec',
    fromLevel: 24,
    toLevel: 30,
    title: 'Act 4 to 5, the socket quest and the Frozen Orb respec',
    play: [
      'Kill Izual before Diablo for the extra skill points.',
      "Finish Act 5 quest 1 for the Larzuk socket and quest 2 for the Ancient's Pledge runes.",
      'Run the Secret Cow Level for a white Crystal Sword or Broad Sword and socket it with Larzuk for Spirit.',
      'At 30 the fire sheet becomes Frozen Orb at Akara before Nightmare.',
    ],
    wear: [
      "Stealth, Gemmed Cap, Ancient's Pledge as soon as the runes and base are ready, a Spirit sword at 25 if the base is socketed, Leaf until then.",
    ],
    lookFor: [
      'White Crystal Sword (43 Strength, preferred), Broad Sword (48) or Long Sword (55 Strength and 39 Dexterity).',
      "A 4-socket polearm or staff for the mercenary's Insight, 2-socket staves with +Fire Ball for Leaf, and levels on Act 5 monsters to reach 30.",
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      guide(2, 56),
      guide(3, 4),
      guide(3, 15),
      leveling(),
      normal(153, 34),
      normal(153, 48),
    ],
  },
  {
    id: 'nightmare-act1-frozen-orb',
    fromLevel: 31,
    toLevel: 35,
    title: 'Nightmare Act 1, Frozen Orb and the Spirit sword',
    play: [
      'Frozen Orb is the main skill now: aim so the orb explodes inside the target.',
      'Use Static Field on elites and bosses; its base radius is small.',
      'Do Nightmare quest 1 for the skill point, then farm the Nightmare Countess for Spirit and Lore runes.',
    ],
    wear: [
      'Spirit Crystal Sword and Lore as the runes land, shopped Nightmare resistance gloves, belt and boots, and Stealth until a better body armor appears.',
    ],
    lookFor: [
      'Tal, Thul, Ort, Amn and Sol from the Nightmare Countess, and a 4-socket polearm base for Insight.',
      'A red-background Wand of Lower Resistance from Akara or Drognan before level 36, 10% FCR rings and amulets, and Skin of the Vipermagi.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      nightmare(1, 0),
      nightmare(1, 26),
      leveling(),
      endgame(),
    ],
  },
  {
    id: 'frozen-orb-maxed-and-ice-bolt',
    fromLevel: 36,
    toLevel: 50,
    title: 'Nightmare road, Frozen Orb maxed and Ice Bolt',
    play: [
      'Keep pressing Nightmare with Frozen Orb, Static Field and Teleport.',
      'Use the lower resist wand on act bosses and tanky monsters.',
      'Frozen Orb maxes at 47, then Ice Bolt fills its only synergy; Nightmare has few immunities, so cold alone is fine here.',
    ],
    wear: [
      "Spirit sword, Lore, Ancient's Pledge or Moser's Blessed Circle, res-capped shopped gear, 63% FCR and Insight on the mercenary.",
    ],
    lookFor: [
      "Insight runes and a 4-socket polearm, Moser's Blessed Circle (53 Strength), Skin of the Vipermagi (43 Strength).",
      "The Oculus (level 42), Magefist (level 23), Trang-Oul's Claws (58 Strength), a plus-skill amulet, and 10% FCR rings to finish 63%.",
    ],
    derived: true,
    sources: [derivedNoteSource(), guide(3, 47), guide(3, 55), leveling(), nightmare(38, 26)],
  },
  {
    id: 'fire-secondary-and-hell-start',
    fromLevel: 51,
    toLevel: 62,
    title: 'The fire secondary and the first steps of Hell',
    play: [
      'Build the answer to cold immunes: the Meteor prerequisites, then Meteor.',
      'In Hell, cold immunes are handled by Meteor, Telekinesis knockback stun plus the mercenary, and by skipping.',
      'A Lower Resist wand covers the rest until Infinity, and Hell Andariel, Mephisto, Mausoleum and the other starter areas are the first farms.',
    ],
    wear: [
      "Spirit sword, Lore or a res rare helm, Ancient's Pledge or Moser's, 63% FCR, res-capped shopped gear, Lower Resist wand on swap, and Insight or Obedience on the mercenary.",
    ],
    lookFor: [
      'A Hell 4-socket Monarch (156 Strength) for a Spirit shield, Harlequin Crest (62), Sandstorm Trek (64).',
      "Treachery and Duress bases for the mercenary, elite 4-socket polearm bases, Tal Rasha's pieces, and Um and other Hellforge runes.",
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      guide(3, 20),
      endgame(),
      nightmare(38, 26),
      hell(0, 40),
    ],
  },
  {
    id: 'hell-act2-to-act4',
    fromLevel: 63,
    toLevel: 70,
    title: 'Hell Act 2 to 4, immunities and the Spirit Monarch',
    play: [
      'Meteor is the tool for cold immunes and single targets; use the mercenary and Telekinesis stun for anything immune to both elements and skip the rest.',
      'In the Ancients fight Korlic is always cold immune, Talic always fire immune and Madawc always lightning immune, and each can roll one more; reroll with a town portal until the pair you kill first is not immune to both elements.',
      'Glacial Spike freezes the packs that would otherwise trap you.',
    ],
    wear: [
      '156 Strength for a Spirit Monarch once you find a 4-socket Monarch in Hell, Spirit sword, plus-skill helm, 63% or 105% FCR, and 60% FHR from the two Spirit pieces, with res-capped shopped gear.',
    ],
    lookFor: [
      "A 4-socket Monarch, Harlequin Crest, Mara's Kaleidoscope (67), Tal Rasha's Adjudication (67).",
      "War Traveler (42), Trang-Oul's Claws, Aldur's Advance, an Um rune from the Hellforge, and elite polearms for Infinity.",
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      endgame(),
      leveling(),
      nightmare(4, 37),
      nightmare(32, 47),
    ],
  },
  {
    id: 'hell-act4-to-act5-endgame',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Act 4 and 5, Ancients, Baal and the endgame sheet',
    play: [
      'Static Field the wave bosses and keep falling meteors on Baal; Teleport away from the clone.',
      'Use the mercenary to hold cold immune waves while Meteor ticks.',
      'At 75 the level pages end on Meteor 20 and Fire Mastery 3; the 8 Nightmare and Hell quest points finish the sheet on the Endgame page.',
    ],
    wear: [
      'Spirit sword, Spirit Monarch, plus-skill helm, res-capped shopped gloves, boots and belt, Insight or Infinity on a Might mercenary, and Call to Arms and Spirit on swap for Battle Command and Battle Orders.',
    ],
    lookFor: [
      "Death's Fathom (73), Ormus' Robes (75), Mara's Kaleidoscope (67), Harlequin Crest (62).",
      "Tal Rasha's Guardianship (71, 84 Strength), a Chains of Honor base, and Andariel's Visage and Fortitude for the mercenary.",
    ],
    derived: true,
    sources: [derivedNoteSource(), endgame(), guide(13, 11)],
  },
]
