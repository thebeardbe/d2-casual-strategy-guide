import type { BuildEndgame } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { FARMING_SPOTS } from './endgameFarms'

const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyPhysical = () => src(SOURCE.icyPhysical)
const icyPhysicalGear = () => src(SOURCE.icyPhysicalGear)
const icyPhysicalSkills = () => src(SOURCE.icyPhysicalSkills)
const icyHexPurge = () => src(SOURCE.icyHexPurge)
const icyHexPurgeSkills = () => src(SOURCE.icyHexPurgeSkills)
const icyLevel = () => src(SOURCE.icyLevel)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const hch = (at: number) => src(SOURCE.hch, at)
const d2data = () => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Echoing Strike Warlock that levels with Echoing Strike from level 12, respecs at level 40 into the physical tree, and clears Hell with fast physical blades plus a demon tank. Cheap Stealth, Ancients\' Pledge, Insight and ethereal weapons carry the campaign, then Void, Enigma and a caster Book finish the build, with an optional level 75 respec into Maxroll\'s Hex Purge hybrid.',
  summarySources: [endgame(), planner(), icyPhysical(), normal(ts(21, 46)), nightmare(ts(41, 43)), hell(ts(7, 39))],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Echoing Strike, 20 Mirrored Blades, 20 Blade Warp, 3 Levitate, 1 each Cleave, Psychic Ward, Eldritch Blast, Hex Bane, Sigil Lethargy, Summon Goatman, Summon Tainted, Summon Defiler, Demonic Mastery, Blood Oath, Consume, Death Mark, Blood Boil, Engorge and Bind Demon, for 78 points spent.',
    finalTarget:
      'Maxroll Standard 86-point tree at level 75: 20 Hex Purge, 20 Hex Bane, 20 Mirrored Blades, 5 Eldritch Blast, 10 Demonic Mastery, 1 each Consume, Echoing Strike, Sigil Lethargy, Summon Goatman, Summon Tainted, Summon Defiler, Blood Oath, Levitate, Blade Warp, Cleave and Psychic Ward. At level 99 the planner adds 15 more Eldritch Blast and 9 more Blood Oath for 110 hard points.',
    remaining:
      'The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page. If you respec into the Maxroll tree at 75, those 8 points are exactly the gap from 78 to the 86-point tree: put them into the Hex Purge core as listed. Nightmare and Hell Lam Esen\'s Tome also adds 10 stat points, 5 per difficulty, and those go into Vitality.',
    differenceNote:
      'Maxroll\'s level 75 tree has 86 points because it includes all 12 quest points and starts at level 75 with 1 Echoing Strike. The level pages use MrLlamaSC\'s physical route and show 78 points with the 4 Normal quest points; it needs no respec to finish Hell. The level 75 Hex Purge switch is optional and uses your second Akara respec. Keep the physical tree if you prefer maxed Echoing Strike and the 15-point Bind Demon plan from Icy Veins.',
    sources: [endgame(), planner(), icyPhysicalSkills(), icyHexPurgeSkills(), normal(ts(41, 43)), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '95 points at level 75 on the leveling plan for 110 total Strength; Maxroll\'s level 75 respec uses 32 points for 47 total Strength.',
      note: 'Strength only unlocks gear. The leveling plan buys headroom for Great Mauls and Martel de Fer; the caster respec relies on Enigma and charms to reach 82 Strength for Ars Dul\'Mephistos.',
      sources: [normal(ts(142, 53)), endgame(), planner(), icyPhysical(), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '65 points at level 75 on the leveling plan for 85 total Dexterity; Maxroll asks for 50 points at level 75 and about 100 at level 99.',
      note: 'Since patch 3.2 Echoing Strike relies on Attack Rating, so Dexterity is real accuracy now. Softcore has no block target; Maxroll\'s 75% block plan is Hardcore only.',
      sources: [icyPhysical(), endgame(), planner(), normal(ts(3, 24)), d2data()],
    },
    {
      stat: 'Vitality',
      target: '205 points at level 75 for 230 total Vitality; 215 points and 240 total after the 10 Nightmare and Hell Lam Esen points, or 303 points for the Maxroll respec.',
      note: 'Vitality gives 3 life per point and is your main defense. Put the Nightmare and Hell Lam Esen points into Vitality.',
      sources: [normal(ts(3, 6)), nightmare(ts(150, 47)), endgame(), planner(), d2data()],
    },
    {
      stat: 'Energy',
      target: '10 points at level 75 for 30 total Energy on the leveling plan; 0 points after the level 75 respec for base 20 Energy.',
      note: 'Base 20 Energy is enough once leech and Insight or Spirit are online. The 10 points cover the early mana dip and are removed at the final respec.',
      sources: [normal(ts(33, 19)), normal(ts(143, 2)), nightmare(ts(150, 50)), icyPhysical(), endgame()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary: Blessed Aim for the Starter setup and Prayer for the Insight endgame.',
    note: 'Blessed Aim adds Attack Rating while the mercenary builds up, and Prayer with Insight helps sustain you both. Give him Insight, Smoke or Treachery and Bulwark or Cure as you find runes.',
    differenceNote:
      'Maxroll uses Blessed Aim on Starter and Prayer on Standard and Magic Find. Icy Veins prefers a Might Desert Guard because Holy Freeze can shatter corpses, and the Normal video used Prayer before asking about Might in Nightmare. Might is a fine alternative if you want more physical damage.',
    sources: [endgame(), icyPhysical(), normal(ts(48, 20)), nightmare(ts(104, 6)), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% minimum; 125% on the Standard and Magic Find setups.',
      note: 'Echoing Strike uses Faster Cast Rate, not Increased Attack Speed. The Warlock ladder is 0, 9, 18, 30, 48, 75 and 125%. Leveling sits at 30%, Starter reaches 85%, and Standard reaches 150%.',
      sources: [icyPhysical(), endgame(), icyPhysicalGear(), nightmare(ts(93, 47)), hell(ts(1, 35))],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 26% Faster Hit Recovery.',
      note: 'The Warlock FHR ladder is 0, 5, 10, 16, 26, 39, 56, 86 and 152%. Starter has about 35% and Standard reaches about 74% with charms.',
      sources: [endgame(), icyPhysicalGear()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; 52% FBR only matters on Hardcore with a block setup.',
      note: 'The Warlock FBR ladder is 0, 6, 13, 20, 32, 52, 86 and 174%. Softcore has no block plan, so skip Dexterity for block.',
      sources: [endgame(), icyPhysical(), d2data()],
    },
    {
      name: 'Levitation Mastery requirement reduction',
      target: 'Levitate 3 for about 6% reduction; the cap is 50% at level 25.',
      note: 'Levitate lowers item requirements by 2% per level and stacks additively with a Hel rune and other -% requirements mods. It is the Strength solution for heavy two-handers.',
      sources: [d2data(), hell(ts(67, 18)), hell(ts(67, 45)), icyPhysical()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'Hex Purge hybrid vs physical tree',
      text: 'Maxroll Season 16 and Icy Veins Hex Purge make Hex Purge the main damage with 20 points and 1 Echoing Strike. Icy Veins physical and the March 2026 playthrough max Echoing Strike and play nearly hexless. The newest source wins for the endgame target, while the level pages keep the physical route because it is the only sourced Echoing Strike leveling path.',
      sources: [endgame(), icyHexPurge(), icyPhysical(), hell(ts(68, 17)), icyLevel()],
    },
    {
      title: 'Echoing Strike uses FCR, not IAS',
      text: 'Echoing Strike spawns echoes with Faster Cast Rate, so Increased Attack Speed does nothing for your blades and a slow weapon is fine. Only Mirrored Blades and Cleave use attack speed.',
      sources: [normal(ts(1, 51)), normal(ts(2, 3)), endgame(), d2data()],
    },
    {
      title: 'Attack Rating since patch 3.2',
      text: 'The March 2026 videos say Echoing Strike always hits and Dexterity is unnecessary. Patch 3.2 changed it to rely on Attack Rating, and Maxroll spends 50 Dexterity at 75 and about 100 at 99, so treat Dexterity as accuracy now.',
      sources: [icyPhysical(), endgame(), planner(), normal(ts(3, 24))],
    },
    {
      title: 'FCR and FHR targets',
      text: 'Maxroll\'s breakpoint section asks for 75% Faster Cast Rate and at least 26% Faster Hit Recovery. The Build Variants section asks for 125% FCR on Standard, and the season\'s Abyss guide asks for 56% FHR. Use 75% first and 125% if you push Standard, and treat 26% FHR as your target.',
      sources: [endgame(), icyPhysicalGear(), normal(ts(1, 51))],
    },
    {
      title: 'Mercenary aura',
      text: 'Maxroll uses Blessed Aim on Starter and Prayer on Standard. Icy Veins prefers Might, and the Normal video used Prayer before considering Might in Nightmare. Pick Prayer for Insight sustain or Might for more physical damage.',
      sources: [endgame(), icyPhysical(), normal(ts(48, 20)), nightmare(ts(104, 6))],
    },
    {
      title: 'Insight or a big ethereal weapon',
      text: 'Maxroll\'s Starter wields Spirit and its endgame uses Void. The playthrough self-wielded Insight for its 35% Faster Cast Rate and later an ethereal upped Steeldriver. Use Insight or Spirit while you need cast rate, then take the biggest ethereal weapon you find because Echoing Strike never loses durability.',
      sources: [normal(ts(110, 17)), nightmare(ts(39, 0)), nightmare(ts(90, 0)), hell(ts(7, 39)), endgame()],
    },
    {
      title: 'Sunder charms and immunities',
      text: 'Black Cleft breaks Magic Immunes for the Hex Purge hybrid and lets -enemy magic resistance gear finish them. The physical variant uses a physical sunder instead. Maxroll notes the starter farming areas are strong without a sunder charm.',
      sources: [endgame(), icyHexPurge(), icyPhysical(), d2data()],
    },
    {
      title: 'Consume and the demon package',
      text: 'Maxroll\'s endgame runs Demonic Mastery 10 for three Summon Defiler and uses Consume before fights. In the HC Hell run Consume gave -10 enemy magic resistance and +18% magic skill damage at his values, plus maximum life and move speed.',
      sources: [endgame(), hch(ts(147, 10)), hch(ts(147, 18)), d2data()],
    },
    {
      title: 'Current balance',
      text: 'The August 2026 HC Hell run says Echoing Strike is no longer as overpowered as it once was but is in a pretty great spot now. The older March videos still call Insight best in slot, so treat that as the older view.',
      sources: [hch(ts(12, 51)), hch(ts(112, 9)), normal(ts(110, 17))],
    },
    {
      title: 'Softcore and Hardcore differences',
      text: 'Softcore has no block target and puts spare points into Vitality. Hardcore builds 75% block with a Book and an Eld rune, aims for about 2,500 life with Battle Orders before Strength, and puts spare points into Psychic Ward instead of Levitation Mastery.',
      sources: [endgame(), d2data()],
    },
  ],
}
