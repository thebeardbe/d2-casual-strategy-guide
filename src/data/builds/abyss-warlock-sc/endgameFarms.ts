import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const uw = (at: number) => src(SOURCE.uw, at)
const hch = (at: number) => src(SOURCE.hch, at)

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
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'A starter-friendly rune stop; she is cold and fire immune, but nothing in the tower is Magic Immune.', [endgame(), leveling(), hch(ts(18, 40))], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types and experience.', 'A starter-friendly area with high area level and easy kiting for ranged magic damage.', [endgame()], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'A starter-friendly boss stop with quick runs and good jewelry drops.', [endgame()], true),
  farm('endgame-cows', 'The Secret Cow Level', 1, 'Runes, runeword bases, charms, gems and jewels.', 'A starter-friendly area with huge packs for Miasma Chains and plenty of runes and bases.', [endgame(), leveling(), hch(ts(103, 6))], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 2, 'Runes, charms, gems, jewels, jewelry and super chests.', 'Tight paths suit Miasma Chains better than Abyss, so clear it with Chains and skip the Summoner only if you want.', [endgame(), leveling()]),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate and experience.', 'A quick key target on the way to Arcane Sanctuary.', [endgame(), leveling()]),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'A starter-friendly boss with a safe layout; use players 3 for good kill speed and drops.', [endgame(), leveling()], true),
  farm('endgame-travincal', 'Travincal', 3, 'Runes, charms, jewels, gems, gold and gear.', 'A strong council stop for runes, charms and gold; watch Magic Immune council members and use Sigil: Death or skip.', [endgame(), hch(ts(103, 6))]),
  farm('endgame-river-of-flame', 'River of Flame', 4, 'All item types and experience.', 'A starter-friendly Act 4 area before Chaos Sanctuary with open paths and steady experience.', [endgame()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, maximum area level and experience.', 'A starter-friendly high area level stop; use Sigil: Death and your mercenary for Magic Immune seal bosses.', [endgame(), hch(ts(103, 6))], true),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and experience.', 'A starter-friendly boss kill; keep the teleport staff for the cage and use Consume before the fight.', [endgame()], true),
  farm('endgame-city-of-the-damned', 'City of the Damned', 4, 'Experience and item drops.', 'An endgame Act 4 area with high monster density and no special immunity wall beyond the usual Magic Immunes.', [endgame()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and experience.', 'A starter-friendly waypoint run that gives fast gold and experience to the mid 70s and beyond on players 8.', [endgame(), leveling(), hch(ts(110, 37)), uw(ts(202, 52))], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and experience.', 'A starter-friendly Act 5 quest kill and experience stop close to the waypoint.', [endgame(), leveling()], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and experience.', 'A fast repeatable Act 5 run with good experience and item chances.', [endgame(), leveling()]),
  farm('endgame-drifter-cavern', 'Drifter Cavern', 5, 'Experience, uniques and sets.', 'An endgame-only Act 5 area with good density and loot for a ranged caster.', [endgame()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'A key target for the build; watch for dolls and corpse explosions, and use ranged Chains from safety.', [endgame(), leveling()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, maximum area level and experience.', 'An endgame high area level stop; Worldstone Keep is also a strong Terror Zone for this build.', [endgame(), leveling(), hch(ts(0, 40))]),
  farm('endgame-baal', 'Baal and the Waves', 5, 'Uniques, sets, maximum area level and experience.', 'An endgame boss stop; Wave 2 is the only special fight, so handle it with Sigil: Death, a Goatman and your mercenary.', [endgame(), leveling()]),
]
