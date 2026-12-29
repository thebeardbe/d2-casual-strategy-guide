import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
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
    difficulty,
    act,
    target,
    why,
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

export const ENDGAME_FARMS: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and a key dropper the blade build handles well.', [maxroll()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and experience.', 'Max area level stop for gear and leveling once you have a physical immunity answer.', [maxroll()]),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Boss gear stop for uniques, sets and jewelry.', [maxroll()]),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and gold.', 'Starter-friendly super chest stop on players 7 to 8; the SC Hell run refilled gold here quickly.', [maxroll(), hell2(6624), hell2(6775)], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Council stop for charms, jewels, runes and gold.', [maxroll()]),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'Starter-friendly easy boss kill and the main magic find gear farm.', [maxroll()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and experience.', 'Max area level stop, but Infector and Grand Vizier can be physical immune.', [maxroll(), hell2(3020)]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience; keep Cloak of Shadows and Mind Blast ready.', [maxroll(), hell2(3020)]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly fast reset farm; the SC Hell run used Eldritch for levels and gold.', [maxroll(), hell2(4075), hell2(6624), rotwHell(3988)], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [maxroll(), hell2(4075)], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and experience.', 'Fast experience loop; players 3 adds nothing for his own drops.', [maxroll(), hell2(6624), hell2(4529)]),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'Key target; watch corpse explosion danger and clear carefully.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and experience.', 'Max area level stop; wave 5 Minions of Destruction cannot be converted.', [maxroll(), hell2(6595)]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and experience.', 'Max area level boss stop; despawn the clone by running away for about 8 seconds.', [maxroll(), hell2(6792)]),
  farm('endgame-ubers', 'Uber Tristram and the Mini Ubers', 'hell', 5, 'Hellfire Torch and Uber keys.', "Uber variant swaps to Guillaume's Face, Gore Rider and Death Ettin Axe for 100% crushing blow.", [maxroll()]),
]
