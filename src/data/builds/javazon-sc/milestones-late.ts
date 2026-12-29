import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 54,
    slot: 'offhand',
    item: 'Spirit',
    base: '4-socket Monarch',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    requirement: 'Monarch 156 Str / level 54; Spirit requires level 25',
    requiredStrength: 156,
    optional: true,
    action: 'Make Spirit in a 4-socket Monarch when you can reach 156 Strength.',
    note: '+2 skills, FCR, mana and resistances are best-in-slot later, but 156 Strength costs a lot of Vitality, so stay on Rhyme or Ancient\'s Pledge until you commit.',
    sources: [endgame(), leveling(), d2data()],
  },
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest (Shako)',
    base: 'Shako',
    requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62',
    requiredStrength: 50,
    action: 'Equip Harlequin Crest and socket it with a jewel or a perfect topaz.',
    note: '+2 all skills, life, mana and magic find on one helm; it needs 50 Strength, 3 over the level 38 respec baseline.',
    sources: [hell(7069), endgame(), d2data()],
  },
  {
    level: 63,
    slot: 'body',
    item: 'Chains of Honor',
    base: '4-socket Dusk Shroud',
    runewordId: 'chains-of-honor',
    runes: 'Dol + Um + Ber + Ist',
    sockets: 4,
    requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
    requiredStrength: 77,
    action: 'Make Chains of Honor in a 4-socket Dusk Shroud when the runes are ready.',
    note: '+2 all skills, 65 all resistances, damage reduction and life steal; MrLlamaSC calls it the best-in-slot armor.',
    sources: [guide(629), endgame(), d2data()],
  },
  {
    level: 63,
    slot: 'merc-weapon',
    item: 'Infinity',
    base: '4-socket Giant Thresher',
    runewordId: 'infinity',
    runes: 'Ber + Mal + Ber + Ist',
    sockets: 4,
    requirement: 'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63',
    requiredStrength: 188,
    requiredDexterity: 140,
    statCheck: 'Mercenary item: the Giant Thresher base needs 188 Strength and 140 Dexterity on the mercenary, and the item requires level 66.',
    action: 'Make Infinity in a 4-socket Giant Thresher for your mercenary.',
    note: 'Conviction aura and -85% enemy lightning resistance break most lightning immunities; Maxroll calls it the main reason lightning immunes die.',
    sources: [endgame(), guide(1478), d2data()],
  },
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: '3-socket Dusk Shroud',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    sockets: 3,
    requirement: 'Dusk Shroud 77 Str / level 49; Enigma requires level 65',
    requiredStrength: 77,
    optional: true,
    action: 'Make Enigma in a 3-socket Dusk Shroud for Teleport.',
    note: 'Teleport for a character with the worst cast frames, plus Strength and skills; use it for travel and farming.',
    sources: [endgame(), guide(493), d2data()],
  },
  {
    level: 69,
    slot: 'weapon',
    item: 'Thunderstroke',
    base: 'Matriarchal Javelin',
    requirement: 'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69',
    requiredStrength: 107,
    requiredDexterity: 151,
    action: 'Equip Thunderstroke when you reach 107 Strength and 151 Dexterity.',
    note: '-x% enemy lightning resistance helps against lightning immunes and bosses, but it costs much more Strength and Dexterity than Titan\'s Revenge.',
    sources: [endgame(), normal(793), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-anya-gloves-javelins',
    fromLevel: 66,
    toLevel: 75,
    npc: 'Anya',
    location: 'Act 5, Nightmare or Hell',
    difficulty: 'hell',
    what: '2/20 or 3/20 gloves and +Javelin and Spear javelins.',
    note: 'Shop back and forth through the portal in Nightmare or Hell; 3/20 gloves average hours.',
    sources: [nightmare(7688), hell(178)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-countess',
    fromLevel: 65,
    toLevel: 75,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'hell',
    act: 1,
    target: 'Runes and Key of Terror.',
    why: 'A starter-friendly rune stop for runeword goals.',
    starter: true,
    derived: true,
    sources: [endgame()],
  },
  {
    id: 'late-hell-pit',
    fromLevel: 66,
    toLevel: 75,
    name: 'The Pit',
    difficulty: 'hell',
    act: 1,
    target: 'All item types, maximum area level and experience.',
    why: 'Dense low-life monsters are ideal for Lightning Fury, and Slow Missiles helps against Dark Archers.',
    players: 'single player /players7, online 3-8',
    starter: true,
    derived: true,
    sources: [endgame(), guide(1744)],
  },
  {
    id: 'late-hell-arcane',
    fromLevel: 66,
    toLevel: 75,
    name: 'Arcane Sanctuary',
    difficulty: 'hell',
    act: 2,
    target: 'Runes, charms, gems, jewellery and Key of Hate.',
    why: 'It has no natural lightning immunes, and the Specters and super chests make it a strong stop.',
    players: 'single player /players7, online 5-8',
    starter: true,
    derived: true,
    sources: [endgame()],
  },
  {
    id: 'late-hell-cows',
    fromLevel: 66,
    toLevel: 75,
    name: 'The Secret Cow Level',
    difficulty: 'hell',
    act: 5,
    target: 'Runes, bases, charms, gems and jewels.',
    why: 'The signature farm for this build because the packs are dense and Lightning Fury clears them fast.',
    players: 'starter /players3, optimum single player /players5-7',
    starter: true,
    derived: true,
    sources: [endgame()],
  },
  {
    id: 'late-hell-chaos',
    fromLevel: 69,
    toLevel: 75,
    name: 'Chaos Sanctuary',
    difficulty: 'hell',
    act: 4,
    target: 'All item types, maximum area level and Diablo.',
    why: 'Strong monster density, but it needs better gear, Infinity or Crack of the Heavens.',
    derived: true,
    sources: [endgame()],
  },
  {
    id: 'late-hell-worldstone',
    fromLevel: 71,
    toLevel: 75,
    name: 'Worldstone Keep, Throne of Destruction and Baal',
    difficulty: 'hell',
    act: 5,
    target: 'All item types, maximum area level and experience.',
    why: 'Maxroll calls the build an unrivaled Baal killer once geared, though it is not a starter farm.',
    players: 'single player /players3-8, online 3-8',
    derived: true,
    sources: [endgame()],
  },
]

const quests: QuestReminder[] = []

const notes: LevelNote[] = [
  {
    level: 66,
    title: 'Enter Hell with capped resistances',
    text: 'The Hell playthrough finishes Nightmare at 66 and enters Hell with cold, fire and lightning resistances at 75%; check the character screen after entering Hell.',
    sources: [hell(112), leveling(), rotwHell(27)],
  },
  {
    level: 69,
    title: 'Thunderstroke opens at 69',
    text: 'Thunderstroke is usable at 69 and adds -x% enemy lightning resistance for lightning immunes and bosses, but it needs 107 Strength and 151 Dexterity.',
    sources: [d2data(), endgame(), normal(793)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points allocated, including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final targets, gear, breakpoints and farming spots.',
    sources: [leveling(), endgame(), normal(6618), d2data()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
