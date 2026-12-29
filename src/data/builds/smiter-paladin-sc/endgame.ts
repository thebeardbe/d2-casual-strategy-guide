import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { WEAPON_GEAR } from './endgameGear'
import { ARMOR_GEAR } from './endgameGearArmor'
import { EXTRA_GEAR } from './endgameGearExtras'
import { ACCESSORY_GEAR } from './endgameGearAccessories'
import { MERC_GEAR } from './endgameMerc'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const hcUbers = (at: number) => src(SOURCE.hcUbers, at)
const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSmiter)
const blocking = (at: number) => src(SOURCE.blocking, at)
const breakpoints = () => src(SOURCE.maxrollBreakpoints)
const attackSpeed = () => src(SOURCE.maxrollAttackSpeed)
const d2data = () => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  extra: Partial<FarmStop> = {},
): FarmStop {
  return {
    id,
    fromLevel: 75,
    toLevel: 99,
    name,
    difficulty,
    act,
    target,
    why,
    ...extra,
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm(
    'endgame-ubers',
    'Ubers (Pandemonium Event)',
    'hell',
    5,
    "Diablo's Horn, Baal's Eye, Mephisto's Brain and a Hellfire Torch for your Paladin.",
    'The main purpose of the build and the best way to earn a Hellfire Torch.',
    [endgame(), hcUbers(226), hcUbers(3737)],
    { derived: true, note: 'Bring keys, a Life Tap source, full rejuvenation potions and over-stacked lightning resistance for Mephisto.' },
  ),
  farm(
    'endgame-countess',
    'The Countess',
    'hell',
    1,
    'Runes and Key of Terror.',
    'Rune stop for runewords and key farming for Ubers.',
    [leveling(), hcHell(10633)],
  ),
  farm(
    'endgame-pit',
    'The Pit',
    'hell',
    1,
    'All item types, max area level and leveling.',
    'Max area level stop for items and experience.',
    [leveling()],
  ),
  farm(
    'endgame-andariel',
    'Andariel',
    'hell',
    1,
    'Uniques, sets and jewelry.',
    'Boss stop for uniques, sets and jewelry.',
    [leveling()],
  ),
  farm(
    'endgame-cows',
    'The Secret Cow Level',
    'hell',
    1,
    'Runes, runeword bases, charms, gems and jewels.',
    'Good stop for bases, runes and charms.',
    [leveling()],
  ),
  farm(
    'endgame-arcane',
    'Arcane Sanctuary',
    'hell',
    2,
    'Runes, charms, gems, jewels and jewelry.',
    'Runes and charms from Specters and super chests.',
    [leveling()],
  ),
  farm(
    'endgame-summoner',
    'The Summoner',
    'hell',
    2,
    'Key of Hate.',
    'Key target for Uber runs.',
    [leveling()],
  ),
  farm(
    'endgame-travincal',
    'Travincal',
    'hell',
    3,
    'Gearing, runes, charms, gems, jewels and gold.',
    'Council stop for gearing and runes; not listed as a Starter spot by Maxroll.',
    [endgame(), leveling()],
  ),
  farm(
    'endgame-mephisto',
    'Mephisto',
    'hell',
    3,
    'Uniques and sets.',
    'Boss stop for uniques and sets.',
    [leveling()],
  ),
  farm(
    'endgame-chaos',
    'Chaos Sanctuary',
    'hell',
    4,
    'All item types, max area level and leveling.',
    'Max area level stop for items and experience.',
    [leveling()],
  ),
  farm(
    'endgame-diablo',
    'Diablo',
    'hell',
    4,
    'Uniques, sets and leveling.',
    'Boss kill for uniques, sets and experience.',
    [leveling()],
  ),
  farm(
    'endgame-eldritch',
    'Eldritch the Rectifier',
    'hell',
    5,
    'Gearing, gold and leveling.',
    'The only Maxroll Starter-viable Hell farming spot.',
    [endgame(), leveling()],
    { starter: true },
  ),
  farm(
    'endgame-shenk',
    'Shenk the Overseer',
    'hell',
    5,
    'Gearing, gold and leveling.',
    'Gearing, gold and leveling stop; not listed as a Starter spot by Maxroll.',
    [endgame(), leveling()],
  ),
  farm(
    'endgame-pindleskin',
    'Pindleskin',
    'hell',
    5,
    'Gearing, gold and leveling.',
    'Fast Act 5 target listed by Maxroll leveling.',
    [leveling()],
  ),
  farm(
    'endgame-nihlathak',
    'Nihlathak',
    'hell',
    5,
    'Key of Destruction and leveling.',
    'Third Uber key target; watch for Corpse Explosion.',
    [hcUbers(0), hcUbers(3737), endgame()],
    { derived: true },
  ),
  farm(
    'endgame-worldstone',
    'Worldstone Keep and Throne of Destruction',
    'hell',
    5,
    'All item types, max area level and leveling.',
    'Max area level stop for items and leveling.',
    [endgame(), leveling()],
  ),
  farm(
    'endgame-baal',
    'Baal and the Waves',
    'hell',
    5,
    'Uniques, sets, max area level and leveling.',
    'Max area level boss stop for uniques, sets and leveling.',
    [endgame(), leveling()],
  ),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Smiter Paladin built around Smite, maxed Holy Shield and Fanaticism, with Crushing Blow, Open Wounds and Life Tap for Ubers. You level directly as a Smiter, respec at level 40 for block and gear Strength, then build the Uber kit.',
  summarySources: [endgame(), guide(103), hcNm(10864), hcUbers(3737)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Smite, 20 Holy Shield, 20 Fanaticism, 11 Resist Lightning, 1 Salvation and one point each in Might, Charge, Holy Bolt, Blessed Hammer, Blessed Aim and Concentration, for 78 points placed, with the 2 Nightmare Den of Evil and Radament points held for this page.',
    finalTarget:
      '20 Smite, 20 Holy Shield, 20 Fanaticism, 19 Resist Lightning, 1 Salvation and the six prerequisite one-pointers, for 86 points. Later points go to Cleansing, Vigor, Zeal, Resist Lightning 20 and then Zeal if you want it.',
    remaining:
      'The 8 Nightmare and Hell quest skill points spent on this page are 2 Nightmare points from Den of Evil and Radament already earned before the level 40 respec but intentionally held, plus 2 Nightmare Izual points and 4 Hell points for 8 total. All 8 go into Resist Lightning to take it from 11 to 19 for the 86-point tree. The 10 Nightmare and Hell Lam Esen stat points, 5 per difficulty, go into Vitality.',
    differenceNote:
      'Beyond 86, take Cleansing, Vigor and Zeal with their prerequisites, then Resist Lightning 20. MrLlamaSC\'s 2021 level 99 view also adds one point each in Redemption and Meditation and fills Resist Fire after Resist Lightning.',
    sources: [endgame(), hcUbers(3737), hcUbers(3750), guide(119), guide(132), leveling(), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '115 for Guillaume\'s Face, 86 for Sacred Targe, 89 for Herald of Zakarum and 148 for an Exile Vortex Shield. The level 75 plan reaches 115.',
      note: 'Strength adds 1% Smite damage per point, but it mainly unlocks gear requirements. Add Strength only for the bases you actually use and do not chase 174 for Crown of Ages or 192 for Veil of Steel unless those items are ready.',
      sources: [endgame(), hcNormal(110), guide(244), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '136 for a Grief Phase Blade, which also covers 75% block with a Sacred Targe-type shield. Herald of Zakarum needs 112 Dexterity at level 75 for 75% block with Holy Shield 20.',
      note: 'Smite always hits, so Dexterity is only for weapon requirements and Chance to Block. Once block reads 75% with Holy Shield on, more Dexterity is wasted.',
      sources: [guide(245), hcNm(4913), endgame(), blocking(368), d2data()],
    },
    {
      stat: 'Vitality',
      target: '194 at level 75 including the 5 Normal Lam Esen points, rising to 204 with the 10 Nightmare and Hell Lam Esen points. Every spare point goes here.',
      note: 'Vitality gives 3 life per point plus 2 life per level from the Paladin base. The level 75 allocated points are 90 Strength, 116 Dexterity, 169 Vitality and 0 Energy.',
      sources: [endgame(), guide(256), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 15 with 0 points spent.',
      note: 'Smite costs only 2 mana, so Spirit at 89-112 mana, Lore and a mercenary Insight cover everything you need.',
      sources: [guide(258), endgame(), d2data()],
    },
  ],
  gear: [...WEAPON_GEAR, ...ARMOR_GEAR, ...EXTRA_GEAR, ...ACCESSORY_GEAR],
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might for offense or Holy Freeze for defense.',
    note: 'Hire from Greiz in Nightmare so the aura is higher level. Use Insight for mana while leveling or The Reaper\'s Toll for Decrepify, but leave the mercenary out of Ubers.',
    differenceNote:
      'Maxroll uses a Might mercenary for farming and Holy Freeze with Insight in the Starter variant. MrLlamaSC prefers Nightmare mercenaries and says the mercenary is not worth keeping alive in Ubers.',
    sources: [endgame(), guide(963), guide(982), guide(1077), guide(1094)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 48% FHR for 5 frames.',
      note: 'Paladin frames are 9 at 0%, 8 at 7%, 7 at 15%, 6 at 27%, 5 at 48%, 4 at 86% and 3 at 200%. Bloodfist, Smoke, Guillaume\'s Face and Rockstopper are easy FHR sources.',
      sources: [endgame(), breakpoints(), d2data()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No extra FBR needed with Holy Shield active.',
      note: 'Holy Shield reduces the block animation to 2 frames through a hidden mechanic even at 0% FBR.',
      sources: [endgame(), breakpoints(), guide(204)],
    },
    {
      name: 'Chance to Block',
      target: '75% Chance to Block with Holy Shield active and your shield equipped.',
      note: 'At level 75 with Holy Shield 20, 112 Dexterity reaches 75% with Herald of Zakarum, 134 with a Sacred Targe-type shield and 136 with Grief Phase Blade. Check the character screen every time you change shield or level.',
      sources: [endgame(), guide(384), hcNm(10876), blocking(368), d2data()],
    },
    {
      name: 'Increased Attack Speed (IAS)',
      target: 'As much IAS as your weapon base wants; check the D2Planner for your exact weapon.',
      note: 'Smite speed scales with IAS and your equipped weapon speed. Fanaticism plus Grief, Black, Treachery, Highlord\'s Wrath or Bloodfist covers the common setups.',
      sources: [endgame(), attackSpeed(), guide(1016), d2data()],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: 'Not a Smite stat; only helps Life Tap, the Teleport staff and Enigma.',
      note: 'Smite does not use FCR. Life Tap is cast at cast rate and Teleport charges use FCR.',
      sources: [endgame(), d2data()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Skill order conflict',
      text: 'Maxroll lists Holy Shield, Fanaticism, Smite, Resist Lightning and Zeal as the max order for a level 75 character. MrLlamaSC and the 2026 HC run max Smite, then Holy Shield, then Fanaticism, and the level pages follow that route.',
      sources: [endgame(), guide(103), hcNm(15008), hcNm(16597)],
    },
    {
      title: 'Zeal one point vs maxed',
      text: 'Maxroll puts Zeal in the max list but its Starter and Standard panels omit Zeal. This plan skips Zeal while leveling and treats it as an optional point after 75.',
      sources: [endgame(), guide(103), src(SOURCE.hcNormal)],
    },
    {
      title: 'Holy Shield prerequisites',
      text: 'The 2021 video jumps straight to Holy Shield at level 24. Current game data requires Charge and Blessed Hammer, and the 2026 HC run takes Charge and Holy Bolt before 24, so the level plan includes those prerequisites.',
      sources: [guide(204), hcNormal(2371), hcNormal(9068), d2data()],
    },
    {
      title: 'Crushing Blow and the modern budget tier',
      text: 'The 2021 guide called Grief cheap, while Maxroll Season 16 starts with Black, Rhyme and a Blood Crafted Belt. The 2026 HC run killed Ubers with Crushflange or Black plus Duress, so the Starter tier is real.',
      sources: [guide(398), endgame(), hcUbers(3771)],
    },
    {
      title: 'Block target and Dexterity',
      text: 'This softcore plan uses 75% block with Holy Shield active. The HC Hell run ended at 73% block and said he needed a couple more points, and the 2021 video\'s 189 Dexterity number came from a different shield and level.',
      sources: [endgame(), hcHell(13891), guide(1164), blocking(368)],
    },
    {
      title: 'Prevent Monster Heal on Ubers',
      text: 'Maxroll says Prevent Monster Heal does not work on Uber bosses. A 2026 HC chat remark noted auto-hit skills still use the Attack Rating check to apply it, but Open Wounds is the reliable boss-heal blocker.',
      sources: [endgame(), hcHell(310), hcUbers(3560)],
    },
    {
      title: 'Mercenary in Ubers',
      text: 'Maxroll and MrLlamaSC agree the mercenary is not worth keeping alive in Ubers. Keep him geared for farming outside Ubers, then leave him out of the fight.',
      sources: [endgame(), guide(1077), guide(1094)],
    },
    {
      title: 'Fade from Treachery vs Duress',
      text: 'Treachery is the cheap 45% IAS armor and its Fade can be pre-proc\'d on the River of Flame fire for 15% damage reduction and +60 all resistances for 288 seconds. The 2026 HC Ubers run had no Treachery and used Duress instead, so either works.',
      sources: [endgame(), guide(1016), hcUbers(1923), hcUbers(2106)],
    },
    {
      title: 'Block animation and FBR',
      text: 'Maxroll says FBR is not needed because Holy Shield gives a 2-frame block animation. The 2021 video agrees that Holy Shield makes block frames excellent.',
      sources: [endgame(), breakpoints(), guide(103)],
    },
    {
      title: 'Last Wish Crushing Blow data',
      text: 'd2data lists Last Wish Crushing Blow at 40-50%, the 2021 video says 65%, and Maxroll\'s 95% total with Blood Crafted Gloves and Gore Rider implies 70%. Confirm the value in game before relying on the exact roll.',
      sources: [d2data(), guide(496), endgame()],
    },
    {
      title: 'Resist Lightning wording',
      text: 'Maxroll says each point gives 0.5% maximum lightning resistance and MrLlamaSC says every two points give +1%. The skill data confirms the same half-point per level math.',
      sources: [endgame(), guide(132), d2data()],
    },
    {
      title: 'Ubers preparation',
      text: 'Farm the three keys, fill your belt and inventory with full rejuvenation potions and cube or gamble resistance rings. Pre-proc Fade from Treachery on the River of Flame fire before a run, or wear Duress if you have no Treachery.',
      sources: [hcUbers(0), hcUbers(95), hcUbers(2106), endgame()],
    },
    {
      title: 'Ubers boss routine',
      text: 'Cast Holy Shield, then cast Life Tap on the boss from a wand or rely on Dracul\'s Grasp, Exile or Last Wish. Swap back and use Fanaticism with Smite, and re-cast Life Tap when it falls off; kill Lilith, Duriel and Izual first, then Mephisto, Diablo and Baal.',
      sources: [endgame(), hcUbers(226), hcUbers(2161), hcUbers(2242), hcUbers(2587), hcUbers(3141)],
    },
    {
      title: 'Uber Mephisto',
      text: 'His Conviction is about -125% lightning resistance, so the HC run aimed for 300% lightning resistance, and 309% because his maximum lightning resistance was 84%. He kept a separate ethereal 38 all-resistance paladin shield socketed with Perfect Diamonds and a ruby for 158 lightning resistance, then pulled Mephisto over, cast Life Tap and fought with Smite and Fanaticism.',
      sources: [hcUbers(3876), hcUbers(3844), hcUbers(1273), hcUbers(1355), hcUbers(3010)],
    },
    {
      title: 'Uber Diablo and Baal',
      text: 'Keep them slowed with The General\'s Tan Do Li Ga at 50% or with Crushflange, watch Life Tap and drink rejuvenation potions when needed. 48% slow interrupts every interruptible attack, while Diablo\'s clone and mana burn cannot be interrupted, and slow shuts Baal down.',
      sources: [hcUbers(1511), hcUbers(2899), hcHell(13662), hcUbers(3307)],
    },
    {
      title: 'Physical immunes and Bone Break',
      text: 'You have no easy way to kill physical immunes, so use Smite knockback to open an escape route. Bone Break sunders physical resistance but Maxroll does not recommend it for this build.',
      sources: [endgame()],
    },
    {
      title: 'Softcore vs Hardcore',
      text: 'All 2026 playthrough sources are Hardcore: they used /players 8, Nightmare Terror Zones and entered Hell at 64, and the HC Hell run ended at 73% block. This softcore plan uses 75% block and the full-damage gear lines.',
      sources: [endgame(), leveling(), hcHell(19), hcHell(13891)],
    },
    {
      title: 'RotW-era items in older d2r',
      text: 'Maxroll Season 16 lists Hearth, Ground, Temper, Bulwark, Wisdom, Hustle and Veil of Steel, and they are in the RotW data. Check availability in older d2r versions before treating them as core, since the build works without them.',
      sources: [endgame(), d2data()],
    },
  ],
}
