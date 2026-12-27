import type { ClassId, MercenaryId, Runeword, RunewordStage, RunewordUseful, Source } from './types'
import { PD2_WIKI_SOURCE } from './sources'
import { BASE_FIND } from './baseFind'

const SOURCES: Source[] = [PD2_WIKI_SOURCE]
const PD2_VERSIONS = ['pd2'] as const

function entry(
  id: string,
  name: string,
  stage: RunewordStage,
  runes: string[],
  sockets: number,
  base: string,
  baseDetail: string,
  level: number,
  stats: string[],
  why: string,
  classes: ClassId[],
  mercenaries: MercenaryId[],
  useful: RunewordUseful,
): Runeword {
  return {
    id,
    name,
    stage,
    runes,
    sockets,
    base,
    baseDetail,
    baseFind: BASE_FIND[id],
    level,
    classes,
    mercenaries,
    useful,
    versions: [...PD2_VERSIONS],
    stats,
    why,
    sources: SOURCES,
  }
}

export const pd2Runewords: Runeword[] = [
  entry(
    'deception', 'Deception', 'mid', ['Fal', 'Amn', 'Hel'], 3,
    'helms', 'Any 3-socket helm; look for one with useful mods.', 41,
    [
      '+15–20% Critical Strike Multiplier', '+5–10% Chance of Critical Strike',
      '+80–120 Defense', '+10–20 Strength', '-50 to Life',
      'Attacker Takes Damage of 20', 'Requirements -15%',
    ],
    'A cheap critical strike helm for physical builds.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'paladin'], [],
    { untilLevel: 70, untilLabel: 'Hell', until: 'Hell, or a helm with skills' },
  ),
  entry(
    'finesse', 'Finesse', 'mid', ['Nef', 'Ral', 'Dol'], 3,
    'body armor', 'Any 3-socket body armor; light armor keeps requirements low.', 31,
    [
      '+20% Increased Attack Speed', '+25–35% Chance to Pierce',
      '+50–100% Enhanced Defense', '+30 Defense vs. Missile', 'Replenish Life +20',
      'Fire Resist +30%', '45% Extra Gold from Monsters',
    ],
    'Attack speed and piercing on cheap armor for a physical build.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'paladin'], ['act2'],
    { untilLevel: 55, untilLabel: 'Hell', until: 'Hell, or once you have Treachery', replacedBy: 'Treachery' },
  ),
  entry(
    'ferocity', 'Ferocity', 'endgame', ['Zod', 'Cham', 'Shael'], 3,
    'helms', 'Any 3-socket helm; a melee helm with useful mods is ideal.', 69,
    [
      'Indestructible', '12% Chance to cast Level 10 Taunt on Striking',
      '+20% Faster Hit Recovery', '10–12% Life Stolen per Hit', '+18 to Zeal',
      '+150–200% Enhanced Defense', 'Magic Damage Reduced by 6–12',
      'Cannot Be Frozen', 'Attacker Takes Damage of 200–250',
    ],
    'Life leech, Zeal and Cannot Be Frozen for a melee character.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'paladin'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame for melee builds' },
  ),
  entry(
    'innocence', 'Innocence', 'endgame', ['Gul', 'Lem', 'Zod', 'Hel'], 4,
    'body armor', 'Any 4-socket body armor; an elite light armor is the usual base.', 69,
    [
      'Indestructible', 'Level 8–12 Blade Shield when equipped (it always hits)',
      '+2 to All Skills', '20% Chance of Crushing Blow', '+200–275% Enhanced Defense',
      '+5% to Maximum Poison Resist', 'Poison Length Reduced by 50%',
      'Attacker Takes Damage of 600–800', '50% Extra Gold from Monsters', 'Requirements -25%',
    ],
    'Blade Shield that always hits plus skills and crushing blow in one armor.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'necromancer', 'paladin', 'sorceress'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame armor for blade builds' },
  ),
  entry(
    'epiphany', 'Epiphany', 'endgame', ['Lo', 'Ith', 'Lo', 'Ist'], 4,
    'shields', 'Any 4-socket shield; a low Strength base keeps it easy to wear.', 59,
    [
      '25% Chance to cast Level 27 Static Field when struck',
      'Level 18 Energy Shield when equipped', '+35% Faster Cast Rate',
      'Adds 1–1250 Lightning Damage', '+10–15 to All Attributes',
      'Increase Maximum Mana 28–35%', '+10% to Maximum Lightning Resist',
      'Poison Resist +40–55%', '15% Damage Taken Goes to Mana',
      '30% Better Chance of Getting Magic Items',
    ],
    'Energy Shield and cast rate on a shield, handy for a caster in PD2.',
    ['assassin', 'druid', 'necromancer', 'paladin', 'sorceress'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame Energy Shield shield' },
  ),
  entry(
    'shattered-wall', 'Shattered Wall', 'endgame', ['Zod', 'Jah', 'Ral', 'Cham'], 4,
    'Paladin shields', 'Any 4-socket Paladin shield; a base with resistances is ideal.', 69,
    [
      'Indestructible', 'Level 16 Holy Freeze Aura when equipped',
      '+60% Faster Block Rate', 'Adds 200–250 Cold Damage', '+160–200% Enhanced Defense',
      '+125–175 to Life', 'Fire Resist +35%', 'Cannot Be Frozen',
      '+5 to Mana after each Kill',
    ],
    'A Holy Freeze aura and Cannot Be Frozen in a Paladin shield.',
    ['paladin'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame Paladin shield' },
  ),
  entry(
    'neophyte', 'Neophyte', 'early', ['Thul', 'Tir'], 2,
    'orbs, claws, scepters, clubs or staves',
    'Any 2-socket orb, claw, scepter, club or staff; a staff gets the higher cast rate.', 23,
    [
      '+30% Faster Cast Rate (+40% on staves)', 'Physical Damage Reduced by 2–4',
      'Half Freeze Duration', '+2 Mana after each Kill',
    ],
    'A cheap cast rate weapon for the early game.',
    ['assassin', 'barbarian', 'druid', 'necromancer', 'paladin', 'sorceress'], [],
    { untilLevel: 35, untilLabel: 'Act III Normal', until: 'Act III Normal, or once you have Lore or Spirit', replacedBy: 'Lore or Spirit' },
  ),
  entry(
    'purity', 'Purity', 'early', ['Amn', 'Eth', 'Thul'], 3,
    'polearms, spears, staves, bows or crossbows',
    'Any 3-socket polearm or spear for your Act II mercenary; the other bases work too.', 25,
    [
      'Level 10–12 Prayer Aura when equipped', '+45% Increased Attack Speed',
      '+110–145% Enhanced Damage', '7% Life Stolen per Hit', '-25% Target Defense',
    ],
    'A Prayer aura mercenary weapon with attack speed and life leech for the early game.',
    [], ['act2'],
    { untilLevel: 40, untilLabel: 'Nightmare', until: 'Nightmare, or once you have Insight', replacedBy: 'Insight' },
  ),
  entry(
    'rampage', 'Rampage', 'early', ['Shael', 'El', 'Ith', 'Eth'], 4,
    'polearms, spears or staves',
    'Any 4-socket polearm or spear for your Act II mercenary; staves work too.', 29,
    [
      '+65% Increased Attack Speed', '+20% Faster Hit Recovery',
      '+120–145% Enhanced Damage', '-25% Target Defense',
    ],
    'A fast, cheap mercenary polearm before Insight.',
    [], ['act2'],
    { untilLevel: 45, untilLabel: 'Nightmare', until: 'Nightmare, or once you have Insight or Obedience', replacedBy: 'Insight or Obedience' },
  ),
  entry(
    'loyalty', 'Loyalty', 'mid', ['Pul', 'Tir', 'Dol'], 3,
    'spears, bows or crossbows',
    'Any 3-socket spear, bow or crossbow; a spear gives crushing blow, bows and crossbows give pierce.', 45,
    [
      '+2 to Passive and Magic Skills (Amazon only)', '+60% Faster Cast Rate',
      '+200–245% Enhanced Damage',
      '20% Chance of Crushing Blow (spears) or 20% Chance of Pierce (bows and crossbows)',
    ],
    'A mid-game Amazon weapon with skills and crushing blow or pierce.',
    ['amazon'], ['act1'],
    { untilLevel: 80, untilLabel: 'Hell', until: 'Hell, or once you have Faith or a good rare bow' },
  ),
  entry(
    'dominion', 'Dominion', 'endgame', ['Cham', 'Ohm'], 2,
    'wands', 'Any 2-socket wand; a base with useful Necromancer mods is ideal.', 67,
    [
      '+2 to Necromancer Skills', '+1 to Maximum Golems', '+25% Faster Cast Rate',
      '2–3 to Golem Mastery', 'Physical Damage Reduced by 5–7',
    ],
    "An extra golem and skill levels for a Necromancer's weapon.",
    ['necromancer'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame for a summoner Necromancer' },
  ),
  entry(
    'asylum', 'Asylum', 'endgame', ['Gul', 'Cham', 'Hel', 'Jah', 'Dol', 'Um'], 6,
    'two-handed weapons (hammers, two-handed swords, polearms, spears, staves, bows and crossbows)',
    'Any 6-socket two-handed weapon except axes; pick a strong elite base for your build.', 67,
    [
      'Level 17–20 Sanctuary Aura when equipped', '+4 to All Skills',
      '+285–335% Enhanced Damage', "Ignore Target's Defense",
      '28% Chance to cast Fist of the Heavens on striking',
    ],
    'A two-handed endgame weapon with skills, an aura and a Holy Bolt proc.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'paladin'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame two-handed weapon' },
  ),
  entry(
    'zenith', 'Zenith', 'endgame', ['Jah', 'Zod', 'Ort', 'Thul', 'Ral'], 5,
    'polearms, spears, staves, bows, crossbows or two-handed swords',
    'Any 5-socket polearm, spear, staff, bow, crossbow or two-handed sword; an elite base is the usual choice.', 69,
    [
      'Indestructible', 'Level 10–12 Salvation Aura when equipped', '+3 to All Skills',
      '+40% Increased Attack Speed', 'Adds 430–500 Fire, Lightning and Cold Damage',
      "Ignore Target's Defense",
    ],
    'Element damage, skills and an aura on one indestructible weapon.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'necromancer', 'paladin', 'sorceress'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame weapon' },
  ),
]
