import type { BuildMilestones, GearMilestone, LevelNote, QuestReminder } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const normal = (at: number) => src(SOURCE.mlNormal, at)
const nm = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const summoner = () => src(SOURCE.mrSummoner)
const d2runesA = () => src(SOURCE.d2runesHustleA)
const d2runesW = () => src(SOURCE.d2runesHustleW)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 35,
    slot: 'weapon',
    item: 'White',
    base: 'Bone Wand',
    runes: 'Dol + Io',
    sockets: 2,
    requirement: 'Bone Wand 0 Str / level 0; 0 or 2 sockets; White requires level 35',
    requiredStrength: 0,
    optional: true,
    action: 'Make White in a Bone Wand base with +Skeletal Mage or +Skeleton Mastery once Dol and Io are ready.',
    note: '+3 Poison and Bone skills, +4 Skeleton Mastery, +3 Corpse Explosion and +2 Bone Spear. It beats Spirit for mage damage only with a good +skill base.',
    sources: [normal(hms(2, 37, 24)), normal(hms(3, 17, 37)), d2data()],
  },
  {
    level: 35,
    slot: 'merc-helm',
    item: 'Bulwark',
    base: '3-socket helm',
    runewordId: 'bulwark',
    runes: 'Shael + Io + Sol',
    sockets: 3,
    requirement: 'Cap 0 Str, Mask 23 Str, Crown 55 Str or Death Mask 55 Str / level 25; 3 sockets; Bulwark requires level 35',
    statCheck: 'Mercenary item: the helm base Strength applies to the mercenary, and Bulwark runes require level 35.',
    action: 'Make Bulwark in a 3-socket helm for your mercenary once Shael, Io and Sol are ready.',
    note: 'Life steal, damage reduction and replenish life keep the mercenary alive; Cure is the cleansing alternative.',
    sources: [nm(ms(47, 29)), d2data()],
  },
  {
    level: 37,
    slot: 'offhand',
    item: 'Splendor',
    base: '2-socket necromancer head',
    runes: 'Eth + Lum',
    sockets: 2,
    requirement: 'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str); 2 sockets; Splendor requires level 37',
    requiredStrength: 12,
    optional: true,
    action: 'Make Splendor in a 2-socket necromancer head once you have Eth and Lum.',
    note: '+1 all skills, 10% faster cast rate, 20% faster block rate and 20% magic find on a cheap head.',
    sources: [nm(hms(1, 26, 44)), d2data()],
  },
  {
    level: 39,
    slot: 'merc-armor',
    item: 'Hustle',
    base: '3-socket body armor',
    runewordId: 'hustle',
    runes: 'Shael + Ko + Eld',
    sockets: 3,
    requirement: 'Breast Plate 30 Str, Light Plate 41 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Hustle requires level 39',
    statCheck: 'Mercenary item: the body armor base Strength applies to the mercenary, and Hustle runes require level 39.',
    optional: true,
    action: 'Make Hustle in a 3-socket body armor for your mercenary once Shael, Ko and Eld are ready.',
    note: 'Armor gives 65 faster run/walk, 40 increased attack speed and +10 all resistances. The weapon version gives level 1 Fanaticism, but it only adds about 6% to mages.',
    sources: [d2runesA(), d2runesW(), nm(ms(23, 18)), nm(ms(24, 4)), nm(ms(49, 4))],
  },
  {
    level: 42,
    slot: 'offhand',
    item: 'Homunculus',
    base: 'Heirophant Trophy',
    requirement: 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42; 2 sockets max',
    requiredStrength: 58,
    action: 'Equip Homunculus in a Heirophant Trophy when you reach 58 Strength; move points from Vitality if it drops early.',
    note: '+2 necromancer skills, +2 curses tab, 40 all resistances, 33% block, 30% faster block, 5 mana per kill and 20 Energy.',
    sources: [summoner(), d2data()],
  },
  {
    level: 43,
    slot: 'merc-armor',
    item: 'Treachery',
    base: '3-socket body armor',
    runewordId: 'treachery',
    runes: 'Shael + Thul + Lem',
    sockets: 3,
    requirement: 'Breast Plate 30 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Treachery requires level 43',
    statCheck: 'Mercenary item: the body armor base Strength applies to the mercenary, and Treachery runes require level 43.',
    action: 'Make Treachery in a 3-socket body armor for your mercenary once Shael, Thul and Lem are ready.',
    note: 'Fade gives the mercenary resistances and damage reduction, and 45 increased attack speed keeps Insight swings fast.',
    sources: [summoner(), d2data()],
  },
  {
    level: 47,
    slot: 'body',
    item: 'Bone',
    base: '3-socket body armor',
    runes: 'Sol + Um + Um',
    sockets: 3,
    requirement: 'Breast Plate 30 Str, Light Plate 41 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Bone requires level 47',
    optional: true,
    action: 'Make Bone in a 3-socket body armor once you have both Um runes.',
    note: '+2 Necromancer skills and 100-150 mana; the budget +2 body he chased with two Um runes from the Forge.',
    sources: [nm(hms(3, 23, 42)), nm(hms(3, 23, 55)), d2data()],
  },
  {
    level: 54,
    slot: 'offhand',
    item: 'Spirit Monarch',
    base: '4-socket Monarch',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    requirement: 'Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25',
    requiredStrength: 156,
    optional: true,
    action: 'Make Spirit in a 4-socket Monarch only if you commit 141 Strength points to reach 156 Strength.',
    note: 'Biggest +skills offhand at +2 skills with 25-35 FCR and 55 FHR, but it costs 141 Strength points that otherwise go into Vitality.',
    sources: [summoner(), d2data()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-anya',
    level: 33,
    name: 'Anya rescue',
    act: 5,
    reward: '+10 all resistances and Pindleskin portal access.',
    action: 'Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10 all resistances before Nightmare.',
    derived: true,
    sources: [hell(hms(4, 11, 41)), hell(hms(4, 12, 37))],
  },
]

const notes: LevelNote[] = [
  {
    level: 35,
    title: 'Mercenary is mandatory',
    text: 'You need a mercenary to get the first corpse in any game session because neither you nor the golem makes one.',
    sources: [hell(hms(4, 22, 19)), hell(ms(0, 39))],
  },
  {
    level: 40,
    title: 'Bosses smash summons',
    text: 'Act bosses deal +300-400% damage to summons, so expect the pack to die and re-summon before every boss pull.',
    sources: [hell(hms(4, 3, 34))],
  },
  {
    level: 45,
    title: 'Damage cap',
    text: 'Raise Skeleton 1, Skeleton Mastery 20 and Raise Skeletal Mage 20 max both mage damage skills; after the mid 40s only gear, Lower Resist and Infinity add damage.',
    sources: [hell(hms(4, 26, 10)), nm(ms(44, 15))],
  },
  {
    level: 50,
    title: 'Baal slow-lock',
    text: 'Decrepify plus Clay Golem slow-locks Baal so only mana burn resolves, and it still works in Hell.',
    sources: [nm(hms(4, 22, 27)), nm(hms(4, 24, 59))],
  },
  {
    level: 54,
    title: 'Spirit Monarch trade-off',
    text: 'A Spirit Monarch needs 156 Strength, so it turns 141 stat points into +2 skills and leaves less Vitality than a 58 Strength Homunculus.',
    sources: [summoner(), d2data()],
  },
]

export const MID_MILESTONES: BuildMilestones = {
  gear,
  shops: [],
  farms: [],
  quests,
  notes,
}
