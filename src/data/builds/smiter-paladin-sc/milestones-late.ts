import type { BuildMilestones, GearMilestone } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcUbers = (at: number) => src(SOURCE.hcUbers, at)
const endgame = () => src(SOURCE.maxrollSmiter)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: '3-socket body armor',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    sockets: 3,
    requirement:
      '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
    optional: true,
    note: '+2 all skills, Teleport, 45% FRW and Strength per character level on a Maxroll armor option.',
    sources: [endgame(), d2data()],
  },
  {
    level: 65,
    slot: 'amulet',
    item: "Highlord's Wrath",
    base: 'Amulet',
    requirement: "No Str or Dex requirement; Highlord's Wrath requires level 65",
    requiredStrength: 0,
    requiredDexterity: 0,
    optional: true,
    note: '+1 all skills, 20% IAS and +35 lightning resistance.',
    sources: [guide(365), guide(829), d2data()],
  },
  {
    level: 65,
    slot: 'amulet',
    item: "Seraph's Hymn",
    base: 'Amulet',
    requirement: "No Str or Dex requirement; Seraph's Hymn requires level 65",
    requiredStrength: 0,
    requiredDexterity: 0,
    optional: true,
    note: '+2 all skills and +1-2 Combat skills; its bonus damage to demons and undead does not apply to Smite.',
    sources: [endgame(), d2data()],
  },
  {
    level: 67,
    slot: 'amulet',
    item: "Mara's Kaleidoscope",
    base: 'Amulet',
    requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
    requiredStrength: 0,
    requiredDexterity: 0,
    note: '+2 all skills, +20-30 all resistances and +5 attributes.',
    sources: [guide(365), endgame(), d2data()],
  },
  {
    level: 68,
    slot: 'weapon',
    item: 'Fleshripper',
    base: 'Fanged Knife',
    requirement: 'Fanged Knife: 42 Str / 86 Dex / level 62; Fleshripper requires level 68',
    requiredStrength: 42,
    requiredDexterity: 86,
    optional: true,
    note: '25% Crushing Blow, 50% Open Wounds, 33% Deadly Strike, 20% slow and Prevent Monster Heal on a Maxroll weapon option.',
    sources: [endgame(), d2data()],
  },
  {
    level: 70,
    slot: 'charms',
    item: 'Annihilus',
    base: 'Charm',
    requirement: 'Charm: no Str or Dex requirement; Annihilus requires level 70',
    requiredStrength: 0,
    requiredDexterity: 0,
    optional: true,
    note: '+1 all skills, +10-20 all stats, +10-20 all resistances and +5-10% experience.',
    sources: [endgame(), d2data()],
  },
  {
    level: 73,
    slot: 'helm',
    item: 'Veil of Steel',
    base: 'Spired Helm',
    requirement: 'Spired Helm: 192 Str / level 59; Veil of Steel requires level 73',
    requiredStrength: 192,
    optional: true,
    note: '+2 all skills, +50 all resistances, +15 Strength and Vitality and 15-25% damage reduction; added to Maxroll in Season 16.',
    sources: [endgame(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Hellfire Torch (Paladin)',
    base: 'Charm',
    requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75',
    requiredStrength: 0,
    requiredDexterity: 0,
    note: '+3 Paladin skills, +10-20 all stats, +10-20 all resistances and 5-10% chance to cast level 10 Diablo Firestorm; the Ubers reward.',
    sources: [endgame(), hcUbers(3646), d2data()],
  },
]

export const LATE_MILESTONES: BuildMilestones = {
  gear,
  shops: [],
  farms: [],
  quests: [],
  notes: [],
}
