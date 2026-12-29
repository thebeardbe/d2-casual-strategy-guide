import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollNova)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)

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
      'Clear the Den of Evil on players 1 and kill elite and boss packs over single monsters, which are worth far more experience.',
      'Run players 8 outside the Den and skip Rakanishu or kill only his minions because he is lightning enchanted.',
      'Pick up rings, amulets and charms to sell and take Experience and Skill shrines when they appear.',
    ],
    wear: [
      'Wear whatever drops.',
      'Buy a Short Staff of Charged Bolt from Akara as gold allows: +2 costs about 3,400 to 3,500 gold and +3 about 5,500 or more.',
      'Carry both tomes plus life, mana and stamina potions, and put Strangling Gas potions on the swap for tanky elites.',
    ],
    lookFor: [
      '2-socket white body armor and 2-socket white helms from Charsi for Stealth and Lore; never blue or magic bases.',
      'A +Charged Bolt staff, 10% Faster Cast Rate rings and amulets, chipped gems and gold.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(165), normal(306), normal(323), normal(503), normal(653), normal(767), normal(844), normal(904), normal(1540)],
  },
  {
    id: 'static-field-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Static Field, Frost Nova and the Countess runes',
    play: [
      'Weaken packs with Static Field and slow them with Frost Nova before finishing with Charged Bolt.',
      'Static Field has a tiny radius at level 1 and becomes usable around skill level 3.',
      'Reach the Black Marsh waypoint and farm the Countess on players 1, where she drops more runes than on higher player counts; keep the runes in the stash.',
      'Stay on players 8 for normal zone experience and focus boss groups.',
    ],
    wear: [
      'A 2-socket helm with Ral for fire resist or Tir for mana per kill, a 2-socket white body armor once Charsi sells one, and any 10% FCR ring or amulet.',
      'The 3-row belt at 25 Strength comes at level 13.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir runes from the Countess, 2-socket white armor and helms from Charsi each run.',
      'A Wand of the Apprentice with 10% FCR once you already hold one 10% FCR ring or amulet, gold and mana potions.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(1044), normal(1205), normal(1792), normal(1850), normal(2024), normal(2994), normal(904)],
  },
  {
    id: 'nova-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Nova takes over and Stealth comes online',
    play: [
      'Nova becomes available at 12 and is the main clear from 13; do not lean on level 1 Nova.',
      'Open elites with Frost Nova then 3 to 6 Static Fields, then a couple of Novas to finish.',
      'When monsters are already one or two shot, skip Static Field and use Nova\'s area to put packs into hit recovery.',
      'Skip Tainted and other lightning-resistant monsters where possible, and drop to players 3 or 1 for Andariel: Static her to 1 life, then Nova.',
    ],
    wear: [
      'Stealth at 17 in a 2-socket white body armor (Tal + Eth) for 25% FCR, 25% faster run/walk and 25% FHR.',
      'A Gemmed Cap, a 3-row belt at 25 Strength for 12 potion slots from level 13, and any 10% FCR jewelry.',
      'Stealth alone is 25% FCR; a 10% ring or amulet puts you at 35%, and a 20% FCR wand plus Stealth reaches 45% and passes the 37% breakpoint.',
    ],
    lookFor: [
      'Tal and Eth for Stealth, 2-socket white armor and a 2-socket white helm for Lore, Tir and sapphires for mana.',
      'An Orb with +x Nova in Act 2 and Act 3, a 3-socket white shield for Ancient\'s Pledge, and gold for mana potions.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(1291), normal(1336), normal(1367), normal(2024), normal(2214), normal(4026), normal(4072)],
  },
  {
    id: 'teleport-and-act2-to-act3',
    fromLevel: 18,
    toLevel: 23,
    title: 'Teleport, Radament and the Act 2 to Act 3 push',
    play: [
      'Teleport unlocks at 18 and lets you cross walls and reposition.',
      'Kill Radament for the extra skill point when you can use it.',
      'Act 2 beetles do not fire charged bolts when hit by Static Field, so Static Field them freely.',
      'Use the Ruined Temple in Kurast Bazaar (the temple facing bottom-left) and its unique monster as a repeatable level spot up to about 24, and aim for at least level 19.8 by the end of Act 3.',
      'Travincal and Mephisto are easiest on players 1; chug thawing potions for Duriel and Mephisto because each gives 50% cold resistance for 30 seconds and each extra potion adds 30 seconds.',
    ],
    wear: [
      'A belt from Farah for extra potion rows, a Gemmed Cap with Ral at 19, Stealth, and a 2-socket helm for Lore when the runes arrive.',
      'Ancient\'s Pledge as soon as you have Ral Ort Tal and a 3-socket Large Shield (34 Strength) or Kite Shield (47 Strength).',
      'Aim for 37% or more FCR from a wand or jewelry.',
    ],
    lookFor: [
      '3-socket shields from Farah, a 2-socket white helm for Lore, and a Wand of the Magus from Ormus at level 23 or later if it reaches the 63% breakpoint.',
      'An Orb or staff with +x Nova, and resists on rings, amulets and charms.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(2380), normal(2564), normal(3307), normal(3447), normal(3776), normal(4227), normal(4501)],
  },
  {
    id: 'act4-to-act5-and-normal-end',
    fromLevel: 24,
    toLevel: 26,
    title: 'Act 4 and 5, the socket quest and the end of Normal',
    play: [
      'Stay on players 1 in Act 4 because the experience there is poor except Izual; kill Izual before Diablo for two skill points.',
      'In Act 5 do quests 1 and 2 for the Larzuk socket reward and the Ral, Ort, Tal runes.',
      'Farm Eldritch and the Bloody Foothills on players 8 for a few levels, and use the Secret Cow Level for a white sword base.',
      'Do the Ancients on players 1 and watch Talic\'s Whirlwind, then Baal on players 1 and pick up Anya\'s +10% all resistance reward before leaving Normal.',
    ],
    wear: [
      "Stealth, Gemmed Cap, Ancient's Pledge once the runes are turned in, and a Spirit sword as soon as Larzuk sockets a white sword at 25.",
      'Resist gear and thawing potions for Diablo.',
    ],
    lookFor: [
      'A white Crystal Sword (43 Strength, preferred), Broad Sword (48, MrLlama\'s preferred) or Long Sword (55 Strength, 39 Dexterity) from Act 5 or the Cow Level for the Larzuk 4-socket Spirit base.',
      'A 4-socket polearm (Bill 95 Strength, Halberd 75/47) for Insight, Ral Ort Tal, charms, and a 2-socket helm with Tir for mana per kill.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(4544), normal(4701), normal(5095), normal(5268), normal(5431), normal(5619), normal(5693), normal(5842), normal(6104)],
  },
  {
    id: 'nightmare-act1-spirit-lore',
    fromLevel: 27,
    toLevel: 35,
    title: 'Nightmare Act 1, Spirit, Lore and the wand',
    play: [
      'Nova plus Static Field carries Nightmare Act 1.',
      'Do the Nightmare Den of Evil for its skill point and farm the Nightmare Countess on players 1 for Tal, Thul, Ort and Amn plus Sol.',
      'Shop a Wand of Lower Resistance between levels 30 and 35 from Akara or Drognan in Nightmare: only red-background wands, looking for charges and not a Necromancer-only Lower Resist.',
      'Fight Nightmare Andariel on players 1; use the wand on her and on other act bosses once usable at 36.',
    ],
    wear: [
      'Spirit sword, Lore, Stealth and Ancient\'s Pledge as the runes and bases arrive, plus shopped Nightmare resistance gear: Coral Heavy Gloves, a Garnet Belt of the Colossus, Coral Heavy Boots of Haste or similar.',
      'Keep a rare imbued circlet if you get one and aim for 63% FCR: Spirit sword 25 to 35% plus Stealth 25% gives 50 to 60%, so a 28% or better Spirit plus one 10% FCR piece or two FCR pieces reach 63%.',
    ],
    lookFor: [
      'Tal, Thul, Ort, Amn and Sol runes, a white Broad Sword or Long Sword for a guaranteed 4-socket Spirit, and a 4-socket Bill or other polearm for the mercenary\'s Insight.',
      'Ral runes, red-background Lower Resist wands, 3-socket helms for Bulwark or Treachery, and a Crystal Sword past Nightmare Tower level 3 can get 6 sockets from Larzuk so prefer Broad or Long Sword there.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), nightmare(0), nightmare(60), nightmare(181), nightmare(331), nightmare(461), nightmare(575), nightmare(1343), nightmare(1469), nightmare(1875), nightmare(2183), nightmare(2657)],
  },
  {
    id: 'lightning-mastery-maxed',
    fromLevel: 36,
    toLevel: 50,
    title: 'Lightning Mastery maxed, Nightmare progress and Nightmare Mephisto',
    play: [
      'Use the Lower Resist wand on tanky monsters and act bosses from 36.',
      'Keep pressing through Nightmare Act 2 and Act 3; Nightmare Mephisto is a strong farm stop for Skin of the Vipermagi, The Oculus, Magefist and Lidless Wall.',
      'Kill Radament for the skill point and pick up Lam Esen\'s Tome in Kurast Bazaar.',
      'Farm the Flayer Jungle on players 8 for experience and poppables (logs, chests and bodies for 4-socket polearms), and give the mercenary an Insight if you use one.',
      'Open lightning enchanted and lightning immune bosses with the wand, mercenary or Telekinesis stun, or skip them, and start the Nightmare Hellforge.',
    ],
    wear: [
      'Spirit sword, Lore or the imbued circlet, Stealth, res-capped shopped gloves, boots and belt, the Anya resistance scroll, the Lower Resist wand, and 63% FCR.',
      'Swap the chest for Skin of the Vipermagi if it drops.',
    ],
    lookFor: [
      "Shael, Thul and Lem for the mercenary's Treachery, Shael Io Sol for Bulwark, a 3-socket helm, and Ko Ko Mal for a Sanctuary shield if resistances need it.",
      'Ko or Pul runes from the Nightmare and Hell Forges, Skin of the Vipermagi, The Oculus, Magefist, Lidless Wall and resistance charms.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), maxroll(), nightmare(1800), nightmare(2183), nightmare(2657), nightmare(2783), nightmare(2870), nightmare(3030), nightmare(3097), nightmare(3172), nightmare(3498), hell(893)],
  },
  {
    id: 'nightmare-baal-and-hell-start',
    fromLevel: 51,
    toLevel: 62,
    title: 'Nightmare Baal, Terror Zones and the first steps of Hell',
    play: [
      'Take Nightmare Ancients and Baal; drop a town portal and reset the Ancients if any of them rolls lightning immune or lightning enchanted, and watch Madawc and Talic.',
      'Nightmare ends around level 57 to 60. Farm Nightmare Eldritch and the Bloody Foothills on players 8 and Nightmare Terror Zones, which reach monster level 71, before entering Hell.',
      'In Hell clear the Den of Evil on players 1 after checking Corpsefire is not lightning immune or lightning enchanted; Hell Countess, Hell Andariel and Hell Mephisto are the early farm stops.',
      'Teleport past lightning immunes: Stony Field is full of them, while Dark Wood and Cold Plains are mostly clean.',
    ],
    wear: [
      'The same res-capped Nightmare kit, 63% or more FCR, the Lower Resist wand on swap or in inventory.',
      'Take any Hell upgrade that drops: a 4-socket Monarch if you plan Spirit Monarch, or Thresher and elite polearm bases for the mercenary.',
    ],
    lookFor: [
      'A 4-socket Monarch (156 Strength, level 54, Hell area 72+ or Hell Cows) for Spirit shield, Ko and Pul runes from Hell Countess, and a white Flail from Normal Cows for a guaranteed 4-socket Heart of the Oak base.',
      'Shako, Skin of the Vipermagi, The Stone of Jordan, Thresher, charms and lightning skill grand charms.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), nightmare(3760), nightmare(4067), nightmare(4372), nightmare(4481), nightmare(4836), hell(6), hell(66), hell(393), hell(619), hell(933), hell(1081), hell(1139)],
  },
  {
    id: 'hell-act2-to-act4-immunities',
    fromLevel: 63,
    toLevel: 70,
    title: 'Hell Act 2 to Act 4, immunities and Chaos',
    play: [
      'Act 2 and Act 3 Hell have many lightning immunes; use the Lower Resist wand on groups, Telekinesis stun plus the mercenary for tough single immunes, and Teleport past the rest.',
      'Travincal only needs one Council member killed, so isolate one that is not lightning immune, and Hell Mephisto and Hell Andariel are the repeatable gear stops.',
      'Arcane Sanctuary is a strong Nova farm once you are stronger. In Act 4 kill Izual for the two points and go slowly in the Chaos Sanctuary.',
      'Check each seal boss for lightning immune or lightning enchanted, pull packs into cleared space one at a time, and use Telekinesis on the seals; reset the area or take a Hydra or Frozen Orb hybrid respec if Infector of Souls or Lord de Seis rolls lightning immune.',
      'MrLlama says a level 63 character in Hell Chaos is low and recommends farming a Heart of the Oak and reaching the mid or high 70s first.',
    ],
    wear: [
      'Res-capped gear, Spirit sword, Ancient\'s Pledge, Splendor or Spirit Monarch as available, the Lower Resist wand, and 105% FCR when you get there.',
      'Take a second element if you use the hybrid respec, and chug thawing potions for Duriel plus poison resist gear for Act 3.',
    ],
    lookFor: [
      'Lum, Io and Sol for a Memory pre-buff staff (MrLlama finds a 4-socket +3 Energy Shield staff in Nightmare and says Memory would make a level 9 Energy Shield buff).',
      'A 4-socket Thresher or elite polearm for the mercenary, Um for Crescent Moon or Duress, Shako, Vipermagi, lightning skillers, and a lightning sunder charm in Hell Terror Zones.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), hell(968), hell(1670), hell(1793), hell(1904), hell(1916), hell(2197), hell(2429), hell(2480), hell(2806), hell(3004), hell(3057), nightmare(2870)],
  },
  {
    id: 'hell-act5-and-endgame-target',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Act 5, the Ancients, Baal and the endgame target',
    play: [
      'In Hell Act 5 drop a town portal and reset the Ancients if they roll lightning immune or lightning enchanted; use Hydra or Frozen Orb plus the mercenary on immune Ancients while avoiding Talic\'s Whirlwind.',
      'In the Worldstone Keep and Throne, drag a bad wave outside the throne room and Teleport back inside to skip it.',
      'Wave 3 is lightning enchanted so fight it on players 1, the final wave on players 3, and Baal on players 1.',
      'After Baal, farm Hell Terror Zones (Cold Plains on players 8 avoiding the lightning-immune Pike women, Dark Wood, Black Marsh, Lost City, and Flayer Jungle only when it rolls cold immunes; Frigid Highlands and Eldritch are good but not on players 8 at this gear level).',
      'Hell Countess, Hell Andariel, Hell Mephisto, Arcane Sanctuary and Hell Cows are the repeatable loops. Switch toward the endgame target once you have 105% FCR, maxed Nova, Lightning Mastery and Static Field, and enough mana for Energy Shield.',
    ],
    wear: [
      'The res-capped kit plus any of Skin of the Vipermagi, Shako, Magefist, Arachnid Mesh, Spirit Monarch, Heart of the Oak, Crescent Moon, Oculus or Eschuta\'s that drops; target 105% FCR.',
      'Do not switch to Energy Shield without Telekinesis and a real mana pool; if you stay life-based, Hydra or Frozen Orb handles immunes.',
    ],
    lookFor: [
      'Griffon\'s Eye, Arachnid Mesh, Ormus\' Robes, Eschuta\'s Temper, Spirit Monarch, Heart of the Oak, and Infinity runes (Ber Mal Ber Ist) with a 4-socket Scythe or elite polearm base.',
      'Crack of the Heavens (lightning sunder), Hellfire Torch, Annihilus, Gheed\'s Fortune, lightning skill grand charms, and small charms with mana or resistances.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), hell(3755), hell(4067), hell(4224), hell(4375), hell(4999), hell(5067), hell(5167), guide(264)],
  },
]
