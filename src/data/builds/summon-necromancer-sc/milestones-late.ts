import type { BuildMilestones, GearMilestone, LevelNote, QuestReminder } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 57,
    slot: 'weapon-swap',
    item: 'Call to Arms',
    base: '5-socket Crystal Sword',
    runewordId: 'call-to-arms',
    runes: 'Amn + Ral + Mal + Ist + Ohm',
    sockets: 5,
    requirement: 'Crystal Sword 43 Str; 5 sockets; Call to Arms requires level 57',
    requiredStrength: 43,
    optional: true,
    action: 'Make Call to Arms in a 5-socket Crystal Sword and keep it on swap for Battle Orders and Battle Command.',
    note: 'Battle Orders boosts life and mana for you and your army; swap back to Spirit after shouting.',
    sources: [guide(550), guide(555), summoner(), d2data()],
  },
  {
    level: 59,
    slot: 'merc-armor',
    item: 'Fortitude',
    base: '4-socket Dusk Shroud',
    runewordId: 'fortitude',
    runes: 'El + Sol + Dol + Lo',
    sockets: 4,
    requirement: 'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; Fortitude requires level 59',
    requiredStrength: 77,
    statCheck: 'Mercenary item: the Dusk Shroud base needs 77 Strength on the mercenary, and Fortitude runes require level 59.',
    action: 'Make Fortitude in a 4-socket Dusk Shroud or Archon Plate for your mercenary.',
    note: 'Fortitude gives the mercenary 300% enhanced damage, life and resistances.',
    sources: [guide(986), guide(992), summoner(), d2data()],
  },
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    base: 'Shako',
    requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    requiredStrength: 50,
    action: 'Equip Harlequin Crest in a Shako once you are level 62.',
    note: '+2 all skills, 10% life and mana, 50% magic find and damage reduction make it a strong all-round helm.',
    sources: [summoner(), d2data()],
  },
  {
    level: 63,
    slot: 'weapon',
    item: 'Beast',
    base: '5-socket Double Axe',
    runes: 'Ber + Tir + Um + Mal + Lum',
    sockets: 5,
    requirement: 'Double Axe 43 Str or Berserker Axe 138 Str / 59 Dex / level 64; 5 sockets; Beast requires level 63',
    requiredStrength: 43,
    statCheck: 'Double Axe needs 43 Strength and fits your planned stats; Berserker Axe needs 138 Strength and 59 Dexterity at level 64.',
    action: 'Make Beast in a 5-socket Double Axe, or a Berserker Axe if you have the stats.',
    note: 'Beast gives level 9 Fanaticism to your whole army and is the best damage variant weapon.',
    sources: [guide(522), guide(528), summoner(), d2data()],
  },
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: '3-socket Mage Plate',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    sockets: 3,
    requirement: 'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Enigma requires level 65',
    requiredStrength: 55,
    action: 'Make Enigma in a 3-socket Mage Plate, Dusk Shroud or Archon Plate once the runes are ready.',
    note: 'Enigma gives +2 skills and Teleport, which moves the whole army, adds Strength and magic find.',
    sources: [guide(531), guide(533), summoner(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Sunder and unique charms',
    base: 'Charm',
    requirement: 'Bone Break and Flame Rift require level 75; Hellfire Torch requires level 75; Annihilus level 70; Gheed\'s Fortune level 62',
    statCheck: 'Charms have no Strength or Dexterity requirement.',
    action: 'Carry Bone Break, Flame Rift, Hellfire Torch, Annihilus and Gheed\'s Fortune as you find them.',
    note: 'Bone Break sunders physical immunes and Flame Rift sunders fire immunes for Corpse Explosion; Maxroll pairs Bone Break with Harlequin Crest.',
    sources: [summoner(), d2data()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-akara-respec',
    level: 75,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: 'Use Akara\'s free respec at level 75 to switch into the final summoner tree and stat target.',
    derived: true,
    sources: [leveling(), summoner(), d2data()],
  },
]

const notes: LevelNote[] = [
  {
    level: 60,
    title: 'Hell resistances',
    text: 'Fire, cold and lightning at 75 before Hell; the cheap fix is Ancient\'s Pledge on a Kite Shield if a Spirit head is not available.',
    sources: [leveling(), hell(636), hell(651)],
  },
  {
    level: 65,
    title: 'Mercenary damage',
    text: 'Might from an Act 2 Nightmare Offensive mercenary plus Hustle level 1 Fanaticism stacks with Amplify Damage for the whole army.',
    sources: [guide(907), guide(936), hell(90), hell(1090), hell(1298)],
  },
  {
    level: 70,
    title: 'Minimum gear to farm',
    text: 'Maxroll Starter setup: about +4 to all skills total, 75% FCR, Ancient\'s Pledge, resistance charms, teleport staff on swap, and Insight plus Treachery and Tal Rasha\'s Horadric Crest on the mercenary.',
    sources: [summoner()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points spent, including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, gear paths, breakpoints and farming spots.',
    derived: true,
    sources: [leveling(), summoner()],
  },
]

export const LATE_MILESTONES: BuildMilestones = {
  gear,
  shops: [],
  farms: [],
  quests,
  notes,
}
