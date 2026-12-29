import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSentry)
const normal = (at: number) => src(SOURCE.rotwNormal, at)
const nightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const hell = (at: number) => src(SOURCE.rotwHell, at)

const gear: GearMilestone[] = [
  {
    level: 66,
    slot: 'amulet',
    item: 'Prismatic Amulet (crafted)',
    requirement: 'Crafted item: no Strength or Dexterity requirement.',
    statCheck: 'Crafted item: no Strength or Dexterity requirement.',
    action: 'Craft a Prismatic Amulet from a magic amulet and perfect gems for 16 all resistances if your resistances are short.',
    note: 'It costs one +to Assassin skills compared with a Cunning amulet, but fixes all resistances.',
    derived: true,
    sources: [hell(46), hell(3391)],
  },
  {
    level: 66,
    slot: 'ring',
    item: 'Cobalt Ring (crafted)',
    requirement: 'Crafted item: no Strength or Dexterity requirement.',
    statCheck: 'Crafted item: no Strength or Dexterity requirement.',
    action: 'Craft a Cobalt Ring from a magic ring, a thawing potion and a perfect sapphire for 23 to 30 cold resistance.',
    note: 'Keep coral and fire resist rings for area swaps; the Hell run rotated three rings depending on the area.',
    derived: true,
    sources: [hell(46), hell(57), hell(3723)],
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
    note: 'Greater Talons need 79 Strength and 79 Dexterity at level 37 and Greater Claws 76/76 at level 33; a Larzuk socket has a 50/50 shot at 2 sockets.',
    derived: true,
    sources: [endgame()],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-andariel',
    fromLevel: 65,
    toLevel: 75,
    name: 'Andariel',
    difficulty: 'hell',
    act: 1,
    target: 'Uniques, sets and jewelry.',
    why: 'The Hell run calls her a fantastic farm and she is a starter-friendly Hell boss stop.',
    starter: true,
    derived: true,
    sources: [endgame(), hell(826)],
  },
  {
    id: 'late-hell-arcane',
    fromLevel: 65,
    toLevel: 72,
    name: 'Arcane Sanctuary',
    difficulty: 'hell',
    act: 2,
    target: 'Runes, charms and Specters or super chests.',
    why: 'It has no natural lightning immunes and lines monsters up for Lightning Sentry, which makes it a strong Hell stop.',
    starter: true,
    derived: true,
    sources: [endgame(), hell(1502), hell(1380)],
  },
  {
    id: 'late-hell-mephisto',
    fromLevel: 67,
    toLevel: 75,
    name: 'Mephisto',
    difficulty: 'hell',
    act: 3,
    target: 'Uniques, sets and jewelry with about 100% to 150% magic find.',
    why: 'He is an easy kill for this build and the main gear farm before you push Acts 4 and 5.',
    starter: true,
    derived: true,
    sources: [endgame(), hell(3185), hell(3235)],
  },
  {
    id: 'late-hell-eldritch',
    fromLevel: 68,
    toLevel: 75,
    name: 'Eldritch the Rectifier',
    difficulty: 'hell',
    act: 5,
    target: 'Gearing, gold and experience.',
    why: 'A strong Hell farm that gave the Hardcore run 3 to 4 levels in about 10 minutes.',
    starter: true,
    derived: true,
    sources: [endgame(), hell(4657), hell(4773)],
  },
  {
    id: 'late-hell-key-droppers',
    fromLevel: 70,
    toLevel: 75,
    name: 'Key droppers (Countess, Summoner, Nihlathak)',
    difficulty: 'hell',
    act: 1,
    target: 'Keys of Terror, Hate and Destruction.',
    why: 'The Hell run notes the character can kill all three key droppers for Uber key farming.',
    starter: true,
    derived: true,
    sources: [hell(1738), endgame()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-charsi-imbue',
    level: 66,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Turn in Charsi\'s imbue on gloves, boots or a helm, or a circlet if you have one, for a chance at resistances and life.',
    derived: true,
    sources: [hell(954)],
  },
]

const notes: LevelNote[] = [
  {
    level: 66,
    title: 'Hell resistance fixes',
    text: 'Craft a Cobalt Ring for cold resistance and a Prismatic Amulet for 16 all resistances if you are short. Thawing and antidote potions add 50 cold or poison resistance for 30 seconds each, and the Hell run rotated three rings by area.',
    sources: [hell(46), hell(92), hell(3391), hell(3723)],
  },
  {
    level: 66,
    title: 'Stealth is weak by Hell',
    text: 'Stealth is still usable but is the weak slot in Hell, so look for Smoke or a rare armor with resistances and life. Maxroll lists Smoke, Skin of the Vipermagi and Enigma as the upgrade path.',
    sources: [hell(3467), hell(3536), hell(6790), endgame()],
  },
  {
    level: 67,
    title: 'Dolls and Mind Blast safety',
    text: 'Undead Stygian Dolls with Amplify Damage popped by your own fire trails are the classic way to die on this character, so back off and let the mercenary tank. Mind Blast is the safety core and Cloak of Shadows lets you walk past packs.',
    sources: [nightmare(5735), hell(6764), hell(3660)],
  },
  {
    level: 68,
    title: 'Players counts and map resets',
    text: 'Use players 8 in easy areas such as Dark Wood and players 1 on bosses and dangerous climbs. Reset the map when Burning Souls spawn and your lightning resistance is low.',
    sources: [hell(321), hell(3482), normal(83)],
  },
  {
    level: 69,
    title: 'Diablo cage and teleport staff',
    text: 'Keep the teleport staff on hand for Diablo\'s cage and save and exit if you get trapped. Refill charges by repair or with an Ort rune and chipped gem in the cube.',
    sources: [hell(4157), hell(4437), hell(6914)],
  },
  {
    level: 70,
    title: 'Anya in Hell',
    text: 'Rescue Anya in the Frozen River in Act 5 Hell and talk to her for another +10% to all resistances. Her shop is also where Maxroll buys Cunning claws in Nightmare or Hell.',
    sources: [hell(4842), endgame()],
  },
  {
    level: 71,
    title: 'Ancients reset rules',
    text: 'Reset the Ancients if Talic or Korlic is lightning immune, Madawc has Lightning Enchanted with Magic Resistant, or they roll Fanaticism or Might; Cursed is a judgement call. Repair the Lower Resist wand, use a pillar to block Madawc and watch Fire Enchanted death explosions.',
    sources: [hell(5301), hell(5442), hell(5772)],
  },
  {
    level: 73,
    title: 'Worldstone Keep and Baal',
    text: 'Reset Worldstone Keep if Souls are lightning immune and your lightning resistance is low. Wave 5 cannot be converted, only held back, and Baal\'s clone can be despawned by running far away or to town.',
    sources: [hell(5808), hell(6316), hell(6568)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and the four Normal quest points placed. The Endgame page covers the 8 Nightmare and Hell quest points, final skill targets, gear paths, breakpoints and farming spots.',
    sources: [leveling(), endgame(), hell(6783)],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
