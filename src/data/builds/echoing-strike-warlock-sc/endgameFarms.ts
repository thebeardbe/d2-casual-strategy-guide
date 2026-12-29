import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = () => src(SOURCE.maxrollEndgame)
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
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'A starter-friendly rune stop; nothing in the tower is physical immune.', [endgame(), hell(ts(12, 19)), hell(ts(12, 21))], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types, maximum area level and experience.', 'A starter-friendly area with high area level and easy kiting for a ranged build.', [endgame(), hell(ts(12, 19))], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'A starter-friendly boss stop with quick runs and good jewelry drops.', [endgame()], true),
  farm('endgame-cows', 'The Secret Cow Level', 1, 'Runes, runeword bases, charms, gems and jewels.', 'A starter-friendly area with huge packs for Echoing Strike and Hex Purge, plus runes and bases.', [endgame()], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 2, 'Runes, charms, gems, jewels, jewelry and super chests.', 'A great zone for this build; magic damage handles the physical immune ghosts while physical blades clear the rest.', [endgame(), hell(ts(28, 44)), hell(ts(29, 18))]),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate and experience.', 'A quick key target on the way through Arcane Sanctuary.', [endgame()]),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'A fantastic place to farm with a safe layout and strong drops.', [endgame(), hell(ts(50, 52)), hell(ts(51, 17))], true),
  farm('endgame-travincal', 'Travincal', 3, 'Runes, charms, jewels, gems, gold and gear.', 'A strong council stop for runes, charms and gold; use ranged blades from the stairs and skip dangerous physical immune rolls.', [endgame()], true),
  farm('endgame-river-of-flame', 'River of Flame', 4, 'All item types and experience.', 'A starter-friendly Act 4 area with open paths and steady experience before Chaos Sanctuary.', [endgame()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, maximum area level and experience.', 'A starter-friendly high area level stop; use the bound demon and Hex Purge or a physical sunder for immune seal bosses.', [endgame()], true),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'A starter-friendly boss kill; keep the Teleport staff for the cage and use Sigil Lethargy during the fight.', [endgame()], true),
  farm('endgame-city-of-the-damned', 'City of the Damned', 4, 'Experience and item drops.', 'An endgame Act 4 area with high density and steady experience.', [endgame()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and experience.', 'A starter-friendly waypoint run close to Harrogath for fast gold, experience and drops.', [endgame(), hell(ts(67, 9)), hell(ts(67, 13))], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and experience.', 'A starter-friendly Act 5 quest kill and experience stop close to the waypoint.', [endgame()], true),
  farm('endgame-drifter-cavern', 'Drifter Cavern', 5, 'Experience, uniques and sets.', 'An endgame-only Act 5 area with good density and loot for a ranged build.', [endgame()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'A key target for the build; stay ranged and watch for corpse explosions.', [endgame()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, maximum area level and experience.', 'An endgame high area level stop, and a strong Terror Zone when it rolls.', [endgame()]),
]
