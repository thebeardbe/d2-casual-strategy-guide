import type { BuildMilestones, GearMilestone, LevelNote, QuestReminder } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const poison = () => src(SOURCE.mrPoison)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 35,
    slot: 'weapon',
    item: 'White',
    base: 'Bone Wand',
    runes: 'Dol + Io',
    sockets: 2,
    requirement: 'Bone Wand 0 Str / level 0; 2 sockets; Dol + Io; White requires level 35',
    requiredStrength: 0,
    optional: true,
    action: 'Make White in a 2-socket white Bone Wand with +2 or +3 Poison Nova if you find one.',
    note: 'White gives 20 FCR, +3 Poison and Bone skills and +10 Vitality. The playthrough compares White to Spirit and keeps Spirit, so use White only if you have no Spirit yet.',
    sources: [guide(ms(10, 48)), poison(), nightmare(ms(4, 28)), d2data()],
  },
  {
    level: 35,
    slot: 'merc-helm',
    item: 'Bulwark',
    base: '3-socket helm',
    runewordId: 'bulwark',
    runes: 'Shael + Io + Sol',
    sockets: 3,
    requirement: 'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Bulwark requires level 35',
    statCheck: 'Mercenary item: the helm base Strength applies to the mercenary, and Bulwark runes require level 35.',
    action: 'Make Bulwark in a 3-socket helm for your mercenary once Shael, Io and Sol are ready.',
    note: 'Bulwark gives life steal and damage reduction so the mercenary stays alive with Insight.',
    sources: [nightmare(ms(14, 53)), poison(), d2data()],
  },
  {
    level: 37,
    slot: 'body',
    item: 'Smoke',
    base: '2-socket body armor',
    runewordId: 'smoke',
    runes: 'Nef + Lum',
    sockets: 2,
    requirement: 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Smoke requires level 37',
    optional: true,
    note: 'Smoke gives +50 all resistances for Nef and Lum if Stealth leaves your resistances short.',
    sources: [guide(ms(11, 19)), d2data()],
  },
  {
    level: 37,
    slot: 'offhand',
    item: 'Splendor',
    base: '2-socket necromancer head',
    runes: 'Eth + Lum',
    sockets: 2,
    requirement: 'Any 2-socket necromancer head, such as Preserved Head 12 Str / level 3 to Demon Head 25 Str / level 18, or a 2-socket shield; Eth + Lum; Splendor requires level 37',
    requiredStrength: 12,
    optional: true,
    action: 'Make Splendor in a 2-socket necromancer head once Eth and Lum are ready.',
    note: 'Splendor gives +1 all skills, 10 FCR and 20 mana, but it costs the resistances of Ancient\'s Pledge.',
    sources: [nightmare(ms(17, 38)), d2data()],
  },
  {
    level: 42,
    slot: 'offhand',
    item: 'Homunculus',
    base: 'Heirophant Trophy',
    requirement: 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42',
    requiredStrength: 58,
    action: 'Equip Homunculus in a Heirophant Trophy once you reach 58 Strength.',
    note: 'Homunculus gives +2 Necromancer skills, +40 all resistances, +20 Energy and 30 FBR. Planned Strength reaches 58 at level 55, so move 11 points from Vitality if it drops early.',
    sources: [guide(ms(5, 40)), leveling(), poison(), d2data()],
  },
  {
    level: 45,
    slot: 'gloves',
    item: "Trang-Oul's Claws",
    base: 'Heavy Bracers',
    requirement: 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45',
    requiredStrength: 58,
    action: 'Equip Trang-Oul\'s Claws once you reach 58 Strength.',
    note: 'Trang-Oul\'s Claws give 20 FCR and +25% poison skill damage; MrLlamaSC calls them the only glove for this character. Planned Strength reaches 58 at level 55.',
    sources: [guide(ms(14, 41)), hell(hms(2, 36, 49)), d2data()],
  },
  {
    level: 45,
    slot: 'boots',
    item: 'Resistance or FRW boots',
    base: 'Boots',
    requirement: 'Rite of Passage Demonhide Boots 20 Str / level 24; Waterwalk Sharkskin Boots 47 Str / level 25; Sandstorm Trek Scarabshell Boots 91 Str / level 49; War Traveler Battle Boots 95 Str / level 25; Aldur\'s Advance Battle Boots 95 Str / level 25',
    requiredStrength: 47,
    note: 'Aim for 30% to 40% faster run/walk with cold and lightning resistance. The playthrough ran 30 FRW boots with 14 cold resistance.',
    sources: [guide(ms(15, 2)), hell(ms(1, 44)), d2data()],
  },
  {
    level: 47,
    slot: 'body',
    item: 'Skin of the Vipermagi',
    base: 'Serpentskin Armor',
    requirement: 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29',
    requiredStrength: 43,
    note: 'Skin of the Vipermagi gives +1 all skills, 30 FCR and 20 to 35 all resistances. MrLlamaSC pairs it with Que-Hegan\'s Wisdom as the mid armor options.',
    sources: [guide(ms(11, 25)), d2data()],
  },
  {
    level: 51,
    slot: 'helm',
    item: 'Coven',
    base: '3-socket helm',
    runes: 'Ist + Ral + Io',
    sockets: 3,
    requirement: 'Any 3-socket helm such as Cap 0 Str, Mask 23 Str, Crown 55 Str or Death Mask 55 Str / level 25; 3 sockets; Coven requires level 51',
    optional: true,
    action: 'Make Coven in a 3-socket helm once Ist, Ral and Io are ready.',
    note: 'Coven is a RotW runeword with +1 all skills, FCR and magic find. It is optional on d2r and available on d2r-rotw.',
    sources: [poison(), d2data()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-akara-respec',
    level: 31,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: 'Use Akara\'s free respec at level 31 to move into the 34-point poison tree with Lower Resist.',
    derived: true,
    sources: [normal(hms(4, 12, 4)), nightmare(ms(0, 51)), leveling()],
  },
]

