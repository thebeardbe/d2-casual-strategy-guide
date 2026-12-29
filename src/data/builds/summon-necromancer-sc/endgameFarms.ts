import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const hell = (at: number) => src(SOURCE.mlHell, at)
const hcNormal = (at: number) => src(SOURCE.mlHcNormal, at)
const hcHell = (at: number) => src(SOURCE.mlHcHell, at)
const summoner = () => src(SOURCE.mrSummoner)

function stop(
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

export const FARMING_SPOTS: FarmStop[] = [
  stop('endgame-mausoleum', 'Mausoleum', 'hell', 1, 'All item types and experience.', 'Starter-farmable area with maximum area level drops.', [summoner()], true),
  stop('endgame-pit', 'The Pit', 'hell', 1, 'All item types and experience.', 'Starter-farmable area with maximum area level drops.', [summoner()], true),
  stop('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms and gems.', 'Starter-farmable area for bases and charms with no immunity trouble.', [summoner()], true),
  stop('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Rune stop for upgrades once gear allows; Maxroll lists her as not Starter-farmable.', [summoner(), hcHell(302)]),
  stop('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Not Starter-farmable; bring revives and re-summon Clay Golem next to her.', [summoner(), hell(1442)]),
  stop('endgame-stony-tombs', 'Stony Tombs', 'hell', 2, 'All item types and experience.', 'Starter-farmable area with maximum area level drops.', [summoner()], true),
  stop('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-farmable key target in Arcane Sanctuary.', [summoner()], true),
  stop('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms and super chests.', 'Specters and super chests are good targets, but Maxroll lists it as not Starter-farmable.', [summoner()]),
  stop('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types and experience.', 'Maximum area level stop that is not Starter-farmable; go when geared.', [summoner()]),
  stop('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, bases, charms and jewels.', 'Starter-farmable super chest stop.', [summoner()], true),
  stop('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'Starter-farmable boss stop and a strong gear farm.', [summoner()], true),
  stop('endgame-travincal', 'Travincal', 'hell', 3, 'Runes, charms, jewels and gold.', 'Not Starter-farmable; go when your army and resistances are ready.', [summoner()]),
  stop('endgame-arachnid', 'Arachnid Lair', 'hell', 3, 'All item types and experience.', 'Not Starter-farmable; go when geared.', [summoner()]),
  stop('endgame-temples', 'Temple Runs', 'hell', 3, 'All item types and experience.', 'Not Starter-farmable; go when geared.', [summoner()]),
  stop('endgame-river-of-flame', 'River of Flame', 'hell', 4, 'All item types, experience and Urdar revives.', 'Not Starter-farmable; Urdars make strong revives for later bosses.', [summoner()]),
  stop('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types and experience.', 'Not Starter-farmable; seal bosses and Diablo need a ready army.', [summoner()]),
  stop('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'Not Starter-farmable; bring revives and use the teleport staff for the cage.', [summoner()]),
  stop('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Items, gold and experience.', 'Starter-farmable stop next to the Frigid waypoint.', [summoner(), hcNormal(hms(2, 41, 59))], true),
  stop('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Items, gold and experience.', 'Starter-farmable stop close to the waypoint.', [summoner()], true),
  stop('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Items, gold and experience.', 'Starter-farmable stop after Anya.', [summoner(), hcNormal(hms(2, 37, 5))], true),
  stop('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'Not Starter-farmable; his portal also gives a free army from the Reanimated Horde.', [summoner()]),
  stop('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types and experience.', 'Not Starter-farmable; go when geared.', [summoner()]),
  stop('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets and experience.', 'Not Starter-farmable; go when geared.', [summoner()]),
  stop('endgame-ubers', 'Uber Tristram and mini Ubers', 'hell', 5, 'Torch and Uber keys.', 'The build can farm Ubers with the Damage/Ubers variant and Urdar revives.', [summoner()]),
]
