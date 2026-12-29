import type {
  Breakpoint,
  BuildEndgame,
  EndgameNote,
  EndgameStatTarget,
  SourceRef,
} from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './endgameMercGear'
import { FARMING_SPOTS } from './endgameFarms'

const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const endgame = (): SourceRef => src(SOURCE.mrSummon)
const breakpoints = (): SourceRef => src(SOURCE.mrBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlHell, ts(minutes, seconds))

const statTargets: EndgameStatTarget[] = [
  {
    stat: 'Strength',
    target: '48 for a Broad Sword Spirit base and a 47 Strength Kite Shield at level 75; 65 for Jalal\'s Mane, 95 for War Traveler or Aldur\'s Advance, and about 100 with Enigma toward a 156 Strength Spirit Monarch.',
    note: 'Strength only unlocks gear and never raises pet damage. The level 75 plan has 33 points for 48 total Strength; with Enigma at 75 (+56 Strength) roughly 100 hard Strength covers a 156 Monarch. Send every other point to Vitality.',
    sources: [endgame(), leveling(), normal(85, 56), d2data()],
  },
  {
    stat: 'Dexterity',
    target: 'Base 20 with 0 allocated points; 35 for a Flail Heart of the Oak or Call to Arms, 59 for a Berserker Axe Beast, 75 for Wizardspike and 136 for a Phase Blade. Softcore has no block target.',
    note: 'Dexterity only unlocks gear. Maxroll\'s Standard and Magic Find variants take enough for gear and put all spare points into Vitality; only Hardcore adds Dexterity for 75% block with Stormshield.',
    sources: [endgame(), normal(86, 13), hell(5, 32), d2data()],
  },
  {
    stat: 'Vitality',
    target: 'All remaining points; 342 points at level 75 for 367 total Vitality.',
    note: 'Vitality gives 2 life per point and is your main defense; Oak Sage multiplies that pool by 5% per level and Werebear adds more life. The 375 points at level 75 are 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy including the 5 Normal Lam Esen points. Nightmare and Hell Lam Esen adds 10 more for Vitality.',
    sources: [endgame(), normal(0, 40), guide(7, 4), d2data()],
  },
  {
    stat: 'Energy',
    target: 'Base 20 with 0 allocated points.',
    note: 'Mana comes from Spirit, Lore and an Insight mercenary. The playthrough put nothing in Energy and the plan keeps 0 after the level 26 respec.',
    sources: [endgame(), guide(7, 0), normal(86, 18), d2data()],
  },
]

const breakpointList: Breakpoint[] = [
  {
    name: 'Faster Cast Rate (FCR)',
    target: 'Aim for 99% FCR first, then 163% for fast Enigma Teleport; 46% and 68% are acceptable early stops.',
    note: 'Human-form Druid thresholds are 0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163. The Standard setup reaches 99% on the main loadout and the Magic Find variant reaches 163% with Heart of the Oak and a 20% FCR circlet or amulet. FCR only speeds the animation, not internal cooldowns.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Faster Hit Recovery (FHR)',
    target: 'Aim for the 63% FHR breakpoint with a one-handed swinging weapon such as a sword or Flail.',
    note: 'One-handed swinging weapon thresholds are 0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456. Other weapons such as staves and polearms use 0, 5, 10, 16, 26, 39, 56, 86, 152 and 377.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Faster Block Rate (FBR)',
    target: 'No Softcore target; only the Hardcore variant uses block breakpoints with Stormshield.',
    note: 'Human-form FBR thresholds are 0, 6, 13, 20, 32, 52 and 86. Maxroll says FBR is not required for survivability on this build on Softcore.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Werebear form',
    target: 'Werebear FCR is 0, 7, 15, 26, 40, 63, 99 and 163 for 16 to 9 frames.',
    note: 'Werebear FHR is 0, 5, 10, 16, 24, 37, 54, 86, 152 and 360, and FBR is 0, 5, 10, 16, 27, 40, 65 and 109. You cannot cast Teleport while shapeshifted.',
    sources: [breakpoints(), endgame()],
  },
  {
    name: 'Mercenary Jab',
    target: '9 frame Jab at 75% increased attack speed.',
    note: 'The Standard and Ubers Mercenary setups reach 9 frame Jab for reliable Decrepify procs, and the Magic Find variant reaches it with 75% increased attack speed from Treachery.',
    sources: [endgame()],
  },
]

