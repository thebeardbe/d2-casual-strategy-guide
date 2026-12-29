import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const hell = (at: number) => src(SOURCE.mlHell, at)
const poison = () => src(SOURCE.mrPoison)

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
  stop('endgame-pit', 'The Pit', 1, 'All item types and experience.', 'Maxroll Starter-checked top spot: zero poison immunes, low life monsters and dense packs.', [poison()], true, '3 to 8 players or /players 5 to 7'),
  stop('endgame-cows', 'The Secret Cow Level', 1, 'Runes, runeword bases, charms and gems.', 'One of the best cow killers in the game because Corpse Explosion clears herds.', [poison(), hell(hms(2, 32, 19))], true, '3 to 8 players or /players 5 to 7'),
  stop('endgame-ruined-temple', 'Ruined Temple', 3, 'All item types and experience.', 'Maxroll Starter-checked stop that can be farmed with the Starter setup.', [poison()], true),
  stop('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types and experience.', 'Maxroll Starter-checked stop; use Lower Resist and Corpse Explosion on packs.', [poison()], true),
  stop('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'Maxroll Starter-checked boss stop. Bosses are slow, so keep Lower Resist up and spam Poison Nova.', [poison()], true),
  stop('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Items, gold and experience.', 'Maxroll Starter-checked stop next to the Frigid waypoint and the playthrough standard farm.', [poison(), hell(hms(1, 44, 31))], true),
  stop('endgame-shenk', 'Shenk the Overseer', 5, 'Items, gold and experience.', 'Maxroll Starter-checked stop close to the waypoint.', [poison()], true),
  stop('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Rune stop for upgrades once gear allows; Maxroll lists her as not Starter-farmable.', [poison()]),
  stop('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'Not Starter-farmable; go when your gear and clear speed are ready.', [poison()]),
  stop('endgame-travincal', 'Travincal', 3, 'Runes, charms, jewels and gold.', 'Not Starter-farmable; go when your resistances and clear speed are ready.', [poison()]),
  stop('endgame-drifter-cavern', 'Drifter Cavern', 5, 'All item types and experience.', 'Not Starter-farmable; go when geared.', [poison()]),
  stop('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'Not Starter-farmable; go when geared.', [poison()]),
  stop('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types and experience.', 'Maxroll top-three stop, but not Starter-farmable. Variable immunities need the build\'s three damage types.', [poison()], undefined, '3 to 8 players or /players 5 to 7'),
]
