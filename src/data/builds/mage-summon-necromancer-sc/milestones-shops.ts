import type { BuildMilestones, ShopWindow } from '../types'
import { SOURCE, src, hms } from './sources'

const normal = (at: number) => src(SOURCE.mlNormal, at)
const nm = (at: number) => src(SOURCE.mlNm, at)
const leveling = () => src(SOURCE.mrLeveling)
const d2data = () => src(SOURCE.d2data)

const shops: ShopWindow[] = [
  {
    id: 'shop-akara-wands',
    fromLevel: 1,
    toLevel: 17,
    npc: 'Akara',
    location: 'Act 1 Normal, Rogue Encampment',
    difficulty: 'normal',
    what: 'Wands with +Raise Skeleton or +Skeletal Mage, necromancer heads with +Skeletal Mage, Tomes and life, mana and stamina potions.',
    note: 'Check every wand for +Skeletal Mage or +Raise Skeleton and every head for +Skeletal Mage; leave town and return to refresh her stock.',
    derived: true,
    sources: [leveling(), normal(hms(3, 55, 10)), d2data()],
  },
  {
    id: 'shop-charsi-bases',
    fromLevel: 5,
    toLevel: 17,
    npc: 'Charsi',
    location: 'Act 1 Normal, Rogue Encampment',
    difficulty: 'normal',
    what: 'Non-magic 2-socket body armor and 2-socket gray helms for Stealth and Lore, one helm kept non-magic.',
    note: 'Check Charsi at the start of every Countess run and use her imbue on a necromancer head, never a weapon.',
    derived: true,
    sources: [leveling(), normal(hms(3, 22, 13)), nm(hms(2, 36, 29)), d2data()],
  },
  {
    id: 'shop-farah-belt-shield',
    fromLevel: 18,
    toLevel: 23,
    npc: 'Farah',
    location: 'Act 2 Normal, Lut Gholein',
    difficulty: 'normal',
    what: 'A belt (25 Str) and a 3-socket Large Shield 34 Str or Kite Shield 47 Str for Ancient\'s Pledge.',
    note: 'Buy the highest-defense non-magic 3-socket shield you can wear; Kite Shield needs 47 Strength.',
    derived: true,
    sources: [leveling(), d2data()],
  },
  {
    id: 'shop-drognan-bone-wand',
    fromLevel: 18,
    toLevel: 23,
    npc: 'Drognan',
    location: 'Act 2 Normal, Lut Gholein',
    difficulty: 'normal',
    what: 'A Bone Wand with 0 Strength, 0 or 2 sockets and +Skeletal Mage or +Skeleton Mastery for the White base.',
    note: 'It must be a non-magic Bone Wand with white or gray background; 0 or 2 sockets both work for White.',
    derived: true,
    sources: [leveling(), d2data()],
  },
  {
    id: 'shop-ormus-teleport-staff',
    fromLevel: 20,
    toLevel: 24,
    npc: 'Ormus',
    location: 'Act 3 Normal, Kurast Docks',
    difficulty: 'normal',
    what: 'A red-background staff with Teleport charges; Teleport charges require character level 24.',
    note: 'Gnarled Staff, Long Staff and Battle Staff all need 0 Strength; refresh stock with a waypoint and portal.',
    derived: true,
    sources: [leveling(), normal(hms(2, 31, 51)), d2data()],
  },
  {
    id: 'shop-nightmare-resists',
    fromLevel: 30,
    toLevel: 60,
    npc: 'Gheed or Charsi',
    location: 'Act 1 Nightmare, Rogue Encampment',
    difficulty: 'nightmare',
    what: 'Resistance boots, belt and gloves; shop for lightning and fire resistance first and life as a bonus.',
    note: 'Nightmare vendors carry the Ocher Heavy Boots, Russet Belt and Garnet Heavy Gloves style resist pieces.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'shop-hell-lower-resist-wand',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Any Hell vendor',
    location: 'Any Act, Hell town',
    difficulty: 'hell',
    what: 'Level 30 skill wands with +Lower Resist and necromancer heads with +Skeletal Mage or +Summon Resist.',
    note: 'A +Lower Resist wand lets you skip the seven-point curse chain if you want the curse early; he never found one in the run.',
    derived: true,
    sources: [
      normal(hms(3, 1, 18)),
      normal(hms(4, 4, 17)),
      normal(hms(4, 10, 21)),
      normal(hms(4, 12, 38)),
    ],
  },
]

export const SHOP_MILESTONES: BuildMilestones = {
  gear: [],
  shops,
  farms: [],
  quests: [],
  notes: [],
}
