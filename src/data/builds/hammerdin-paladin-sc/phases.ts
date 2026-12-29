import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollHammerdin)
const guide = (at: number): SourceRef => src(SOURCE.hammerGuide, at)
const paladinLv = (at: number): SourceRef => src(SOURCE.paladinLeveling, at)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Clear the Den of Evil first and pick up rings, amulets and charms to sell.',
      'Use Might from level 2 and Sacrifice against tanky monsters, and target elite packs over single monsters.',
      'Return to town, sell to Charsi, then buy a Scepter, Life and Stamina potions and both Tomes if gold allows.',
    ],
    wear: [
      'Wear a shopped Scepter and whatever armor drops.',
      'Keep chipped gems in the stash for Scepter rerolls later.',
    ],
    lookFor: [
      'Paladin shields with 3 sockets and resistances.',
      'Rings and amulets with 10% Faster Cast Rate.',
      'White 2-socket body armor, 2-socket helm and 2-socket Scimitar bases at Charsi.',
    ],
    derived: true,
    sources: [leveling(), paladinLv(84), paladinLv(90)],
  },
  {
    id: 'holy-fire-carries',
    fromLevel: 6,
    toLevel: 11,
    title: 'Holy Fire carries',
    play: [
      'Activate Holy Fire and keep it on while you clear Act 1.',
      'Carry a Scimitar in the main weapon swap and throw Strangling Gas Potions from the second swap into elite packs.',
      'Fight to the Black Marsh waypoint and farm the Countess in the Forgotten Tower for runes.',
    ],
    wear: [
      'Use Holy Fire with a Scimitar.',
      'Make a Steel Scimitar (Tir El) once the runes drop.',
      'Keep chipped gems for later Scepter rerolls.',
    ],
    lookFor: [
      'Tal, Eth, Ral, Tir and El runes.',
      'White 2-socket body armor, helm and Scimitar bases.',
      'Paladin shields with resistances.',
      'Refresh Charsi at the start of each Countess run.',
    ],
    derived: true,
    sources: [leveling(), paladinLv(373), paladinLv(419)],
  },
  {
    id: 'zeal-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Zeal and first runewords',
    play: [
      'Use Zeal as your main attack and Charge for mobility, and stock mana potions for Charge.',
      'Kill Andariel in the Catacombs and pick up a Belt from Farah in Lut Gholein.',
      'Kill Radament, then use the Horadric Cube to reroll Magic Scepters with 1 Magic Scepter plus 3 Chipped Gems.',
      'Keep only Scepters with +skills, target +Blessed Hammer, and buy Magic Scepters from Act 1 or Drognan.',
    ],
    wear: [
      'Wear Stealth at level 17 (Tal Eth in a 2-socket body armor).',
      'Use Zeal with Holy Fire and a Scimitar or Steel, plus the belt from Farah.',
    ],
    lookFor: [
      'Strangling Gas Potions refilled by selling and rebuying.',
      'A 3-socket Paladin shield for Ancients\' Pledge.',
      'Chipped gems and rings or amulets with 10% FCR.',
    ],
    derived: true,
    sources: [leveling(), paladinLv(114), paladinLv(457)],
  },
  {
    id: 'hammer-respec',
    fromLevel: 18,
    toLevel: 19,
    title: 'Respec to hammers before Mephisto',
    play: [
      'Holy Fire falls off against Act 3 fire resistance, so do the Lam Esen\'s Tome quest and any Act 3 temples.',
      'Use Akara\'s free respec at level 19 before Mephisto so Blessed Hammer takes over.',
      'From then on cast Blessed Hammer with Concentration active and kite monsters into a pre-cast hammer field.',
    ],
    wear: [
      'Wear Stealth, a Gemmed Cap with Ral runes at level 19 and a Paladin shield.',
      'Use a +Blessed Hammer Scepter or any 10-20% FCR weapon.',
    ],
    lookFor: [
      'A 3-socket Paladin shield with resistances for Ancients\' Pledge.',
      'Scepters with +skills and a second Ral rune for the helmet.',
      'Chipped gems for more Scepter rerolls.',
    ],
    derived: true,
    sources: [leveling(), paladinLv(148), paladinLv(282), guide(447)],
  },
  {
    id: 'end-of-normal',
    fromLevel: 20,
    toLevel: 25,
    title: 'Act 4, Act 5 and Cows',
    play: [
      'Cast Blessed Hammer with Concentration through Izual and Diablo.',
      'Complete every Act 5 quest except Nihlathak and keep the socket reward for later.',
      'Shop a Staff of Teleportation at Ormus between levels 20 and 23, then equip it at level 24.',
      'After Baal open the Secret Cow Level for a white Crystal Sword or Broad Sword, socket it with Larzuk and kill Throne waves to reach level 26.',
    ],
    wear: [
      'Wear Stealth, Gemmed Cap, a +Blessed Hammer or FCR weapon and Ancients\' Pledge in a 3-socket Paladin shield.',
      'Keep the Battle Staff of Teleportation on swap at level 24.',
    ],
    lookFor: [
      'A white Crystal Sword or Broad Sword in Normal Cows; Cow-level swords get 4 sockets at Larzuk.',
      'Paladin shields and a 4-socket sword drop that saves the quest.',
      'Tal, Thul, Ort and Amn runes in the stash for Spirit.',
    ],
    derived: true,
    sources: [leveling(), paladinLv(636), paladinLv(654)],
  },
  {
    id: 'nightmare-start',
    fromLevel: 26,
    toLevel: 35,
    title: 'Nightmare Act 1 and Spirit',
    play: [
      'Clear the Nightmare Den of Evil and farm the Countess for runes.',
      'Make Lore and Spirit as soon as the runes and bases are ready, and keep a second set for a second Spirit.',
      'Kill Andariel and shop Nightmare resistance gear.',
    ],
    wear: [
      'Wear Spirit Crystal Sword, Lore and Stealth or Smoke.',
      'Use Nightmare-shopped resistance boots, gloves and a belt, lightning and fire first.',
      'Put Insight on the Act 2 mercenary as soon as the runes are ready.',
    ],
    lookFor: [
      '2 Tal, 2 Thul, 3 Ort, 2 Amn and 1 Sol runes for two Spirits and Lore.',
      'White 2-socket body armor and 4-socket Paladin shields with high resistances.',
      'A 4-socket polearm for Insight, plus 10% FCR rings and amulets.',
    ],
    derived: true,
    sources: [leveling(), endgame(), paladinLv(636), paladinLv(572)],
  },
  {
    id: 'blessed-hammer-max',
    fromLevel: 36,
    toLevel: 45,
    title: 'Nightmare Acts 2 and 3',
    play: [
      'Blessed Hammer reaches 20 at level 37; keep Concentration up and alternate the synergies.',
      'Use the teleport staff to cross the Maggot Lair because hammers stop on walls.',
      'Continue through the Council and Mephisto in Nightmare.',
    ],
    wear: [
      'Wear Spirit sword, Lore and Stealth, Smoke or Skin of the Vipermagi if found.',
      'Use shopped resist gear and the Insight mercenary.',
      'Keep the Staff of Teleportation on swap.',
    ],
    lookFor: [
      'Paladin shield bases with high resistances: Akaran Targe 44 Str, Akaran Rondache 59 and Protector Shield 69.',
      'A 4-socket base for the Nightmare Act 5 Spirit Targe.',
      'Insight runes (Ral Tir Tal Sol) and Sol, Ort or Amn runes, plus resistance charms.',
    ],
    derived: true,
    sources: [leveling(), paladinLv(264), paladinLv(654), paladinLv(543), endgame()],
  },
  {
    id: 'spirit-targe-fcr',
    fromLevel: 46,
    toLevel: 55,
    title: 'Spirit Targe and 75% FCR',
    play: [
      'Progress Nightmare and make the Spirit Targe as soon as the Nightmare Act 5 socket quest is complete.',
      'Two Spirits plus jewellery reach the 75% FCR breakpoint; keep casting hammers with Concentration.',
      'Kill the Nightmare Ancients and Baal.',
    ],
    wear: [
      'Wear Spirit sword and Spirit Targe, Lore and shopped resist gear.',
      'Use the Insight mercenary and reach 75% FCR.',
    ],
    lookFor: [
      'A high-resistance Paladin shield for Spirit: Sacred Targe 86 Str and base level 47 is the goal.',
      'FCR jewellery such as two Rings of the Apprentice and an Amulet of the Apprentice, or Magefist.',
      'An elite 4-socket polearm for the mercenary and charms to cap resistances.',
    ],
    derived: true,
    sources: [leveling(), endgame(), paladinLv(654), breakpoints()],
  },
  {
    id: 'hell-act1-2',
    fromLevel: 56,
    toLevel: 65,
    title: 'Hell Acts 1 and 2',
    play: [
      'Enter Hell only with cold, fire and lightning resistances capped at 75%.',
      'Hammers kill almost everything except magic immunes; use Smite and the mercenary on them.',
      'Farm the Countess and Andariel if kills slow down, keep Concentration up and use Vigor or Charge to move.',
    ],
    wear: [
      'Wear dual Spirit, Lore or a +skills helm and resistance-capped shopped gear.',
      'Give the Insight mercenary resistance and life gear.',
    ],
    lookFor: [
      'Elite Paladin shield bases such as Sacred Targe or Sacred Rondache.',
      'Elite polearm bases for the mercenary.',
      'Harlequin Crest, Skin of the Vipermagi, Magefist, Stone of Jordan and Arachnid Mesh.',
      'A 4-socket Flail (41 Str and 35 Dex) for Heart of the Oak, plus runes for HotO (Ko Vex Pul Thul) and Call to Arms.',
    ],
    derived: true,
    sources: [leveling(), endgame(), paladinLv(748)],
  },
  {
    id: 'hell-finish',
    fromLevel: 66,
    toLevel: 75,
    title: 'Hell Acts 3 to 5',
    play: [
      'Clear Hell Acts 3 to 5, take the Hell quest skill points from Den of Evil, Radament and Izual, rescue Anya, then kill the Ancients and Baal.',
      'For Wave 2 in the Throne of Destruction lure the Skeleton mages out of Unraveler revive range, then move behind the Unravelers and Charge them out or target Achmel first.',
      'Use Smite and the mercenary, or Renewed Black Cleft with magic pierce, for magic immunes.',
    ],
    wear: [
      'Wear the Hell kit with two Spirits, 75% or 125% FCR and max block with Holy Shield on if following the Maxroll Standard setup.',
      'Swap to Call to Arms for Battle Command twice and Battle Orders, and cast Holy Shield on the swap with the higher skill level.',
    ],
    lookFor: [
      'Hell bosses and elite packs for uniques.',
      'Terror Zone sunder charm Renewed Black Cleft, Gheed\'s Fortune, Hellfire Torch (Paladin) and Annihilus.',
      '+Combat Skills grand charms and Enigma runes (Jah Ith Ber).',
      'Heart of the Oak, Arachnid Mesh, Sling and Hellwarden\'s Will.',
    ],
    derived: true,
    sources: [leveling(), endgame(), guide(800), paladinLv(765)],
  },
]
