import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const guide = (at: number) => src(SOURCE.guide, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const breakpoints = () => src(SOURCE.maxrollBreakpoints)
const attackSpeed = () => src(SOURCE.maxrollAttackSpeed)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const ubersPrep = (at: number) => src(SOURCE.ubersPrep, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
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
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'A strong rune and key stop that the build handles well.', [endgame(), hell2(8501), ubersPrep(228)], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and experience.', 'A starter-friendly maximum area level stop.', [endgame()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'A quick boss stop for uniques, sets and jewelry.', [leveling()]),
  farm('endgame-stony-tomb', 'Stony Tomb', 'hell', 2, 'All item types, maximum area level and experience.', 'A starter-friendly maximum area level stop.', [endgame()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types, maximum area level and experience.', 'A maximum area level stop with no natural cold or lightning theme.', [endgame()]),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'A key target for Ubers preparation.', [hell2(7222), endgame()]),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 'hell', 3, 'All item types, maximum area level and experience.', 'A starter-friendly maximum area level stop.', [endgame()], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'A starter-friendly super chest stop for runes and bases.', [endgame()], true),
  farm('endgame-ruined-temple', 'Ruined Temple', 'hell', 3, 'All item types, maximum area level and experience.', 'A starter-friendly maximum area level stop.', [endgame()], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'A starter-friendly council farm for charms, jewels and runes.', [endgame()], true),
  farm('endgame-river-of-flame', 'City of the Damned and River of Flame', 'hell', 4, 'All item types, maximum area level and experience.', 'A maximum area level stop on the way to Chaos Sanctuary.', [endgame()]),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and experience.', 'A maximum area level stop, but physical immunes and Diablo make it slower without Amplify Damage.', [endgame()]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'A boss kill for uniques, sets and experience.', [leveling()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and experience.', 'A starter-friendly farm that gives fast experience and gold.', [endgame(), hell2(16160), hell2(17081)], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and experience.', 'A starter-friendly gearing, gold and experience stop.', [endgame()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and experience.', 'A starter-friendly short run from the waypoint.', [endgame(), hell2(3356)], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'A key target for Ubers preparation; watch corpse explosion danger.', [endgame(), ubersPrep(2801)]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and experience.', 'A maximum area level stop for all item types and experience.', [endgame()]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and experience.', 'A maximum area level boss and wave stop.', [endgame(), leveling()]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Double Throw Barbarian that throws physical damage from range with Throwing Mastery, Double Throw and Double Swing, keeps Battle Orders up and uses Frenzy stacks, Amplify Damage and pierce to scale damage. It is weapon dependent at the start but becomes a strong solo elite hunter and key farmer once geared.',
  summarySources: [endgame(), guide(86), normal(41), rotwHell(14838)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Throwing Mastery, 20 Double Throw, 19 Double Swing, 10 Battle Orders, 1 Bash, 1 Leap, 1 Howl, 1 Shout, 1 Battle Command, 1 Iron Skin, 1 Natural Resistance, 1 Increased Stamina and 1 Increased Speed for 78 points spent.',
    finalTarget:
      'Max Throwing Mastery, Double Swing, Double Throw and Find Potion, keep Battle Orders at 10, raise Find Item to 9 or 10, and hold one point in every utility and prerequisite skill: Bash, Leap, Howl, Shout, Battle Command, Iron Skin, Natural Resistance, Increased Stamina, Increased Speed, Frenzy, Find Potion, Find Item and Grim Ward.',
    remaining:
      'The 8 Nightmare and Hell quest skill points (4 per difficulty from Den of Evil, Radament and Izual) belong here: put 1 in Double Swing to finish 20, 1 in Find Potion, 4 in Find Item, 1 in Grim Ward and 1 in Frenzy. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go into Vitality, and levels 76+ max Find Potion then finish Find Item to 9 or 10.',
    differenceNote:
      'The level pages stop at 78 points: 74 level-up points plus the four Normal quest points. The 8 Nightmare and Hell quest points and the Find Item, Find Potion, Grim Ward, Frenzy and last Double Swing ranks live on this page.',
    sources: [endgame(), guide(86), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '125 at level 75; raise more only for heavier bases such as 151 for Gheed\'s Wager, Coven or a Troll Belt and 156 for a Spirit Monarch.',
      note: 'Strength scales throw damage at 75% per point, the same as Dexterity, because every throwing base has 75% Strength and 75% Dexterity scaling. 125 covers Arreat\'s Face at 118 and Gore Rider at 125; heavier bases cost points moved from Vitality, and spare points go into Dexterity because it also adds attack rating.',
      sources: [endgame(), guide(335), rotwNormal(3400), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '200 at level 75 (180 allocated); 220 to 320 total (200 to 300 stat points) for endgame damage.',
      note: 'Throwing bases scale 75% with Dexterity, so it adds throw damage and attack rating. The level 75 plan covers Lacerator at 122, Warshrike at 142 and Gargoyle\'s Bite at 145; the endgame guide suggests 200 to 300 stat points, so move spare points from Vitality for more damage.',
      sources: [endgame(), rotwNormal(2304), hell2(3318), d2data()],
    },
    {
      stat: 'Vitality',
      target: '125 at level 75, all remaining points, plus the 10 Nightmare and Hell Lam Esen points into Vitality.',
      note: 'Vitality gives 4 life per point and Battle Orders multiplies it, which is your buffer while standing still to throw. There is no shield or block target in softcore, so move points from Vitality only when Dexterity or Strength unlocks gear.',
      sources: [guide(378), normal(99), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 10; no points.',
      note: 'Energy gives 1 mana per point and Double Throw costs 1 mana. Insight\'s Meditation aura, mana per kill and mana leech cover the cost.',
      sources: [guide(341), guide(1341), hell2(3305), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 1 Fire Rogue with Faith for endgame, or Act 2 Might with Hustle and Insight while you start.',
    note: 'A Fire Rogue with Faith gives Fanaticism and avoids cold damage that would shatter corpses for Find Item. Act 2 Might with Hustle and Insight is the cheap starter setup, and an Act 5 Frenzy mercenary is a tanky alternative from the playthrough.',
    differenceNote:
      'The newer endgame list uses Act 1 Fire with Faith or Act 2 Might; the 2021 guide preferred Act 2 Might with The Reaper\'s Toll or an Act 1 Faith mercenary, and the playthrough used an Act 5 Frenzy mercenary. Avoid Pride because its Freezes Target can interfere with Find Item and its Blind can interfere with Amplify Damage procs.',
    sources: [endgame(), guide(1162), guide(1227), guide(1235), normal(2321), nightmare1(121), nightmare1(1594), hell2(3298)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Double Throw attack speed',
      target: 'About 7.14 frames per attack with dual Lacerator and 30% IAS on the primary, dropping to about 4.48 frames with a full 50% Frenzy stack.',
      note: 'The formula averages both weapon speeds, counts only IAS on the primary weapon, and adds 0 to 50% skill IAS from Frenzy. Frames are derived from the attack speed formula, so verify the exact breakpoint in D2Planner.',
      sources: [attackSpeed(), breakpoints(), endgame(), guide(127)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: '105% on weapon swap for 8-frame Teleport; barbarian FCR is 63% and 86% for 9 frames, 105% for 8 frames and 200% for 7 frames.',
      note: 'FCR only speeds up Teleport and town casting, never Double Throw.',
      sources: [breakpoints(), endgame()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '27% FHR on the Standard setup; barbarian FHR is 7% for 8 frames, 15% for 7, 27% for 6, 48% for 5, 86% for 4 and 200% for 3.',
      note: 'The endgame guide says FHR is not required for survivability on this build, and the Standard setup reaches the 27% breakpoint.',
      sources: [breakpoints(), endgame()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: '42% FBR only if you add a hardcore-style Stormshield swap; barbarian FBR is 9% for 6 frames, 20% for 5, 42% for 4 and 86% for 3.',
      note: 'Softcore carries no shield and no block target. The hardcore setup uses Stormshield with a Shael rune for 75% block and the 42% FBR breakpoint.',
      sources: [breakpoints(), endgame()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Battle Cry is optional',
      text: 'The newer endgame list drops Battle Cry, but one point in Taunt and Battle Cry is strong for boss groups if you want to trade 2 Find Item ranks for it.',
      sources: [guide(296), normal(3862), endgame()],
    },
    {
      title: 'Find Item ranks',
      text: 'The endgame list wants Find Item at 10 and Find Potion maxed, while the level pages stop at 78 points. The 8 quest points start the Find Item and Find Potion chain, and levels 76+ finish it.',
      sources: [endgame(), guide(326), d2data()],
    },
    {
      title: 'Mercenary choice',
      text: 'Act 1 Fire with Faith avoids cold shattering corpses, Act 2 Might with Hustle or Insight is the starter setup, and Act 5 Frenzy is a cheap tanky option from the playthrough. Pride can override Find Item with Freezes Target and Amplify Damage with Blind, and The Reaper\'s Toll overwrites Amplify Damage with Decrepify.',
      sources: [endgame(), guide(1227), guide(1235), normal(2321), nightmare1(121)],
    },
    {
      title: 'Cold damage versus Find Item',
      text: 'Even 1 cold damage can shatter corpses that Find Item needs, so keep cold off your mercenary and use Gimmershred only as a physical immunity swap. Raven Frost is still listed as a ring option but is best skipped when Hearth or Wisdom covers Cannot Be Frozen.',
      sources: [endgame(), guide(641), normal(2889), hell1(1430)],
    },
    {
      title: 'Physical immunes',
      text: 'Use Lacerator or Atma\'s Scarab for Amplify Damage, Grim Ward on corpses for nearby monsters, Bone Break at level 75, and Gimmershred as an elemental fallback. Grim Ward does not work on elites and is weaker until Find Potion is high.',
      sources: [endgame(), nightmare2(5167), nightmare2(6798), normal(2889), d2data()],
    },
    {
      title: 'Respecs',
      text: 'The level 30 respec is optional because Double Throw is available from level 12 and its prerequisites are the same points you buy anyway. Softcore keeps two respecs banked for Nightmare and Hell, and a Howl respec is only for Nihlathak farming.',
      sources: [normal(8494), nightmare1(1403), hell2(14110), ubersPrep(3837), rotwHell(1260)],
    },
    {
      title: 'Softcore versus Hardcore',
      text: 'Softcore carries two throwing weapons with no shield or block target and invests Dexterity for damage. Hardcore adds Stormshield with Shael on swap for 75% block, 50% damage reduction and 42% FBR, plus damage reduction gear and overcapped resistances; the RotW hardcore run played deathless without a shield.',
      sources: [endgame(), rotwNormal(1066), rotwHell(14846), rotwHell(14870), rotwHell(14887)],
    },
    {
      title: 'Attack speed and Frenzy',
      text: 'Frenzy stacks up to 9 times for 0 to 50% skill IAS, only IAS on the primary weapon counts, and weapon speed is averaged across both hands. Flying Axe throws slower than Winged Axe even though it hits harder.',
      sources: [endgame(), attackSpeed(), guide(127), hell1(10286)],
    },
    {
      title: 'Levelling expectation',
      text: 'The build is highly weapon dependent and slower than top builds until good throwing weapons appear. There are no throwing weapon runewords, so weapon upgrades come from rares, gambles, imbues and Blood crafts.',
      sources: [guide(32), guide(151), normal(41), hell1(1046), hell1(1373), rotwHell(14838)],
    },
    {
      title: 'Breakpoint caveat',
      text: 'No published numeric Double Throw IAS table exists in these sources, so the frame numbers here are calculated from the attack speed formula. Check the D2Planner before committing gear to an exact frame target.',
      sources: [endgame(), attackSpeed(), breakpoints()],
    },
  ],
}
