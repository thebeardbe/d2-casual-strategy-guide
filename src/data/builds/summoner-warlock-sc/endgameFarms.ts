import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = () => src(SOURCE.maxrollSummoner)
const abyss = () => src(SOURCE.maxrollAbyssLeveling)
const hell = (at: number) => src(SOURCE.hell, at)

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
    name,
    fromLevel: 75,
    toLevel: 99,
    difficulty: 'hell',
    act,
    target,
    why,
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types and experience.', 'A starter-friendly high area level stop with easy layouts for a summoner.', [maxroll()], true),
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'A starter-friendly rune stop and key dropper the build handles well.', [maxroll(), hell(ts(8, 35))], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types and experience.', 'A starter-friendly area with high area level and open paths for your demons.', [maxroll()], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'A starter-friendly boss stop and a good Stone of Jordan farm.', [maxroll(), hell(ts(24, 39))], true),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate.', 'A starter-friendly key target before Arcane Sanctuary.', [maxroll()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and experience.', 'A high area level stop that needs the finished build and a Cursed pet or sunder for physical immunes.', [maxroll()]),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'A starter-friendly boss stop; the playthrough calls him or Andariel the best place to spend time farming.', [maxroll(), hell(ts(61, 55))], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 3, 'Popables and super chests with runes up to Ber.', 'The playthrough players 8 rune and popable stop; not on the Maxroll starter list.', [hell(ts(52, 8))]),
  farm('endgame-travincal', 'Travincal', 3, 'Runes, charms, jewels, gems and gold.', 'A dense council stop for runes and gold; watch physical immune council members and bring a Cursed pet or sunder.', [maxroll(), hell(ts(55, 17))]),
  farm('endgame-river-of-flame', 'River of Flame', 4, 'All item types and experience.', 'A high area level Act 4 stop before Chaos Sanctuary with open paths for demons.', [maxroll()]),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, maximum area level and experience.', 'A strong experience and loot stop once the build is finished; use a Cursed pet and Bone Break for physical immunes.', [maxroll(), hell(ts(75, 54))]),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience; keep the teleport staff or Enigma for the cage.', [maxroll(), hell(ts(79, 25))]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and experience.', 'A starter-friendly waypoint run that gives fast gold and levels on players 8.', [maxroll(), hell(ts(103, 3)), abyss()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and experience.', 'A starter-friendly Act 5 quest kill and experience stop close to the waypoint.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and experience.', 'A starter-friendly fast repeatable Act 5 run close to the waypoint.', [maxroll()], true),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'A key target; watch dolls and corpse explosions and send your bound demon in from range.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, maximum area level and experience.', 'An endgame high area level stop; reset out of Burning Souls if your lightning resistance is low.', [maxroll(), hell(ts(91, 54))]),
  farm('endgame-baal', 'Baal and the Waves', 5, 'Uniques, sets, maximum area level and experience.', 'An endgame boss stop; stand next to Baal so he Decrepifies you instead of your pets and skip Wave 5 by dragging it out if needed.', [maxroll(), hell(ts(97, 1))]),
]
