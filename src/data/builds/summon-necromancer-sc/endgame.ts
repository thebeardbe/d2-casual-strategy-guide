import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './mercGear'
import { FARMING_SPOTS } from './endgameFarms'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const hcNormal = (at: number) => src(SOURCE.mlHcNormal, at)
const hcHell = (at: number) => src(SOURCE.mlHcHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const d2data = () => src(SOURCE.d2data)

const breakpointRef = (): SourceRef =>
  src(SOURCE.mrBreakpoints, undefined, {
    derived: true,
    note: 'Frame counts computed from the Maxroll formula page.',
  })

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Summon Necromancer that levels as a summoner from level 1, respecs at 75 into the final tree, and clears Hell with skeletons, Amplify Damage, Corpse Explosion and a Might mercenary. Strength only unlocks gear, Softcore has no block target, and all spare points go into Vitality.',
  summarySources: [summoner(), leveling(), guide(82), normal(hms(2, 53, 13))],
  skillPlan: {
    currentAt75:
      'At level 75 after the respec: 20 Raise Skeleton, 20 Skeleton Mastery, 20 Corpse Explosion and 1 point each in Teeth, Amplify Damage, Clay Golem, Golem Mastery, Summon Resist, Blood Golem, Iron Golem, Raise Skeletal Mage, Revive, Weaken, Terror, Decrepify, Iron Maiden, Life Tap, Lower Resist, Dim Vision, Bone Armor and Bone Spear, for 78 points spent.',
    finalTarget:
      'Maxroll Standard maxes Raise Skeleton, Skeleton Mastery, Corpse Explosion, Bone Prison and Bone Wall, with one point in the curses, golems, Summon Resist, Revive and bone prerequisites. The full list needs 118 points, so at level 99 with 110 points Bone Wall ends at 12; the Starter variant maxes Amplify Damage fourth instead of Bone Prison.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) belong to this page; put 1 in Bone Wall and 7 in Bone Prison to reach the 86-point respec tree. Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality, and levels 76-99 add 24 more skill points into Bone Prison to 20 then Bone Wall to 12.",
    differenceNote:
      'Standard maxes Bone Prison and Bone Wall after the core three, while Starter maxes Amplify Damage fourth. The level 75 page uses the Standard order and the 8 Nightmare and Hell quest points fill Bone Wall 1 and Bone Prison 7.',
    sources: [summoner(), leveling(), guide(82), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '156 total for a Spirit Monarch at level 75; 58 total for Homunculus (43 points into Strength, 98 more into Vitality).',
      note: 'Strength only unlocks gear and does not raise skeleton, mercenary or Corpse Explosion damage. The level 75 respec puts 141 points into Strength for 156 total; use only 43 points if you stay on a necromancer head.',
      sources: [summoner(), leveling(), guide(277), normal(3242), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25; 0 points at level 75. 39 only for a Long Sword and 136 for a Phase Blade.',
      note: 'Dexterity only unlocks gear in Softcore because there is no block target. Maxroll Hardcore adds 128 Dexterity by level 99 for 75% block with Homunculus, while Softcore keeps base 25.',
      sources: [guide(295), summoner(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '234 points (249 total) with a Spirit Monarch at level 75; 332 points (347 total) with a necromancer head.',
      note: 'Vitality gives 2 life per point and is your main defense. The 375 points at level 75 are 141 Strength, 0 Dexterity, 234 Vitality and 0 Energy, including the 5 Normal Lam Esen points; the 10 Nightmare and Hell Lam Esen points go here too.',
      sources: [summoner(), guide(295), normal(hms(2, 7, 5)), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 25; 0 points after the respec.',
      note: 'Energy is not needed because Spirit, Lore and the mercenary Insight cover mana. MrLlamaSC says Energy does not matter much, so no points go here.',
      sources: [normal(3345), nightmare(hms(1, 48, 31)), summoner(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Nightmare Offensive mercenary with Might, hired from Greiz.',
    note: 'Might boosts the physical damage of your skeletons and revives, and Insight keeps mana up. Give him Treachery or Fortitude, Bulwark or Tal Rasha\'s Horadric Crest, and Hustle or Infinity.',
    differenceNote:
      "Maxroll endgame targets Infinity, Fortitude and Andariel's Visage, the 2021 guide liked Pride, Reaper's Toll or Insight, and the 2025 playthrough prefers Hustle for Fanaticism. Hustle is the cheap current pick and Infinity is the endgame upgrade.",
    sources: [leveling(), summoner(), guide(907), nightmare(hms(2, 13, 57)), hell(1107), hell(1109)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% for Starter; 125% for Standard endgame.',
      note: 'Breakpoints are 0, 9, 18, 30, 48, 75 and 125 FCR for 15 to 9 frames; 30, 48, 75 and 125 are the practical stops.',
      sources: [summoner(), guide(359), guide(380), breakpointRef()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 86% FHR.',
      note: 'Maxroll aims for the 86% breakpoint; frame counts from the formula page are 0, 5, 10, 16, 26, 39, 56 and 86 FHR for 13 to 6 frames and are not in-game verified.',
      sources: [summoner(), breakpointRef()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; early breakpoints optional.',
      note: 'Maxroll says Faster Block Rate is not required for survivability; the formula page lists 0, 6, 13, 20 and 32 FBR for 11 to 7 frames.',
      sources: [summoner(), breakpointRef()],
    },
    {
      name: 'Skeleton count and revive caps',
      target: 'About one skeleton per 3 skill levels; 9 at level 28 and 10 after Lore.',
      note: 'Exact skeleton and revive caps are not listed in the guides; treat the observed counts as a guide.',
      sources: [guide(170), normal(9029), nightmare(2648), nightmare(2651)],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'Leveling route conflict',
      text: 'Maxroll leveling levels as Teeth and Bone Spear and respecs at 27, while this build levels as a Summoner from level 1 like the 2025 and 2026 playthroughs. The bone route is faster but needs a second respec at 75.',
      sources: [leveling(), normal(712), normal(751)],
    },
    {
      title: 'Bone route alternative',
      text: "If you follow Maxroll's faster route, respec at 27 into Corpse Explosion 10, Bone Spear 9, Bone Prison 3, Clay Golem 1 and the prerequisites, then respec again at 75 into this tree.",
      sources: [leveling(), normal(712)],
    },
    {
      title: 'Stats and Energy conflict',
      text: 'Maxroll leveling puts early points into Energy for the bone route, while the playthrough puts none because Spirit, Lore and Insight cover mana. This plan puts no points into Energy.',
      sources: [leveling(), normal(3345), nightmare(hms(1, 48, 31))],
    },
    {
      title: 'Mercenary weapon conflict',
      text: "Maxroll targets Infinity, the 2021 guide listed Pride, Reaper's Toll or Insight, and the 2025 playthrough prefers Hustle for Fanaticism. Hustle is the cheap current pick and Infinity is the endgame upgrade.",
      sources: [summoner(), guide(1002), guide(972), nightmare(hms(2, 13, 57)), hell(1107)],
    },
    {
      title: 'Offhand gear path conflict',
      text: "Maxroll puts Spirit Monarch first, but it needs 156 Strength and level 54. Use Ancient's Pledge then a +skills head while leveling, and move to Spirit Monarch after the level 75 respec.",
      sources: [summoner(), leveling(), d2data()],
    },
    {
      title: 'Amplify Damage and Bone Wall conflict',
      text: 'Maxroll Standard maxes Bone Prison and Bone Wall, while Starter maxes Amplify Damage fourth. This plan follows the Standard order and uses Starter if you prefer a bigger Amplify Damage radius.',
      sources: [summoner()],
    },
    {
      title: 'Iron Maiden and Decrepify timing',
      text: 'The 2021 guide takes Iron Maiden at 12 and Decrepify when minions struggle, while the 2025 playthrough skips the points and shops wands. The final tree still needs both as one-point prerequisites.',
      sources: [guide(153), guide(247), normal(5797), normal(8351), nightmare(hms(1, 50, 39))],
    },
    {
      title: 'Revive investment conflict',
      text: 'The 2021 guide and 2025 playthrough put 3 or 4 points into Revive, while Maxroll keeps Revive at 1. This plan follows Maxroll and sends spare points to Bone Prison then Bone Wall.',
      sources: [guide(108), normal(hms(3, 4, 45)), hell(hms(1, 34, 46)), summoner()],
    },
    {
      title: 'Softcore and Hardcore differences',
      text: 'Softcore has no block target, so Dexterity stays at base 25 and every spare point goes into Vitality. Maxroll Hardcore adds 128 Dexterity at level 99 for 75% block with Homunculus and uses Bone Armor synergies.',
      sources: [summoner(), guide(295)],
    },
    {
      title: 'Version differences',
      text: 'The 2021 guide predates Bulwark, Cure, Ground, Temper, Hustle and Terror Zones, which the 2025 and 2026 playthroughs use. This plan includes them where the newer sources support them.',
      sources: [hell(939), nightmare(hms(2, 13, 32)), leveling(), hcHell(47), hcNormal(hms(2, 19, 56))],
    },
  ],
}
