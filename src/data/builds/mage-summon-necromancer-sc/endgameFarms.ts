import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const hell = (at: number) => src(SOURCE.mlHell, at)
const summoner = () => src(SOURCE.mrSummoner)

function stop(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter = false,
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
    derived: true,
    sources,
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  stop('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Items, gold and experience.', 'Always next to the Frigid waypoint and one of the few Hell kills the mage pack handles cleanly.', [summoner(), hell(hms(4, 21, 15))], true),
  stop('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Items, gold and experience.', 'Close to the Frigid waypoint and a Starter-column stop.', [summoner(), hell(hms(4, 21, 20))], true),
  stop('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Items, gold and experience.', 'Starter stop after Anya and his portal area gives free corpses from the Reanimated Horde.', [summoner(), hell(hms(4, 12, 37))], true),
  stop('endgame-pit', 'The Pit', 'hell', 1, 'All item types and experience.', 'Starter-column area with high area level drops.', [summoner()], true),
  stop('endgame-mausoleum', 'Mausoleum', 'hell', 1, 'All item types and experience.', 'Starter-column area with high area level drops.', [summoner()], true),
  stop('endgame-stony-tombs', 'Stony Tombs', 'hell', 2, 'All item types and experience.', 'Starter-column area with high area level drops.', [summoner()], true),
  stop('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, bases, charms and jewels.', 'Starter-column super chest stop.', [summoner()], true),
  stop('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'Starter-column boss stop and a strong gear farm.', [summoner()], true),
  stop('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms and gems.', 'Starter-column area for bases and charms with no immunity trouble.', [summoner()], true),
  stop('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-column key target in Arcane Sanctuary.', [summoner()], true),
  stop('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-column rune stop he ran in Hell once the pack could clear the tower.', [summoner(), hell(hms(4, 21, 9))], true),
  stop('endgame-travincal', 'Travincal', 'hell', 3, 'Runes, charms, jewels and gold.', 'Not Starter-farmable; go when your army and resistances are ready.', [summoner()]),
  stop('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types and experience.', 'Not Starter-farmable; go when geared.', [summoner()]),
  stop('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'Not Starter-farmable; his portal also gives free skeletons from the Reanimated Horde.', [summoner()]),
  stop('endgame-chaos', 'Chaos Sanctuary and Diablo', 'hell', 4, 'All item types and experience.', 'Not Starter-farmable; Chaos is where the run shifted and needs a rebuilt pack.', [summoner(), hell(hms(1, 6, 52)), hell(hms(4, 5, 57))]),
  stop('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets and experience.', 'Not Starter-farmable; wave 3 and wave 5 are the walls, and wave 5 is killable.', [summoner(), hell(hms(4, 9, 54))]),
]
