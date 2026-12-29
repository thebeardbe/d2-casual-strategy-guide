import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollSentry)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const normal = (at: number) => src(SOURCE.rotwNormal, at)
const nightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const hell = (at: number) => src(SOURCE.rotwHell, at)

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
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and a key dropper the build handles well.', [maxroll(), hell(1738)], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'A fantastic Hell farm and a starter-friendly boss stop.', [maxroll(), hell(826)], true),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Starter-friendly area for bases, charms and runes without lightning immune trouble.', [maxroll(), normal(7610)], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms and Specters or super chests.', 'No natural lightning immunes and the paths line monsters up for Lightning Sentry.', [maxroll(), hell(1502)], true),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-friendly key target.', [maxroll(), hell(1738)], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Starter-friendly super chest stop that needs no keys and gives bases and runes.', [maxroll(), hell(2437)], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Starter-friendly council stop for charms, jewels and runes.', [maxroll()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'An easy kill and the main gear farm; the Hell run targeted about 100 to 150 magic find here.', [maxroll(), hell(3185), hell(3235)], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly farm that gave the Hell run 3 to 4 levels in about 10 minutes.', [maxroll(), hell(4657)], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [maxroll()], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'The build can kill all key droppers; watch doll and corpse explosion danger.', [maxroll(), hell(1738)], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and experience.', 'Max area level stop, but lightning-immune seal bosses and Diablo cage make it riskier.', [maxroll(), hell(3818)]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and experience.', 'Max area level stop, but Souls and dolls make it dangerous without capped lightning resistance.', [maxroll(), hell(5808)]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and experience.', 'Max area level stop for uniques, sets and experience.', [maxroll()]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Hardcore Trap Assassin that levels with fire traps, respecs into Lightning Sentry and Death Sentry at 38, and keeps Mind Blast and Cloak of Shadows as its safety core. It is ranged, forgiving on Hardcore and turns into a top farmer once resistances and skills are set.',
  summarySources: [maxroll(), leveling(), normal(2)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Lightning Sentry, 20 Charged Bolt Sentry, 20 Shock Web, 9 Death Sentry, 2 Fire Blast, 3 Burst of Speed, 1 Cloak of Shadows, 1 Mind Blast, 1 Claw Mastery and 1 Psychic Hammer, for 78 points spent.',
    finalTarget:
      'Maxroll endgame maxes Lightning Sentry, Shock Web, Charged Bolt Sentry, Death Sentry and Fire Blast, with one point each in Claw Mastery, Psychic Hammer, Burst of Speed, Fade, Cloak of Shadows, Mind Blast and Weapon Block, plus an optional Shadow Master.',
    remaining:
      'The 8 Nightmare and Hell quest points from Den of Evil, Radament and Izual (4 each) are not on the level pages. Put those and later level-up points into Death Sentry and Fire Blast, plus one point each in Fade and Weapon Block; Shock Web is already maxed at 75, and leftover points go to Weapon Block, Wake of Fire or an optional Shadow Master. The 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) go into Vitality.',
    differenceNote:
      'Maxroll endgame maxes Lightning Sentry, Shock Web, Charged Bolt Sentry, Death Sentry and Fire Blast, while this leveling plan follows the Maxroll leveling order Lightning Sentry, Charged Bolt Sentry, Shock Web and Fire Blast and adds the one-point Claw Mastery, Psychic Hammer, Shock Web and Fire Blast prerequisites at the level 38 respec. Shock Web is done by 75, and Fire Blast and Death Sentry finish with the Nightmare and Hell quest points and later levels.',
    sources: [maxroll(), leveling(), src(SOURCE.trapGuide, 226)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: 'Enough for gear only: 48 for a Broad Sword Spirit base and 47 for a Kite Shield.',
      note: 'Strength does not increase trap or Fire Blast damage. Put in only enough for gear, with 43 Strength for a Crystal Sword, 48 for a Broad Sword, 47 for a Kite Shield and 156 only for Stormshield. Greater Talons needs 79 Strength and 79 Dexterity on the dual-claw path; send every other point to Vitality.',
      sources: [leveling(), maxroll(), nightmare(2265), hell(6783)],
    },
    {
      stat: 'Dexterity',
      target: 'Base 20 for the Spirit sword and shield baseline; Dexterity to 75% block with Stormshield if you take that path.',
      note: 'Dexterity does not increase trap or Fire Blast damage. Base 20 covers Crystal Sword, Broad Sword and Kite Shield; a Long Sword Spirit base needs 39 Dexterity (19 points from Vitality) and lays traps slightly faster. Dual claws need equal Strength and Dexterity, such as Greater Claws 76/76 or Greater Talons 79/79. Maxroll Hardcore invests Dexterity to 75% block with Stormshield because block chance scales with Dexterity, while the RotW Hardcore runs skip block and put nothing beyond gear into Dexterity.',
      sources: [maxroll(), leveling(), hell(6783), nightmare(6858), nightmare(2265)],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points.',
      note: 'Vitality gives 3 life per point and is your main Hardcore defence with ranged traps and Mind Blast and Cloak of Shadows. Take Strength or Dexterity points out of Vitality only when a gear base needs them; the Hell run ended around 1,400 life at about level 72. The 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) go into Vitality.',
      sources: [normal(42), hell(6884), maxroll(), leveling()],
    },
    {
      stat: 'Energy',
      target: 'Base 25 is enough; none after the respec.',
      note: 'Traps are mana-hungry and trap kills do not give mana per kill. Maxroll puts 10 points into Energy at levels 2-3, while the Hardcore playthrough put those 10 into Vitality. Base 25 plus gear and mana potions covers the respec plan, which has 0 Energy.',
      sources: [maxroll(), leveling(), normal(2267), normal(147)],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Holy Freeze aura.',
    note: 'Hire an Act 2 mercenary in Act 4 Normal with a Pike from Halbu for Chaos Sanctuary, then hire a Holy Freeze mercenary in Nightmare Act 2 for crowd control and safety. Feed potions by dragging them onto the portrait or pressing shift and 1 to 4.',
    differenceNote:
      'Maxroll endgame requires Infinity, Fortitude and Andariel\'s Visage on the mercenary. The RotW Hardcore runs never got Infinity and used a cheap Insight from a Bill, Bulwark on a Winged Helm and spare armor, plus Kelpie Snare for boss slow.',
    sources: [leveling(), maxroll(), normal(6736), nightmare(4160), nightmare(5992), hell(6862)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Trap-laying speed (IAS and weapon speed)',
      target: 'IAS and weapon speed, not FCR.',
      note: 'Trap laying uses attack speed breakpoints and Burst of Speed supplies the IAS for this build. A faster claw base such as Greater Talons or a Long Sword lays traps faster at the same IAS; use an IAS calculator for claw breakpoints.',
      sources: [guide(65), maxroll(), normal(445), nightmare(2265)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: '65% on the Maxroll Hardcore package; 102% on the Maxroll Magic Find package.',
      note: 'FCR only speeds up Teleport, Mind Blast and Cloak of Shadows, not trap laying. The Standard setup reaches 65% with Griffon\'s Eye, Arachnid Mesh and Magefist, Maxroll Hardcore builds a 65% package, and the Magic Find setup reaches 102%.',
      sources: [maxroll(), hell(285), hell(6783)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '48% FHR.',
      note: 'Maxroll aims for the 48% FHR breakpoint once damage and resistances are set.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: '32% FBR on Hardcore with a block setup.',
      note: 'Maxroll Hardcore aims for the 32% FBR breakpoint. The RotW Hardcore runs did not invest in block.',
      sources: [maxroll(), hell(6783)],
    },
    {
      name: 'Cannot Be Frozen (CBF)',
      target: 'Cover it with gear or thawing potions.',
      note: 'Being frozen slows trap laying and movement, so Hearth, Rhyme, Raven Frost, Death\'s Guard and Hand or thawing potions cover it. The RotW Hardcore run valued resistances over CBF and used thawing potions.',
      sources: [maxroll(), guide(726), nightmare(5265), hell(92)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Hardcore priorities',
      text: 'Maxroll Hardcore puts resistances, damage reduction, chance to block and maximum life ahead of power, and expects you to trade damage for safety. Cap cold, fire and lightning at 75% before Nightmare and Hell, and check the character screen after entering each difficulty.',
      sources: [leveling(), maxroll(), hell(2)],
    },
    {
      title: 'Mind Blast and Cloak of Shadows',
      text: 'Mind Blast is the safety core: keep stunning and converting packs so traps and the mercenary kill safely. Cloak of Shadows adds safety and lets you walk past lightning immunes and dolls.',
      sources: [hell(6764), hell(3660), hell(4540), guide(916)],
    },
    {
      title: 'Doll danger',
      text: 'Cursed Undead Stygian Dolls popped by your own fire trails are the classic way to die on this character. Back off and let the mercenary tank them.',
      sources: [nightmare(5735), hell(476)],
    },
    {
      title: 'Ancients reset rules',
      text: 'Reset the Ancients if Talic or Korlic is lightning immune, Madawc has Lightning Enchanted with Magic Resistant, or they roll Fanaticism or Might; Cursed is a judgement call. Repair the Lower Resist wand, use a pillar to block Madawc and watch Fire Enchanted death explosions.',
      sources: [hell(5301), hell(5442), hell(5772), nightmare(6938)],
    },
    {
      title: 'Teleport staff and Lower Resist wand',
      text: 'Keep the teleport staff for escape, skipping walls and Diablo\'s cage, and save and exit if you get trapped. Refill charges or repair the Lower Resist wand with one chipped gem and one Ort rune in the cube.',
      sources: [hell(4437), hell(6914), hell(5301), normal(4675)],
    },
    {
      title: 'Players counts and map resets',
      text: 'Use players 8 in easy areas and players 1 on bosses and dangerous climbs. Reset the map when Burning Souls spawn and your lightning resistance is low, and remember Hell Terror Zones are harder than Nightmare Terror Zones.',
      sources: [normal(83), hell(321), hell(3482), nightmare(86)],
    },
    {
      title: 'Shadow Master warning',
      text: 'Shadow Master is optional and lowers your damage output because her traps count toward the 5-trap maximum and can overwrite your traps. Mind Blast and Cloak of Shadows are the core safety skills instead.',
      sources: [maxroll(), hell(6764)],
    },
    {
      title: 'Respec delay option',
      text: 'Maxroll puts the respec at level 38, while the Hardcore playthrough stayed on fire traps and waited until about level 57 after farming Nightmare Act 1. Waiting is the safer option if you want more levels and gear first.',
      sources: [leveling(), nightmare(6858), guide(226)],
    },
    {
      title: 'Lightning resistance and trap damage conflict',
      text: 'The 2021 guide says -enemy lightning resistance does not affect traps because traps are minions, while Maxroll applies it since patch 2.6 and rates Griffon\'s Eye, Rainbow Facets and Crescent Moon highly. The newer Maxroll rule wins.',
      sources: [guide(641), maxroll()],
    },
    {
      title: 'Death Sentry and Lightning Sentry conflict',
      text: 'The 2021 guide treats Death Sentry as a Lightning Sentry synergy, while D2R changed this so Death Sentry no longer boosts Lightning Sentry damage. Maxroll leveling uses 9 Death Sentry for corpse explosion radius and still maxes it late in the endgame order.',
      sources: [guide(226), maxroll(), nightmare(6938), leveling()],
    },
    {
      title: 'Spirit base and block path conflict',
      text: 'Long Sword is the fastest Spirit base for trap laying but 55 Strength and 39 Dexterity cost about 20 stat points or 60 life, so Hardcore takes Crystal or Broad Sword. Maxroll Hardcore builds for 75% block with Stormshield and Dexterity, while the RotW Hardcore runs never made Stormshield and put nothing beyond gear into Dexterity.',
      sources: [nightmare(2265), maxroll(), hell(6783), nightmare(6858)],
    },
    {
      title: 'Small source conflicts',
      text: 'Maxroll\'s Summary says respec at 36 while its Respec section says 38, so this plan uses 38. Maxroll also lists Radament twice in its skill copy, so this plan counts that quest point once; its teleport staff base also differs between Battle Staff and Gnarled Staff, so any cheap staff with Teleport charges works.',
      sources: [leveling()],
    },
  ],
}
