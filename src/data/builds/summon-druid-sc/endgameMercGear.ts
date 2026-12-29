import type {
  EndgameGearOption,
  EndgameGearSlot,
  GearSlot,
  GearTier,
  SourceRef,
} from '../types'
import { SOURCE, src, ts } from './sources'
import { runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const endgame = () => src(SOURCE.mrSummon)
const leveling = () => src(SOURCE.mrLeveling)
const guide = (minutes: number, seconds: number) => src(SOURCE.mlGuide, ts(minutes, seconds))
const runeLevels = () => src(SOURCE.runeLevels)
const d2data = () => src(SOURCE.d2data)

interface OptExtra {
  base?: string
  runewordId?: string
  sockets?: number
  unique?: string | string[]
  requirement?: string
  requiredStrength?: number
  requiredDexterity?: number
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: OptExtra,
): EndgameGearOption {
  let req: { requirement: string; requiredStrength?: number; requiredDexterity?: number }
  if (extra?.requirement) {
    req = {
      requirement: extra.requirement,
      ...(extra.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
      ...(extra.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    }
  } else if (extra?.unique) {
    req = uniqueSetRequirement(extra.unique)
  } else if (extra?.runewordId) {
    req = runewordRequirement(extra.base, extra.runewordId, extra.sockets)
  } else {
    req = { requirement: 'No Strength or Dexterity requirement.' }
  }
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra?.sockets !== undefined ? { sockets: extra.sockets } : {}),
    why,
    requirement: req.requirement,
    ...(req.requiredStrength !== undefined ? { requiredStrength: req.requiredStrength } : {}),
    ...(req.requiredDexterity !== undefined ? { requiredDexterity: req.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Mercenary damage and Meditation for mana; a 4-socket Bill needs 95 Strength at level 25 and the runeword needs level 27.', [leveling(), endgame(), d2data()], { base: '4-socket Bill', runewordId: 'insight', sockets: 4, requirement: '4-socket Bill base: 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('budget', 'Hustle', 'Level 1 Fanaticism aura for the pets on a cheap 3-socket polearm; a Bill needs 95 Strength and the runeword needs level 39.', [endgame(), runeLevels(), d2data()], { base: '3-socket Bill', requirement: '3-socket Bill base: 95 Str / level 25; Hustle requires level 39', requiredStrength: 95 }),
    opt('mid', 'Obedience', 'Cheap high damage and 40% crushing blow when Insight is not affordable; a Thresher needs 152 Strength and 118 Dexterity at level 53.', [endgame(), d2data()], { base: '5-socket Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Lawbringer', 'Chance to cast Decrepify and Sanctuary against undead; a Phase Blade needs 136 Dexterity at level 54 and the runeword needs level 43.', [endgame(), runeLevels(), d2data()], { base: '3-socket Phase Blade', requirement: 'Phase Blade base: 25 Str / 136 Dex / level 54; Lawbringer requires level 43', requiredStrength: 25, requiredDexterity: 136 }),
    opt('best', "The Reaper's Toll", '33% chance to cast Decrepify for -50% enemy physical resistance, which breaks some physical immunes; Thresher needs 152 Str / 118 Dex at level 53 and the item requires level 75.', [endgame(), guide(15, 29), d2data()], { base: 'Thresher', requirement: "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Pride', 'Concentration aura for the pets; a 4-socket Thresher needs 152 Strength and 118 Dexterity at level 53 and the runeword needs level 67.', [endgame(), guide(14, 38), runeLevels(), d2data()], { base: '4-socket Thresher', requirement: '4-socket Thresher base: 152 Str / 118 Dex / level 53; Pride requires level 67', requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Tomb Reaver', 'High damage and magic find for the mercenary; a Cryptic Axe needs 165 Strength and 103 Dexterity at level 59 and the item requires level 84, above the level 75 target.', [endgame(), d2data()], { base: 'Cryptic Axe', requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84', requiredStrength: 165, requiredDexterity: 103 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap resistances for the mercenary on a 2-socket body armor.', [endgame(), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
    opt('mid', 'Treachery', 'Fade, IAS and survivability on the mercenary; the Fade proc is not a problem on him.', [endgame(), d2data()], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
    opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for cheap on a 3-socket body armor.', [endgame(), d2data()], { base: '3-socket body armor', runewordId: 'duress', sockets: 3 }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, life and resistances on a Cuirass; 65 Strength and level 41.', [endgame(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances on a 4-socket body armor; the runeword requires level 59.', [endgame(), d2data()], { base: '4-socket body armor', runewordId: 'fortitude', sockets: 4 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '6% life steal, damage reduction, replenish life and life on a 3-socket Winged Helm; 115 Strength and runeword level 35.', [endgame(), d2data()], { base: '3-socket Winged Helm', runewordId: 'bulwark', sockets: 3 }),
    opt('budget', 'Temper or Cure', 'Cheap 3-socket helm runewords on the Maxroll list; Cure clears curses and poison, Temper adds damage and resistances.', [endgame(), runeLevels(), d2data()], { base: '3-socket helm', requirement: '3-socket helm base: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str / level 25; Temper and Cure require level 35' }),
    opt('mid', "Guillaume's Face", '35% crushing blow, 15% deadly strike and 30% FHR on a Winged Helm; 115 Strength and level 34.', [endgame(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, life, mana and resistances on a Death Mask; 55 Strength and level 66.', [endgame(), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech plus damage reduction on a Grim Helm; 58 Strength and level 41.', [endgame(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills on a Demonhead; 102 Strength and level 83, above the level 75 target. Socket a Ral rune for fire resistance.', [endgame(), d2data()], { unique: "Andariel's Visage" }),
    opt('best', 'Harlequin Crest', '+2 all skills, life, mana and damage reduction; 50 Strength and level 62.', [endgame(), d2data()], { unique: 'Harlequin Crest' }),
  ]),
]