const notes: EndgameNote[] = [
  {
    title: 'Softcore priorities',
    text: 'Softcore has no block target and no Hardcore safety requirements. Maxroll Standard and Magic Find take Strength for gear and put all spare points into Vitality, while Dexterity stays at base 20 unless a base such as a Flail needs 35.',
    sources: [endgame(), normal(86, 13), d2data()],
  },
  {
    title: 'Hardcore differences',
    text: 'Hardcore swaps Spirit Monarch for Stormshield, maxes Oak Sage instead of Heart of Wolverine, stacks 175 total resistances in Hell and adds Thundergod\'s Vigor for Burning Souls. Stormshield plus Enigma reaches 43% damage reduction and Dexterity goes to 75% block.',
    sources: [endgame(), d2data()],
  },
  {
    title: 'Leveling route',
    text: 'Maxroll\'s endgame guide assumes a level 75 character from its fire and wind leveling route, while the playthrough levels as a summoner from level 1 and respecs before Normal Mephisto at 26. This plan uses the summoner route so it does not repeat the Fire Druid or Wind Druid leveling paths.',
    sources: [endgame(), leveling(), normal(126, 55), guide(2, 33)],
  },
  {
    title: 'Max order',
    text: 'Maxroll maxes Raven first, then Summon Dire Wolf, Summon Grizzly, Summon Spirit Wolf and Heart of Wolverine; the 2021 guide and Hell playthrough preferred bear before dire wolf. Both agree Raven comes first and Spirit Wolf comes after the two physical pets, so the newer Maxroll order wins.',
    sources: [endgame(), nightmare(164, 28), hell(4, 45)],
  },
  {
    title: 'Spirit choice',
    text: 'Standard runs one point in Oak Sage and maxes Heart of Wolverine last for solo damage, while Oak Sage is a party life buff. Hardcore maxes Oak Sage instead.',
    sources: [endgame(), guide(1, 47), nightmare(221, 44), hell(133, 19)],
  },
  {
    title: 'Auras and pets',
    text: 'Might, Fanaticism and Heart of Wolverine buff Dire Wolves, Grizzly and the mercenary, not Ravens. Spirit Wolves deal cold damage so they do not benefit from the physical damage aura either.',
    sources: [endgame(), hell(11, 19), hell(12, 8), d2data()],
  },
  {
    title: 'Werebear and Shock Wave',
    text: 'One point each in Werebear, Maul and Shock Wave gives a stun cone for dangerous packs. Staying in Werebear permanently means you cannot Teleport and Maxroll calls that significantly reduced damage output.',
    sources: [endgame(), guide(6, 23), d2data()],
  },
  {
    title: 'Physical immunes',
    text: 'Skip physical immunes that remain immune after Decrepify. The Reaper\'s Toll or Lawbringer on the mercenary gives Decrepify, and Bone Break sets physical immunes to 95% physical resistance so Decrepify can break them.',
    sources: [endgame(), hell(13, 9), d2data()],
  },
  {
    title: 'Infinity and the mercenary',
    text: 'Infinity is not recommended for this build because Conviction only helps the cold Spirit Wolves. The sources prefer Decrepify from The Reaper\'s Toll or Lawbringer and Concentration from Pride.',
    sources: [endgame(), guide(14, 38), d2data()],
  },
  {
    title: 'Carrion Vine is optional',
    text: 'Standard includes one point in Carrion Vine and its Poison Creeper prerequisite, the Starter variant skips both and the playthrough mostly ignores vines. Treat it as optional.',
    sources: [endgame(), nightmare(61, 6), d2data()],
  },
  {
    title: 'Gear above level 75',
    text: 'Maxroll\'s list includes items above level 75: Aldur\'s Deception 76, Arachnid Mesh 80, Crown of Ages 82, Arkaine\'s Valor 85, Tomb Reaver 84 and Wisp Projector 76. Treat them as post-75 goals; the level 75 page leans on Jalal\'s Mane 42, Harlequin Crest 62, Rain 49, Skin of the Vipermagi 29, Trang-Oul\'s Claws 45, Verdungo\'s 63, War Traveler 42, Waterwalk 32, Mara\'s 67, Stone of Jordan 29 and Spirit or Ancient\'s Pledge.',
    sources: [endgame(), d2data()],
  },
  {
    title: 'Small source conflicts',
    text: 'The 2021 guide and Hell playthrough max bear before dire wolf, while Maxroll puts Dire Wolf second. Maxroll also lists Goldwrap on a Battle Belt while the data puts it on a Heavy Belt at 45 Strength; this guide uses the data requirements and the familiar display names.',
    sources: [guide(1, 40), nightmare(164, 28), hell(4, 45), endgame(), d2data()],
  },
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Summon Druid that levels as a summoner, respecs at level 26 into the final pet tree, and clears Hell with a full zoo plus Heart of Wolverine and one-point Werebear utility. Cheap +skills gear works, and Enigma turns the zoo into a fast elite hunter.',
  summarySources: [endgame(), leveling(), normal(85, 32), hell(205, 22)],
  skillPlan: {
    currentAt75:
      'At level 75 on the level pages: 20 Raven, 20 Summon Dire Wolf, 20 Summon Grizzly, 12 Summon Spirit Wolf, 1 Oak Sage, 1 Werebear, 1 Maul, 1 Shock Wave, 1 Poison Creeper and 1 Carrion Vine, for 78 points spent.',
    finalTarget:
      'Max Raven, Summon Dire Wolf, Summon Grizzly, Summon Spirit Wolf and Heart of Wolverine, with 1 each in Oak Sage, Werebear, Maul, Shock Wave, Poison Creeper and Carrion Vine. Add Werewolf 1 as the omitted prerequisite for Lycanthropy and put the remaining points into Lycanthropy: the Standard list costs 108 points with Lycanthropy 1 and fits at level 99 with 2 spare, and those 2 spare points raise Lycanthropy to 3 at 110 points.',
    remaining:
      'The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page: they finish Summon Spirit Wolf from 12 to 20 for 86 total. From level 76 to 99 the 24 level points max Heart of Wolverine (20 points), add Werewolf 1 and put 3 points into Lycanthropy, which consumes all 24 level points for 110 total at level 99. The 108-point Standard list counts Lycanthropy 1 and leaves 2 points spare at 99; those 2 spare points raise Lycanthropy from 1 to 3. Nightmare and Hell Lam Esen\'s Tome adds 10 more stat points (5 per difficulty) for Vitality.',
    differenceNote:
      'Maxroll lists the endgame tree at 86 points with every quest point spent, so its Spirit Wolf 20 assumes the 8 Nightmare and Hell quest points that the level pages hold back. Maxroll\'s printed one-point list also omits Maul, Poison Creeper and Werewolf; Maul and Poison Creeper are in the leveling plan and Werewolf 1 is in the final target before Lycanthropy. The Starter variant skips Carrion Vine and its Poison Creeper point and takes Werebear, Shock Wave and Lycanthropy 1 earlier.',
    sources: [endgame(), leveling(), normal(86, 33), d2data()],
  },
  statTargets,
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Hire the Offensive mercenary in Nightmare Act 2 for Might, which raises Dire Wolf, Grizzly and mercenary physical damage; it does not raise Raven damage. Equip Insight and cheap gear first, then The Reaper\'s Toll, Fortitude and Guillaume\'s Face for Decrepify procs. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4.',
    differenceNote:
      'Maxroll also lists Act 5 Frenzy mercenaries early, but the Standard, Magic Find and Ubers setups use Act 2 Might. Infinity is not recommended because Conviction only helps the cold Spirit Wolves; The Reaper\'s Toll or Lawbringer for Decrepify and Pride for Concentration do more for the zoo.',
    sources: [endgame(), leveling(), guide(14, 56), nightmare(110, 9), hell(11, 19), hell(12, 8), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: breakpointList,
  farmingSpots: FARMING_SPOTS,
  notes,
}
