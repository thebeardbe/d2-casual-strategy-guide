import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { FARMING_SPOTS } from './endgameFarms'

const maxroll = () => src(SOURCE.maxrollSummoner)
const planner = () => src(SOURCE.maxrollPlanner)
const hcPlanner = () => src(SOURCE.maxrollHcPlanner)
const abyss = () => src(SOURCE.maxrollAbyssLeveling)
const icyMagic = () => src(SOURCE.icyMagic)
const icyRotw = () => src(SOURCE.icyRotw)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

const derivedPlanner = (): SourceRef =>
  src(SOURCE.maxrollPlanner, undefined, { derived: true })

export const ENDGAME: BuildEndgame = {
  summary:
    "A Softcore Summoner Warlock that levels from level 2 as a Goatman demon build, binds a demon at 30 and clears Hell with maxed Goatman, Demonic Mastery and Bind Demon plus Death Mark and Engorge support. Cheap Spirit, Lore, Stealth, Authority and Ancients' Pledge gear carry the campaign, then Enigma, Obsession or Mang Song's Lesson and an Occult Tome finish the build.",
  summarySources: [maxroll(), planner(), normal(ts(196, 5)), hell(ts(99, 3))],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Summon Goatman, 20 Demonic Mastery, 20 Bind Demon, 9 Engorge, 1 Death Mark, 1 Blood Boil, 1 Summon Tainted, 1 Summon Defiler, 1 Blood Oath, 1 Sigil Lethargy, 1 Levitate, 1 Echoing Strike and 1 Blade Warp, for 78 points spent.',
    finalTarget:
      "Maxroll Starter with all 12 quest points at level 75 (86 points): 20 Summon Goatman, 20 Demonic Mastery, 20 Bind Demon, 10 Engorge, 8 Death Mark, 1 Blood Boil, 1 Summon Tainted, 1 Summon Defiler, 1 Blood Oath, 1 Sigil Lethargy, 1 Levitate, 1 Echoing Strike and 1 Blade Warp. At level 99 the Standard tree (110 points) uses Goatman 1, Demonic Mastery 20, Death Mark 20, Summon Tainted 1, Summon Defiler 12, Blood Oath 12, Engorge 20, Blood Boil 1, Bind Demon 20, Sigil Lethargy 1, Sigil Rancor 1 and Sigil Death 1.",
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are not on the level pages. Put 1 into Engorge (9 to 10) and 7 into Death Mark (1 to 8) to hit the 86-point Starter tree, then later level-up points go into Death Mark 20, Engorge 20 and Summon Defiler or Blood Oath. Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality.",
    differenceNote:
      "Maxroll's level 75 Starter tree totals 86 points because it counts all 12 quest points, while the level pages show 78 with only the 4 Normal quest points. Maxroll prose lists Sigil Death at one point but the Starter planner omits it; Sigil Death needs Sigil Rancor first, so it is an optional two-point swap later.",
    sources: [maxroll(), planner(), d2data(), normal(ts(196, 5))],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '47 total at 75 (32 allocated with Normal Lam Esen) for a Crystal Sword and Kite Shield; 48 for a Broad Sword, 55 for Mage Plate, 82 for an Occult Tome and 95 for a Blasphemous Compendium with gear Strength or moved points.',
      note: 'Strength never raises demon damage; it only unlocks gear. The Standard planner at 99 shows 49 displayed Strength and reaches 82 for the Occult Tome with Enigma, Torch, Annihilus and a +20 Strength ring.',
      sources: [maxroll(), planner(), normal(ts(25, 38)), normal(ts(196, 39)), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 20 with 0 allocated points; 39 for a Long Sword, 45 for a Kriss, 75 for a Wizardspike and 136 for a Phase Blade, with no Softcore block target.',
      note: 'Dexterity is gear and block only; every Softcore item in the plan has 0 Dexterity requirement. Hardcore invests Dexterity for 75% block with an Eld-socketed high-block Book or shield, but the exact Dexterity is not published.',
      sources: [maxroll(), planner(), nightmare(ts(51, 33)), d2data()],
    },
    {
      stat: 'Vitality',
      target: '343 allocated points at 75 for 368 total Vitality, then 10 Nightmare and Hell Lam Esen points for 378 total on this page.',
      note: 'Vitality gives 3 life per point and is your main defense behind demons, Blood Oath and Sigil Lethargy. Move points out only when a gear base needs more Strength or Dexterity.',
      sources: [d2data(), normal(ts(0, 51)), maxroll(), planner()],
    },
    {
      stat: 'Energy',
      target: 'Base 20 with 0 allocated points.',
      note: 'No leveling source puts points into Energy; mana comes from potions early and Insight on the mercenary later, plus Spirit once it is made.',
      sources: [maxroll(), planner(), nightmare(ts(4, 9)), normal(ts(28, 3)), hell(ts(55, 46)), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura (Blessed Aim early).',
    note: 'Hire an Act 2 Blessed Aim mercenary with a Scythe early, then resummon a Might mercenary in Nightmare Act 2. Starter gear is Insight, Treachery and Bulwark; endgame is Infinity, Fortitude and Andariel\'s Visage with a Ral rune, and Thawing and Antidote potions add resistances.',
    differenceNote:
      'Maxroll makes Might plus Infinity core, while the Hell playthrough ran without a mercenary on players 8 because he could not leech from undead. Keep the Maxroll plan and leave him at home on players 8 until he is geared, and park him away from Talic and Maddok.',
    sources: [maxroll(), planner(), normal(ts(55, 4)), nightmare(ts(140, 1)), nightmare(ts(162, 15)), hell(ts(10, 47)), nightmare(ts(222, 14)), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '125% on the Standard setup; 75% on the Starter and Magic Find setups.',
      note: 'The Warlock ladder is 0, 9, 18, 30, 48, 75 and 125% for 15 down to 9 frames. FCR only speeds teleports, sigils and Death Mark casts, not demon damage.',
      sources: [maxroll(), planner(), icyMagic(), normal(ts(9, 30))],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 86% Faster Hit Recovery.',
      note: 'The Warlock FHR ladder is 0, 5, 10, 16, 26, 39, 56, 86 and 152% for 13 down to 5 frames. Aim for 86% once damage and resistances are set.',
      sources: [maxroll(), icyMagic()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; only matters on Hardcore with a block setup.',
      note: 'The Warlock FBR ladder is 0, 6, 13, 20, 32, 52, 86 and 174% for 11 down to 4 frames. Softcore has no block plan, so Dexterity stays at base 20.',
      sources: [maxroll(), icyMagic(), d2data()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'Demon cap conflict',
      text: 'Current data and Maxroll put the extra demons at 5 and 10 hard Demonic Mastery points, while the February video says 10 and 20. Newest data wins; verify in game whether +skills can reach the caps because d2data uses base level.',
      sources: [maxroll(), planner(), d2data(), normal(ts(3, 8)), normal(ts(36, 43))],
    },
    {
      title: 'Bind Demon gates conflict',
      text: 'Maxroll gates binding at 10 hard points for Champions, 15 for Uniques and 20 for Super Uniques, while the February video bound Hephasto with one point before the nerf. The newest rules win; affixes arrive every 5 skill levels up to four at level 20.',
      sources: [maxroll(), d2data(), hell(ts(99, 3)), normal(ts(197, 39)), nightmare(ts(208, 58))],
    },
    {
      title: 'Hardcore tooltip conflict',
      text: 'The Maxroll Hardcore section tooltips point at a Blood Boil planner (954dk0o2), not a Summoner profile; its item 95 is a rare Kriss with no block and item 75 is missing. Treat the Hardcore block item as a high-block Book or shield with an Eld rune, and verify the exact item; Vigilance, Stormshield and Crown of Ages resolve from that planner.',
      sources: [maxroll(), hcPlanner(), d2data()],
    },
    {
      title: 'No Summoner leveling guide',
      text: "Maxroll has no Summoner leveling guide and links the Abyss leveling build instead, so this 1-75 plan is derived from the Demon playthrough and the Starter planner. The Abyss route respecs at 40 and again at 75 into this tree, and any respec loses your bound demon, so rebind after.",
      sources: [maxroll(), planner(), abyss(), nightmare(ts(184, 50)), d2data()],
    },
    {
      title: 'Softcore vs Hardcore',
      text: 'Softcore has no block target and does not overcap resistances, so spare points go into Vitality and the mercenary can tank full time. Hardcore invests Dexterity for 75% block with an Eld-socketed Book or shield, overcaps resistances, dumps spare points into Blood Oath and swaps in Vigilance, Stormshield or Crown of Ages.',
      sources: [maxroll(), hcPlanner(), d2data()],
    },
    {
      title: 'Hellfire Torch placeholder',
      text: 'The guide lists a Paladin Hellfire Torch as placeholder text, so use a Warlock Hellfire Torch for +3 Warlock skills.',
      sources: [maxroll(), planner(), d2data()],
    },
    {
      title: "Trang-Oul's Claws skill tab",
      text: 'The planner entry gives +2 to a non-Warlock skill tab, so only the 20% Faster Cast Rate counts for this build.',
      sources: [maxroll(), planner(), derivedPlanner(), d2data()],
    },
    {
      title: 'Magic Find variant text',
      text: 'The Magic Find variant prose says Blood Boil inside the Summoner guide, which is a copy-paste error. The Magic Find planner uses the same Summoner tree and gear swaps in Harlequin Crest, Chance Guards, War Traveler, Gheed\'s Fortune and Sling.',
      sources: [maxroll(), planner()],
    },
    {
      title: 'FCR conflict',
      text: 'The guide targets 125% FCR on Standard and 75% on Starter and Magic Find, while the video says the summoner does not care about FCR. FCR only speeds Teleport, Blade Warp, sigils and Death Mark, so follow the guide targets on gear and ignore them while leveling.',
      sources: [maxroll(), icyMagic(), normal(ts(9, 30)), planner()],
    },
    {
      title: 'Mercenary conflict',
      text: 'Maxroll makes Might plus Infinity core, while the Hell playthrough skipped the mercenary on players 8 and used a no-mercenary, goats-only setup. Keep the Maxroll mercenary as the plan and treat him as optional on players 8 until he has life leech and resistances.',
      sources: [maxroll(), hell(ts(10, 47)), hell(ts(88, 27)), nightmare(ts(205, 57))],
    },
    {
      title: 'Blood Oath vs Engorge and Death Mark',
      text: 'The Starter planner uses Engorge 10, Death Mark 8 and Blood Oath 1, while the playthrough pushed Blood Oath and kept Engorge 1 and Death Mark 1. Newest wins for the 75 and 99 targets; put spare points into Blood Oath after the core is done.',
      sources: [maxroll(), planner(), hell(ts(55, 46)), hell(ts(104, 8)), nightmare(ts(238, 13))],
    },
    {
      title: 'Best weapon tradeoff',
      text: "Mang Song's Lesson is the strongest skill-rank weapon but rare, while Obsession is the easier-to-acquire best option and the Magic Find setup pick. Spirit and Authority cover the campaign long before either drops.",
      sources: [maxroll(), planner(), d2data()],
    },
    {
      title: 'Two-handed weapons and Books',
      text: 'The Warlock can pair a two-handed weapon with a Book in the off hand because the game limits that slot to Books. The Standard planner uses an Archon Staff with an Occult Tome, but verify two-handed sword plus shield in game before recommending it.',
      sources: [planner(), maxroll(), icyRotw(), d2data(), nightmare(ts(70, 36))],
    },
    {
      title: 'Physical immunes and sunder',
      text: 'A Cursed bound demon is the top priority because Amplify Damage breaks physical immunes, and a Bone Break physical sunder charm covers the rest. Keep Sigil Lethargy on bosses and reset out of packs your pet cannot handle.',
      sources: [maxroll(), hell(ts(4, 37)), hell(ts(89, 22)), d2data()],
    },
    {
      title: 'Starter stat point gap',
      text: 'The Maxroll Starter planner spends 384 of 385 stat points and leaves one unspent. This plan spends all 375 on-page points including Normal Lam Esen, with 32 in Strength and 343 in Vitality.',
      sources: [planner(), derivedPlanner(), d2data()],
    },
  ],
}
