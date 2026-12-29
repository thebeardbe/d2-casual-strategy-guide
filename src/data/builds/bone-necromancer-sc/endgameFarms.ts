import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const bone = () => src(SOURCE.mrBone)

function stop(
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
    ...(starter ? { starter: true } : {}),
    ...(players ? { players } : {}),
    sources,
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  stop('endgame-mausoleum', 'Mausoleum', 1, 'All item types and experience.', 'Maxroll Starter-checked area with almost no magic immunes.', [bone()], true),
  stop('endgame-pit', 'The Pit', 1, 'All item types, runes, bases and experience.', 'Maxroll Starter-checked top spot with almost no magic immunes.', [bone(), leveling()], true),
  stop('endgame-andariel', 'Andariel', 1, 'Uniques, sets and experience.', 'Maxroll Starter-checked act boss. Stay on players 1 until damage is there, then move to players 3.', [bone(), hell(hms(1, 18, 12))], true, 'players 1 to 3'),
  stop('endgame-cows', 'The Secret Cow Level', 1, 'Runes, bases, charms and experience.', 'Maxroll Starter-checked and Corpse Explosion clears whole herds.', [bone(), leveling()], true),
  stop('endgame-stony-tombs', 'Stony Tombs', 2, 'All item types and experience.', 'Maxroll Starter-checked area.', [bone()], true),
  stop('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and experience.', 'Maxroll Starter-checked area with almost no magic immunes.', [bone()], true),
  stop('endgame-arcane', 'Arcane Sanctuary', 2, 'Specters, super chests and experience.', 'Maxroll Starter-checked rune and chest stop.', [bone()], true),
  stop('endgame-summoner', 'Summoner', 2, 'Key of Hate and experience.', 'Maxroll Starter-checked stop in the Arcane Sanctuary.', [bone()], true),
  stop('endgame-arachnid', 'Arachnid Lair', 2, 'All item types and experience.', 'Maxroll Starter-checked area with magic friendly monsters.', [bone()], true),
  stop('endgame-lower-kurast', 'Lower Kurast', 3, 'Super chests and runes.', 'Maxroll Starter-checked rune stop.', [bone()], true),
  stop('endgame-temples', 'Temple Runs', 3, 'All item types and experience.', 'Maxroll Starter-checked area with dense packs.', [bone()], true),
  stop('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and experience.', 'Maxroll Starter-checked act boss and a quick gear stop.', [bone(), hell(hms(1, 18, 12))], true, 'players 1 to 3'),
  stop('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Items, gold and experience.', 'Maxroll Starter-checked quick kill next to the Frigid waypoint.', [bone()], true),
  stop('endgame-shenk', 'Shenk the Overseer', 5, 'Items, gold and experience.', 'Maxroll Starter-checked quick kill close to the waypoint.', [bone()], true),
  stop('endgame-pindleskin', 'Pindleskin', 5, 'Items, gold and experience.', 'Maxroll Starter-checked quick kill next to the waypoint.', [bone()], true),
  stop('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Maxroll does not Starter-check her; farm once gear and clear speed are ready.', [bone(), leveling()]),
  stop('endgame-maggot-lair', 'Maggot Lair', 2, 'Items and experience.', 'Maxroll does not Starter-check it; go with the improved kit.', [bone()]),
  stop('endgame-travincal', 'Travincal', 3, 'Runes, charms, jewels and gold.', 'Maxroll does not Starter-check it; go when resistances and clear speed are ready.', [bone(), leveling()]),
  stop('endgame-city-of-the-damned', 'City of the Damned', 4, 'All item types and experience.', 'Maxroll does not Starter-check it; go with the improved kit.', [bone()]),
  stop('endgame-river-of-flame', 'River of Flame', 4, 'All item types and experience.', 'Maxroll does not Starter-check it; go with the improved kit.', [bone()]),
  stop('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, max area level and experience.', 'Maxroll does not Starter-check it; the three damage types carry the run.', [bone(), leveling()]),
  stop('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'Maxroll does not Starter-check the boss; go when your kit is ready.', [bone(), leveling()]),
  stop('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'Maxroll does not Starter-check it; go when geared.', [bone()]),
  stop('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, max area level and experience.', 'Maxroll does not Starter-check it; variable immunities need the three damage types.', [bone(), leveling()]),
  stop('endgame-baal', 'Baal and Waves', 5, 'Uniques, sets and experience.', 'Maxroll does not Starter-check the boss; go with the improved kit and all three damage types.', [bone(), leveling()]),
]
