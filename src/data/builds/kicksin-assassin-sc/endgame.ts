import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { ENDGAME_FARMS } from './endgameFarms'

const guide = (minutes: number, seconds: number): SourceRef => src(SOURCE.kickGuide, ts(minutes, seconds))
const procsin = (minutes: number, seconds: number): SourceRef => src(SOURCE.procsin, ts(minutes, seconds))
const speedrun = (minutes: number, seconds: number): SourceRef => src(SOURCE.speedrun, ts(minutes, seconds))
const maxroll = (): SourceRef => src(SOURCE.maxrollKicksin)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Kicksin Assassin whose damage comes from boots, Crushing Blow and Open Wounds instead of weapon damage. Level with Dragon Talon from level 2, then use Fade, Venom, Death Sentry, Cloak of Shadows and Mind Blast to farm Hell and prepare for Ubers.',
  summarySources: [maxroll(), leveling(), guide(15, 0), speedrun(41, 34), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75 after the optional respec: 20 Dragon Talon, 20 Fade, 20 Venom, 6 Death Sentry, 1 Burst of Speed, 1 Cloak of Shadows, 1 Mind Blast, 1 Dragon Flight, 1 Claw Mastery, 1 Psychic Hammer, 1 Dragon Claw, 1 Dragon Tail, 1 Fire Blast, 1 Shock Web, 1 Charged Bolt Sentry and 1 Lightning Sentry, for 78 points spent.',
    finalTarget:
      'Maxroll maxes Dragon Talon, Fade, Venom and Death Sentry in that order, with one point each in Dragon Flight, Burst of Speed, Cloak of Shadows, Mind Blast and the prerequisites. Leftover points go into Lightning Sentry and Charged Bolt Sentry like MrLlamaSC, or an optional Shadow Warrior or Cobra Strike.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality (5 per difficulty). Put all 8 skill points into Death Sentry to take it from 6 to 14, then levels 76-81 add 6 more to finish Death Sentry at 20, and after that put spare points into Lightning Sentry or Charged Bolt Sentry as MrLlamaSC does, or an optional Shadow Warrior or Cobra Strike.",
    differenceNote:
      'The 2021 guide maxed Venom straight after Dragon Talon with no Fade investment and spent leftovers in Lightning Sentry and Charged Bolt Sentry; Maxroll Season 16 maxes Fade second and Death Sentry fourth, and the newer order wins. The Maxroll Budget planner tab instead runs Venom 16 and Shadow Master 20 with no Death Sentry, which conflicts with the Budget text; use the text.',
    sources: [maxroll(), leveling(), guide(1, 28), guide(2, 3), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '50 at level 75 with 30 allocated; 106 for Sanctuary Troll Nest, 156 for Stormshield or Spirit Monarch, 163 for Mirrored Boots and 208 for Myrmidon Greaves.',
      note: 'Strength only unlocks gear and never scales kick damage. Move points from Vitality when you upgrade boots or shield; the leveling plan reaches 50 Strength at 28 for Flail 41, Crystal Sword 43, Broad Sword 48, Light Plated Boots 50 and Kite Shield 47.',
      sources: [guide(4, 26), maxroll(), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '20 at level 75 with 0 allocated; 35 for Flail and Black, covered by Raven Frost +20 or 15 points moved from Vitality; no Softcore block target.',
      note: 'Dexterity only unlocks gear and raises shield block chance, never kick damage. Raven Frost (+20) covers Flail and Black from base 20; Twitchthroe (+10) and Stealth (+6) only partially close the gap, so move 15 points from Vitality or make up the remainder after those bonuses. Maxroll asks for 75% block but its 97 Dexterity reaches about 27 to 32% with Sanctuary or Stormshield, so block is optional on Softcore.',
      sources: [guide(4, 29), procsin(6, 38), maxroll(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '345 points at level 75 for 365 total Vitality with base 20; 355 points for 375 total after the 10 Nightmare and Hell Lam Esen points.',
      note: 'Vitality gives 3 life per point and is your main defense in melee range. Every spare point goes here, including the 5 Normal Lam Esen points; Nightmare and Hell Lam Esen add 10 more on this page.',
      sources: [guide(4, 26), maxroll(), leveling(), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 25; 0 points allocated.',
      note: 'No source puts points into Energy. Mana comes from gear, charms and later Battle Orders, with mana potions covering the early game.',
      sources: [guide(4, 34), maxroll(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 3 Fire Iron Wolf hired from Asheara.',
    note: 'He does not attack with his equipped sword; his job is Enchant, up to +452% attack rating with +fire skills gear, triggered by engaging any monster such as Eldritch the Rectifier north of the Frigid Highlands waypoint. He will not survive Ubers, so feed him potions by dragging them onto the portrait or pressing shift and 1 to 4, use Lidless Wall Grim Shield at 58 Strength and level 41 until you can afford a Spirit Monarch at 156 Strength and level 54, and remember revive cost caps at 50,000 gold.',
    differenceNote:
      "The 2021 guide uses an Act 2 mercenary with Infinity, Fortitude and Andariel's Visage because it leans on traps; the newer Act 3 Enchant merc fixes attack rating, which is the kicker's real bottleneck. An Act 2 Holy Freeze or Might merc is a cheap fallback.",
    sources: [maxroll(), guide(17, 10), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Kick speed (IAS and weapon base)',
      target: 'Use IAS and your weapon base; Maxroll defers to the d2planner for weapon-specific breakpoints.',
      note: 'Kicks use IAS and weapon speed, never Faster Cast Rate. LoD-era numbers: the fastest ordinary kicks were 3 frames per kick with a 7-frame final kick, and 55% gear IAS plus level 21 Burst of Speed reached 2-frame kicks on the Riftsin showcase.',
      sources: [maxroll(), guide(1, 3), procsin(1, 40), procsin(2, 7), procsin(3, 29)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: 'At least 42% FCR for Teleport and casts.',
      note: 'FCR only speeds up Teleport, Mind Blast and Cloak of Shadows, never kicks.',
      sources: [maxroll(), guide(1, 3)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 48% FHR.',
      note: 'Maxroll aims for 48% FHR once damage and resistances are set.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'At least 32% FBR when using a shield; Softcore has no block target.',
      note: 'Maxroll lists 32% FBR for shield setups; Softcore treats block as optional and puts spare points into Vitality.',
      sources: [maxroll()],
    },
    {
      name: 'Kicks per attack',
      target: 'Floor(Dragon Talon level / 6) + 1 kicks per attack.',
      note: 'Dragon Talon gives 7 kicks at effective level 36 to 41 and 8 kicks at 42 to 47. Too many kicks can lock you in place like Zeal.',
      sources: [d2data(), procsin(7, 11), speedrun(106, 0)],
    },
    {
      name: 'Crushing Blow, Open Wounds and Deadly Strike',
      target: 'Stack Crushing Blow and Open Wounds; Deadly Strike does not apply to kicks.',
      note: "Crushing Blow takes a percentage of current life and carries high-health bosses; Open Wounds ticks over about eight seconds. The deadly strike on Guillaume's Face and Gore Rider is not a kick damage source.",
      sources: [speedrun(29, 46), speedrun(30, 18), procsin(3, 47), maxroll()],
    },
    {
      name: 'Attack rating',
      target: 'Dragon Talon gives up to 685% attack rating; add Angelic Halo plus Angelic Wings, Metalgrid or the Enchant merc.',
      note: 'Attack rating is the late-game bottleneck, so character level raises hit chance and Maxroll recommends level 90 before Ubers.',
      sources: [guide(3, 10), speedrun(213, 33), maxroll()],
    },
  ],
  farmingSpots: ENDGAME_FARMS,
  notes: [
    {
      title: 'Ubers sequence',
      text: 'Clear the area first, use Mind Blast to stun and Cloak of Shadows to blind as you approach the Mini Ubers, and let Dragon Flight close the gap. Split Mephisto, Diablo and Baal in Tristram and fight them one at a time; the Mini Ubers drop the organs and Tristram drops the Hellfire Torch.',
      sources: [maxroll()],
    },
    {
      title: 'Softcore and Hardcore differences',
      text: 'Maxroll calls this build hardcore viable and lists resistances, damage reduction, block and maximum life as Hardcore priorities. Softcore has no block target and no Hardcore safety requirements, so spare points go into Vitality and block is optional.',
      sources: [maxroll(), guide(4, 26), procsin(6, 38)],
    },
    {
      title: 'Respec and leveling route choice',
      text: "The kick-first route takes Dragon Talon from level 2 and needs no respec to arrive at the tree; the optional level 75 respec only trims Burst of Speed into Death Sentry. Maxroll's leveling guide is a faster trap route that respecs at 38 into Lightning Sentry and then respecs again at 75 into kicks, using 2 of the 3 Akara respecs.",
      sources: [maxroll(), leveling(), guide(2, 35)],
    },
    {
      title: 'Boot choice and Strength conflict',
      text: "Goblin Toe is cheaper and reaches 25% Crushing Blow on upgraded Mirrored Boots at 163 Strength, while Gore Rider brings Open Wounds and faster run/walk on upgraded Myrmidon Greaves. MrLlamaSC quoted about 156 Strength for upgraded Gore Rider, but d2data lists Myrmidon Greaves at 208 Strength, so use 208.",
      sources: [maxroll(), guide(8, 14), guide(8, 19), speedrun(6, 43), d2data()],
    },
    {
      title: 'Final skill tree conflict',
      text: 'The 2021 guide maxed Venom straight after Dragon Talon with no Fade investment and poured leftovers into Lightning Sentry and Charged Bolt Sentry. Maxroll Season 16 maxes Dragon Talon, Fade, Venom and Death Sentry in that order; the newer order wins, and the 2021 trap-heavy variant remains a valid farming option.',
      sources: [maxroll(), guide(1, 28), guide(2, 3)],
    },
    {
      title: 'Maxroll planner tab conflict',
      text: 'The Maxroll Budget text maxes Dragon Talon, Fade, Venom and Death Sentry with no Shadow Master. The Budget planner profile instead runs Venom 16 and Shadow Master 20 with no Death Sentry; the newer page text wins and the planner tab is treated as a Shadow Master tank variant.',
      sources: [maxroll()],
    },
    {
      title: 'Maxroll block line conflict',
      text: "Maxroll's Budget text asks for 75% block, but its own planner invests 97 Dexterity at level 75 for about 27 to 32% block with Sanctuary or Stormshield, and 88 Strength does not cover the 163 Strength of its Mirrored Boots. Use enough Strength and Dexterity for your gear, rest Vitality, and treat 75% block as aspirational on Softcore.",
      sources: [maxroll(), guide(4, 26), d2data()],
    },
    {
      title: 'Mercenary conflict',
      text: 'The 2021 guide uses an Act 2 mercenary with Infinity, Fortitude and Andariel\'s Visage because it leans on traps. Maxroll Season 16 uses an Act 3 Fire Iron Wolf for Enchant and attack rating; the newer choice wins for a physical kicker, with an Act 2 mercenary as a cheap fallback.',
      sources: [maxroll(), guide(17, 10)],
    },
    {
      title: 'Shadow Warrior and Shadow Master are optional',
      text: 'Maxroll puts leftover points into Cobra Strike or an optional Shadow Warrior, and MrLlamaSC calls a Shadow Warrior point optional too. Skip both in the 86-point core; buy one only with spare points and expect it to cost some damage.',
      sources: [maxroll(), guide(1, 55)],
    },
    {
      title: 'Mosaic availability',
      text: 'The Maxroll Standard variant dual-wields Mosaic Greater Talons for Tiger Strike and Cobra Strike charges, but Mosaic is disabled on Ladder in Season 16. For d2r and d2r-rotw Softcore the Budget shield tree is the primary plan; treat dual Mosaic as an offline or non-Ladder target.',
      sources: [maxroll(), d2data()],
    },
    {
      title: 'Teleport staff base conflict',
      text: 'Maxroll names Battle Staff in one section and Gnarled Staff in its summary. Any red-background staff with Teleport charges from Ormus at levels 20 to 23 works, and it needs character level 24.',
      sources: [leveling(), d2data()],
    },
  ],
}
