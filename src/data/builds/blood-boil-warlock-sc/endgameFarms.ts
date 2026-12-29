import type { FarmStop, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = () => src(SOURCE.maxrollEndgame)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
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
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types, maximum area level and leveling.', 'Starter-friendly high area level stop with easy layouts, and it is strong without a sunder charm.', [endgame()], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop with -50% fire resistance, so Blood Boil hits hard.', [endgame(), hell(ts(43, 51))], true),
  farm('endgame-cows', 'The Secret Cow Level', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Starter-friendly area with huge packs for Blood Boil and Summon Tainted.', [endgame()], true),
  farm('endgame-stony-tombs', 'Stony Tombs', 2, 'All item types and experience.', 'Starter-friendly area with a high area level and open rooms for demons.', [endgame()], true),
  farm('endgame-maggot-lair', 'Maggot Lair', 2, 'Experience and loot.', 'Starter-friendly stop once you can teleport demons past bad rooms with Death Mark.', [endgame(), nightmare(ts(67, 55))], true),
  farm('endgame-summoner', 'The Summoner', 2, 'Key of Hate and experience.', 'Starter-friendly key target on the way to Arcane Sanctuary.', [endgame()], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 3, 'Runes, runeword bases, charms and jewelry.', 'Starter-friendly super chest run; the playthrough pops these chests over and over.', [endgame(), nightmare(ts(87, 35))], true),
  farm('endgame-mephisto', 'Mephisto', 3, 'Uniques, sets and jewelry.', 'Starter-friendly boss; use a lower resist swap and then let the Tainted finish him.', [endgame(), hell(ts(45, 40))], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and leveling.', 'Starter-friendly waypoint run close to Harrogath.', [endgame()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and leveling.', 'Starter-friendly Act 5 quest kill and experience stop close to the waypoint.', [endgame()], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and leveling.', 'Starter-friendly fast repeatable Act 5 run close to the waypoint.', [endgame()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types and experience.', 'High area level stop that needs the finished build and a fire sunder for fire immunes.', [endgame()]),
  farm('endgame-arcane-sanctuary', 'Arcane Sanctuary', 2, 'Runes, charms, gems, jewels, jewelry and super chests.', 'Specters and super chests; the physical half handles magic immune ghosts and tight paths suit Death Mark.', [endgame()]),
  farm('endgame-diablo', 'Diablo', 4, 'Uniques, sets and leveling.', 'High experience boss; keep Enigma or Blade Warp for the cage and use Engorge between seals.', [endgame()]),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Key of Destruction and leveling.', 'Key target; watch for corpse explosions and use Death Mark from range.', [endgame()]),
  farm('endgame-icy-cellar', 'Icy Cellar', 5, 'All item types and experience.', 'High area level Act 5 stop for the finished build.', [endgame()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, maximum area level and experience.', 'Endgame high area level stop; stand near Baal so Decrepify lands on you and not the demons.', [endgame(), normal(ts(128, 45))]),
]