const notes: LevelNote[] = [
  {
    level: 31,
    title: 'Why a respec at 31',
    text: 'The respec buys Lower Resist and Poison Nova in one go and spends only 1 of the 3 respecs the game gives you.',
    sources: [normal(hms(4, 12, 4)), nightmare(ms(0, 51)), leveling()],
  },
  {
    level: 35,
    title: 'Every +1 skill is damage',
    text: 'A plus skill raises Poison Nova, both poison synergies, Lower Resist and Corpse Explosion radius at once.',
    sources: [hell(ms(23, 23)), guide(ms(14, 0))],
  },
  {
    level: 40,
    title: 'Corpse Explosion is the finisher',
    text: 'Corpse Explosion deals 70 to 120% of the corpse\'s life as 50/50 fire and physical, and Lower Resist also boosts its fire half.',
    sources: [poison(), hell(ms(26, 8))],
  },
  {
    level: 45,
    title: 'Player count and Corpse Explosion',
    text: 'Corpse Explosion uses players 1 corpse life, so it is relatively weaker at players 8. MrLlamaSC still farms Lower Kurast at players 8 for runes.',
    sources: [hell(hms(1, 3, 26)), hell(hms(1, 4, 14))],
  },
  {
    level: 50,
    title: 'Mobs to skip',
    text: 'Zombies, Tainted, Venom Lords and Ghosts are slow with poison in Nightmare. Drag packs together instead of fighting everything.',
    sources: [nightmare(ms(8, 6)), nightmare(ms(39, 20)), hell(ms(8, 9))],
  },
  {
    level: 55,
    title: 'Mercenary role',
    text: 'Might plus Infinity is for corpse creation and Corpse Explosion damage; Conviction never lowers poison resistance.',
    sources: [poison(), guide(ms(15, 30))],
  },
]

export const MID_MILESTONES: BuildMilestones = {
  gear,
  shops: [],
  farms: [],
  quests,
  notes,
}
