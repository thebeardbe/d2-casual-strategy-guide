import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSentry)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)

const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'

const gear: GearMilestone[] = [
  {
    level: 66,
    slot: 'amulet',
    item: 'Prismatic Amulet (crafted)',
    requirement: craftedReq,
    statCheck: craftedReq,
    action: 'Craft a Prismatic Amulet from a magic amulet and perfect gems for 16 all resistances if your resistances are short.',
    note: 'It costs one +to Assassin skills compared with a Cunning amulet, but fixes all resistances.',
    derived: true,
    sources: [hell(104), hell(197)],
  },
  {
    level: 66,
    slot: 'ring',
    item: 'Cobalt Ring (crafted)',
    requirement: craftedReq,
    statCheck: craftedReq,
    action: 'Craft a Cobalt Ring from a magic ring, a thawing potion and a perfect sapphire for 23 to 30 cold resistance.',
    note: 'Keep coral and fire resistance rings for area swaps; the SC Hell run rotated rings depending on the area.',
    derived: true,
    sources: [hell(104), hell(197), hell(232)],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-anya-claws',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Anya',
    location: 'Act 5 Nightmare or Hell',
    difficulty: 'nightmare',
    what: 'Cunning Greater Talons or Greater Claws of Quickness for +Traps skills and Increased Attack Speed.',
    note: 'Greater Talons need 79 Strength and 79 Dexterity at level 37 and Greater Claws 76/76 at level 33; Anya sells them in Nightmare or Hell, and a Larzuk socket has a 50/50 shot at 2 sockets.',
    derived: true,
    sources: [endgame(), hell(5422)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-andariel',
    fromLevel: 61,
    toLevel: 70,
    name: 'Andariel',
    difficulty: 'hell',
    act: 1,
    target: 'Uniques, sets and jewelry.',
    why: 'The Hell run calls her a strong gear farm and she is a starter-friendly Hell boss stop.',
    starter: true,
    derived: true,
    sources: [endgame(), hell(4050)],
  },
  {
    id: 'late-hell-mephisto',
    fromLevel: 61,
    toLevel: 70,
    name: 'Mephisto',
    difficulty: 'hell',
    act: 3,
    target: 'Uniques, sets and jewelry with about 100% to 150% magic find.',
    why: 'He is an easy kill cheesed across the bridge and the main gear farm before you push Acts 4 and 5.',
    players: 'players 3 for Mephisto',
    starter: true,
    derived: true,
    sources: [endgame(), hell(4050), hell(4189)],
  },
  {
    id: 'late-hell-eldritch-pindle-tz',
    fromLevel: 70,
    toLevel: 75,
    name: 'Eldritch, Pindleskin and Terror Zones',
    difficulty: 'hell',
    act: 5,
    target: 'Experience, gold and gear.',
    why: 'Fast Hell experience and gold; the Forgotten Tower is a good Terror Zone for this build.',
    players: 'players 7',
    starter: true,
    derived: true,
    sources: [hell(5166), hell(7277), hell(7286), hell(7340)],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-charsi-imbue',
    level: 66,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Use the Nightmare or Hell Charsi imbue on boots, gloves or a helm, or save it for a higher level for a chance at resistances and life.',
    derived: true,
    sources: [normal(2741), nightmare(7695)],
  },
]

const notes: LevelNote[] = [
  {
    level: 66,
    title: 'Hell resistance fixes',
    text: 'Craft a Cobalt Ring for cold resistance and a Prismatic Amulet for 16 all resistances if you are short. Thawing and antidote potions add 50 cold or poison resistance for 30 seconds each.',
    sources: [hell(104), hell(197), hell(232)],
  },
  {
    level: 66,
    title: 'Stealth is weak by Hell',
    text: 'Stealth is still usable but is the weak slot in Hell, so look for Smoke, Skin of the Vipermagi or a rare armor with resistances and life.',
    sources: [hell(104), leveling(), endgame()],
  },
  {
    level: 67,
    title: 'Dolls and lightning immunes',
    text: 'Skip dolls and lightning-immune packs, or convert them with Mind Blast and finish them with Death Sentry corpse explosions. Keep players 1 in dangerous maps.',
    sources: [hell(232), hell(1506), hell(268)],
  },
  {
    level: 68,
    title: 'Players counts and map resets',
    text: 'Use players 8 in easy areas, players 3 on Mephisto and players 1 in dangerous maps and on bosses. Reset the map when Burning Souls spawn and your lightning resistance is low.',
    sources: [hell(268), hell(544), hell(4189), hell(5317)],
  },
  {
    level: 69,
    title: 'Diablo cage and teleport staff',
    text: 'Keep the teleport staff on hand for Diablo\'s cage and save and exit if you get trapped. Refill charges by repair or with an Ort rune and chipped gem in the cube.',
    sources: [hell(7208), hell(7238), rotwHell(5282)],
  },
  {
    level: 70,
    title: 'Anya in Hell',
    text: 'Rescue Anya in the Frozen River in Act 5 Hell and talk to her for another +10% to all resistances. Her shop is also where Maxroll buys Cunning claws in Nightmare or Hell.',
    sources: [hell(5422), endgame()],
  },
  {
    level: 71,
    title: 'Ancients reset rules',
    text: 'Reset the Ancients if Madawc or the others roll Lightning Enchanted, Magic Resistant or Spectral Hit. Repair the Lower Resist wand, use a pillar to block Madawc and watch Fire Enchanted death explosions.',
    sources: [hell(5746), hell(5904), hell(6357)],
  },
  {
    level: 73,
    title: 'Worldstone Keep and Baal',
    text: 'Reset Worldstone Keep if Souls are lightning immune and your lightning resistance is low. Wave 5 cannot be converted, only held back, and Baal\'s clone can be despawned by running far away or to town.',
    sources: [hell(5317), hell(6407), hell(6976), rotwHell(5808)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, gear paths, breakpoints and farming spots.',
    sources: [leveling(), endgame(), hell(7275)],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
