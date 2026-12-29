import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollFissure)
const nightmare = (minutes: number, seconds: number) =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.scHell, ts(minutes, seconds))

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
  players?: string,
  note?: string,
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
    ...(players ? { players } : {}),
    ...(note ? { note } : {}),
    sources,
  }
}

export const FARMING_SPOTS: FarmStop[] = [
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types and experience.', 'Starter-friendly area level 85 stop with easy access.', [endgame()], true, 'P1 solo for Starter'),
  farm('endgame-countess', 'The Countess', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop, though she is fire immune and slow.', [endgame(), hell(22, 11)], true, 'P1'),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss with -50 fire resistance and a fast route from the waypoint.', [endgame(), nightmare(59, 5)], true, 'P1 solo for Starter'),
  farm('endgame-cows', 'The Secret Cow Level', 5, 'Runes, bases, charms, gems and jewels.', 'Starter-friendly dense open area that is solid for cows once you have +skills.', [endgame(), hell(170, 58), hell(174, 15)], true, 'P1 solo for Starter, P8 where safe'),
  farm('endgame-stony-tomb', 'Stony Tomb', 2, 'All item types and experience.', 'Starter-friendly area level 85 Tomb with no native fire immunes and high density.', [endgame(), hell(42, 23)], true, 'P1 solo shown, raise where safe'),
  farm('endgame-flayer-jungle', 'Flayer Jungle', 3, 'All item types and experience.', 'Starter-friendly dense packs for Fissure.', [endgame(), nightmare(85, 36)], true, 'P8 where safe'),
  farm('endgame-lower-kurast', 'Lower Kurast', 3, 'Runes, bases, charms, jewels and jewelry.', 'Starter-friendly super chest stop with low fire immunity pressure.', [endgame()], true, 'P1 solo for Starter'),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and experience.', 'Starter-friendly reset farm and the go-to Hell spot for gearing and levels.', [endgame(), hell(128, 7)], true, 'P1, P3 or P5 shown; P5 is risky'),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and experience.', 'Starter-friendly Act 5 experience and gear stop.', [endgame()], true, 'P1 solo for Starter'),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and experience.', 'Starter-friendly Act 5 boss pack with no map travel.', [endgame()], true, 'P1 solo for Starter'),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'Cheese from across the moat with Lower Resist plus Fissure and Volcano.', [endgame(), hell(100, 54)], undefined, 'Solo P1', 'Maxroll does not mark Mephisto as Starter; use it on Softcore after a Lower Resist wand.'),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and experience.', 'Area level 85 stop for a fully geared build.', [endgame()]),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate and experience.', 'Key target for Hell runs once you are geared.', [endgame()]),
  farm('endgame-tal-rasha-tombs', "Tal Rasha's Tombs", 2, 'All item types and experience.', 'Area level 85 stop after your gear and sunder are ready.', [endgame()]),
  farm('endgame-sewers', 'Sewers', 3, 'All item types and experience.', 'Extra area level 85 stop for geared runs.', [endgame()]),
  farm('endgame-drifter-cavern', 'Drifter Cavern', 5, 'All item types and experience.', 'Area level 85 stop for a fully geared build.', [endgame()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and experience.', 'Key of Destruction target once you can handle the temple.', [endgame()]),
  farm('endgame-icy-cellar', 'Icy Cellar', 5, 'All item types and experience.', 'Area level 85 stop for a fully geared build.', [endgame()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, experience and waves.', 'Max areas and Baal waves for a geared fire Druid.', [endgame()]),
  farm('endgame-baal', 'Baal and the Waves', 5, 'Uniques, sets and experience.', 'Final boss and wave stop; use Lower Resist and re-summon tanks.', [endgame(), hell(151, 38)]),
  farm('endgame-ubers', 'Ubers (Pandemonium)', 5, 'Hellfire Torch.', 'Ubers variant with Flame Rift, Infinity, Flickering Flame and Chains of Honor.', [endgame()], undefined, 'Solo', 'Pre-buff Fade and use Thundergod\'s Vigor for Mephisto.'),
]
