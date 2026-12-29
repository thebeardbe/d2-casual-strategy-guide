import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollFury)

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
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
    sources: [endgame()],
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and key target.', true),
  farm('endgame-pit', 'The Pit', 1, 'All item types and maximum area level.', 'Starter-friendly max area level stop with good density and easy access.', true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop close to the waypoint.', true),
  farm('endgame-stony-tomb', 'Stony Tomb', 2, 'All item types and maximum area level.', 'Starter-friendly max area level stop.', true),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 3, 'All item types and maximum area level.', 'Starter-friendly max area level stop.', true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and maximum area level.', 'Max area level stop once you are geared.', false),
  farm('endgame-travincal', 'Travincal', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'Council stop for runes, charms, jewels and gold once your resistances are covered.', false),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'Fast boss stop for gear when your damage and resistances are ready.', false),
  farm('endgame-city-of-the-damned', 'City of the Damned', 4, 'All item types and maximum area level.', 'Max area level stop for geared runs.', false),
  farm('endgame-river-of-flame', 'River of Flame', 4, 'All item types and maximum area level.', 'Max area level stop for geared runs.', false),
  farm('endgame-chaos-sanctuary', 'Chaos Sanctuary', 4, 'All item types and maximum area level.', 'Max area level stop, but physical immunes need Decrepify or Bone Break.', false),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience.', false),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and experience.', 'Fast reset farm once you can handle the area.', false),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'Key of Destruction target for Hell runs.', false),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types and maximum area level.', 'Max area level stop for geared runs.', false),
  farm('endgame-baal', 'Baal and the Waves', 5, 'Uniques, sets, maximum area level and experience.', 'Final boss and wave stop for geared runs.', false),
  farm('endgame-ubers', 'Uber Tristram and Mini Ubers', 5, 'Hellfire Torch, keys and organ bosses.', 'The Ubers variant handles Lilith, Duriel and Izual then Uber Tristram with Dracul\'s Grasp, Demon Limb and Treachery pre-buffs.', false),
]
