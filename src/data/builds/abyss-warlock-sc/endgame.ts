import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { FARMING_SPOTS } from './endgameFarms'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyMagic = () => src(SOURCE.icyMagic)
const icySkills = () => src(SOURCE.icySkills)
const icyRotw = () => src(SOURCE.icyRotw)
const uw = (at: number): SourceRef => src(SOURCE.uw, at)
const hcn = (at: number): SourceRef => src(SOURCE.hcn, at)
const hcnm = (at: number): SourceRef => src(SOURCE.hcnm, at)
const hch = (at: number): SourceRef => src(SOURCE.hch, at)
const d2data = () => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Abyss Warlock that levels with Miasma Bolt and Miasma Chains, respecs at 40 into the full Chaos, Demon and Sigil kit, and clears Hell with magic damage plus Sigil: Death fire splash. Cheap Spirit, Lore, Stealth and Ancients\' Pledge gear carries the campaign, then Void, Enigma and a caster Book finish the build.',
  summarySources: [endgame(), leveling(), uw(ts(124, 19)), hch(ts(0, 8))],
  skillPlan: {
    currentAt75:
      'At level 75: 17 Abyss, 20 Miasma Chains, 15 Miasma Bolt, 8 Sigil: Death, 7 Enhanced Entropy, 1 Summon Goatman, 1 Demonic Mastery, 1 Summon Tainted, 1 Summon Defiler, 1 Blood Oath, 1 Consume, 1 Levitate, 1 Echoing Strike, 1 Blade Warp, 1 Sigil: Lethargy and 1 Sigil: Rancor, for 78 points spent.',
    finalTarget:
      'Maxroll Standard 86-point core: 20 Abyss, 20 Miasma Chains, 20 Miasma Bolt, 10 Demonic Mastery, 5 Summon Defiler, 1 Blood Oath, 1 Consume, 1 Hex Bane, 1 Hex Purge, 1 Hex Siphon, 1 Sigil Lethargy, 1 Sigil Rancor, 1 Sigil Death, 1 Enhanced Entropy, 1 Summon Goatman and 1 Summon Tainted. At level 99 the planner adds 12 more Summon Defiler and 12 more Blood Oath for 110 hard points.',
    remaining:
      'The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are not on the level pages. Put 3 into Abyss, 4 into Miasma Bolt and 1 into Enhanced Entropy to finish Maxroll\'s 86-point leveling package at 20 Abyss, 19 Miasma Bolt, 20 Miasma Chains, 8 Sigil Death and 8 Enhanced Entropy. Nightmare and Hell Lam Esen\'s Tome adds 10 more stat points for Vitality, and a respec at 75 moves the leveling points into the Standard endgame core.',
    differenceNote:
      'Maxroll\'s level 75 total of 86 includes 12 quest points, while the level pages show 78 with only the 4 Normal quest points. The level 40 respec uses 43 points instead of Maxroll\'s 47 and caps Miasma Chains at 20 by moving one Nightmare point into Abyss. Maxroll\'s Starter text lists Bind Demon with one point, which is impossible because it needs six prerequisite points; the planner\'s 86-point tree is the actionable one.',
    sources: [endgame(), leveling(), planner(), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: 'Enough for gear only: 48 at level 75 for a Broad Sword Spirit base and a 47 Strength Kite Shield, 55 for Mage Plate, 82 for Occult Tome and 156 for a Spirit Monarch.',
      note: 'Strength never raises Magic damage. The 33 points at level 75 give 48 total with Normal Lam Esen; Enigma adds Strength per level and charms add attributes, so you can reach 82 for Ars Dul\'Mephistos with gear or a few moved points.',
      sources: [leveling(), endgame(), icySkills(), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '35 at level 75 from the level 40 respec, 45 for a Kriss Void base, 75 for Wizardspike and 136 for Phase Blade.',
      note: 'Dexterity is gear and block only, never spell damage. Maxroll asks for 35 total at level 40, but no listed leveling gear needs it; keep the 15 points for a Kriss later or move them to Vitality if you stay on a sword and shield.',
      sources: [leveling(), endgame(), icySkills(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '327 points at level 75 for 352 total Vitality; 337 points and 362 total after the 10 Nightmare and Hell Lam Esen points.',
      note: 'Vitality gives 3 life per point and is your main defense. Move points out only for a gear base, and put the Nightmare and Hell Lam Esen points into Vitality.',
      sources: [leveling(), endgame(), icySkills(), hcn(ts(57, 36)), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 20 Energy with 0 allocated points.',
      note: 'Miasma skills are not mana hungry, so Energy adds little for this build. Drink mana potions and let Spirit and Call to Arms cover your pool.',
      sources: [icyMagic(), icySkills(), uw(ts(47, 0)), endgame()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Might helps kill Magic Immunes and the Act 5 Wave 2 pack. Give him Insight, Smoke or Treachery and Bulwark or Tal Rasha\'s Horadric Crest while you build up.',
    differenceNote:
      'Maxroll lists Might with Insight, while Icy Veins accepts Holy Freeze or Might and the HC Hell run used Holy Freeze for Wave 2. Might is the default and Holy Freeze is a fine safety swap, since the mercenary mostly matters for Wave 2.',
    sources: [endgame(), leveling(), icyMagic(), hch(ts(129, 0))],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '125% on the Standard setup; 75% on the Starter and Magic Find setups.',
      note: 'The Warlock FCR ladder is 0, 9, 18, 30, 48, 75 and 125%. FCR only speeds the cast animation, not spell cooldowns.',
      sources: [endgame(), icyMagic(), hcnm(ts(27, 33))],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 56% Faster Hit Recovery.',
      note: 'The Warlock FHR ladder is 0, 5, 10, 16, 26, 39, 56, 86 and 152%. Aim for 56% once damage and resistances are covered.',
      sources: [endgame(), icyMagic()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; 52% FBR only matters on Hardcore with a block setup.',
      note: 'The Warlock FBR ladder is 0, 6, 13, 20, 32, 52, 86 and 174%. Softcore has no block plan, so skip Dexterity for block.',
      sources: [endgame(), icyMagic()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'Softcore priorities',
      text: 'Softcore has no block target, so put only enough Strength and Dexterity into gear and all spare points into Vitality. The level 75 plan has 48 Strength, 35 Dexterity and 352 total Vitality after the 5 Normal Lam Esen points.',
      sources: [endgame(), leveling(), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore builds 75% block with Occult Tome and an Eld rune, and swaps to Crown of Ages at 174 Strength. HC runs also over-level to about 38 to 40 for Nightmare and 65 plus for Hell, cap all resistances and farm Nightmare Flayer Jungle or Cows for charms.',
      sources: [leveling(), endgame(), d2data()],
    },
    {
      title: 'Magic Find variant',
      text: 'Maxroll\'s Magic Find prose lists Blade Warp, Hex: Siphon, Consume and Summon Defiler, but the Magic Find planner uses the same 110-point Standard tree. Treat the planner tree as the real Magic Find setup.',
      sources: [endgame(), planner(), d2data()],
    },
    {
      title: 'FCR target',
      text: 'Maxroll targets 125% FCR on Standard and 75% on Starter and Magic Find, while HC videos sit at 48% and prefer resistance rings. Hit 75% first, then push to 125% once resistances are capped.',
      sources: [endgame(), icyMagic(), hcnm(ts(109, 51)), hch(ts(8, 23))],
    },
    {
      title: 'Sunder charms and immunities',
      text: 'Black Cleft is the Magic Sunder charm that breaks Magic Immunes, then -enemy magic resistance gear does the damage. RotW adds Latent and Renewed Sunder charms with extra stats, but old sunder charms still work.',
      sources: [endgame(), icyRotw()],
    },
    {
      title: 'Warlock two-handed weapons',
      text: 'Icy Veins and the SC run note that a Warlock can use a two-handed sword with a shield, but d2data limits two-handed off-hands to Books. Do not plan a two-handed sword build around it; one-handed sword plus Book or shield is standard.',
      sources: [icyMagic(), uw(ts(101, 50)), d2data()],
    },
    {
      title: 'Enhanced Entropy soft points',
      text: 'Icy Veins says Enhanced Entropy caps at 20 soft points, and Maxroll puts one hard point in the endgame and lets +skills raise it. The leveling plan puts 7 points by 75, and 1 of the 8 Nightmare and Hell quest points goes into it to reach 8.',
      sources: [icySkills(), endgame(), leveling()],
    },
    {
      title: 'Consume and Defiler targets',
      text: 'Icy Veins lists 20 Consume, 10 Demonic Mastery and 1 Summon Defiler for its endgame, while Maxroll Standard uses 1 Consume, 10 Demonic Mastery and 5 Summon Defiler. This plan follows Maxroll Standard, with 1 Consume and 1 Summon Defiler on the leveling page.',
      sources: [icyMagic(), endgame(), leveling()],
    },
  ],
}
