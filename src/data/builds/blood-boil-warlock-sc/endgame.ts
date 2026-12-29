import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { FARMING_SPOTS } from './endgameFarms'

const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyBB = () => src(SOURCE.icyBB)
const icySkills = () => src(SOURCE.icySkills)
const icyGear = () => src(SOURCE.icyGear)
const icyBinds = () => src(SOURCE.icyBinds)
const icyOverview = () => src(SOURCE.icyOverview)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    "A Softcore Blood Boil Warlock that levels as a Demon-tree summoner from level 2 with no respec, using Summon Goatman, Summon Tainted and Blood Boil with Engorge to clear Hell with fire and physical damage. Cheap Stealth, Leaf, Spirit, Lore, Authority and Ancients' Pledge gear carries the campaign, then Enigma, Obsession or Mang Song's Lesson, an Ars Book and a fire sunder finish the build.",
  summarySources: [endgame(), planner(), normal(ts(0, 50)), hell(ts(74, 11)), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Blood Boil, 20 Demonic Mastery, 20 Summon Tainted, 12 Engorge, 1 Summon Goatman, 1 Blood Oath, 1 Death Mark, 1 Levitate, 1 Echoing Strike and 1 Blade Warp, for 78 points spent.',
    finalTarget:
      "The 86-point playthrough endgame at level 75 adds the 8 Nightmare and Hell quest points to Engorge: 20 Blood Boil, 20 Demonic Mastery, 20 Summon Tainted, 20 Engorge and 1 each Summon Goatman, Blood Oath, Death Mark, Levitate, Echoing Strike and Blade Warp. Maxroll's level 99 Standard tree (110 points) instead uses 10 Demonic Mastery, 15 Bind Demon, 16 Blood Oath, 20 Engorge, 20 Blood Boil, 20 Summon Tainted, 1 Summon Defiler, 1 Death Mark, 1 Summon Goatman and 1 each Hex Bane, Hex Purge, Hex Siphon, Sigil Lethargy, Sigil Rancor and Sigil Death.",
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are not on the level pages. Put all 8 into Engorge (12 to 20) to finish the 86-point Demon tree at level 75. Nightmare and Hell Lam Esen's Tome adds 10 more stat points (5 per difficulty) for Vitality.",
    differenceNote:
      "Maxroll's level 75 Starter planner totals 86 points because it includes all 12 quest points, while the level pages show 78 with only the 4 Normal quest points. Maxroll's Starter prose asks for 1 point in Bind Demon, which is impossible because Bind Demon needs Engorge and Summon Defiler plus their prerequisite chain; the Starter planner has no Bind Demon. This plan follows the no-respec playthrough at 86 points after the 8 Nightmare and Hell quest points, with Maxroll Standard as the level 99 long-term target.",
    sources: [endgame(), planner(), hell(ts(74, 11)), hell(ts(76, 3)), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '48 total at level 75 (33 allocated with Normal Lam Esen) for a Broad Sword Spirit base and a 47 Strength Kite Shield; 55 for Mage Plate, 82 for an Occult Tome, 95 for a Blasphemous Compendium and 156 only for a Spirit Monarch.',
      note: 'Strength only unlocks gear and never raises Blood Boil or Summon Tainted damage. Enigma and charms can close the gap to 82 or 95 without moving points.',
      sources: [endgame(), planner(), icySkills(), normal(ts(99, 21)), nightmare(ts(10, 43)), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 20 with 0 allocated points; 39 for a Long Sword, 45 for a Kriss Void base and 136 for a Phase Blade, with no Softcore block target.',
      note: 'Dexterity is gear and block only. Hardcore stacks block with Ars Tor\'Baalos and Vigilance, but Softcore keeps base 20.',
      sources: [endgame(), planner(), icySkills(), hell(ts(74, 30)), d2data()],
    },
    {
      stat: 'Vitality',
      target: '342 allocated points at level 75 for 367 total Vitality, then 10 Nightmare and Hell Lam Esen points for 377 total.',
      note: 'Vitality gives 3 life per point and is your main defense while Blood Oath redirects hits to demons. Move points out only when a gear base needs more Strength or Dexterity.',
      sources: [d2data(), icySkills(), hell(ts(74, 32)), endgame(), planner()],
    },
    {
      stat: 'Energy',
      target: 'Base 20 with 0 allocated points.',
      note: 'No source puts points into Energy; mana comes from potions early, then Spirit and an Insight mercenary. Blood Boil costs demon life as well as mana, so keep potions stocked.',
      sources: [icySkills(), normal(ts(9, 15)), hell(ts(0, 32)), endgame(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Might adds physical damage to help with fire immunes and bosses, and Infinity raises fire damage output and adds Crushing Blow. Starter gear is Insight, Treachery and Bulwark; endgame is Infinity, Fortitude and Andariel\'s Visage with a Ral rune.',
    differenceNote:
      'Maxroll runs Might with Infinity, Fortitude and Andariel\'s Visage; Icy Veins accepts Might or Holy Freeze; the playthrough used Prayer in Normal, Might in Nightmare and Holy Freeze for Hell Ancients. Might is the default and Holy Freeze is the safety swap.',
    sources: [endgame(), planner(), icyBB(), normal(ts(76, 29)), nightmare(ts(59, 24)), hell(ts(63, 54)), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% floor and 125% target on the Standard setup; 100% on the Starter and Magic Find setups.',
      note: 'The Warlock FCR ladder is 0, 9, 18, 30, 48, 75 and 125% for 15 down to 9 frames. Blood Boil has no cast delay and is sped up by FCR, while FCR never changes internal cooldowns.',
      sources: [endgame(), planner(), icyBB(), nightmare(ts(103, 7))],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 26% Faster Hit Recovery.',
      note: 'The Warlock FHR ladder is 0, 5, 10, 16, 26, 39, 56, 86 and 152% for 13 down to 5 frames. Spirit, rare boots, a crafted belt and the sunder charm carry the stat.',
      sources: [endgame(), icyBB()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; 32% to 52% FBR only matters on Hardcore with a block setup.',
      note: 'The Warlock FBR ladder is 0, 6, 13, 20, 32, 52, 86 and 174% for 11 down to 4 frames. Softcore has no block plan, so Dexterity stays at base 20.',
      sources: [endgame(), icyBB(), d2data()],
    },
    {
      name: 'Increased Attack Speed (IAS)',
      target: 'No player target; IAS only matters on the mercenary and the Tainted demons.',
      note: 'The player has no IAS-based attack in this build. Tainted attacks use IAS but no Tainted breakpoint table is published.',
      sources: [hell(ts(68, 43)), endgame()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'No Blood Boil leveling guide',
      text: "Maxroll has no Blood Boil leveling page and links only the Abyss Warlock leveling guide; Icy Veins has only a generic Fire to Magic table with a level 49 respec. This 1-75 plan follows MrLlamaSC's no-respec Demon playthrough and the Maxroll Starter planner shape.",
      sources: [endgame(), normal(ts(0, 50)), hell(ts(74, 11)), planner(), d2data()],
    },
    {
      title: 'Demonic Mastery cap conflict',
      text: 'Maxroll Standard uses 10 hard Demonic Mastery points, Icy Veins lists 20, and the playthrough maxes it to 20. Current data gives the second demon at 5 hard points and the third at 10, so 20 only adds damage and attack speed; the level pages follow the playthrough at 20 because those points are spent before 75.',
      sources: [endgame(), planner(), icyBB(), normal(ts(2, 6)), normal(ts(2, 34)), d2data()],
    },
    {
      title: 'Bind Demon and Sigil conflict',
      text: 'Maxroll Standard spends 15 in Bind Demon plus one point in each Sigil, Hex Bane, Hex Purge and Hex Siphon; Icy Veins spends 0 in Bind Demon and one in three Sigils plus Consume; the playthrough uses none of them. Bind Demon is optional and needs 15 hard points for Uniques and 20 for Super Uniques, while the Starter prose\'s one point in Bind Demon is impossible because it needs six prerequisite points.',
      sources: [endgame(), planner(), icyBB(), icyBinds(), nightmare(ts(37, 11)), nightmare(ts(62, 7)), d2data()],
    },
    {
      title: 'Blood Oath level conflict',
      text: 'Maxroll Standard ends at 16 Blood Oath, Icy Veins at 20 and the playthrough at 1. Blood Oath is the fire synergy for Blood Boil and the demon defense passive, while the Tainted already supply fire damage, which is why the playthrough pushed Engorge instead.',
      sources: [endgame(), icyBB(), normal(ts(10, 22)), hell(ts(71, 50)), d2data()],
    },
    {
      title: 'Weapon conflict',
      text: "Maxroll Standard best is Mang Song's Lesson with Obsession or Heart of the Oak as cheaper options, and Icy Veins best is Obsession or Mang Song's Lesson. The playthrough kept Spirit Sword all the way through Hell Act 5, so Spirit is the budget baseline and Obsession is the practical best.",
      sources: [endgame(), planner(), icyGear(), hell(ts(0, 32)), hell(ts(75, 30)), d2data()],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll wants Might with Infinity, Fortitude and Andariel\'s Visage, while Icy Veins accepts Might or Holy Freeze and the playthrough used Prayer in Normal, Might in Nightmare and Holy Freeze for Hell Ancients. Might is the default and Holy Freeze is the safety swap.',
      sources: [endgame(), icyBB(), normal(ts(76, 29)), nightmare(ts(59, 24)), hell(ts(63, 54)), d2data()],
    },
    {
      title: 'FCR target conflict',
      text: 'Maxroll wants 75% minimum and 125% on Standard, while Icy Veins prints the ladder with no target and the playthrough simply keeps FCR items. The Starter planner totals 100% FCR and the Standard planner hits exactly 125%.',
      sources: [endgame(), planner(), icyBB(), normal(ts(79, 46)), hell(ts(68, 43))],
    },
    {
      title: 'Bound demon conflict',
      text: "Maxroll's text wants a Furnace of Pain Pit Lord with Cursed, Multiple Shot and Fanaticism, while the Standard planner lists a Conviction aura and the Testing profile uses Fanaticism. The video says Conviction binding was removed in 3.2 while Icy Veins still lists the Pit Lord's Conviction as innate, so aim for the Cursed plus Fanaticism roll and treat Conviction as the demon's innate aura.",
      sources: [endgame(), planner(), nightmare(ts(15, 50)), icyBinds(), d2data()],
    },
    {
      title: 'Fortitude required level',
      text: "The rune-level rule gives Fortitude level 59 because Lo requires level 59, while Maxroll's runeword page prints 47 next to a stat line. Use level 59.",
      sources: [endgame(), d2data()],
    },
    {
      title: 'Fire sunder naming',
      text: 'Maxroll Standard uses Crafted Flame Rift (unique 433, level 75), and Icy Veins calls it Renewed Flame Rift. d2data also has Flame Rift (402) and PreCrafted Flame Rift (428) in the same slot with the same level 75 requirement.',
      sources: [endgame(), planner(), icyBB(), d2data()],
    },
    {
      title: 'Flickering Flame and demon fireballs',
      text: 'Flickering Flame and -% enemy fire resistance affect Blood Boil but not the Tainted\'s fireballs, while sunder charms do work for the Tainted. Flickering Flame still gives +3 Fire skills to both Blood Boil and Summon Tainted.',
      sources: [icyBB(), hell(ts(49, 12)), nightmare(ts(103, 31)), nightmare(ts(104, 15))],
    },
    {
      title: 'Pure Blood Boil alternative',
      text: 'At the end of Hell the playthrough tried a pure Blood Boil variant with 10 Demonic Mastery, Defilers and Consume on a Tainted for a fire damage buff and no max Tainted. Summoning the third Tainted removes the Consume buff, so treat this as an optional variant rather than the core plan.',
      sources: [hell(ts(76, 26)), hell(ts(78, 54)), d2data()],
    },
    {
      title: 'Starter stat point gap',
      text: 'The Maxroll Starter planner spends 384 of 385 stat points and leaves one unspent, with 32 hard Strength and 353 Vitality. This plan spends all 375 on-page points including Normal Lam Esen points, with 33 in Strength and 342 in Vitality.',
      sources: [planner(), endgame(), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: 'Softcore keeps 48 Strength, base Dexterity and no block plan. Hardcore allocates Dexterity for 50 to 75% block with Ars Tor\'Baalos, swaps Vigilance or Stormshield and Crown of Ages, and needs 95 to 174 Strength.',
      sources: [endgame(), icyOverview(), icyGear(), d2data()],
    },
    {
      title: 'Playthrough final tree',
      text: 'The playthrough finished level 74 at 85 points with Summon Tainted 20, Blood Boil 20, Demonic Mastery 20, Engorge 19 and one point in each of Summon Goatman, Blood Oath, Death Mark, Levitate, Echoing Strike and Blade Warp. This plan puts the 8 Nightmare and Hell quest points into Engorge so the same tree finishes at 86 points by level 75.',
      sources: [hell(ts(74, 11)), hell(ts(76, 3)), d2data()],
    },
  ],
}
