import type { RunewordStatsByItem } from './types'

/** Classic stats that differ by base item, keyed by runeword id. */
export const STATS_BY_ITEM: Record<string, RunewordStatsByItem[]> = {
  spirit: [
    {
      item: 'Sword',
      stats: [
        '+2 to All Skills',
        '+25–35% Faster Cast Rate',
        '+55% Faster Hit Recovery',
        'Adds 1–50 Lightning Damage',
        'Adds 3–14 Cold Damage',
        '+75 Poison Damage over 5 seconds',
        '7% Life Stolen per Hit',
        '+250 Defense vs. Missile',
        '+22 to Vitality',
        '+89–112 to Mana',
        '+3–8 Magic Absorb',
      ],
    },
    {
      item: 'Shield',
      stats: [
        '+2 to All Skills',
        '+25–35% Faster Cast Rate',
        '+55% Faster Hit Recovery',
        '+250 Defense vs. Missile',
        '+22 to Vitality',
        '+89–112 to Mana',
        'Cold, Lightning and Poison Resist +35%',
        '+3–8 Magic Absorb',
        'Attacker Takes Damage of 14',
      ],
    },
  ],
  fortitude: [
    {
      item: 'Body armor',
      stats: [
        '20% Chance to cast Level 15 Chilling Armor when struck',
        '+25% Faster Cast Rate',
        '+200% Enhanced Defense',
        '+15 Defense',
        '+1–1.5 to Life per Character Level',
        'Replenish Life +7',
        '+5% to Maximum Lightning Resist',
        'All Resistances +25–30',
        'Damage Reduced by 7',
        '12% Damage Taken Goes to Mana',
        '+1 to Light Radius',
      ],
    },
    {
      item: 'Weapon',
      stats: [
        '20% Chance to cast Level 15 Chilling Armor when struck',
        '+25% Faster Cast Rate',
        '+300% Enhanced Damage',
        '+9 to Minimum Damage',
        '+50 to Attack Rating',
        '20% Deadly Strike',
        'Hit Causes Monster to Flee 25%',
        '+200% Enhanced Defense',
        '+1–1.5 to Life per Character Level',
        'All Resistances +25–30',
        '12% Damage Taken Goes to Mana',
        '+1 to Light Radius',
      ],
    },
  ],
  hustle: [
    {
      item: 'Weapon',
      stats: [
        'Level 1 Fanaticism Aura when equipped',
        '5% Chance to cast Level 1 Burst of Speed on striking',
        '+30% Increased Attack Speed',
        '+180–200% Enhanced Damage',
        '+75% Damage to Undead',
        '+50 Attack Rating against Undead',
        '+10 Dexterity',
      ],
    },
    {
      item: 'Body armor',
      stats: [
        '+65% Faster Run/Walk',
        '+40% Increased Attack Speed',
        '+20% Faster Hit Recovery',
        '+6 to Evade',
        '+10 Dexterity',
        'All Resistances +10',
        '50% Slower Stamina Drain',
      ],
    },
  ],
  neophyte: [
    {
      item: 'Staves',
      stats: [
        '+40% Faster Cast Rate',
        'Physical Damage Reduced by 2–4',
        'Half Freeze Duration',
        '+2 Mana after each Kill',
      ],
    },
    {
      item: 'Other bases',
      stats: [
        '+30% Faster Cast Rate',
        'Physical Damage Reduced by 2–4',
        'Half Freeze Duration',
        '+2 Mana after each Kill',
      ],
    },
  ],
  loyalty: [
    {
      item: 'Spears',
      stats: [
        '+2 to Passive and Magic Skills (Amazon only)',
        '+60% Faster Cast Rate',
        '+200–245% Enhanced Damage',
        '20% Chance of Crushing Blow',
      ],
    },
    {
      item: 'Bows and crossbows',
      stats: [
        '+2 to Passive and Magic Skills (Amazon only)',
        '+60% Faster Cast Rate',
        '+200–245% Enhanced Damage',
        '20% Chance of Pierce',
      ],
    },
  ],
}

/** PD2 stats that differ by base item, keyed by runeword id. */
export const PD2_STATS_BY_ITEM: Record<string, RunewordStatsByItem[]> = {
  spirit: [
    {
      item: 'Sword',
      stats: [
        '+1 to All Skills',
        '+25–35% Faster Cast Rate',
        '+25% Faster Hit Recovery',
        'Adds 1-50 Lightning Damage',
        'Adds 3-14 Cold Damage',
        '+75 Poison Damage over 5 seconds',
        '7% Life Stolen per Hit',
        '+11–22 Vitality',
        '+59–82 Mana',
        '+3–8 Magic Absorb',
        'Requirements -15%',
      ],
    },
    {
      item: 'Shield',
      stats: [
        '+1 to All Skills',
        '+25–35% Faster Cast Rate',
        '+25% Faster Hit Recovery',
        'Cold, Lightning and Poison Resist +35%',
        '+3–8 Magic Absorb',
        'Attacker Takes Damage of 24',
        '+11–22 Vitality',
        '+59–82 Mana',
        'Requirements -15%',
      ],
    },
  ],
  fortitude: [
    {
      item: 'Body armor',
      stats: [
        '+250–300% Enhanced Damage',
        '+200% Enhanced Defense',
        '+15 Defense',
        'Replenish Life +20',
        '+1–1.5 Life per Character Level',
        '+4% to Maximum Lightning Resist',
        'All Resistances +25–30',
        'Damage Reduced by 7',
        '12% Damage Taken Goes to Mana',
        '+25% Faster Cast Rate',
        'no Chilling Armor proc',
      ],
    },
    {
      item: 'Weapon',
      stats: [
        '+325–375% Enhanced Damage',
        '+9 to Minimum Damage',
        '+50 Attack Rating',
        '+20% Deadly Strike',
        '+200% Enhanced Defense',
        '+1–1.5 Life per Character Level',
        'All Resistances +25–30',
        '12% Damage Taken Goes to Mana',
        '+25% Faster Cast Rate',
        'no Chilling Armor proc',
      ],
    },
  ],
}
