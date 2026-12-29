import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollSmiter)
const blocking = (at: number): SourceRef => src(SOURCE.blocking, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

interface StepOptions {
  count?: number
  quest?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

function steps(
  from: number,
  to: number,
  skill: string,
  tree: SkillTree,
  options: StepOptions,
): SkillStep[] {
  const out: SkillStep[] = []
  for (let level = from; level <= to; level += 1) {
    out.push({
      level,
      skill,
      tree,
      ...(options.count !== undefined ? { count: options.count } : {}),
      ...(options.quest ? { quest: options.quest } : {}),
      ...(options.note ? { note: options.note } : {}),
      ...(options.derived ? { derived: true } : {}),
      sources: options.sources,
    })
  }
  return out
}

const preRespec: SkillStep[] = [
  {
    level: 2,
    skill: 'Might',
    tree: 'offensive',
    note: 'Might is the early aura and the prerequisite for Blessed Aim and Concentration.',
    sources: [guide(189), hcNormal(880)],
  },
  {
    level: 3,
    skill: 'Smite',
    tree: 'combat',
    note: 'Smite from level 3 always hits, stuns and knocks back.',
    sources: [guide(189), hcNormal(47)],
  },
  ...steps(4, 5, 'Smite', 'combat', {
    derived: true,
    sources: [guide(189), hcNormal(880)],
  }),
  {
    level: 6,
    skill: 'Smite',
    tree: 'combat',
    derived: true,
    sources: [guide(189), hcNormal(880)],
  },
  {
    level: 6,
    skill: 'Smite',
    tree: 'combat',
    quest: 'den-of-evil',
    derived: true,
    note: 'The Normal Den of Evil point goes into Smite.',
    sources: [leveling(), hcNormal(287)],
  },
  ...steps(7, 11, 'Smite', 'combat', {
    derived: true,
    sources: [guide(189), hcNormal(880)],
  }),
  {
    level: 12,
    skill: 'Charge',
    tree: 'combat',
    note: 'Charge at 12 is your movement skill and a Holy Shield prerequisite.',
    sources: [hcNormal(2371), d2data()],
  },
  ...steps(13, 17, 'Smite', 'combat', {
    derived: true,
    sources: [guide(189), hcNormal(2371)],
  }),
  {
    level: 18,
    skill: 'Smite',
    tree: 'combat',
    derived: true,
    sources: [guide(189), hcNormal(2371)],
  },
  {
    level: 18,
    skill: 'Smite',
    tree: 'combat',
    quest: 'radament',
    derived: true,
    note: 'The Normal Radament point goes into Smite.',
    sources: [leveling(), d2data()],
  },
  ...steps(19, 21, 'Smite', 'combat', {
    derived: true,
    sources: [guide(189), hcNormal(2371)],
  }),
  {
    level: 22,
    skill: 'Holy Bolt',
    tree: 'combat',
    derived: true,
    note: 'Holy Bolt is the prerequisite for Blessed Hammer.',
    sources: [hcNormal(9068), d2data()],
  },
  {
    level: 23,
    skill: 'Blessed Hammer',
    tree: 'combat',
    derived: true,
    note: 'Blessed Hammer is the prerequisite for Holy Shield.',
    sources: [guide(204), d2data()],
  },
  {
    level: 24,
    skill: 'Holy Shield',
    tree: 'combat',
    note: 'Holy Shield at 24 adds Smite damage, block and a 2-frame block animation.',
    sources: [hcNormal(9960), guide(204), blocking(1551), endgame()],
  },
  ...steps(25, 27, 'Holy Shield', 'combat', {
    derived: true,
    sources: [guide(204), hcNormal(9960)],
  }),
  {
    level: 28,
    skill: 'Blessed Aim',
    tree: 'offensive',
    derived: true,
    note: 'Blessed Aim is the prerequisite for Concentration and Fanaticism.',
    sources: [hcNormal(10819), d2data()],
  },
  {
    level: 28,
    skill: 'Holy Shield',
    tree: 'combat',
    count: 2,
    quest: 'izual',
    derived: true,
    note: 'The Normal Izual points go into Holy Shield.',
    sources: [leveling(), d2data()],
  },
  {
    level: 29,
    skill: 'Concentration',
    tree: 'offensive',
    derived: true,
    note: 'Concentration is the prerequisite for Fanaticism.',
    sources: [hcNormal(10819), d2data()],
  },
  {
    level: 30,
    skill: 'Fanaticism',
    tree: 'offensive',
    note: 'Fanaticism at 30 becomes your main damage aura.',
    sources: [hcNormal(13132), d2data()],
  },
  ...steps(31, 39, 'Holy Shield', 'combat', {
    derived: true,
    sources: [guide(103), hcNm(15008)],
  }),
]

const postRespec: SkillStep[] = [
  {
    level: 40,
    skill: 'Smite',
    tree: 'combat',
    count: 20,
    derived: true,
    note: 'The level 40 respec keeps Smite maxed and places 43 points now while 2 Nightmare quest points are held.',
    sources: [hcNm(10864), guide(103)],
  },
  {
    level: 40,
    skill: 'Holy Shield',
    tree: 'combat',
    count: 16,
    derived: true,
    note: 'Holy Shield 16 at the respec leaves 4 points to max it by level 44; the 43 placed points are Smite 20, Holy Shield 16, Fanaticism 1 and six prerequisites.',
    sources: [hcNm(10864), d2data()],
  },
  {
    level: 40,
    skill: 'Fanaticism',
    tree: 'offensive',
    derived: true,
    note: 'One point in Fanaticism starts the next max after Holy Shield.',
    sources: [hcNm(10864), guide(103)],
  },
  {
    level: 40,
    skill: 'Might',
    tree: 'offensive',
    derived: true,
    note: 'Prerequisite for Blessed Aim.',
    sources: [d2data(), hcNm(10864)],
  },
  {
    level: 40,
    skill: 'Charge',
    tree: 'combat',
    derived: true,
    note: 'Prerequisite for Holy Shield.',
    sources: [d2data(), hcNm(10864)],
  },
  {
    level: 40,
    skill: 'Holy Bolt',
    tree: 'combat',
    derived: true,
    note: 'Prerequisite for Blessed Hammer.',
    sources: [d2data(), hcNm(10864)],
  },
  {
    level: 40,
    skill: 'Blessed Hammer',
    tree: 'combat',
    derived: true,
    note: 'Prerequisite for Holy Shield.',
    sources: [d2data(), hcNm(10864)],
  },
  {
    level: 40,
    skill: 'Blessed Aim',
    tree: 'offensive',
    derived: true,
    note: 'Prerequisite for Concentration.',
    sources: [d2data(), hcNm(10864)],
  },
  {
    level: 40,
    skill: 'Concentration',
    tree: 'offensive',
    derived: true,
    note: 'Prerequisite for Fanaticism.',
    sources: [d2data(), hcNm(10864)],
  },
  ...steps(41, 44, 'Holy Shield', 'combat', {
    derived: true,
    note: 'Holy Shield reaches 20 at level 44.',
    sources: [guide(103), hcNm(15008)],
  }),
  ...steps(45, 63, 'Fanaticism', 'offensive', {
    derived: true,
    note: 'Fanaticism is the next skill to max.',
    sources: [guide(103), hcNm(15008), hcNm(16597)],
  }),
  {
    level: 64,
    skill: 'Salvation',
    tree: 'defensive',
    note: 'One point in Salvation for emergencies and travel; the HC run took it in Hell.',
    sources: [hcHell(160), endgame()],
  },
  ...steps(65, 74, 'Resist Lightning', 'defensive', {
    derived: true,
    note: 'Every 2 points of Resist Lightning add +1% maximum lightning resistance.',
    sources: [guide(132), hcNm(16617), d2data()],
  }),
  {
    level: 75,
    skill: 'Resist Lightning',
    tree: 'defensive',
    derived: true,
    note: 'Level 75 ends at 78 placed points: 74 level-up points plus the 4 Normal quest points. The 2 Nightmare Den of Evil and Radament points are intentionally held for the Endgame page with the 2 Nightmare Izual and 4 Hell points, 8 total spent on Resist Lightning to reach 19 for 86 points.',
    sources: [endgame(), d2data()],
  },
]

export const SKILL_PLAN: SkillPlan = {
  preRespec,
  respecLevel: 40,
  postRespec,
  respecNote:
    'Use Akara\'s respec in Nightmare Act 3 around level 40 to reset skills and stats. At level 40 you have 45 skill points earned: 39 level-up points, 4 Normal quest points and 2 Nightmare quest points from Den of Evil and Radament. Place 43 now on Smite 20, Holy Shield 16, Fanaticism 1 and the Might, Charge, Holy Bolt, Blessed Hammer, Blessed Aim and Concentration prerequisites, and intentionally hold the 2 Nightmare points for the Endgame page. The Endgame page spends 8 total: those 2 held points plus 2 Nightmare Izual points and 4 Hell points, all into Resist Lightning from 11 to 19 for the 86-point tree.',
  respecSources: [
    hcNm(10728),
    hcNm(10864),
    hcNm(10876),
    guide(204),
    leveling(),
    d2data(),
  ],
}
