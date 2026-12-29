import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, lamEsenSource, src } from './sources'

const mpE = () => src(SOURCE.maxrollEndgame)
const d2data = () => src(SOURCE.d2data)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNm = (at: number) => src(SOURCE.scNightmare, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const rbConviction = () => src(SOURCE.rbConviction)
const icyVeinsPatches = () => src(SOURCE.icyVeinsPatches)

const notes: LevelNote[] = [
  {
    level: 4,
    title: 'Bank the level 4 point',
    text: 'Save the level 4 skill point; it is banked toward the Smite, Charge and Zeal prerequisites at level 12.',
    derived: true,
    sources: [hcNormal(400), hcNormal(994), d2data()],
  },
  {
    level: 5,
    title: 'Bank the level 5 point',
    text: 'Save the level 5 skill point as well; with the level 4 point it funds Smite, Charge and Zeal at level 12.',
    derived: true,
    sources: [hcNormal(400), hcNormal(994), d2data()],
  },
  {
    level: 6,
    title: 'Holy Bolt pierces now',
    text: 'Patch 2.4 made Holy Bolt pierce and damage demons as well as undead, which is what makes this leveling plan work.',
    sources: [hcNormal(469), scNormal(5096), icyVeinsPatches()],
  },
  {
    level: 12,
    title: 'Three skill steps at level 12',
    text: 'Level 12 earns 1 skill point but takes Smite, Charge and Zeal because the banked level 4 and 5 points are spent here together.',
    derived: true,
    sources: [hcNormal(400), hcNormal(994), d2data()],
  },
  {
    level: 25,
    title: "Lam Esen's Tome stat points",
    text: "Lam Esen's Tome in Act 3 Normal gives 5 stat points, which this plan puts into Vitality at level 25.",
    derived: true,
    sources: [lamEsenSource()],
  },
  {
    level: 27,
    title: 'Holy Bolt reaches 20',
    text: 'Holy Bolt hits 20 here; the next big step is Fist of the Heavens at level 30.',
    derived: true,
    sources: [hcNormal(8588), d2data()],
  },
  {
    level: 28,
    title: 'Bank the level 28 point',
    text: 'Save the level 28 skill point; with the level 30 point and 2 Izual quest points it pays for Holy Fire, Thorns, Holy Freeze and Salvation at 30.',
    derived: true,
    sources: [hcNormal(3374), d2data()],
  },
  {
    level: 30,
    title: 'Fist of the Heavens unlocks',
    text: 'Fist of the Heavens needs Blessed Hammer and Conversion, and it costs 25 mana per cast at every level. The four skill steps at 30 are the banked level 28 point, the level 30 point and the 2 Normal Izual quest points.',
    sources: [scNormal(10490), d2data()],
  },
  {
    level: 33,
    title: 'Larzuk socket reward',
    text: 'Use the Normal socket reward on a white Crystal Sword, Broad Sword or Paladin shield from Act 5 for four sockets.',
    sources: [hcNormal(7532), hcNormal(7543)],
  },
  {
    level: 34,
    title: 'Cube socket recipe',
    text: '1 Ral + 1 Amn + 1 Perfect Amethyst adds sockets to a normal weapon with a 50/50 chance at four sockets if the base can roll four.',
    sources: [hcNm(764), hcNm(788), d2data()],
  },
  {
    level: 42,
    title: 'Scepters cap out',
    text: 'Later Scepters need much more Strength, with Divine Scepter at 103 and Mighty Scepter at 125, so endgame weapons are a Flail or a sword.',
    sources: [mpE(), d2data()],
  },
  {
    level: 50,
    title: 'Level 50 respec',
    text: "Use Akara's free respec in Nightmare Act 3 to reset skills and stats, refund the early Energy points and check block with Holy Shield on. Place 53 points now (49 level-up plus 4 Normal quest points); the 2 Nightmare Den of Evil and Radament points are already earned but held unspent with the 2 Nightmare Izual and 4 Hell points, 8 total for the Endgame page (3 Conviction and 5 Holy Shock).",
    sources: [hcNm(3582), hcNm(3596), scNormal(10288)],
  },
  {
    level: 50,
    title: 'Mana is the early wall',
    text: 'Fist of the Heavens costs 25 mana per cast and Holy Bolt costs about 3.2; Lore, Spirit and the mercenary Insight solve the mana pool.',
    sources: [scNormal(10490), scNm(1555), mpE(), d2data()],
  },
  {
    level: 53,
    title: 'Holy Bolt is the single-target skill',
    text: 'Holy Bolt beats Fist of the Heavens on single targets and heals your mercenary, while Fist of the Heavens shines on lined-up packs.',
    sources: [hcNm(175), hcNm(269), hcNm(349), mpE()],
  },
  {
    level: 58,
    title: 'Conviction only boosts lightning',
    text: 'Conviction only boosts the lightning half of Fist of the Heavens, and its -150% resistance cap is skill level 25 including +skills.',
    sources: [hcNormal(3403), rbConviction(), hcNm(9241)],
  },
  {
    level: 62,
    title: 'Animals are the wall',
    text: 'Holy Bolts only hit demons and undead, so animal packs and animal lightning immunes are mercenary work; swap to Fanaticism to buff your mercenary.',
    sources: [mpE(), hcNormal(6953), hcNormal(7019), hcHell(2124)],
  },
  {
    level: 65,
    title: 'Short charges are safer',
    text: 'Use short Charge hops instead of long ones to avoid running into packs.',
    sources: [hcHell(2124)],
  },
  {
    level: 67,
    title: 'Cap Conviction at level 25 total',
    text: 'Conviction cannot drop resistances past skill level 25, so extra hard points are wasted once +skills get you there.',
    sources: [hcNm(8232), hcNm(9241), hcHell(8723)],
  },
  {
    level: 68,
    title: 'Hell resistance penalty',
    text: 'Hell applies -100 to all resistances, so cap cold, fire and lightning at 75% before you enter.',
    sources: [hcHell(171), hcHell(174)],
  },
  {
    level: 75,
    title: 'Level 75: move to the Endgame page',
    text: 'The Endgame page holds the 8 Nightmare and Hell quest skill points, including the 2 Nightmare Den of Evil and Radament points already earned and held at the level 50 respec, the 10 Nightmare and Hell Lam Esen stat points, final gear, mercenary, breakpoints and farming.',
    derived: true,
    sources: [mpE(), hcNm(9311), lamEsenSource()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = {
  gear: [],
  shops: [],
  farms: [],
  quests: [],
  notes,
}
