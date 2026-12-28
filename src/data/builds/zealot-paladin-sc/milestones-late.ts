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
    note: "MrLlamaSC starts Hell with Rhyme for Cannot Be Frozen and keeps a 30 all-res Paladin shield ready for four perfect diamonds or Spirit. Keep the shield with the best resistances. Level 55 is a derived Hell entry placement.",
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
    note: 'MrLlamaSC starts Hell at level 55 with his Holy Fire gear and wants a slightly better weapon before shifting to Fanaticism. Maxroll lists Oath and other mid options; Grief is the endgame target. Level 55 is a derived placement.',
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
    note: 'Endgame weapon target. MrLlamaSC calls Grief the best weapon and the endgame goal; Maxroll lists Grief Phase Blade first. Level 75 is the derived endgame transition point.',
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
    note: 'Endgame armor target. MrLlamaSC calls Fortitude best in slot for the Zealot; Maxroll lists Fortitude and Enigma among the top body armors. Level 75 is the derived endgame transition point.',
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
    why: 'MrLlamaSC farms Nightmare Mephisto late in Nightmare and before entering Hell.',
    derived: true,
    note: 'The 51-55 level range is a derived window before the Hell entry at 55.',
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
    why: "Maxroll's Hardcore notes recommend farming the Nightmare Secret Cow Level or Flayer Jungle for charms; MrLlamaSC also mentions farming the Nightmare Cow King.",
    derived: true,
    note: 'The 51-55 level range is a derived window before the Hell entry at 55.',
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
    why: 'Maxroll marks Hell Andariel as a starter-friendly farming stop for uniques, sets and jewelry.',
    starter: true,
    derived: true,
    note: 'The 55-75 level range is a derived Hell farming window.',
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
    why: 'MrLlamaSC calls Hell Mephisto nice farming and Maxroll lists Mephisto as a starter-friendly stop.',
    starter: true,
    derived: true,
    note: 'The 55-75 level range is a derived Hell farming window.',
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
    why: 'Maxroll lists Lower Kurast as a starter-friendly rune and base stop; MrLlamaSC shows the super chests and notes Lower Kurast for runes and bases.',
    starter: true,
    derived: true,
    note: 'The 55-75 level range is a derived Hell farming window.',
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
    why: 'Maxroll lists Chaos Sanctuary for all item types and leveling; MrLlamaSC clears Hell Chaos Sanctuary and Diablo around level 58.',
    derived: true,
    note: 'The 58-75 level range is a derived window starting near the playthrough Hell Diablo level.',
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
    why: 'Maxroll lists Worldstone Keep and the Baal waves as a maximum area level stop; MrLlamaSC starts Hell Act 5 and the Ancients at level 60.',
    derived: true,
    note: 'The 60-75 level range is a derived window starting at the Hell Ancients level.',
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
    action: 'MrLlamaSC waits until level 60 to start the Ancients in Hell.',
    sources: [hell(15856)],
  },
]

const notes: LevelNote[] = [
  {
    level: 55,
    title: 'Enter Hell at 55 after Nightmare farming',
    text: "MrLlamaSC enters Hell at level 55 after Nightmare farming and wants a better weapon before shifting fully to Fanaticism. Maxroll's Hardcore notes suggest 65+ for Hell and capped resistances; this softcore route follows the playthrough's level 55 entry. Maxroll's endgame guide assumes level 75 before transitioning to the endgame setup.",
    sources: [hell(20), hell(50), maxrollLeveling(), maxrollZealot()],
  },
  {
    level: 55,
    title: 'Respec timing difference',
    text: "MrLlamaSC's Hell playthrough stays on Holy Fire and does a late respec in the video, while this plan follows the Zealot guide respec at level 30 into Fanaticism, Zeal and Sacrifice.",
    sources: [hell(6927), guide(204)],
  },
  {
    level: 75,
    title: 'Level 75: move to the Endgame page',
    text: "Maxroll's Zeal Paladin endgame guide assumes level 75 before transitioning. At 75 this plan has 20 Zeal, 20 Fanaticism, 20 Sacrifice, 10 Holy Shield and one point in Smite, Charge, Cleansing, Vigor, Might, Blessed Aim, Concentration and Prayer. Continue Holy Shield to 20, then Defiance and/or Resist Lightning per Maxroll; MrLlamaSC's 2021 guide dumps leftover points into Resist Lightning and Resist Fire for passive maximum resistances. See the Endgame page for gear, charms, mercenary, breakpoints and farming.",
    sources: [maxrollZealot(), guide(72), guide(108), maxrollLeveling()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
