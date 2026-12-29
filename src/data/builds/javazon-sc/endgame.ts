import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
  players?: string,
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
    ...(players ? { players } : {}),
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and a key dropper the build handles well.', [maxroll()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and experience.', 'Dense low-life monsters are ideal for Lightning Fury, and Slow Missiles helps against Dark Archers.', [maxroll(), guide(1744)], true, 'single player /players7, online 3-8'),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 5, 'Runes, bases, charms, gems and jewels.', 'The signature farm for this build; the starter setup handles /players3 and the optimum is /players5-7.', [maxroll()], true, 'starter /players3, optimum single player /players5-7'),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms, gems, jewellery and Key of Hate.', 'No natural lightning immunes, and Specters plus super chests make it a strong stop.', [maxroll()], true, 'single player /players7, online 5-8'),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-friendly key target.', [maxroll()], true),
  farm('endgame-ruined-temple', 'Ruined Temple', 'hell', 3, 'Charms, gems and item drops.', 'Starter-friendly Act 3 stop listed by Maxroll.', [maxroll()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'Starter-friendly boss farm and a reliable gear stop.', [maxroll()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, Diablo and maximum area level.', 'Strong density but listed as a non-starter farm until you have better gear, Infinity or Crack of the Heavens.', [maxroll()]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience once your gear is ready.', [maxroll()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-tagged farm spot next to the waypoint.', [maxroll()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-tagged gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-tagged gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'Listed as a non-starter farm; watch corpse explosion danger without better gear or Crack of the Heavens.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and leveling.', 'Maxroll calls the build an unrivaled Baal killer once geared, but lists it as a non-starter farm.', [maxroll()], false, 'single player /players3-8, online 3-8'),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and leveling.', 'Top boss farm once you have the gear for the waves and lightning immunes.', [maxroll()]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Lightning Fury Javazon that levels with Poison Javelin and Exploding Arrow, respecs at 38 into Lightning Fury and Charged Strike, and clears dense Hell packs with pierce and Conviction support. It is a top farming build once Titan\'s Revenge, Razortail and skill gear come together.',
  summarySources: [maxroll(), leveling(), normal(9590)],
  skillPlan: {
    currentAt75:
      'At level 75 the level page has 20 Lightning Fury, 20 Charged Strike, 20 Lightning Bolt, 5 Power Strike, 5 Pierce, and 1 point each in Jab, Critical Strike, Penetrate, Dodge, Avoid, Evade, Poison Javelin and Plague Javelin, for 78 points spent. With the 8 Nightmare and Hell quest points from this page, Power Strike rises to 13 for 86 points.',
    finalTarget:
      'Maxroll endgame max-out order is Lightning Fury, Charged Strike, Lightning Strike, Power Strike and Lightning Bolt, with one point each in Inner Sight, Slow Missiles, Decoy, Valkyrie, Jab, Pierce, Dodge, Avoid and Evade plus the remaining prerequisites. After those four one-point skills at levels 76+, Lightning Strike is the next max; at level 99 Power Strike stays at 13.',
    remaining:
      'The 8 Nightmare and Hell quest skill points (4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual) are not on the level pages, and with all 12 quest points at 75 the build has 86 points. Put all 8 into Power Strike, taking it from 5 to 13 to match the planned 86-point allocation. Then spend levels 76+ on one point each in Inner Sight, Slow Missiles, Decoy and Valkyrie. After that, max Lightning Strike next. The 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) go into Vitality.',
    differenceNote:
      'The leveling page maxes Lightning Bolt third while the endgame page and Hell playthrough max Lightning Strike third; both are synergies for Lightning Fury and Charged Strike, so the difference is small. At level 99 a character with all quests has 110 points, which is not enough to max all five skills plus the one-point and prerequisite list, so the last synergy stays partial.',
    sources: [maxroll(), leveling(), guide(44), guide(79), hell(36), rotwHell(109), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '47 for a Kite Shield, 107 for Matriarchal Javelin, 156 only for a Monarch.',
      note: 'Strength does not raise Lightning Fury or Charged Strike damage. Stop at 47 for Kite Shield and shopped gear, 107 if you use Thunderstroke and 156 for Spirit or Stormshield, taking points from Vitality only when you commit to that base.',
      sources: [leveling(), maxroll(), guide(360), guide(608), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '47 for Maiden Javelin, 109 for Titan\'s Revenge, 151 for Thunderstroke.',
      note: 'Dexterity gates javelin bases and raises block chance, not damage. Maxroll tops up Dexterity for 50% block and the Starter variant can reach 75% block with Rhyme, but in softcore only move points from Vitality for your target javelin.',
      sources: [leveling(), maxroll(), guide(424), guide(453), nightmare(186), d2data()],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points, for 346 Vitality at level 75 with base Energy.',
      note: 'Each point gives 3 life. With 375 allocated points at 75 your character stats are 47 Strength, 47 Dexterity, 15 Energy and 346 Vitality; the Nightmare and Hell Lam Esen\'s Tome add 10 more points for Vitality.',
      sources: [leveling(), guide(294), guide(608), normal(6618), hell(3592), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 15; none after the respec.',
      note: 'Maxroll spends 15 points in Energy at levels 14-16 for early mana, but the respec refunds them and MrLlamaSC says the character should not need Energy. Mana comes from potions, mana per kill, leech and the Insight mercenary.',
      sources: [leveling(), guide(413), maxroll(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Hire the Act 2 mercenary from Greiz; Maxroll uses Might for damage, Holy Freeze is a fine crowd-control alternative, and the Normal playthrough hires Prayer and calls Blessed Aim slightly better. Give him Insight for mana, then Infinity for Conviction, and feed potions with shift plus 1 to 4 or by dragging them onto the portrait.',
    differenceNote:
      "Maxroll endgame uses Infinity, Fortitude and Andariel's Visage, while the softcore playthrough ran a cheap Insight and resistance gear and still cleared Hell. The 2026 Hardcore runs never found Titan's Revenge, Thunderstroke or Spirit, so this gear list leans on Maxroll and the 2021 guide.",
    sources: [maxroll(), leveling(), normal(3583), guide(1478), guide(1518), guide(1558), guide(1625), normal(3730), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Increased Attack Speed (Lightning Fury)',
      target: '52% ideal, 30% minimum.',
      note: 'Maxroll lists 52% as the ideal Lightning Fury breakpoint and 30% as the minimum; the Magic Find variant runs 30% and trades attack speed for FCR and magic find.',
      sources: [maxroll(), leveling()],
    },
    {
      name: 'Increased Attack Speed (Charged Strike)',
      target: '50%.',
      note: 'Maxroll leveling calls 50% the highest Charged Strike breakpoint, reached with 2 to 3 Javelin of Swiftness stacks plus gloves.',
      sources: [leveling()],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: '68% minimum for teleport mobility on Standard; 99% on Magic Find; 48% on the Hardcore variant.',
      note: 'FCR only speeds up Teleport because the damage skills use attack speed, and the Amazon has poor cast frames.',
      sources: [maxroll(), guide(493)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '32%.',
      note: 'Maxroll lists 32% as the minimum FHR target; it matters less at 75% block.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: '32% on the Hardcore variant with Stormshield.',
      note: 'Softcore only needs FBR if you build for block; the Hardcore variant reaches 32% with Stormshield.',
      sources: [maxroll()],
    },
    {
      name: 'Chance to Pierce',
      target: '100% with Razortail, 82% without.',
      note: 'Razortail adds 33% piercing attack; the Starter variant aims at 82% from skill points when Razortail is missing.',
      sources: [guide(662), maxroll()],
    },
    {
      name: 'Chance to Block',
      target: '50% optional after the respec, 75% optional in the Starter variant with Rhyme, 75% on Hardcore.',
      note: 'Maxroll leveling holds 50% block and tops up Dexterity each level, the Starter variant can reach 75% with Rhyme, and the playthrough skips block for gear-only stats.',
      sources: [leveling(), maxroll(), nightmare(186), guide(453)],
    },
    {
      name: 'Attack Rating',
      target: 'Not needed.',
      note: 'Lightning Fury and Charged Strike have no Attack Rating check, so Dexterity and Attack Rating only serve gear and block.',
      sources: [guide(424)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Respec timing conflict',
      text: 'Maxroll leveling assumes 38 as the earliest respec level while its summary says 32+, the softcore playthrough respecs at 38 at the start of Nightmare, and the 2026 Hardcore run waits until 46. This plan uses 38.',
      sources: [leveling(), nightmare(22), rotwNightmare(2814)],
    },
    {
      title: 'Max-out order conflict',
      text: 'The leveling page maxes Lightning Bolt third while the endgame page and Hell playthrough max Lightning Strike third; both are 1% Lightning Fury and 10% Charged Strike synergies, so the difference is small.',
      sources: [maxroll(), leveling(), hell(36), rotwHell(109)],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll uses Might for Standard and Starter, MrLlamaSC prefers Holy Freeze with Infinity, and the Normal playthrough hires Prayer and calls Blessed Aim slightly better.',
      sources: [maxroll(), guide(1625), normal(3583)],
    },
    {
      title: 'Razortail vs Thundergod\'s Vigor',
      text: 'Razortail is the default for 100% pierce and Thundergod\'s Vigor is the boss and lightning-area swap, but it costs 110 Strength.',
      sources: [guide(664), maxroll(), d2data()],
    },
    {
      title: 'Spirit vs Rhyme and Ancient\'s Pledge',
      text: 'Rhyme is the cheap Cannot Be Frozen and resistance shield, Spirit Monarch is the endgame best-in-slot at 156 Strength, and Ancient\'s Pledge gives more resistances once CBF comes from Raven Frost.',
      sources: [maxroll(), leveling(), hell(64)],
    },
    {
      title: 'Titan\'s Revenge vs Thunderstroke',
      text: 'Titans are for spamming Lightning Fury and Thunderstroke is for bossing and lightning immunes; Maxroll prefers upgraded ethereal Titans if you keep a backup.',
      sources: [normal(793), maxroll(), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: 'Maxroll Hardcore caps resistances at 75 before Nightmare and Hell, uses Stormshield with 75% block, Arachnid Mesh for 48% FCR, Thundergod\'s Vigor and extra Pierce and Valkyrie points, and stacks 175 total resistances in Hell to negate Conviction and Lower Resist. The 2026 Hardcore run respecs at 46 and enters Hell at 66.',
      sources: [leveling(), maxroll(), rotwNightmare(2814), rotwHell(27)],
    },
    {
      title: 'Teleport while frozen',
      text: 'You can teleport while frozen and frozen does not change teleport frames, so Cannot Be Frozen matters mainly for throwing and running, not for escape.',
      sources: [rotwNormal(7431), guide(1263)],
    },
    {
      title: 'Patch 2.4 synergy change',
      text: 'Lightning Fury is no longer a synergy for Charged Strike, while Charged Strike still boosts Lightning Fury; older 2021 footage predates the change.',
      sources: [nightmare(124), hell(36), maxroll()],
    },
    {
      title: 'Valkyrie option',
      text: 'One point in Valkyrie gives a tank you can summon at will, and 17 points gives her an elite weapon upgrade; MrLlamaSC calls her optional and not very important.',
      sources: [guide(266), guide(273), rotwNormal(2483)],
    },
    {
      title: 'Lightning immunes and Ancients',
      text: 'Madawc is always lightning immune, so break immunity with the Lower Resist wand or Infinity and split the Ancients up; skip lightning-immune packs that do not break.',
      sources: [leveling(), guide(1882), maxroll()],
    },
    {
      title: 'Uber option',
      text: 'The Ubers variant uses Stormshield or a Jeweler\'s Monarch of Deflecting, Thundergod\'s Vigor, pre-buffed Fade from Treachery and an Act 5 Frenzy mercenary with two Plague Phase Blades.',
      sources: [maxroll(), d2data()],
    },
    {
      title: 'Mercenary care',
      text: 'Mercenaries gain resistances from thawing and antidote potions, revive cost caps at 50,000 gold, and you can feed potions with shift plus 1 to 4 or by dragging them onto the portrait.',
      sources: [maxroll(), normal(3730)],
    },
  ],
}
