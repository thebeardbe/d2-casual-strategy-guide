import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollWind)
const hell = (minutes: number, seconds: number): SourceRef => src(SOURCE.hell, ts(minutes, seconds))

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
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
    sources,
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and Key of Terror target.', [endgame()], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types and maximum area level.', 'Starter-friendly max area level stop with good density and easy access.', [endgame()], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop close to the waypoint.', [endgame()], true),
  farm('endgame-stony-tomb', 'Stony Tomb', 2, 'All item types and maximum area level.', 'Starter-friendly max area level stop.', [endgame()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and maximum area level.', 'Starter-friendly max area level stop.', [endgame()], true),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 3, 'All item types and maximum area level.', 'Starter-friendly max area level stop.', [endgame()], true),
  farm('endgame-travincal', 'Travincal', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'Starter-friendly council stop for runes, charms, jewels and gold.', [endgame()], true),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop close to the waypoint and fast to repeat.', [endgame(), hell(61, 28)], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [endgame()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [endgame()], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [endgame()], true),
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types and maximum area level.', 'Max area level stop once you are geared.', [endgame()]),
  farm('endgame-maggot-lair', 'Maggot Lair', 2, 'All item types and maximum area level.', 'An extra max area level stop once you are geared.', [endgame()]),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'Key target for Hell runs.', [endgame()]),
  farm('endgame-river-of-flame', 'River of Flame', 4, 'All item types and maximum area level.', 'Max area level stop for geared runs.', [endgame()]),
  farm('endgame-chaos-sanctuary', 'Chaos Sanctuary', 4, 'All item types and maximum area level.', 'Max area level stop for geared runs.', [endgame()]),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience.', [endgame()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'Key of Destruction target for Hell runs.', [endgame()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types and maximum area level.', 'Max area level stop for geared runs.', [endgame()]),
  farm('endgame-baal', 'Baal and the Waves', 5, 'Uniques, sets and maximum area level.', 'Final boss and wave stop for geared runs.', [endgame()]),
]
