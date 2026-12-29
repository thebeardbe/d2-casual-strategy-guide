import type { BuildMilestones, GearMilestone, LevelNote } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const bone = () => src(SOURCE.mrBone)
const planner = () => src(SOURCE.mrPlanner)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    base: 'Shako',
    requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    requiredStrength: 50,
    action: 'Equip Harlequin Crest once you are level 62.',
    note: 'Harlequin Crest gives +2 all skills, +2 all attributes, 10% life and mana, damage reduction and 50 magic find. Planned Strength is 47, so move 3 points from Vitality or get Strength on gear.',
    sources: [guide(ms(9, 16)), bone(), d2data()],
  },
  {
    level: 64,
    slot: 'weapon',
    item: 'White in an Unearthed Wand',
    base: 'Unearthed Wand',
    runes: 'Dol + Io',
    sockets: 2,
    requirement: 'Unearthed Wand 25 Str / level 64; 2 sockets; Dol + Io; White requires level 35',
    requiredStrength: 25,
    optional: true,
    action: 'Re-roll White in a 2-socket Unearthed Wand with +3 Bone Spear once you reach level 64.',
    note: 'Unearthed Wand is the endgame White base and the planner rolls it with +3 Bone Spear staffmods.',
    sources: [bone(), planner(), d2data()],
  },
  {
    level: 64,
    slot: 'boots',
    item: 'Sandstorm Trek',
    base: 'Scarabshell Boots',
    requirement: 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64',
    requiredStrength: 91,
    optional: true,
    action: 'Equip Sandstorm Trek once you reach 91 Strength.',
    note: 'Sandstorm Trek gives Strength, Vitality, poison resistance and FHR. The 91 Strength cost needs 44 points moved from Vitality unless gear supplies Strength.',
    sources: [bone(), d2data()],
  },
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: '3-socket Mage Plate',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    sockets: 3,
    requirement: 'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Jah + Ith + Ber; Enigma requires level 65',
    requiredStrength: 55,
    action: 'Make Enigma in a 3-socket Mage Plate, Dusk Shroud or Archon Plate once the runes are ready.',
    note: 'Enigma gives +2 all skills, Teleport, Strength per level and magic find, and it solves Bone Prison self-traps.',
    sources: [bone(), guide(ms(9, 19)), planner(), d2data()],
  },
  {
    level: 66,
    slot: 'boots',
    item: 'Marrowwalk',
    base: 'Boneweave Boots',
    requirement: 'Boneweave Boots 118 Str / level 54; Marrowwalk requires level 66',
    requiredStrength: 118,
    optional: true,
    action: 'Equip Marrowwalk only if you have 118 Strength to spare.',
    note: 'Marrowwalk gives Strength, Vitality and Bone Prison charges on a heavy 118 Strength boot.',
    sources: [bone(), d2data()],
  },
  {
    level: 67,
    slot: 'amulet',
    item: "Mara's Kaleidoscope",
    base: 'Amulet',
    requirement: 'Amulet: no Strength or Dexterity requirement; Mara\'s Kaleidoscope requires level 67',
    requiredStrength: 0,
    requiredDexterity: 0,
    action: 'Equip Mara\'s Kaleidoscope once you are level 67.',
    note: 'Mara\'s Kaleidoscope gives +2 all skills and 20 to 30 all resistances.',
    sources: [guide(ms(9, 16)), bone(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: "Gheed's Fortune, Hellfire Torch, Annihilus and Bone Break",
    base: 'Charm',
    requirement: 'Charms: no Strength or Dexterity requirement; Gheed\'s Fortune requires level 62, Annihilus level 70 and Hellfire Torch and Bone Break level 75',
    requiredStrength: 0,
    requiredDexterity: 0,
    statCheck: 'Charms have no Strength or Dexterity requirement; the listed unique charms require character levels 62 to 75.',
    action: 'Carry Gheed\'s Fortune, Hellfire Torch, Annihilus and Bone Break as you find them.',
    note: 'Bone Break removes physical immunes and raises the physical half of Corpse Explosion.',
    sources: [bone(), d2data()],
  },
]

const notes: LevelNote[] = [
  {
    level: 56,
    title: 'Do not enter Hell at 56',
    text: 'Level to 60 or higher before Hell. The playthrough entered Hell at 56 and said plainly not to make that mistake.',
    sources: [hell(ms(0, 14))],
  },
  {
    level: 60,
    title: 'Bone Prison aggros from off-screen',
    text: 'Bone Prison pulls monsters in from off-screen, which is dangerous against Gloams.',
    sources: [bone()],
  },
  {
    level: 65,
    title: 'Healing the mercenary',
    text: 'Drag a Healing Potion onto the portrait or press Shift plus 1, 2, 3 or 4. Revive cost caps at 50,000 gold.',
    sources: [bone()],
  },
  {
    level: 70,
    title: 'What to upgrade toward',
    text: 'Aim for Skin of the Vipermagi, The Stone of Jordan, Arachnid Mesh, Natalya\'s Soul or Aldur\'s Advance and more +skills.',
    sources: [hell(hms(2, 6, 31))],
  },
  {
    level: 75,
    title: 'The build wants levels',
    text: 'There are so many places for your skill points to go that extra levels do a lot for this character.',
    sources: [hell(hms(2, 8, 12))],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The level plan ends at 75 with 78 skill points and 375 stat points spent, including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, gear paths, breakpoints and farming spots.',
    derived: true,
    sources: [leveling(), bone(), d2data()],
  },
]

export const LATE_MILESTONES: BuildMilestones = {
  gear,
  shops: [],
  farms: [],
  quests: [],
  notes,
}
