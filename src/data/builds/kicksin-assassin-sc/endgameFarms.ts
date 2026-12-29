import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollKicksin)
const leveling = () => src(SOURCE.maxrollLeveling)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
  note?: string,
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
    ...(note ? { note } : {}),
    sources,
  }
}

export const ENDGAME_FARMS: FarmStop[] = [
  farm(
    'endgame-ubers',
    'Uber Tristram and the Mini Ubers',
    'hell',
    5,
    'Hellfire Torch and the three organ keys.',
    'The build is specifically made to farm Uber Tristram and the Mini Ubers before it.',
    [maxroll()],
    false,
    'Maxroll recommends level 90 or higher before Ubers because character level raises hit chance.',
  ),
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and a key dropper the build handles well.', [maxroll(), leveling()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop for gear and jewelry.', [maxroll(), leveling()], true),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Starter-friendly area for bases, charms and runes; Death Sentry helps clear packs.', [maxroll(), leveling()], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms and Specters or super chests.', 'Starter-friendly rune and charm stop with narrow paths that suit kicks and Death Sentry.', [maxroll(), leveling()], true),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-friendly key target.', [maxroll(), leveling()], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Starter-friendly super chest stop that needs no keys and gives bases and runes.', [maxroll(), leveling()], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Starter-friendly council stop for charms, jewels and runes.', [maxroll(), leveling()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewelry.', 'Starter-friendly gear farm; cheese him across the bridge.', [maxroll(), leveling()], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly fast reset farm for gear and experience.', [maxroll(), leveling()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly gearing, gold and experience stop.', [maxroll(), leveling()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and experience.', 'Starter-friendly fast reset farm for gear and experience.', [maxroll(), leveling()], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and experience.', 'Starter-friendly key target; watch doll and corpse explosion danger.', [maxroll(), leveling()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and experience.', 'Max area level stop, but the build has low mobility and little area clear without Death Sentry; Maxroll does not list it as starter-viable.', [maxroll(), leveling()], false),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and experience.', 'Boss kill for uniques, sets and experience; Maxroll does not list it as starter-viable, so use Life Tap and Death Sentry first.', [maxroll(), leveling()], false),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and experience.', 'Max area level stop, but Maxroll does not list it as starter-viable and low mobility makes it slow.', [maxroll(), leveling()], false),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and experience.', 'Max area level stop for uniques, sets and experience; Maxroll does not list it as starter-viable.', [maxroll(), leveling()], false),
]
