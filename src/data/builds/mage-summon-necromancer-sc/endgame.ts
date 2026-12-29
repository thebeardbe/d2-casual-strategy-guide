import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './mercGear'
import { FARMING_SPOTS } from './endgameFarms'

const normal = (at: number) => src(SOURCE.mlNormal, at)
const nm = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const breakpoints = () => src(SOURCE.mrBreakpoints)
const lam = () => src(SOURCE.purediabloLam)
const d2data = () => src(SOURCE.d2data)
const derivedBreakpoints = (): SourceRef =>
  src(SOURCE.mrBreakpoints, undefined, {
    derived: true,
    note: 'Frame counts and practical targets worked out from the Maxroll breakpoint table.',
  })

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Mage Summon Necromancer that levels its mage pack from level 1 with no respec, maxes Raise Skeletal Mage, Skeleton Mastery and Lower Resist, and clears Hell with cheap Spirit, Lore, Stealth and Ancient\'s Pledge gear. Strength only unlocks gear, Softcore has no block target, and all spare points go into Vitality.',
  summarySources: [normal(hms(4, 32, 5)), nm(hms(1, 2, 39)), leveling(), summoner(), hell(hms(4, 29, 25))],
  skillPlan: {
    currentAt75:
      'At level 75 with no respec: 20 Skeleton Mastery, 20 Raise Skeletal Mage, 15 Lower Resist, 7 Revive, 4 Summon Resist, 1 Dim Vision and 1 point each in Clay Golem, Golem Mastery, Blood Golem, Iron Golem, Fire Golem, Amplify Damage, Weaken, Terror, Iron Maiden, Life Tap and Decrepify, for 78 spendable on-page points. The free starting Raise Skeleton adds 1 rank for 79 total ranks and 79 allocated including the free start.',
    finalTarget:
      'Max Raise Skeletal Mage, Skeleton Mastery and Lower Resist, keep Revive high and every prerequisite at one point, with Dim Vision at 1. Damage caps at 41 points in the two mage skills, so later points only add Revive and Summon Resist bulk; the free starting Raise Skeleton gives 1 rank without spending a point.',
    remaining:
      "The 8 further skill points from Nightmare and Hell quests (4 per difficulty from Den of Evil, Radament and Izual) belong on this page: put 5 into Lower Resist to reach 20 and 3 into Revive to reach 10. Nightmare and Hell Lam Esen's Tome adds 10 more stat points (5 per difficulty); put them into Vitality.",
    differenceNote:
      "This is a no-respec mage tree, so the level 75 allocation matches the level pages. Maxroll's Summoner tree is a skeleton warrior build with Corpse Explosion and Bone Prison and does not apply to mages.",
    sources: [hell(hms(4, 32, 5)), leveling(), summoner(), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '48 total (33 points) for a Broad Sword Spirit and 47 Kite Shield; 58 (43 points) for Homunculus; 156 (141 points) for a Spirit Monarch.',
      note: 'Strength only unlocks gear and never raises mage, golem or mercenary damage. The default level 75 plan spends 33 points for 48 total.',
      sources: [hell(hms(4, 29, 25)), summoner(), leveling(), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points at level 75; 39 only for a Long Sword and 136 for a Phase Blade.',
      note: 'Softcore has no block target, so Dexterity stays at 25. Maxroll Hardcore adds 128 Dexterity by level 99 for 75% block with Homunculus.',
      sources: [hell(hms(4, 29, 25)), summoner(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '357 total (342 points) at level 75; 347 (332 points) with Homunculus; 249 (234 points) with a Spirit Monarch.',
      note: 'Vitality gives 2 life per point for 856 life at 357 total. The 375 points at level 75 include 5 Normal Lam Esen points; the 10 Nightmare and Hell Lam Esen points go here too.',
      sources: [hell(hms(4, 29, 25)), summoner(), lam(), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 25 with 0 points at level 75.',
      note: 'Spirit, Lore and Insight cover mana, but a mage costs 8+ mana per cast and packs die often, so a few Energy points are a defensible Softcore deviation.',
      sources: [normal(hms(1, 56, 2)), hell(hms(3, 49, 30)), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Hire Act 2 Prayer in Normal, then an Act 2 Nightmare Holy Freeze mercenary for safety, and use an Act 2 Might mercenary with Infinity for endgame damage.',
    note: 'You need a mercenary to get the first corpse at the start of any game. Might only boosts the mercenary, not the mages, so Holy Freeze is the safer pick until Infinity supplies Conviction.',
    differenceNote:
      'The playthrough forbids Act 2 mercenaries after Normal, so it used Act 3 Lightning for Static Field; Act 3 cannot life-leech and Static Field caps at 50% in Hell and Nightmare. Ordinary Softcore players should keep the Act 2 mercenary.',
    sources: [
      leveling(),
      summoner(),
      normal(hms(1, 36, 16)),
      nm(hms(1, 52, 23)),
      hell(hms(1, 20, 0)),
      hell(hms(4, 22, 4)),
      hell(ms(57, 55)),
      hell(hms(4, 22, 19)),
      hell(hms(3, 6, 33)),
    ],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% for realistic Softcore; 125% for endgame.',
      note: 'Breakpoints are 0, 9, 18, 30, 48, 75 and 125 FCR for 15 to 9 frames; 75 and 125 are the practical stops. Mages use attack speed, not cast speed, so FCR only speeds up curses and Teleport.',
      sources: [summoner(), breakpoints(), normal(hms(2, 2, 41)), nm(hms(3, 41, 19)), nm(ms(27, 0)), derivedBreakpoints()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '56% first, then 86% for endgame.',
      note: 'Breakpoints are 0, 5, 10, 16, 26, 39, 56 and 86 FHR for 13 to 6 frames. FHR keeps you alive while re-raising the pack.',
      sources: [summoner(), breakpoints(), derivedBreakpoints()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; early breakpoints are optional.',
      note: 'Faster Block Rate is not required in Softcore. The class Hardcore variant targets 75% block with Homunculus and 7-frame block.',
      sources: [summoner(), breakpoints()],
    },
    {
      name: 'Mage count and hidden missile level',
      target: '8 mages at slvl 20, 9 at 21-23, 10 at 24-26; Mastery +1 and Mage +0.5 hidden missile level per point.',
      note: 'Maxed Raise Skeletal Mage and Skeleton Mastery is hidden missile level 29, and there are no other damage synergies beyond those 41 points.',
      sources: [d2data(), nm(hms(1, 27, 24)), hell(hms(4, 26, 10))],
    },
    {
      name: 'Act 3 mercenary FCR and FHR',
      target: '63% FCR and 86% FHR if you use an Act 3 Lightning mercenary.',
      note: 'Act 3 FCR breakpoints are 0, 8, 15, 20, 26, 39, 58, 63, 86, 138 and 200; FHR are 0, 5, 8, 13, 18, 24, 32, 46, 63, 86, 133 and 232.',
      sources: [breakpoints()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'No Maxroll mage guide',
      text: 'Maxroll covers skeleton warriors only, so mage-specific skills, stats and gear come from the MrLlamaSC playthroughs. Maxroll is used only for class-generic attributes, breakpoints and farming stops.',
      sources: [nm(hms(1, 24, 57)), summoner(), leveling()],
    },
    {
      title: 'Variant rules',
      text: 'The playthrough forbids melee summons, Corpse Explosion, non-mage revives and Act 2 mercenaries after Normal. Corpse Explosion is the biggest optional upgrade if you drop the variant rules.',
      sources: [hell(ms(42, 49)), nm(ms(48, 52)), hell(hms(1, 57, 54)), hell(hms(3, 6, 33)), nm(ms(53, 7))],
    },
    {
      title: 'Leveling route conflict',
      text: 'Maxroll leveling uses Teeth and Bone Spear and respecs at level 27. This build levels mages from level 1 and needs no respec.',
      sources: [leveling(), normal(hms(4, 4, 24)), normal(561)],
    },
    {
      title: 'Amplify Damage and Lower Resist conflict',
      text: 'Maxroll maxes Amplify Damage for skeleton warriors, but it does nothing for elemental mages. Lower Resist is the mage damage curse and gets the spare points here.',
      sources: [summoner(), nm(hms(1, 2, 39)), hell(hms(4, 32, 47))],
    },
    {
      title: 'Mercenary conflict',
      text: 'Maxroll targets an Act 2 Might mercenary with Infinity, while the playthrough used Act 3 Lightning because of its variant rules. Keep the Act 2 mercenary for ordinary Softcore play.',
      sources: [summoner(), hell(hms(1, 20, 0)), hell(hms(3, 6, 33))],
    },
    {
      title: 'Golem difference',
      text: 'Maxroll makes an Iron Golem from an Insight base for the aura, while this build keeps Clay Golem as the default slow-lock and Fire Golem at one point for the theme. He refused the Insight Iron Golem because it dies and loses the aura.',
      sources: [summoner(), normal(hms(2, 36, 53)), nm(hms(3, 19, 27)), hell(hms(3, 57, 42))],
    },
    {
      title: 'Breakpoint conflict',
      text: 'Maxroll states 125% FCR and 86% FHR for the skeleton warrior, while the mage run treats FCR as incidental. Treat 75% FCR and 56% FHR as the realistic target and 125% and 86% as the endgame goal.',
      sources: [summoner(), breakpoints(), normal(hms(2, 2, 41)), nm(hms(3, 41, 19))],
    },
    {
      title: 'Energy conflict',
      text: 'Maxroll leveling takes early Energy for the bone route, while the playthrough puts none in and relies on Spirit, Lore and Insight. A few Energy points remain a fair Softcore choice because re-summoning drains mana.',
      sources: [leveling(), normal(hms(1, 56, 2)), hell(hms(3, 49, 30))],
    },
    {
      title: 'End-of-Hell level conflict',
      text: 'The Hell run review says level 63, while one later mention says level 66. This guide treats level 63 as authoritative and still uses the level 75 pages.',
      sources: [hell(hms(4, 32, 0)), hell(ms(58, 45))],
    },
    {
      title: 'Ubers are not possible',
      text: 'Mages cannot kill Ubers without Urdar revives for Crushing Blow, and this variant forbids non-mage revives. Key farming works, but Uber Tristram is out of reach.',
      sources: [nm(hms(1, 8, 11)), nm(hms(1, 10, 0)), nm(hms(1, 9, 25))],
    },
    {
      title: 'Softcore and Hardcore differences',
      text: 'Softcore has no block target, so Dexterity stays at 25 and every spare point goes into Vitality. Maxroll Hardcore adds 128 Dexterity by level 99 for 75% block with Homunculus and uses Bone Armor and String of Ears; the mage run says it would not want to rerun this build in Hardcore.',
      sources: [summoner(), hell(hms(4, 29, 25)), hell(ms(7, 38))],
    },
    {
      title: 'Damage cap after level 45',
      text: 'Raise Skeletal Mage and Skeleton Mastery cost 41 points and are the whole damage tree. Levels 76-99 make the build tankier, not stronger, and only gear, Lower Resist or Infinity adds damage.',
      sources: [hell(hms(4, 26, 10)), nm(ms(44, 15))],
    },
    {
      title: 'Version differences',
      text: 'Hustle stats come from D2Runes.io because the older data files do not include it; Reign of the Warlock sources split the same Shael Ko Eld word into Mania for weapons and Hysteria for armor, while the transcripts call it Hustle.',
      sources: [src(SOURCE.d2runesHustleA), src(SOURCE.d2runesHustleW), nm(ms(23, 18))],
    },
  ],
}
