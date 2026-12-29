import type { BuildEndgame, EndgameNote } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { ENDGAME_FARMS } from './endgameFarms'

const maxroll = () => src(SOURCE.maxrollPS)
const kicksin = () => src(SOURCE.maxrollKicksin)
const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const notes: EndgameNote[] = [
  {
    title: 'Mosaic is disabled on Ladder',
    text: 'The Mosaic Runeword is disabled on Ladder. You are able to build it Non-Ladder and in Single Player, and the 2026 RotW runs skip it because Mosaic is being reworked.',
    sources: [maxroll(), rotwNormal(6079), rotwHell(471)],
  },
  {
    title: 'Physical skills versus elemental skills',
    text: "Maxroll's Standard core maxes Dragon Talon and Tiger Strike for dual Mosaic, while every playthrough maxes Phoenix Strike, Claws of Thunder and Blades of Ice and keeps Dragon Talon at 1 with Dragon Claw as the finisher. Maxroll's physical investment assumes dual Mosaic plus upgraded boots, so the leveling plan keeps the elemental tree and the exact 8-point delta reaches Maxroll's core if you have Mosaic.",
    sources: [maxroll(), rotwHell(364), rotwHell(371), rotwHell(12504), hell(102), hell(184)],
  },
  {
    title: 'Respec timing conflict',
    text: 'The SC run respecs at the end of Act 1 Nightmare at level 41 or 42, while the 2026 HC runs wait until Act 4 Nightmare and Maxroll leveling suggests level 38 at the start of Act 4 for its trap route. Softcore uses the level 41 elemental respec; waiting until Act 4 Nightmare is the slower and safer alternative.',
    sources: [nightmare(4834), nightmare(5061), rotwNightmare(11027), rotwHell(1647), leveling()],
  },
  {
    title: 'Fade versus Burst of Speed',
    text: "Maxroll's Summary says keep Fade up at all times, while the 2026 HC run argues Burst of Speed is better while fighting and Fade is for travel and areas like the Plains of Despair. Treachery's Fade proc also overwrites Burst of Speed.",
    sources: [maxroll(), rotwNightmare(817), leveling()],
  },
  {
    title: 'Mercenary aura conflict',
    text: "Maxroll uses a Might mercenary with Infinity, while the MA runs use Blessed Aim while leveling and Holy Freeze later for crowd control. Treat Might plus Infinity as the endgame goal and Blessed Aim or Holy Freeze as the practical leveling choice.",
    sources: [maxroll(), normal(4252), normal(4435), hell(49), rotwNightmare(7972), rotwHell(158)],
  },
  {
    title: 'Attack rating in Hell',
    text: 'The SC run finished Hell at 63 with about 40% chance to hit in a level 85 zone and concluded Treachery and dual Angelic rings would change everything. The HC run finished at 74 and still had terrible attack rating, so budget Claw Mastery or Angelic pieces plus levels instead of treating 79/79 Greater Talons as mandatory.',
    sources: [hell(8485), hell(16240), rotwHell(12041), rotwHell(12499)],
  },
  {
    title: 'Fists of Fire versus Blades of Ice',
    text: 'The SC respec dropped Fists of Fire and maxed Claws of Thunder and Blades of Ice, then the SC Hell run concluded Fists of Fire may have been better because the Phoenix Strike burn is strong on bosses. Swapping the 19 Blades of Ice points for Fists of Fire is a valid softcore alternative.',
    sources: [nightmare(5061), hell(102), hell(7276), hell(16252)],
  },
  {
    title: 'Spirit sword and shield versus dual claws',
    text: 'Both MA runs finish Hell on dual claws plus Rhyme and never build a Spirit, while Maxroll uses dual Mosaic with Spirit Monarch only on swap or the Magic Find setup. Dual claws is the plan at every stage and Spirit is a swap or mercenary-adjacent item.',
    sources: [hell(34), hell(16284), rotwHell(601), maxroll()],
  },
  {
    title: 'Shield or kick when survival is tight',
    text: "The SC Hell run would consider dual Pattern or an Ancient's Pledge if it found another Cannot Be Frozen source, while the HC Hell run switches to Ancient's Pledge and Dragon Talon kicks with Death's for Cannot Be Frozen. Both are sourced fallbacks; the default is dual claws.",
    sources: [hell(184), rotwHell(738), rotwHell(7076)],
  },
  {
    title: 'Gear upgrades in Hell',
    text: 'The SC Hell run found no real upgrades in Hell and the HC run changed only one ring and one charm. Expect Hell to be a leveling and charm problem, with Lem for Treachery, Angelic or attack rating pieces and levels as the realistic upgrades.',
    sources: [hell(16298), rotwHell(12564)],
  },
  {
    title: 'Hardcore differences',
    text: 'Hardcore enters Hell around level 69 after Nightmare Terror Zones, uses Shadow Master as a tank and values safety over damage. Softcore finishes Nightmare around 58, enters Hell at 59 to 60 and puts spare points into Claw Mastery for attack rating instead of Shadow Master.',
    sources: [rotwHell(36), rotwHell(232), rotwHell(12504), rotwNightmare(15261), hell(178)],
  },
  {
    title: 'Ubers is out of scope for leveling',
    text: "Maxroll's Ubers variant wants level 90 or higher, upgraded Gore Rider, Dracul's Grasp, a crafted caster amulet and over-capped lightning resistance. The Kicksin guide recommends level 90 minimum before Ubers.",
    sources: [maxroll(), kicksin()],
  },
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore elemental Martial Arts Assassin that levels with Fists of Fire, respecs at level 41 in Act 1 Nightmare into Phoenix Strike, Claws of Thunder and Blades of Ice, and clears Hell with dual claws and crowd control. Mosaic is disabled on Ladder in Season 16, so the default endgame keeps the no-Mosaic elemental tree and treats dual Mosaic as an offline or non-Ladder target.',
  summarySources: [maxroll(), nightmare(4834), hell(16191), rotwNormal(6079), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75 the plan has 20 Phoenix Strike, 20 Claws of Thunder, 20 Blades of Ice, 4 Burst of Speed and 4 Claw Mastery. One point each sits in Weapon Block, Cloak of Shadows, Mind Blast, Fade, Psychic Hammer, Tiger Strike, Cobra Strike, Dragon Talon, Dragon Claw and Fists of Fire, for 78 points spent.',
    finalTarget:
      "Maxroll's Standard core reaches 86 points with Phoenix Strike 20, Dragon Talon 20, Claws of Thunder 20, Tiger Strike 15, Blades of Ice 1, Fists of Fire 1, Claw Mastery 1, Psychic Hammer 1, Burst of Speed 1, Weapon Block 2, Cloak of Shadows 1, Cobra Strike 1, Fade 1 and Mind Blast 1. That dual Mosaic setup needs a respec because it drops Blades of Ice, and Mosaic is disabled on Ladder in Season 16.",
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality. Without a respec, put the 8 skill points into Dragon Talon (1 to 9) or Claw Mastery (4 to 12); with a respec and dual Mosaic, the exact 8-point delta is +19 Dragon Talon, +14 Tiger Strike, +1 Weapon Block, minus 19 Blades of Ice, 3 Burst of Speed, 3 Claw Mastery and 1 Dragon Claw.",
    differenceNote:
      'Maxroll maxes the physical side for dual Mosaic, while the leveling plan maxes the elemental skills and keeps Dragon Talon and Dragon Claw at 1. Without Mosaic the elemental core is the sourced default; swapping Blades of Ice for Fists of Fire is a valid softcore alternative for stronger Phoenix Strike burn.',
    sources: [maxroll(), nightmare(4834), hell(102), rotwHell(364), rotwHell(12504), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '50 for Blade Talons at level 75; 79 for Greater Talons and 115 for Runic Talons. Strength only unlocks gear.',
      note: 'Strength does not scale Phoenix Strike or the elemental charge-ups. The level 75 plan has 30 Strength points for 50 total, enough for Blade Talons 50/50; dual Greater Talons need 79/79, which is 29 more Strength and Dexterity. Put spare points into Vitality.',
      sources: [maxroll(), hell(87), rotwHell(352), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '50 for Blade Talons at level 75; 79 for Greater Talons and 115 for Runic Talons. Softcore has no block target because Weapon Block is skill-based.',
      note: 'Dual-claw block comes from Weapon Block (up to 59%) and not Dexterity, so Dexterity is a gear stat. Claws need equal Strength and Dexterity; Greater Talons at 79/79 is 59 extra points in each stat over base 20, about 354 life moved from Vitality.',
      sources: [maxroll(), hell(87), rotwHell(352), d2data()],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points; 315 points at level 75 in this plan for 335 total Vitality and 3 life per point.',
      note: 'Vitality gives 3 life per point and is your defence in melee range. The level 75 total is 375 points: 30 Strength, 30 Dexterity, 315 Vitality and 0 Energy, including the 5 Normal Lam Esen points. The 2026 HC run used Shadow Master, while softcore advice is to put spare points into Claw Mastery for attack rating.',
      sources: [maxroll(), rotwNightmare(22), rotwHell(12499), rotwHell(12534), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 25 is enough; 0 points in this plan.',
      note: 'Mana after each kill works for Martial Arts because the hits are melee attacks. Three to five mana per kill on claws solved mana completely in the SC Normal run, and Maxroll allocates 0 Energy in its planner profiles.',
      sources: [normal(6291), maxroll(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Blessed Aim while leveling, Holy Freeze in Nightmare, and Might with Infinity as the Maxroll endgame goal.',
    note: 'Blessed Aim helps charge-ups land because building charges needs hits. Hire Holy Freeze in Nightmare Act 2 for crowd control, and feed potions by dragging them onto the portrait or pressing shift and 1 to 4.',
    differenceNote:
      "Maxroll endgame uses a Might mercenary with Infinity, Fortitude and Andariel's Visage. The MA runs used Blessed Aim or Holy Freeze, and the HC Hell run finished with Insight and Bulwark instead of Infinity.",
    sources: [maxroll(), normal(4252), normal(4435), hell(49), rotwNightmare(7972), rotwHell(158), rotwHell(738), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Attack speed (IAS)',
      target: 'Burst of Speed plus gear IAS; Blade Talons with 20 gear IAS and Burst of Speed 4 reaches 9 frames per attack.',
      note: 'Charge-ups and finishers use attack speed, and weapon bases have different breakpoints that Maxroll defers to the d2planner for. Burst of Speed 7 would need 30 gear IAS for the next step.',
      sources: [nightmare(4936), rotwNormal(970), maxroll()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 48% FHR.',
      note: 'Maxroll aims for the 48% FHR breakpoint once damage and resistances are set.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore block target; 32% FBR only if you use a shield setup.',
      note: 'Maxroll Kicksin aims for at least 32% FBR, and Pattern gives 30% FBR while leveling.',
      sources: [kicksin(), nightmare(4668)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: '45% FCR for Teleport with Enigma; 105% on the Magic Find swap.',
      note: "Griffon's Eye plus Arachnid Mesh reaches 45%, a decent Teleport breakpoint from Enigma Mage Plate; Wizardspike plus Spirit Monarch reaches 105% on the Magic Find swap.",
      sources: [maxroll()],
    },
    {
      name: 'Cannot Be Frozen (CBF)',
      target: 'Cover it with gear.',
      note: "Being frozen slows charging and movement, so Rhyme, The Spirit Shroud, Raven Frost or the Death's Hand and Death's Guard pair cover it.",
      sources: [nightmare(853), maxroll()],
    },
    {
      name: 'Charge timer',
      target: 'Hit with a finisher every 15 seconds to keep charges up.',
      note: 'Charges expire if you stop hitting; landing another hit refreshes the timer, and with Mosaic a finisher every 15 seconds keeps everything up. Maxroll Kicksin says every 14 seconds.',
      sources: [maxroll(), rotwNormal(1106)],
    },
  ],
  farmingSpots: ENDGAME_FARMS,
  notes,
}
