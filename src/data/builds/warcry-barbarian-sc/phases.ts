import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollWarCry)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const scNightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const scHell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)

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
      'Hit single targets with Bash and Mace Mastery while you clear the Den of Evil early for the skill point.',
      'Sell rings, amulets, charms and staves for gold and ignore the starting buckler because blocking early is slow.',
      'Kill elite packs for better experience and keep players 1 in the Den.',
    ],
    wear: [
      'Buy two Scepters from Akara after the Den of Evil and wear whatever armor and helm drops.',
      'Put chipped gems in any socketed gear you find.',
    ],
    lookFor: [
      '2-socket white helms and 2-socket body armor from Charsi for Nadir and Stealth later.',
      'Strangling Gas Potions kept on weapon swap for elites, plus Tomes and gold.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNormal(230), scNormal(305), rotwNormal(319), d2data()],
  },
  {
    id: 'double-swing-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Double Swing and the Countess',
    play: [
      'Use Double Swing with two one-handed weapons and throw gas potions into elite packs before you engage.',
      'Farm the Countess inside the Forgotten Tower for early runes and clear the tower on players 5 for experience.',
      'Kill elite packs rather than single monsters for faster levels.',
    ],
    wear: [
      'Two Scepters, Nadir in a 2-socket helm once Nef and Tir drop, and a 2-socket body armor kept empty for Stealth.',
      'Any belt, boots or gloves with life or resistances.',
    ],
    lookFor: [
      'Tal, Eth, Ith and El runes for Stealth, Malice and Spirit later, plus Ral, Nef and Tir for Gemmed gear.',
      '2-socket white helms and body armor from Charsi and drops.',
      'Refresh Charsi for bases at the start of each Countess run.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNormal(1123), scNormal(1665), rotwNormal(1325), d2data()],
  },
  {
    id: 'act2-flails',
    fromLevel: 12,
    toLevel: 17,
    title: 'Act 2 and the first Flails',
    play: [
      'Keep Double Swing going with Malice and a Gemmed Flail, and use Choking Gas Potions at 16 for area damage.',
      'Keep Battle Cry up to lower monster defense and damage, and Leap Attack becomes your mobility skill at 18.',
      'Kill Radament in Act 2 for the quest skill point.',
    ],
    wear: [
      'Shop Flails from Fara at level 14, which need 41 Strength and 35 Dexterity, then make Malice at 15 and Gemmed Flail with 3 Tal runes.',
      'Stealth in a 2-socket body armor at 17 and a Gemmed Cap with 2 Ral runes at 19.',
    ],
    lookFor: [
      'Flails at Fara and keep one 3-socket base for Black later.',
      'A Bone Shield from Drognan for a future Rhyme and a 3-socket shield for Ancients\' Pledge.',
      'Gem shrines and perfect gems for crafting and rerolling.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), rotwNormal(3222), rotwNormal(3355), scNormal(4254), d2data()],
  },
  {
    id: 'act3-act4-normal',
    fromLevel: 18,
    toLevel: 25,
    title: 'Acts 3 and 4 Normal',
    play: [
      'Use Leap Attack instead of running, add Frenzy charges at 24 for movement and attack speed, and melee packs after Battle Cry.',
      'Hold the Khalim\'s Will leveling stop in Flayer Jungle or Travincal around level 24 to 25 before smashing the Compelling Orb.',
      'Free Izual in Act 4 for the two skill points before the level 31 singer switch.',
    ],
    wear: [
      'Stealth, Malice plus Gemmed Flail, and a Gemmed Cap with 2 Ral runes against Flayer Shamans.',
      'A Staff of Teleportation on weapon swap from level 24 onward.',
    ],
    lookFor: [
      'A Staff of Teleportation at Ormus in Act 3 Normal between levels 19 and 23.',
      'A rare, kite or tower 3-socket shield for Ancients\' Pledge.',
      'The Hellforge ruby for Blood crafted gloves.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNormal(6900), rotwNormal(2789), d2data()],
  },
  {
    id: 'end-normal-cows-singer',
    fromLevel: 26,
    toLevel: 31,
    title: 'Act 5 Normal, Cows and the singer switch',
    play: [
      'Farm Eldritch the Rectifier and Pindleskin to 29, and kill Shenk on the way for the Act 5 potion discount.',
      'Clear the Ancients and Baal with the wand or javelin swap, then farm Normal Cows until two Crystal Swords drop.',
      'At level 31 the singer switch comes online with War Cry and two Spirit Crystal Swords; keep War Cry, Battle Orders and Battle Command up.',
    ],
    wear: [
      'Lore in a 2-socket helm is usable from 27, with the teleport staff on swap and two Spirit Crystal Swords ready at 31.',
      'A Sounding Javelin with +Warcries on swap from Malah is a cheap caster stat stick before Spirit.',
    ],
    lookFor: [
      'Two Crystal Swords in Normal Cows and an existing 4-socket Crystal Sword saves the Larzuk socket quest.',
      'A Wyrm\'s Wand of the Magus with mana over Faster Cast Rate and a Sounding Javelin from Malah.',
      'Runes for Spirit: Tal, Thul, Ort and Amn.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNormal(10440), scNormal(12144), scNormal(12324), scNightmare(4059), d2data()],
  },
  {
    id: 'nightmare-act1',
    fromLevel: 32,
    toLevel: 40,
    title: 'Act 1 Nightmare',
    play: [
      'Clear packs with War Cry and its stun, and keep Battle Orders and Battle Command up at all times.',
      'Clear the Nightmare Den of Evil and farm the Countess for the runeword rune set.',
      'Use the Black and Rhyme Crushing Blow swap on Andariel to lower her life, then finish with War Cry.',
    ],
    wear: [
      'Spirit Crystal Sword, shopped Nightmare boots, gloves and belt with resistances and faster run/walk, and Lore once a Sol drops.',
      'Insight on an Act 2 Prayer mercenary for doubled healing with Meditation.',
    ],
    lookFor: [
      'Tal, Thul, Ort, Amn, Sol, Shael, Io, Nef and Eth runes from the Nightmare Countess.',
      '2-socket body armor and 3-socket shield bases, plus a 4-socket polearm for Insight.',
      'High-resistance boots, gloves and belts from Charsi and Gheed, and a blue wand with +mana from Akara.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNightmare(510), scNightmare(834), scNightmare(1514), scNightmare(1966), scNightmare(2556), d2data()],
  },
  {
    id: 'nightmare-act2-act4',
    fromLevel: 41,
    toLevel: 52,
    title: 'Acts 2 to 4 Nightmare',
    play: [
      'War Cry and Battle Cry clear the campaign, and Taunt pulls ranged monsters and dangerous targets into melee range.',
      'Use Rhyme plus Black or Crushflange and Concentrate on act bosses, and add resistance small charms as they drop.',
      'Over-level in the tower or Nightmare Cows when kills slow down.',
    ],
    wear: [
      'Dual Spirit Crystal Swords as soon as the second base is socketed, Lore, and Insight on the mercenary.',
      'A crafted caster amulet for Faster Cast Rate and skills, and a shopped Demonhide Sash for the extra potion row.',
    ],
    lookFor: [
      'A second 4-socket sword base, amethyst, Ral and a jewel for caster amulet crafting, and perfect gems.',
      'Io for Black, Shael for Rhyme, resistance charms and a life leech helmet for the mercenary.',
      'A 4-socket polearm upgrade and a Larzuk socket for the second Spirit sword.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNightmare(2559), scNightmare(5300), scNightmare(5941), scNightmare(6165), scNightmare(6390), d2data()],
  },
  {
    id: 'nightmare-act5-hell-prep',
    fromLevel: 53,
    toLevel: 60,
    title: 'Act 5 Nightmare and Hell preparation',
    play: [
      'Clear Act 5 Nightmare, kill only the Throne of Destruction waves for levels and skip Baal himself once the quest is done.',
      'Add Eldritch and Pindleskin runs in the same game and enter Hell around level 60.',
      'Keep both Spirits, Battle Orders and Battle Command up, and use Taunt on ranged packs.',
    ],
    wear: [
      'Dual Spirits, Lore, Stealth or a resistance armor, Magefist if found, and shopped boots with faster run/walk and resistances.',
      'Keep the teleport staff on swap and give the mercenary Insight plus a life leech helm or armor.',
    ],
    lookFor: [
      'Cold, fire and lightning resistances at 75% before Hell, plus an FCR ring or amulet to sit on 105% Faster Cast Rate.',
      'A 3-socket helm and a 4-socket Gothic Plate for mercenary resistance runes.',
      'A Mara\'s Kaleidoscope or rare +skills amulet and a 4-socket Flail base for Heart of the Oak later.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), scNightmare(11760), scNightmare(12400), scHell(148), d2data()],
  },
  {
    id: 'hell-act1-act2',
    fromLevel: 61,
    toLevel: 70,
    title: 'Hell Acts 1 and 2',
    play: [
      'Physical immunes cannot be damaged by War Cry, so stun them and let the mercenary kill them or skip them.',
      'Reroll a physical immune Corpse Fire in the Den, keep Taunt for souls and ranged packs, and teleport past dense immune areas.',
      'Farm the Hell tower for runes and the Pit or Mausoleum for items when you need upgrades.',
    ],
    wear: [
      'Dual Spirits, Lore, Stealth, Magefist, a crafted FCR and resistance ring, and shopped ruby or resistance boots.',
      'Rhyme plus Black or Crushflange and Concentrate on bosses, and Insight on the mercenary with a resistance helm.',
    ],
    lookFor: [
      'A plated belt with high life or resistances from Act 1 Hell vendors and a 3-socket helm for the mercenary.',
      'Lem, Ko and Lum runes from the tower, plus Smoke or Ancients\' Pledge runes for the mercenary.',
      'A Spirit Monarch base for 156 Strength later and a 4-socket Flail for Heart of the Oak.',
    ],
    derived: true,
    sources: [derivedNoteSource(), scHell(244), scHell(367), scHell(650), scHell(1051), scHell(1489), rotwHell(31), rotwHell(202), rotwHell(967), d2data()],
  },
  {
    id: 'hell-act3-act5',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 3 to 5',
    play: [
      'Clear Travincal, rescue Anya for +10 all resistances, and stack potions plus thawing and antidote potions for the Ancients.',
      'Use the Crushing Blow swap on the Ancients and Baal, keep Battle Cry on Baal and drop him low before switching to War Cry.',
      'Baal at level 71 is level 99 and hard to hit, so expect a long fight and keep your mercenary alive.',
    ],
    wear: [
      'Keep the Hell kit from Act 1 and add Natural Resistance if resistances are short, plus Warcry skillers if found.',
      'Rhyme for Cannot Be Frozen and consider upgrading Lore to a +Warcries helm.',
    ],
    lookFor: [
      'Anya\'s +10 all resistances, the Izual +2 skill points reward, and any +Warcries grand charms.',
      'Lower Kurast and tower runes, a 4-socket Flail for Heart of the Oak, and Mara\'s or a +skills amulet.',
    ],
    derived: true,
    sources: [derivedNoteSource(), scHell(8670), scHell(10531), scHell(10885), rotwHell(5174), rotwHell(6292), endgame(), leveling(), d2data()],
  },
]
