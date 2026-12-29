import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const guide = (minutes: number, seconds: number): SourceRef => src(SOURCE.kickGuide, ts(minutes, seconds))
const procsin = (minutes: number, seconds: number): SourceRef => src(SOURCE.procsin, ts(minutes, seconds))
const speedrun = (minutes: number, seconds: number): SourceRef => src(SOURCE.speedrun, ts(minutes, seconds))
const maxroll = (): SourceRef => src(SOURCE.maxrollKicksin)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, { note: 'Base item requirements and kick damage for wear and look-for picks.' })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: 'Act and level boundaries are worked out from the guide rules and level pacing.',
  })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1 Normal',
    play: [
      'Kick elites with basic Kick, then use Dragon Talon once it unlocks at level 2.',
      'Clear the Den of Evil on players 1 and focus elite packs over single monsters.',
      'Let Dragon Talon finish bosses while you learn the kick rhythm.',
    ],
    wear: [
      'Wear the starting Katar and Buckler; your kick damage comes from your boots, not the weapon.',
      'Equip any boots you find with higher kick damage.',
    ],
    lookFor: [
      '2-socket non-magic body armor and helms at Charsi for Stealth and Lore later.',
      'Boots with better kick damage from drops or vendors, plus sellables and chipped gems for the stash.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(2, 43), speedrun(41, 34), d2data()],
  },
  {
    id: 'burst-of-speed-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Burst of Speed and the Countess',
    play: [
      'Keep Burst of Speed up at all times and recast it after each level.',
      'Kick elites and run past single monsters.',
      'Fight to the Black Marsh waypoint and farm the Countess for runes and experience.',
    ],
    wear: [
      'Wear a 3-row belt when you reach 25 Strength.',
      'Keep Strangling Gas potions on weapon swap for elites.',
    ],
    lookFor: [
      'Tal, Eth, Tir and Ral from the Countess.',
      '2-socket gray armor and helm at Charsi; exceptional boots to gamble or shop for.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(2, 54), guide(4, 37), guide(16, 0), speedrun(3, 31), d2data()],
  },
  {
    id: 'act2-normal',
    fromLevel: 12,
    toLevel: 19,
    title: 'Act 2 Normal and Radament',
    play: [
      'Kick Radament first in Act 2 and keep Dragon Talon as your damage skill.',
      'Kick single-file in the Maggot Lair and Arcane Sanctuary and use doorway chokes.',
    ],
    wear: [
      "Wear a 3-socket Large Shield from Farah for Ancient's Pledge later.",
      'Make Stealth in a 2-socket gray armor at 17 and wear Twitchthroe if it drops.',
    ],
    lookFor: [
      'The Horadric Cube, a 3-socket shield and a belt upgrade.',
      'Exceptional boots: Demonhide 26-46 kick at 20 Strength, Sharkskin 28-50 at 47 Strength, Mesh 23-52 at 65 Strength, Battle Boots 37-64 at 95 Strength.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(4, 40), guide(11, 48), guide(11, 52), guide(16, 22), speedrun(3, 31), d2data()],
  },
  {
    id: 'act3-act4-normal',
    fromLevel: 20,
    toLevel: 25,
    title: 'Act 3 and 4 Normal',
    play: [
      'Shop Ormus at 20-23 for a red-background staff with Teleport charges and equip it at 24.',
      'Kill Izual before Diablo for two skill points into Fade.',
      'Use Fade when you need damage reduction and resists; it cannot be up with Burst of Speed.',
    ],
    wear: [
      "Make Ancient's Pledge at 21 in the 3-socket Large Shield.",
      'Wear Goblin Toe at 22 if it drops for 25% Crushing Blow; it needs 50 Strength.',
    ],
    lookFor: [
      'A 4-socket Crystal Sword (43 Strength) or Broad Sword (48 Strength) in the Secret Cow Level for Spirit, saving Larzuk for it.',
      'A 2-socket gray helm for Lore and the Flail base for Black.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(13, 44), guide(14, 15), maxroll(), d2data()],
  },
  {
    id: 'act5-normal-and-cows',
    fromLevel: 26,
    toLevel: 31,
    title: 'Act 5 Normal and Cows',
    play: [
      'Finish Act 5 and Baal, then open the Secret Cow Level for a Spirit sword base and runes.',
      'Use Cloak of Shadows and Mind Blast on packs and Dragon Flight to close on ranged enemies.',
    ],
    wear: [
      "Make Spirit in the Cow sword at 25 or later, plus Lore at 27 and Ancient's Pledge.",
      'Wear Goblin Toe or any elite-ish boots with higher kick damage.',
    ],
    lookFor: [
      'A 3-socket Flail (41 Strength, 35 Dexterity) for Black.',
      'An elite boot base drop such as Wyrmhide 65-100 kick at 50 Strength and level 45.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(3, 17), guide(11, 33), speedrun(4, 13), d2data()],
  },
  {
    id: 'nightmare-act1-act2',
    fromLevel: 32,
    toLevel: 40,
    title: 'Nightmare Act 1 and 2',
    play: [
      'Keep Fade up in Nightmare and run the Nightmare Countess for Spirit, Lore and Rhyme runes.',
      'Use Cloak of Shadows and Mind Blast on dangerous packs; Death Sentry comes online at 40.',
    ],
    wear: [
      "Make Rhyme in a 2-socket Bone Shield (25 Strength) or Grim Shield (58 Strength, level 25) if you still lack Cannot Be Frozen; Spirit Shroud or Duriel's Shell serve the same purpose.",
      'Keep Lore Cap and shop Nightmare vendors for Heavy Gloves of Readiness, a Coral Belt of the Mammoth and Russet Heavy Boots of Haste.',
    ],
    lookFor: [
      'Shael and Amn for Black and Rhyme; a second Sol for Lore upgrades.',
      'Strength and Amn for a Strength runeword on swap for 25% Crushing Blow.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(2, 1), guide(11, 22), guide(12, 3), guide(13, 50), d2data()],
  },
  {
    id: 'nightmare-act3-act5',
    fromLevel: 41,
    toLevel: 53,
    title: 'Nightmare Act 3 to 5',
    play: [
      'Keep Fade up and use Cloak of Shadows and Mind Blast on dangerous packs.',
      "Use a Life Tap wand on bosses once you have one; it is your main life recovery until Dracul's Grasp.",
      'Fade reaches 20 at level 53.',
    ],
    wear: [
      'Make Black in a 3-socket Flail at 35 for 40% Crushing Blow and 15% IAS.',
      'Use Smoke at 37 if resists are short; Treachery at 43 is tempting but its Fade proc overwrites Burst of Speed.',
      "Wear Guillaume's Face at 34 if found for 35% Crushing Blow, 30% FHR and +15 Strength; it needs 115 Strength.",
    ],
    lookFor: [
      'Elite boots and Gore Rider at 47 (125 Strength, kick 39-80, Crushing Blow and Open Wounds).',
      'A 3-socket Troll Nest for Sanctuary and Raven Frost at 45 for Cannot Be Frozen and 250 attack rating.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), guide(8, 14), guide(11, 33), guide(11, 56), guide(12, 8), speedrun(39, 17), procsin(3, 47), d2data()],
  },
  {
    id: 'hell-act1-act2',
    fromLevel: 54,
    toLevel: 62,
    title: 'Hell Act 1 and 2',
    play: [
      'Venom goes up every level now; cap fire, lightning and cold resistance at 75% before Hell.',
      'Kick packs from the edge and use Dragon Flight to close on ranged enemies and revivers.',
      'Use Mind Blast to convert dangerous packs and Death Sentry on corpses.',
    ],
    wear: [
      'Make Duress at 47 in a Dusk Shroud (77 Strength, base level 49) for 15% Crushing Blow, 33% Open Wounds, 20% FHR and resists.',
      "Wear Thundergod's Vigor at 47 (War Belt, 110 Strength) for lightning resistance and +20 Strength and Vitality.",
      'Make Sanctuary in a Troll Nest at 57 (106 Strength, +20 all res, 20% FHR, 20% FBR).',
    ],
    lookFor: [
      'Raven Frost if you still need Cannot Be Frozen, plus a rare dual-res ring.',
      'Angelic Halo and Angelic Wings for attack rating before Hell bosses.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), guide(2, 1), guide(3, 17), guide(12, 12), guide(14, 27), speedrun(41, 34), d2data()],
  },
  {
    id: 'hell-act3-act4',
    fromLevel: 63,
    toLevel: 70,
    title: 'Hell Act 3 and 4',
    play: [
      'Clear Chaos Sanctuary first and let Death Sentry corpse explosions do the area work while you kick seal bosses.',
      'Keep Fade up, refresh Venom and rebuff after every level.',
      'Use Life Tap on Diablo and seal bosses.',
    ],
    wear: [
      'Upgrade boots with the Horadric Cube recipe as bases allow: Goblin Toe to Mirrored Boots at 60 (163 Strength, 50-145 kick) or Gore Rider to Myrmidon Greaves at 65 (208 Strength, 83-149 kick).',
      'Wear Chains of Honor if you have the runes for +2 skills, resists and damage reduction.',
      'Use Stormshield at 73 if you want damage reduction over Sanctuary resists; it needs 156 Strength.',
    ],
    lookFor: [
      "Laying of Hands at 63 for 20 IAS and 50 fire res, plus a Metalgrid, Mara's Kaleidoscope or Highlord's Wrath amulet.",
      'Raven Frost and a rare dual-res ring; Angelic Halo plus Angelic Wings for attack rating.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), guide(5, 20), guide(6, 51), guide(7, 9), guide(7, 45), guide(8, 7), d2data()],
  },
  {
    id: 'hell-act5-and-75',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Act 5 and level 75',
    play: [
      'Clear Worldstone and Baal with Death Sentry and kicks.',
      "At 75 in Hell, optionally use Akara's free respec to trim Burst of Speed from 4 to 1 and move those 3 points into Death Sentry.",
      'Plan Ubers for level 90 or higher; the build is made for Uber Tristram and the mini Ubers.',
    ],
    wear: [
      "Assemble the budget set: upgraded Goblin Toe, Black flail, Sanctuary shield, Duress, Guillaume's Face, Thundergod's Vigor and Dracul's Grasp at 76.",
    ],
    lookFor: [
      "Cannot Be Frozen from Raven Frost, Kira's Guardian at 77 or Duriel's Shell, a Life Tap wand on swap, and Angelic Halo plus Angelic Wings for attack rating.",
      'Terror Zones for levels past 75.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), leveling(), guide(7, 9), d2data()],
  },
]
