import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHellPrep = (at: number) => src(SOURCE.rotwHellPrep, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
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
    difficulty: 'hell',
    act,
    target,
    why,
    ...(players ? { players } : {}),
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop for Insight, Obedience and Hustle runes.', [maxroll(), hell(3404)], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types, maximum area level and leveling.', 'Starter-friendly maximum area level stop with dense packs.', [maxroll()], true),
  farm('endgame-stony-tombs', 'Stony Tombs', 2, 'All item types, maximum area level and leveling.', 'Starter-friendly Act 2 maximum area level stop.', [maxroll()], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and leveling.', 'Starter-friendly super unique next to the Frigid Highlands waypoint.', [maxroll()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and leveling.', 'Starter-friendly super unique on the way through the Frigid Highlands.', [maxroll(), normal(8526)], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewellery.', 'Non-starter boss farm for jewellery and set drops.', [maxroll()]),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'Non-starter key target in the Arcane Sanctuary.', [maxroll()]),
  farm('endgame-temples', 'Temple Runs', 3, 'All item types and maximum area level.', 'Non-starter Act 3 Hell temple runs.', [maxroll()]),
  farm('endgame-travincal', 'Travincal', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'The Council drops an abundance of items; Maxroll names Travincal a common farm.', [maxroll(), hell(3822)]),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewellery.', 'Non-starter boss farm; run on players 3 with Durance next to the waypoint.', [maxroll(), rotwHellPrep(3864)], false, 'players 3'),
  farm('endgame-river-of-flame', 'City of the Damned and River of Flame', 4, 'All item types, maximum area level and leveling.', 'Non-starter Act 4 Hell area stop.', [maxroll()]),
  farm('endgame-chaos', 'Chaos Sanctuary and Diablo', 4, 'All item types, maximum area level, leveling, uniques and sets.', 'Headline Maxroll farm for Whirlwind once your gear is ready.', [maxroll()]),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and leveling.', 'Non-starter super unique stop outside Nihlathak Temple.', [maxroll()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction, gearing and leveling.', 'Non-starter key target and leveling stop.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep, Throne of Destruction and Baal', 5, 'All item types, maximum area level, uniques, sets and leveling.', 'Non-starter endgame area and Baal wave stop.', [maxroll()]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Whirlwind Barbarian that levels as a Double Swing and Frenzy melee Barbarian, switches to Whirlwind at 31 and spins through Hell with Battle Orders, Battle Cry and a Might mercenary. It is gear dependent, but Obedience or dual Grief Phase Blades turn it into a strong Chaos Sanctuary, Pit and Travincal farmer.',
  summarySources: [maxroll(), leveling(), guide(180), normal(9793), hell(10331)],
  skillPlan: {
    currentAt75:
      'At level 75 the level pages have 19 Whirlwind, 20 Blade Mastery, 15 Battle Orders, 5 Double Swing, 2 Frenzy and 17 one-pointers for 78 points spent.',
    finalTarget:
      'Max Whirlwind, Blade Mastery, Battle Orders, Find Potion and Berserk, with one point in every utility and prerequisite skill, and the 8 Nightmare and Hell quest points finish Whirlwind 20, Battle Orders 20, Iron Skin 1 and Natural Resistance 1.',
    remaining:
      'The 8 Nightmare and Hell quest skill points (4 per difficulty from Den of Evil, Radament and Izual) are saved for this page: put 1 in Whirlwind, 1 in Iron Skin, 1 in Natural Resistance and 5 in Battle Orders. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go into Vitality, and levels 76+ max Find Potion then Berserk.',
    differenceNote:
      'The 86-point level 75 target includes 8 Nightmare and Hell quest points that the level pages leave for this page; Find Potion moves onto the level pages at 72 so Find Item and Grim Ward are legal.',
    sources: [maxroll(), guide(160), normal(10946), nightmare1(1514), hell(10450), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '41 for leveling Flails; 118 for Arreat\'s Face, 125 for Gore Rider, 138 for a Berserker Axe, 152 for a Thresher, 165 for a Cryptic Axe.',
      note: 'Strength only unlocks gear and adds little damage, so spare points go to Vitality. The dual Grief Phase Blade target is 125 Strength and 136 Dexterity with 189 Vitality at level 75, reached by moving points from Vitality or with the optional Hell respec.',
      sources: [leveling(), maxroll(), guide(313), nightmare1(3659), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '35 for Flails; 136 for a Phase Blade, 59 for a Berserker Axe, 118 for a Thresher.',
      note: 'Dexterity unlocks weapon bases and adds a little attack rating, and Whirlwind can miss, so a 98-ish Dexterity buffer helps. Softcore carries no shield and has no block target.',
      sources: [leveling(), maxroll(), guide(313), normal(176), nightmare2(51), rotwHellPrep(18851), d2data()],
    },
    {
      stat: 'Vitality',
      target: 'Every spare point; 364 Vitality at level 75 with 375 points allocated.',
      note: 'Vitality gives 4 life per point and Battle Orders multiplies it. With 125 Strength and 136 Dexterity for dual Grief Phase Blades at level 75 the rest is 189 Vitality, and the 10 Nightmare and Hell Lam Esen points go here.',
      sources: [leveling(), maxroll(), guide(330), normal(153), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 10; none.',
      note: 'Whirlwind costs 12.5 to 13 mana per spin and you cannot drink potions while spinning. Insight\'s Meditation aura, mana leech and plus mana charms carry it.',
      sources: [leveling(), maxroll(), normal(164), nightmare1(1623), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary from Greiz with Might aura.',
    note: 'Hire from Greiz; Might adds damage and The Reaper\'s Toll Decrepify breaks physical immunities. The Act 1 fire mercenary carries the early levels from 12.',
    differenceNote:
      'Maxroll endgame uses ethereal The Reaper\'s Toll, Fortitude and Andariel\'s Visage, while the self-found softcore run used Insight and cheap resistance gear through Hell. The Hardcore run also tried Act 5 mercenaries as an option.',
    sources: [maxroll(), leveling(), normal(2296), guide(1130), guide(1143), nightmare2(1711), rotwHellPrep(3841), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Whirlwind tick frames',
      target: '4 frames is the fastest one-handed tick; hits land on frame 4 and frame 8.',
      note: 'Short whirlwinds always hit frames 4 and 8, then every N frames from your IAS breakpoint. Patch 2.4.3 made gear IAS count, made the 4-frame tick hit with both weapons when dual wielding and capped two-handers at 5 frames.',
      sources: [nightmare1(188), nightmare1(200), nightmare1(276), guide(1325), maxroll()],
    },
    {
      name: 'Increased Attack Speed',
      target: 'Phase Blade 13% IAS for 4 frames; a -10 base 8% IAS and a 0 base 20% IAS for 5 frames.',
      note: 'A Berserker Axe needs IAS help while a Phase Blade covers the 4-frame tick at 13%; Grief Phase Blade at 30 to 40% IAS has room to spare.',
      sources: [nightmare1(511), nightmare1(524), nightmare1(409), d2data()],
    },
    {
      name: 'Faster Hit Recovery',
      target: 'At least 27% FHR.',
      note: 'Maxroll aims for the 27% FHR breakpoint for survivability; Spirit supplies 55%, Rockstopper 30% and Twitchthroe 20%.',
      sources: [maxroll(), d2data()],
    },
    {
      name: 'Faster Cast Rate',
      target: 'At least 63% FCR for buffs and Teleport.',
      note: 'FCR speeds up Battle Orders, Battle Command, Battle Cry and Teleport, not Whirlwind; FCR sources include Spirit, Magefist and Trang-Oul\'s Claws.',
      sources: [maxroll(), d2data()],
    },
    {
      name: 'Attack Rating and character level',
      target: 'Be over-leveled and stack attack rating.',
      note: 'Chance to hit scales with your character level and attack rating, so being over-leveled beats gear alone; Whirlwind also has +50% baseline attack rating since 2.4.',
      sources: [normal(321), rotwHell(5384), normal(78), d2data()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Leveling route conflict',
      text: 'Maxroll publishes no Whirlwind leveling path and levels War Cry to 75, while MrLlamaSC levels Double Swing and Frenzy and takes Whirlwind at 30. This guide uses the MrLlamaSC route and the level 31 switch.',
      sources: [maxroll(), leveling(), guide(180), normal(9793)],
    },
    {
      title: 'Respec count and timing',
      text: 'The softcore route needs no respec at 31 but uses Akara at 31 to lock in the endgame mastery; 2 respecs remain and the Hell respec is optional. Maxroll War Cry levelers spend 2 respecs at 31 and 75, and the Hardcore run burned all 3.',
      sources: [leveling(), nightmare1(2659), hell(10361), rotwHellPrep(3841), rotwHell(3680)],
    },
    {
      title: 'Weapon family and mastery',
      text: 'Blade Mastery with dual Grief Phase Blades is the Maxroll softcore default; Pole Arm Mastery covers Obedience or Insight and Axe Mastery covers a Berserker Axe or the Hardcore Minotaur. The mastery follows the weapon you actually wield.',
      sources: [maxroll(), normal(10964), hell(89), rotwHellPrep(3841)],
    },
    {
      title: 'Where Insight lives',
      text: 'Maxroll puts Insight on the mercenary and gives the Barbarian Obedience or Grief, while the softcore playthrough self-wielded Insight for mana through Hell. Both are valid.',
      sources: [maxroll(), nightmare1(2790), hell(67), rotwNightmare(2186)],
    },
    {
      title: 'Dexterity and block',
      text: 'Maxroll leveling asks for 50% block, but that line belongs to its dual-wield War Cry build and the softcore Whirlwind plan carries no shield. Dexterity exists for weapon bases such as the 136 Phase Blade.',
      sources: [maxroll(), leveling(), rotwHellPrep(18851), d2data()],
    },
    {
      title: 'Shout, Find Potion and max order',
      text: 'Maxroll maxes Whirlwind, mastery, Battle Orders, Find Potion then Berserk, while the 2021 guide also mentions Shout. This plan keeps Shout at 1 and maxes Find Potion then Berserk after 75.',
      sources: [maxroll(), guide(160), d2data()],
    },
    {
      title: 'Whirlwind does not proc on-hit effects',
      text: 'Crescent Moon Static Field and Lawbringer Decrepify do not fire on Whirlwind; Obedience Enchant does because it triggers on kill.',
      sources: [nightmare1(748), hell(16177), hell(16188)],
    },
    {
      title: 'Cannot Be Frozen is optional',
      text: 'Being frozen slows spins and can add ticks, so Cannot Be Frozen is optional on Whirlwind, but MrLlamaSC still prefers it. Raven Frost, Duriel\'s Shell, Trang-Oul\'s Girth, Rhyme and Wisdom cover it.',
      sources: [guide(557), hell(16250), d2data()],
    },
    {
      title: 'Obedience requirements line',
      text: 'MrLlamaSC says Obedience has minus 20% requirements, which matches the Hel rune; treat it as unconfirmed and do not plan Strength around it.',
      sources: [hell(177), d2data()],
    },
    {
      title: 'Patch 2.4 Whirlwind changes',
      text: 'Patch 2.4 raised Whirlwind baseline damage to +30% with +5% per level and added +50% baseline attack rating, which is why the build can start spinning at 30.',
      sources: [normal(78), nightmare1(33), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore adds Stormshield 75% block, Crown of Ages, Verdungo\'s or Thundergod\'s, Dwarf Star or Wisp, overcapped resistances against Conviction and the Minotaur axe. Softcore keeps none of that and 2 respecs in reserve.',
      sources: [maxroll(), rotwHellPrep(3841), rotwHell(3680), rotwHell(3702)],
    },
    {
      title: 'Mercenary care',
      text: 'Feed potions with shift plus 1 to 4 or drag them onto the portrait; thawing and antidote potions give the mercenary resistances and revive cost caps at 50,000 gold.',
      sources: [normal(6275), maxroll()],
    },
    {
      title: 'Mercenary aura and Act 5 option',
      text: 'Maxroll uses Might and the Hardcore Nightmare run called Act 5 mercenaries a good option as a Barbarian who casts Battle Cry. Might plus Decrepify is the default here.',
      sources: [maxroll(), nightmare2(1711)],
    },
    {
      title: 'No printed life target',
      text: 'No source prints a life or defense target for softcore Whirlwind; the numeric targets are 27% FHR, 63% FCR, the maxed skill list and gear requirements.',
      sources: [maxroll(), guide(1313), d2data()],
    },
    {
      title: 'Terror Zones',
      text: 'Nightmare Terror Zones stop at 71 and are good catch-up levels before Hell acts 3 to 5.',
      sources: [rotwHell(160), rotwHell(219), maxroll()],
    },
  ],
}
