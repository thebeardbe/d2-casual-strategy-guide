import type { BuildMilestones, GearMilestone, ShopWindow, FarmStop, QuestReminder, LevelNote } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'

const maxrollLeveling = () => src(SOURCE.maxrollLeveling)
const maxrollZealot = () => src(SOURCE.maxrollZealot)
const hell = (at: number) => src(SOURCE.hell, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const guide = (at: number) => src(SOURCE.zealotGuide, at)

const gear: GearMilestone[] = [
  {
    level: 55,
    slot: 'offhand',
    item: 'Rhyme (or Spirit Paladin shield)',
    base: '2-socket or 4-socket Paladin shield',
    runewordId: 'rhyme',
    ...baseRequirement('2-socket or 4-socket Paladin shield'),
    derived: true,
    note: 'Start Hell with Rhyme for Cannot Be Frozen, or use Spirit. Keep the best-resistance Paladin shield, and hold a 30 all-res shield for four perfect diamonds or Spirit.',
    sources: [hell(70), hell(93), maxrollZealot()],
  },
  {
    level: 55,
    slot: 'weapon',
    item: 'Oath or a better weapon',
    base: 'melee weapon',
    runewordId: 'oath',
    ...baseRequirement('melee weapon'),
    derived: true,
    note: 'Oath or a better melee weapon for a Hell-ready damage upgrade. Grief is the endgame target.',
    sources: [hell(20), hell(50), hell(10013), nightmare(821), maxrollZealot()],
  },
  {
    level: 75,
    slot: 'weapon',
    item: 'Grief',
    base: 'Phase Blade',
    runewordId: 'grief',
    ...baseRequirement('Phase Blade'),
    derived: true,
    note: 'Endgame weapon target and the best weapon for the Zealot, for its top damage.',
    sources: [guide(495), nightmare(821), hell(10728), maxrollZealot()],
  },
  {
    level: 75,
    slot: 'body',
    item: 'Fortitude',
    base: 'body armor',
    runewordId: 'fortitude',
    sockets: 4,
    ...baseRequirement('body armor', 4),
    derived: true,
    note: 'Endgame armor target and best in slot for the Zealot, with 300% enhanced damage.',
    sources: [guide(570), maxrollZealot()],
  },
]

const shops: ShopWindow[] = []

const farms: FarmStop[] = [
  {
    id: 'late-nightmare-mephisto',
    fromLevel: 51,
    toLevel: 55,
    name: 'Mephisto',
    difficulty: 'nightmare',
    act: 3,
    target: 'Uniques, sets, jewelry and gear upgrades before Hell.',
    why: 'Good late Nightmare stop for upgrades before Hell.',
    derived: true,
    sources: [nightmare(8203), hell(20), maxrollZealot()],
  },
  {
    id: 'late-nightmare-cows',
    fromLevel: 51,
    toLevel: 55,
    name: 'The Secret Cow Level',
    difficulty: 'nightmare',
    act: 1,
    target: 'Charms, runeword bases and runes.',
    why: 'Good for charms before Hell; the Nightmare Cow King is also worth farming.',
    derived: true,
    sources: [maxrollLeveling(), hell(6300)],
  },
  {
    id: 'late-hell-andariel',
    fromLevel: 55,
    toLevel: 75,
    name: 'Andariel',
    difficulty: 'hell',
    act: 1,
    target: 'Uniques, sets and jewelry.',
    why: 'Starter-friendly Hell stop for uniques, sets and jewelry.',
    starter: true,
    derived: true,
    sources: [maxrollZealot()],
  },
  {
    id: 'late-hell-mephisto',
    fromLevel: 55,
    toLevel: 75,
    name: 'Mephisto',
    difficulty: 'hell',
    act: 3,
    target: 'Uniques and sets.',
    why: 'Nice Hell farming stop and starter-friendly.',
    starter: true,
    derived: true,
    sources: [hell(11490), maxrollZealot()],
  },
  {
    id: 'late-hell-lower-kurast',
    fromLevel: 55,
    toLevel: 75,
    name: 'Lower Kurast',
    difficulty: 'hell',
    act: 3,
    target: 'Runes, runeword bases, charms, gems, jewels and jewelry from the super chests.',
    why: 'Starter-friendly rune and base stop.',
    starter: true,
    derived: true,
    sources: [maxrollZealot(), hell(10737), nightmare(7231)],
  },
  {
    id: 'late-hell-chaos-sanctuary',
    fromLevel: 58,
    toLevel: 75,
    name: 'Chaos Sanctuary and Diablo',
    difficulty: 'hell',
    act: 4,
    target: 'All item types, maximum area level and experience.',
    why: 'Max area level stop, and jumping elite packs suits the Zealer.',
    derived: true,
    sources: [hell(12465), hell(14052), maxrollZealot()],
  },
  {
    id: 'late-hell-worldstone',
    fromLevel: 60,
    toLevel: 75,
    name: 'Worldstone Keep, Throne of Destruction and Baal',
    difficulty: 'hell',
    act: 5,
    target: 'All item types, maximum area level, experience, uniques and sets.',
    why: 'Max area level stop for items and leveling.',
    derived: true,
    sources: [hell(18520), hell(15856), maxrollZealot()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-ancients',
    level: 60,
    name: 'Ancients (Act 5)',
    act: 5,
    reward: 'Quest completion; no skill point.',
    action: 'Wait until level 60 to start the Ancients in Hell.',
    sources: [hell(15856)],
  },
]

const notes: LevelNote[] = [
  {
    level: 55,
    title: 'Enter Hell at 55 after Nightmare farming',
    text: 'Enter Hell at 55 after Nightmare farming with a better weapon. Maxroll Hardcore suggests 65+ and capped resistances; this softcore route follows the playthrough at 55.',
    sources: [hell(20), hell(50), maxrollLeveling(), maxrollZealot()],
  },
  {
    level: 55,
    title: 'Respec timing difference',
    text: 'The Hell playthrough stays on Holy Fire and respecs late in the video. This plan follows the Zealot guide respec at 30 into Fanaticism, Zeal and Sacrifice.',
    sources: [hell(6927), guide(204)],
  },
  {
    level: 75,
    title: 'Level 75: move to the Endgame page',
    text: 'Maxroll assumes level 75 before switching to the endgame setup. Follow the Endgame page for the rest of the skill plan, gear, charms, mercenary, breakpoints and farming.',
    sources: [maxrollZealot(), guide(72), guide(108), maxrollLeveling()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
