import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollSentry)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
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
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and a key dropper the build handles well.', [maxroll()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'The Hell run calls her a strong gear farm and a starter-friendly boss stop.', [maxroll(), hell(4050)], true),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Starter-friendly area for bases, charms and runes without lightning immune trouble.', [maxroll(), normal(7715)], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms and Specters or super chests.', 'No natural lightning immunes and the paths line monsters up for Lightning Sentry.', [maxroll(), hell(1827)], true),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-friendly key target.', [maxroll()], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Starter-friendly super chest stop that needs no keys and gives bases and runes.', [maxroll(), nightmare(4383)], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Starter-friendly council stop for charms, jewels and runes.', [maxroll(), hell(3266)], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'An easy kill cheesed across the bridge and the main gear farm; the Hell run targeted about 100 to 150 magic find here.', [maxroll(), hell(4050), hell(4189)], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly farm that gave the Hell run fast levels and gold.', [maxroll(), hell(5166), hell(7277)], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [maxroll(), hell(7277)], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'The build can kill all key droppers; watch doll and corpse explosion danger.', [maxroll()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and experience.', 'Max area level stop, but lightning-immune seal bosses and Diablo cage make it riskier.', [maxroll(), hell(4047)]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience; keep the teleport staff for the cage.', [maxroll(), hell(4047)]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and experience.', 'Max area level stop, but Souls and dolls make it dangerous without capped lightning resistance.', [maxroll(), hell(6407)]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and experience.', 'Max area level stop for uniques, sets and experience.', [maxroll(), hell(6976)]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Trap Assassin that levels with fire traps, respecs into Lightning Sentry and Death Sentry at 38, and clears Hell with ranged traps and crowd control. It has no block target, so spare stats go into Vitality and the cheap Spirit sword and shield path carries the whole playthrough.',
  summarySources: [maxroll(), leveling(), normal(7503), hell(7275)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Lightning Sentry, 20 Charged Bolt Sentry, 20 Shock Web, 9 Death Sentry, 2 Fire Blast, 3 Burst of Speed, 1 Cloak of Shadows, 1 Mind Blast, 1 Claw Mastery and 1 Psychic Hammer, for 78 points spent.',
    finalTarget:
      'Maxroll endgame maxes Lightning Sentry, Shock Web, Charged Bolt Sentry, Death Sentry and Fire Blast, with one point each in Burst of Speed, Fade, Cloak of Shadows, Mind Blast and Weapon Block; leftover points go to Weapon Block, Wake of Fire or an optional Shadow Master.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality. An optional respec trims Burst of Speed to 1 and Fire Blast to 1, then adds Death Sentry 9 to 18, Fade 1 and Weapon Block 1 for the 86-point core. Without a respec, spend the 8 points on 6 Death Sentry (9 to 15), Fade 1 and Weapon Block 1, then finish Death Sentry at 18 with three points past 75.",
    differenceNote:
      'Maxroll endgame maxes Lightning Sentry, Shock Web, Charged Bolt Sentry, Death Sentry and Fire Blast, while the level 75 plan finishes Shock Web at 74 and puts the last point in Fire Blast, so Death Sentry, Fade and Weapon Block finish with Nightmare, Hell and post-75 points. The SC Hell run preferred maxing Fire Blast earlier for the Ancients and lightning immunes, which is a valid Softcore variant.',
    sources: [maxroll(), leveling(), guide(226), hell(5904), hell(6357)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '48 for a Broad Sword Spirit base and a 47 Strength Kite Shield at level 75; 79 with 79 Dexterity for dual Greater Talons; 156 only for a Monarch.',
      note: 'Strength does not increase trap or Fire Blast damage. Put in only enough for gear, with 43 Strength for a Crystal Sword, 48 for a Broad Sword, 47 for a Kite Shield, 79 for Greater Talons and 156 for a Monarch. The level 75 plan has 28 Strength points for 48 total. Send every other point to Vitality.',
      sources: [leveling(), maxroll(), nightmare(4922), hell(224), guide(331)],
    },
    {
      stat: 'Dexterity',
      target: 'Base 20 for the Spirit sword and shield path; 79 for dual Greater Talons and 136 for a Phase Blade Crescent Moon. Softcore has no block target.',
      note: 'Dexterity does not increase trap or Fire Blast damage. Base 20 covers Crystal Sword, Broad Sword and Kite Shield; a Long Sword Spirit base needs 39 Dexterity and dual claws need equal Strength and Dexterity, such as 76/76 Greater Claws or 79/79 Greater Talons. Maxroll Hardcore invests Dexterity to 75% block with Stormshield, while Softcore puts nothing beyond gear into Dexterity.',
      sources: [maxroll(), leveling(), nightmare(5272), hell(224)],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points; 347 points at level 75 in this plan.',
      note: 'Vitality gives 3 life per point and is your main defense with ranged traps, Mind Blast and Cloak of Shadows. The 375 points at level 75 are 28 Strength, 0 Dexterity, 347 Vitality and 0 Energy, including the 5 Normal Lam Esen points. The SC Nightmare respec kept 47 base Strength and put the rest into Vitality.',
      sources: [maxroll(), leveling(), normal(477), nightmare(4922), hell(224)],
    },
    {
      stat: 'Energy',
      target: 'Base 25 is enough; none after the respec.',
      note: 'Traps are mana-hungry and trap kills do not give mana per kill. Maxroll puts 10 points into Energy at levels 2-3 as an optional boost, while the SC Normal run called Energy optional and put those points into Vitality. Base 25 plus gear and mana potions covers the respec plan, which has 0 Energy.',
      sources: [maxroll(), leveling(), normal(477), nightmare(4952)],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Holy Freeze aura.',
    note: 'Hire an Act 2 mercenary in Act 4 Normal with a Pike from Halbu for Chaos Sanctuary, then hire a Holy Freeze mercenary in Nightmare Act 2 for crowd control. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4.',
    differenceNote:
      'Maxroll endgame requires Infinity, Fortitude and Andariel\'s Visage on the mercenary. The SC Hell run never had Infinity and finished Hell with Insight and cheap gear; it suggests Crescent Moon self-wield plus a mercenary Infinity as the better endgame split once -enemy lightning resistance applies.',
    sources: [leveling(), maxroll(), nightmare(2608), nightmare(5992), nightmare(6549), hell(7238)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Trap-laying speed (IAS and weapon speed)',
      target: 'IAS and weapon speed, not FCR.',
      note: 'Trap laying uses attack speed breakpoints and Burst of Speed supplies the IAS for this build. A faster claw base such as Greater Talons or a Long Sword lays traps faster at the same IAS; use an IAS calculator for claw breakpoints.',
      sources: [guide(65), maxroll(), rotwHell(285)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: '65% on the Maxroll Standard package; 102% on the Maxroll Magic Find package.',
      note: 'FCR only speeds up Teleport, Mind Blast and Cloak of Shadows, not trap laying. The Standard setup reaches 65% with Griffon\'s Eye, Arachnid Mesh and Magefist, and the Magic Find setup reaches 102%.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 48% FHR.',
      note: 'Maxroll aims for the 48% FHR breakpoint once damage and resistances are set.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; 32% FBR only on Hardcore with a block setup.',
      note: 'Maxroll Hardcore aims for the 32% FBR breakpoint with Stormshield. Softcore has no block target and the SC Nightmare run did not invest in block.',
      sources: [maxroll(), nightmare(5272)],
    },
    {
      name: 'Cannot Be Frozen (CBF)',
      target: 'Cover it with gear or thawing potions.',
      note: 'Being frozen slows trap laying and movement, so Hearth, Rhyme, Raven Frost or thawing potions cover it when gear slots are tight.',
      sources: [maxroll(), guide(726), hell(232)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Softcore priorities',
      text: 'Softcore has no block target and no Hardcore safety requirements. Maxroll Standard and Magic Find put Strength and Dexterity only for gear and all spare points into Vitality; the SC Nightmare respec kept 47 base Strength and the rest Vitality.',
      sources: [maxroll(), nightmare(4922), nightmare(5272), hell(224)],
    },
    {
      title: 'Hardcore differences',
      text: 'Maxroll Hardcore builds 75% block with Stormshield (Monarch 156 Strength, level 73) and 32% Faster Block Rate, while the RotW Hardcore runs skipped block and put nothing beyond gear into Dexterity. On Hardcore the Den is players 1 for safety and the RotW Hardcore Nightmare run waited until around level 57 to respec.',
      sources: [maxroll(), rotwNormal(177), rotwNormal(150), rotwNightmare(6858), rotwNightmare(6865)],
    },
    {
      title: 'Respec timing option',
      text: 'Maxroll puts the respec at level 38 to 40 at the start of Act 4 Nightmare, while the SC Nightmare run respeced at level 51 in Act 3 before Mephisto. Waiting is the slower and safer option, and the SC Hell run cleared Hell at level 70.',
      sources: [leveling(), nightmare(4088), nightmare(4908), hell(7275)],
    },
    {
      title: 'Mercenary Infinity and Crescent Moon',
      text: 'Maxroll calls Infinity required for the endgame setup, while the SC Hell run never had Infinity and suggests Crescent Moon self-wield plus a mercenary Infinity as the better split once -enemy lightning resistance applies to traps.',
      sources: [maxroll(), nightmare(6549), hell(7238)],
    },
    {
      title: 'Fire Blast dual spec',
      text: 'Maxroll maxes Charged Bolt Sentry and Shock Web, while the SC Hell run prefers 16 to 18 points in Fire Blast for Madawc and lightning-immune areas. The SC Nightmare run maxed Shock Web then Charged Bolt Sentry, so either order is valid.',
      sources: [maxroll(), hell(5904), hell(6357), nightmare(6153)],
    },
    {
      title: 'Death Sentry and Lightning Sentry conflict',
      text: 'The 2021 guide treats Death Sentry as a Lightning Sentry synergy, while D2R changed this so Death Sentry no longer boosts Lightning Sentry damage. Maxroll leveling uses 9 Death Sentry for corpse explosion radius and still maxes it late in the endgame order.',
      sources: [guide(226), normal(61), nightmare(4978), maxroll()],
    },
    {
      title: 'Lightning resistance and trap damage conflict',
      text: 'The 2021 guide says -enemy lightning resistance does not affect traps because traps are minions, while Maxroll applies it since patch 2.6 and rates Griffon\'s Eye, Rainbow Facets and Crescent Moon highly. The newer Maxroll rule wins.',
      sources: [guide(641), maxroll(), normal(110)],
    },
    {
      title: 'Spirit base and gear path conflict',
      text: 'Long Sword is the fastest Spirit base for trap laying but 55 Strength and 39 Dexterity cost extra points, so Softcore takes Crystal or Broad Sword. The SC Hell run finished with Spirit sword and Ancient\'s Pledge shield and never used claws, while dual claws are the endgame damage goal for Maxroll Standard.',
      sources: [leveling(), normal(8273), hell(7238), maxroll(), rotwNightmare(2265)],
    },
    {
      title: 'Shadow Master warning',
      text: 'Shadow Master is optional and lowers your damage output because her traps count toward the 5-trap maximum and can overwrite your traps. Mind Blast and Cloak of Shadows are the core crowd control instead.',
      sources: [maxroll(), guide(112)],
    },
    {
      title: 'Small source conflicts',
      text: 'Maxroll\'s Summary says respec at 36 while its Respec section says 38, so this plan uses 38. Maxroll also lists Radament twice in its skill copy, so this plan counts that quest point once; its teleport staff base also differs between Battle Staff and Gnarled Staff, so any cheap staff with Teleport charges works.',
      sources: [leveling()],
    },
  ],
}
