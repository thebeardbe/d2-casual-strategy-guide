import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './mercGear'
import { FARMING_SPOTS } from './endgameFarms'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const bone = () => src(SOURCE.mrBone)
const planner = () => src(SOURCE.mrPlanner)
const plannerMerc = () => src(SOURCE.mrPlannerMerc)
const lam = () => src(SOURCE.purediabloLam)
const breakpoints = (): SourceRef =>
  src(SOURCE.mrBreakpoints, undefined, {
    derived: true,
    note: 'Frame counts computed from the Maxroll breakpoint resource.',
  })
const d2data = () => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Bone Necromancer that levels Teeth and Clay Golem, respecs at level 27 into Bone Spear, Bone Prison, Bone Wall and Corpse Explosion, and clears Hell with Magic damage plus Corpse Explosion. Strength only unlocks gear, Softcore has no block target, and every spare point goes into Vitality.',
  summarySources: [bone(), leveling(), guide(ms(1, 4)), normal(ms(15, 25)), nightmare(hms(1, 28, 52)), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75 the tree has 20 Bone Spear, 20 Bone Prison, 20 Bone Wall, 10 Corpse Explosion, 6 Teeth, 1 Bone Armor and 1 Clay Golem, for 78 points spent.',
    finalTarget:
      'The Maxroll S16 tree puts 1 point in Amplify Damage, Iron Maiden, Life Tap, Weaken, Terror, Decrepify, Clay Golem, Corpse Explosion and Bone Armor, and maxes Bone Spear, Bone Prison, Bone Wall, Bone Spirit and Teeth in that order. The full tree is 109 points and completes at level 98 with all 12 quest points; level 99 adds 1 spare point for Corpse Explosion or another utility skill.',
    remaining:
      "The 8 further skill points belong on this page: 4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual. Fold them in at 75 for 86 points: the 9 one-point skills plus Bone Spear 20, Bone Prison 20, Bone Wall 20, Bone Spirit 16 and Teeth 1. Nightmare and Hell Lam Esen's Tome adds 10 more stat points (5 per difficulty, put into Vitality); levels 76-99 add 24 more skill points and 5 stat points per level into Vitality.",
    differenceNote:
      'The leveling tree has Corpse Explosion 10, Teeth 6, Clay Golem 1 and no Bone Spirit, Amplify Damage, Decrepify or Life Tap. The exact S16 tree needs a second respec at level 75, or you can keep Corpse Explosion 10 and finish Teeth before Bone Spirit without respecing again.',
    sources: [bone(), leveling(), guide(ms(2, 8)), hell(hms(2, 5, 38)), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '47 total at level 75 (32 points); 58 for Homunculus, Trang-Oul\'s Claws or Lidless Wall; 103 for an Archon Plate Enigma; 106 for Darkforce Spawn; 156 for a Spirit Monarch or Stormshield.',
      note: 'Strength only unlocks gear and never raises bone or Corpse Explosion damage. Move points out of Vitality only for a base or item you actually wear.',
      sources: [guide(ms(5, 46)), nightmare(hms(1, 28, 55)), hell(hms(2, 5, 38)), bone(), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points at level 75; 39 only for a Long Sword or 75 for Wizardspike.',
      note: 'Softcore has no block target, so Dexterity only unlocks gear. Maxroll Hardcore adds 171 Dexterity at level 99 with Stormshield or 128 with Homunculus for 75% block.',
      sources: [guide(ms(5, 50)), bone(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '333 points (348 total) at level 75 including 5 Normal Lam Esen points; 93 points (108 total) at the level 27 respec.',
      note: 'Vitality gives 2 life per point and is your main defense on a Necromancer who gains only 1.5 life per level. Add the 10 Nightmare and Hell Lam Esen points here, and moving the 10 Energy points here at the level 75 respec raises Vitality to 358 total.',
      sources: [normal(ms(0, 46)), guide(ms(12, 34)), bone(), lam(), d2data()],
    },
    {
      stat: 'Energy',
      target: '10 points (35 total) at level 75 on the level plan; the S16 endgame tree allocates 0 Energy for base 25.',
      note: 'The leveling guide keeps 10 Energy for early Teeth mana, but it is optional and the first thing to respec out at level 75. Spirit, Lore and an Insight mercenary cover mana.',
      sources: [leveling(), guide(ms(5, 56)), normal(ms(25, 47)), bone(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Nightmare Desert Mercenary with Holy Freeze, hired from Greiz.',
    note: 'Holy Freeze slows packs and Insight gives Meditation mana for you and the mercenary. Might is not used because this build does not rely on mercenary damage or the physical damage increase.',
    differenceNote:
      "MrLlamaSC's 2021 guide preferred Might because Holy Freeze cold damage can shatter corpses and leave fewer bodies for Corpse Explosion, but the newer Maxroll source uses Holy Freeze. Maxroll keeps Insight as the default and Infinity as the planner upgrade, while MrLlamaSC lists Obedience, Bonehew, Tomb Reaver, Insight and Reaper's Toll as budget picks.",
    sources: [bone(), guide(ms(15, 27)), guide(ms(18, 39)), hell(hms(1, 25, 44)), plannerMerc(), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: 'At least 75% for the Starter kit; 125% for the Standard kit.',
      note: 'Necromancer frames run 15 / 14 / 13 / 12 / 11 / 10 / 9 at 0 / 9 / 18 / 30 / 48 / 75 / 125 FCR, derived from the Maxroll resource. MrLlamaSC starts at 15 frames, names 48% as a step and runs 75% in Nightmare.',
      sources: [bone(), guide(ms(6, 36)), nightmare(hms(2, 52, 46)), breakpoints()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 86% FHR.',
      note: 'Necromancer frames run 13 / 12 / 11 / 10 / 9 / 8 / 7 / 6 at 0 / 5 / 10 / 16 / 26 / 39 / 56 / 86 FHR, derived from the Maxroll resource. Spirit sword and Spirit Monarch each give 55 FHR.',
      sources: [bone(), breakpoints(), d2data()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; optional breakpoints only.',
      note: 'Necromancer block base 6 gives 11 / 10 / 9 / 8 / 7 frames at 0 / 6 / 13 / 20 / 32 FBR, derived from the Maxroll resource. Homunculus has 30% FBR and Stormshield can socket a Shael only for Hardcore block builds.',
      sources: [bone(), breakpoints(), d2data()],
    },
    {
      name: 'Bone Spear synergy',
      target: '8% per base level in Teeth, Bone Wall, Bone Prison and Bone Spirit per game data; Maxroll prints 7%.',
      note: 'The two sources disagree by 1% per level, so no derived Bone Spear damage is printed here. Check the character screen in game.',
      sources: [bone(), d2data()],
    },
    {
      name: 'Bone Armor absorb',
      target: 'Game data lists 20 baseline, 15 per level and 15 per base level in Bone Wall and Bone Prison.',
      note: 'Maxroll does not print a Bone Armor formula, and MrLlamaSC says Bone Wall and Bone Prison give more absorb per level than Bone Armor. No absorb numbers are printed here.',
      sources: [bone(), guide(ms(2, 57)), d2data()],
    },
    {
      name: 'Corpse Explosion',
      target: '70 to 120% of the corpse base life as 50/50 fire and physical; radius is 8 yards plus 1 per skill level.',
      note: 'Cast Amplify Damage first to boost the physical half. Damage does not scale with player count and is scaled down when your level is below the monster\'s.',
      sources: [bone(), d2data()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'Leveling route and second respec',
      text: "The level plan follows Maxroll's bone leveling route with one respec at 27 and Corpse Explosion 10 at 75. The exact S16 endgame tree needs a second respec at 75; the alternative is to keep Corpse Explosion 10 and finish Teeth before Bone Spirit.",
      sources: [leveling(), bone(), d2data()],
    },
    {
      title: 'Corpse Explosion investment',
      text: "Maxroll's S16 tree spends 1 point in Corpse Explosion as a prerequisite, while the leveling respec takes 10 and MrLlamaSC keeps 7 base points and recommends about 10 for PvM. Extra Corpse Explosion points come out of Teeth or Bone Spirit.",
      sources: [bone(), leveling(), guide(ms(2, 8)), hell(hms(2, 5, 38))],
    },
    {
      title: 'Amplify Damage timing',
      text: "Maxroll's leveling guide sources its first Amplify Damage from a Hell Ancients point, while the endgame tree needs 1 point as a curse prerequisite and MrLlamaSC kept 3. One point is enough for Corpse Explosion; more is preference.",
      sources: [leveling(), bone(), nightmare(hms(1, 29, 43)), hell(hms(2, 5, 46))],
    },
    {
      title: 'Bone Spear synergy conflict',
      text: 'Maxroll prints 7% synergy per base level, while the game data lists 8% for Bone Spear. The sources disagree, so no derived Bone Spear damage is printed here.',
      sources: [bone(), d2data()],
    },
    {
      title: 'Bone Armor formula conflict',
      text: 'Maxroll gives no Bone Armor absorb formula, while the game data lists 20 baseline, 15 per level and 15 per base level in Bone Wall and Bone Prison. No absorb numbers are printed here.',
      sources: [bone(), guide(ms(2, 57)), d2data()],
    },
    {
      title: 'Bone Spirit mechanics',
      text: "Maxroll's mechanics section does not cover Bone Spirit, so no Bone Spirit damage or mana numbers are printed here.",
      sources: [bone(), d2data()],
    },
    {
      title: 'Weapon base for White',
      text: "The leveling guide shops a 2-socket Bone Wand at 0 Strength and level 0, while Maxroll's endgame table and planner use a 2-socket Unearthed Wand at 25 Strength and level 64 with +3 Bone Spear. Use a Bone Wand while leveling and re-roll Unearthed Wand at 64 or later.",
      sources: [leveling(), bone(), planner(), nightmare(hms(1, 30, 25))],
    },
    {
      title: 'Endgame Strength total',
      text: 'The Maxroll best-in-slot planner spends only 6 Strength points at level 99 while wearing a Spirit Monarch that needs 156 Strength, and the guide says to allocate enough Strength for your gear. Enigma and jewelry Strength help, so check your real total in game before moving points out of Vitality.',
      sources: [planner(), bone(), d2data()],
    },
    {
      title: 'Starter variant item list',
      text: "Maxroll describes the Starter kit only in prose with +5 to all skills, the 75% FCR breakpoint, Ancient's Pledge, a teleport staff and Tal Rasha's Horadric Crest plus Treachery on the mercenary, with no saved item list. The tiers here combine that text with the gear options table and the playthrough.",
      sources: [bone(), leveling(), hell(ms(2, 0))],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll uses Holy Freeze and rejects Might, while MrLlamaSC preferred Might because Holy Freeze cold damage can shatter corpses needed for Corpse Explosion. This guide follows the newer Maxroll choice.',
      sources: [bone(), guide(ms(18, 39))],
    },
    {
      title: 'Mercenary weapon and armor availability',
      text: "Maxroll keeps Insight and lists Infinity as the planner upgrade, while the 2024 Hell run wants Obedience. Enigma solves Bone Prison self-traps, but the 2024 playthrough runs Stealth into Hell and never makes Enigma.",
      sources: [bone(), hell(hms(1, 25, 44)), hell(hms(2, 6, 7))],
    },
    {
      title: 'Players count guidance',
      text: 'Maxroll gives no players-count guidance for this build. MrLlamaSC uses players 8 for leveling, drops to players 1 for act bosses and in Hell until damage is there, and notes that item, rune and key drops only improve on odd counts.',
      sources: [normal(ms(3, 39)), hell(hms(1, 18, 12)), hell(hms(1, 20, 59))],
    },
    {
      title: 'Charsi imbue and Lam Esen',
      text: 'The guide does not name an imbue target, and the playthrough only says imbue quality scales with character level. The 5 stat point Lam Esen reward comes from PureDiablo because the bone playthrough does not show the run.',
      sources: [normal(ms(48, 8)), lam()],
    },
    {
      title: 'Softcore and Hardcore differences',
      text: "Softcore has no block target, so Dexterity stays at base 25 and every spare point goes into Vitality. Maxroll Hardcore adds 171 Dexterity at level 99 with Stormshield or 128 with Homunculus for 75% block, plus Stormshield, String of Ears or Verdungo's Hearty Cord, Shimmering small charms and overcapped resistances.",
      sources: [bone(), d2data()],
    },
    {
      title: 'Version differences',
      text: 'RotW options such as Sling, Opalvein, Entropy Locket and Coven are optional on d2r and available on d2r-rotw. The 2021 guide predates the 2.6 helm runewords Bulwark, Cure, Ground and Temper, sunder charms and Terror Zones.',
      sources: [bone(), src(SOURCE.mlGuide)],
    },
  ],
}
