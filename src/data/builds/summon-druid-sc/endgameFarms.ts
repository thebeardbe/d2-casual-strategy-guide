import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = (): SourceRef => src(SOURCE.mrSummon)
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlHell, ts(minutes, seconds))

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter = false,
  players?: string,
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
    ...(players ? { players } : {}),
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  farm('endgame-mausoleum', 'Mausoleum', 'hell', 1, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop on players 1.', [endgame()], true, 'players 1'),
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and a key dropper the build handles well.', [endgame()], true, 'players 1'),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop and a fast elite loop for the pets.', [endgame()], true, 'players 1'),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Starter-friendly Act boss stop for jewelry and gear.', [endgame()], true, 'players 1'),
  farm('endgame-stony-tombs', 'Stony Tombs', 'hell', 2, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop with tight rooms for the zoo.', [endgame()], true, 'players 1'),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types, max area level and leveling.', 'Max area level stop, but Maxroll does not mark it starter for this build.', [endgame()]),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Key target for Uber runs; Maxroll does not mark it starter.', [endgame()]),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 'hell', 3, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop close to Lower Kurast.', [endgame()], true, 'players 1'),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Starter-friendly super chest stop for runes and bases without fighting packs.', [endgame()], true, 'players 1'),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Council stop for charms and runes, but the Hell run found it brutal on the mercenary; not starter.', [hell(92, 24), endgame()]),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'Starter-friendly Act boss stop and the main gear farm before Acts 4 and 5.', [endgame()], true, 'players 1'),
  farm('endgame-city-of-the-damned', 'City of the Damned', 'hell', 4, 'All item types.', 'Area stop in Act 4; Maxroll does not mark it starter.', [endgame()]),
  farm('endgame-river-of-flame', 'River of Flame', 'hell', 4, 'All item types, max area level and leveling.', 'Max area level stop, but Maxroll does not mark it starter.', [endgame()]),
  farm('endgame-chaos-sanctuary', 'Chaos Sanctuary', 'hell', 4, 'All item types, max area level and leveling.', 'Max area level stop, but physical immunes and seal bosses make it riskier; not starter.', [endgame()]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and leveling.', 'Boss kill for uniques, sets and experience; Maxroll does not mark it starter.', [endgame()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly farm that gave the Hell run fast levels and gold.', [hell(142, 6), endgame()], true, 'players 1'),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and experience stop.', [endgame()], true, 'players 1'),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and experience stop right by the waypoint.', [endgame()], true, 'players 1'),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and leveling.', 'Late key target for the Magic Find variant; watch doll and corpse explosion danger. Not starter.', [endgame()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, max area level and leveling.', 'Max area level stop, but souls and dolls make it dangerous; Maxroll does not mark it starter.', [endgame()]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, max area level and leveling.', 'The Hell run clears the waves to 62; Maxroll does not mark it starter.', [hell(204, 22), endgame()], false, 'players 1'),
]
