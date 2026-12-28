import type { Runeword } from './types'

type WeaponFamily =
  | 'sword'
  | 'two-handed-sword'
  | 'axe'
  | 'mace'
  | 'polearm'
  | 'spear'
  | 'staff'
  | 'bow'
  | 'claw'
  | 'dagger'
  | 'wand'
  | 'orb'
  | 'scepter'
  | 'club'
  | 'two-handed'
  | 'melee'
  | 'weapon'

interface FamilyPattern {
  family: WeaponFamily
  pattern: RegExp
}

const FAMILY_PATTERNS: FamilyPattern[] = [
  { family: 'two-handed-sword', pattern: /two-handed swords?/ },
  { family: 'two-handed', pattern: /two-handed weapons?/ },
  { family: 'melee', pattern: /\bmelee weapons?\b/ },
  { family: 'bow', pattern: /\b(?:missile weapons?|bows?|crossbows?)\b/ },
  { family: 'staff', pattern: /\b(?:staves|staffs?)\b/ },
  { family: 'polearm', pattern: /\bpolearms?\b/ },
  { family: 'spear', pattern: /\bspears?\b/ },
  { family: 'axe', pattern: /\baxes?\b/ },
  { family: 'mace', pattern: /\b(?:maces?|flails?|hammers?|mauls?)\b/ },
  { family: 'club', pattern: /\bclubs?\b/ },
  { family: 'scepter', pattern: /\bscept(?:er|re)s?\b/ },
  { family: 'claw', pattern: /\bclaws?\b/ },
  { family: 'dagger', pattern: /\b(?:daggers?|knives|knife)\b/ },
  { family: 'wand', pattern: /\bwands?\b/ },
  { family: 'orb', pattern: /\borbs?\b/ },
  { family: 'sword', pattern: /\bswords?\b/ },
  { family: 'weapon', pattern: /\bweapons?\b/ },
]

function weaponFamiliesFor(base: string): WeaponFamily[] {
  const lower = base.toLowerCase()
  const matches: { family: WeaponFamily; index: number }[] = []
  for (const { family, pattern } of FAMILY_PATTERNS) {
    const match = pattern.exec(lower)
    if (!match) continue
    if (family === 'sword' && matches.some((entry) => entry.family === 'two-handed-sword')) {
      continue
    }
    if (
      family === 'weapon' &&
      matches.some((entry) =>
        ['melee', 'two-handed', 'bow'].includes(entry.family),
      )
    ) {
      continue
    }
    matches.push({ family, index: match.index })
  }
  matches.sort((a, b) => a.index - b.index)
  return matches.length > 0 ? matches.map((entry) => entry.family) : ['weapon']
}

const GENERIC_WEAPON_4 =
  'a base with a 4-socket cap (Crystal Sword 26–40, Broad Sword 26+, Balrog Blade, Colossus Voulge) rolls up to 4 (about 50% for 4); a higher-cap base such as a level 70 Crystal Sword rolls up to 6, not 4'

function staffNote(sockets: number): string {
  if (sockets === 2) {
    return 'a staff rolls up to 5–6 sockets in the cube (item level 25 or less caps at 5, item level 26+ caps at 6), never reliably 2; buying a 2-socket staff or finding one that dropped with 2 is the way'
  }
  if (sockets === 3) {
    return 'a staff rolls up to 5–6 sockets in the cube (item level 25 or less caps at 5, item level 26+ caps at 6), so it can roll more than 3; find a 3-socket staff that dropped or buy one'
  }
  if (sockets === 4) {
    return 'a staff rolls up to 5 sockets at item level 25 or less and 6 at item level 26+, so it is not reliable for 4; find a 4-socket staff that dropped or roll one in the cube (a 26+ staff rolls up to 6, not 4)'
  }
  if (sockets === 5) {
    return 'a staff with item level 25 or less caps at 5 → rolls up to 5 (about 33% for 5); an item level 26+ staff caps at 6 and rolls up to 6, not 5'
  }
  if (sockets === 6) {
    return 'a white staff with item level 26+ caps at 6 → rolls up to 6 (about 17% for 6); an item level 25 or less staff caps at 5, not 6'
  }
  return 'a staff rolls up to its base socket cap (5–6)'
}

function maceNote(sockets: number): string {
  if (sockets === 2) {
    return 'a Club or Mace caps at 2 → rolls up to 2; a Flail caps at 5 and can roll higher, so use a 2-socket Club or Mace'
  }
  if (sockets === 3) {
    return 'a Flail with item level 25 or less caps at 3 → rolls up to 3; a higher item level Flail caps at 4–5 and can roll more'
  }
  if (sockets === 4) {
    return 'a mace such as a Flail at item level 26–40 caps at 4 → rolls up to 4 (about 50% for 4); a Legendary Mallet caps at 4 and rolls up to 4; above item level 40 a Flail caps at 5 (Flail max 5), so it rolls up to 5 there'
  }
  if (sockets === 5) {
    return 'a mace that caps at 5 (such as a Flail, max 5) rolls up to 5 (about 33% for 5); a 6-cap mace rolls up to 6, not 5'
  }
  if (sockets === 6) {
    return 'a mace that caps at 6 (item level 41+) rolls up to 6 (about 17% for 6); item level 25 or less caps at 4, not 6'
  }
  return 'a mace rolls up to its base socket cap'
}

function swordNote(sockets: number): string {
  if (sockets === 2) {
    return 'a Scimitar or another 2-cap base rolls up to 2; do not use a Crystal Sword, which caps at 4 at item level 26–40 and at 6 above item level 40'
  }
  if (sockets === 3) {
    return 'a sword with item level 25 or less caps at 3 → rolls up to 3; a Crystal Sword at item level 26–40 caps at 4 and above item level 40 caps at 6, so use a 3-socket drop for it'
  }
  if (sockets === 4) {
    return 'a Crystal Sword or Broad Sword at item level 26–40 caps at 4 → rolls up to 4 (about 50% for 4); a Crystal Sword above item level 40 caps at 6 and rolls up to 6, not 4'
  }
  if (sockets === 5) {
    return 'a sword that caps at 5 rolls up to 5 (about 33% for 5); a Phase Blade or Colossus Blade caps at 6 rolls up to 6, not 5'
  }
  if (sockets === 6) {
    return 'a high-item-level sword that caps at 6 (such as a Colossus Blade, item level 41+) rolls up to 6 (about 17% for 6); item level 26–40 caps at 4, and item level 25 or less caps at 3'
  }
  return 'a sword rolls up to its base socket cap'
}

function twoHandedSwordNote(sockets: number): string {
  if (sockets === 5) {
    return 'a two-handed sword that caps at 5 rolls up to 5 (about 33% for 5); a Colossus Blade caps at 6 and rolls up to 6, not 5, while item level 26–40 two-handed swords cap at 4'
  }
  if (sockets === 6) {
    return 'a two-handed sword that caps at 6 (such as a Colossus Blade, item level 41+) rolls up to 6 (about 17% for 6); item level 26–40 caps at 4, not 6'
  }
  return 'a two-handed sword rolls up to its base socket cap'
}

function axeNote(sockets: number): string {
  if (sockets === 2) {
    return 'an axe with item level 25 or less caps at 4, never 2 → it rolls up to 4, so use a 2-socket drop instead'
  }
  if (sockets === 3) {
    return 'an axe with item level 25 or less caps at 4 → rolls up to 4, not 3; use a 3-socket drop instead'
  }
  if (sockets === 4) {
    return 'an axe with item level 25 or less caps at 4 → rolls up to 4 (about 50% for 4); a Small Crescent or Feral Axe caps at 4 at any item level and rolls up to 4; other higher item level axes can cap at 5–6 and roll more'
  }
  if (sockets === 5) {
    return 'an axe with item level 25 or less caps at 4, not 5; a higher item level axe that caps at 5 (such as an Ettin Axe or Decapitator) rolls up to 5 (about 33% for 5), while a 6-cap axe (such as a Berserker Axe or Champion Axe) rolls up to 6, not 5'
  }
  if (sockets === 6) {
    return 'a high-item-level axe that caps at 6 rolls up to 6 (about 17% for 6); an axe with item level 25 or less caps at 4, never 6'
  }
  return 'an axe rolls up to its base socket cap'
}

function polearmNote(sockets: number): string {
  if (sockets === 3) {
    return 'a polearm with item level 25 or less caps at 3 → rolls up to 3; item level 26+ polearms cap at 4–6, so use a low-level polearm or a 3-socket drop'
  }
  if (sockets === 4) {
    return 'a polearm at item level 26–40 caps at 4 → rolls up to 4 (about 50% for 4); a Colossus Voulge caps at 4, so it rolls up to 4; a Thresher, Cryptic Axe or Giant Thresher caps at 5–6 and rolls up to 5–6, not 4'
  }
  if (sockets === 5) {
    return 'a Thresher or Cryptic Axe caps at 5 → rolls up to 5 (about 33% for 5); a Giant Thresher caps at 6 and rolls up to 6, not 5; a Colossus Voulge caps at 4 and cannot roll 5'
  }
  if (sockets === 6) {
    return 'a polearm that caps at 6 (such as a Giant Thresher) rolls up to 6 (about 17% for 6); a Colossus Voulge caps at 4 and a Thresher at 5, so they cannot reach 6'
  }
  return 'a polearm rolls up to its base socket cap'
}

function spearNote(sockets: number): string {
  if (sockets === 3) {
    return 'a spear with item level 25 or less caps at 3 → rolls up to 3; a higher item level spear caps higher, so use a low-level spear or a 3-socket drop'
  }
  if (sockets === 4) {
    return 'a spear at item level 26–40 caps at 4 → rolls up to 4 (about 50% for 4); a higher item level spear can cap at 5–6 and roll more'
  }
  if (sockets === 5) {
    return 'a spear that caps at 5 rolls up to 5 (about 33% for 5); a 6-cap spear rolls up to 6, not 5, while item level 26–40 caps at 4'
  }
  if (sockets === 6) {
    return 'a high-item-level spear that caps at 6 rolls up to 6 (about 17% for 6); item level 26–40 caps at 4, not 6'
  }
  return 'a spear rolls up to its base socket cap'
}

function bowNote(sockets: number): string {
  if (sockets === 3) {
    return 'a bow or crossbow with item level 25 or less caps at 3 → rolls up to 3; higher item level bows and crossbows cap at 4–6, so use a low-level one or a 3-socket drop'
  }
  if (sockets === 4) {
    return 'a bow or crossbow at item level 26–40 caps at 4 → rolls up to 4 (about 50% for 4); a higher item level bow or crossbow can cap at 5–6 and roll up to 5–6, not 4'
  }
  if (sockets === 5) {
    return 'a bow or crossbow that caps at 5 (such as a Matriarchal Bow or Grand Matron Bow) rolls up to 5 (about 33% for 5); one that caps at 6 (such as a Hydra Bow) rolls up to 6, not 5'
  }
  if (sockets === 6) {
    return 'a bow or crossbow that caps at 6 (such as a Hydra Bow, item level 41+) rolls up to 6 (about 17% for 6); item level 26–40 caps at 4, not 6'
  }
  return 'a bow or crossbow rolls up to its base socket cap'
}

function clawNote(sockets: number): string {
  if (sockets === 2) {
    return 'a claw with item level 25 or less caps at 2 → rolls up to 2; a higher item level claw caps at 3 and can roll 3, too many'
  }
  if (sockets === 3) {
    return 'a claw with item level 26 or higher caps at 3 → rolls up to 3; below item level 26 it caps at 2'
  }
  return 'a claw rolls up to its base socket cap (2–3)'
}

function daggerNote(sockets: number): string {
  if (sockets === 3) {
    return 'a dagger with item level 26 or higher caps at 3 → rolls up to 3; below item level 26 it caps at 2'
  }
  if (sockets === 2) {
    return 'a dagger with item level 25 or less caps at 2 → rolls up to 2; item level 26+ caps at 3 and can roll 3, too many'
  }
  return 'a dagger rolls up to its base socket cap (2–3)'
}

function simpleFamilyNote(family: WeaponFamily): string {
  if (family === 'wand') return 'a wand caps at 2 → rolls up to 2'
  if (family === 'orb') {
    return 'a low-level orb (item level 25 or less) caps at 2 → rolls up to 2; a higher item level orb caps higher and can roll more'
  }
  if (family === 'scepter') {
    return 'a scepter caps higher than 2 (item level 26+ can roll 3–4), so use a 2-socket scepter that dropped'
  }
  if (family === 'club') return 'a Club caps at 2 → rolls up to 2, one of the reliable 2-socket bases'
  return `a ${family} rolls up to its base socket cap`
}

function twoHandedNote(sockets: number): string {
  if (sockets === 6) {
    return 'a two-handed weapon that caps at 6 (such as a Colossus Blade, War Pike, Archon Staff or Giant Thresher) rolls up to 6 (about 17% for 6); item level 26+ staves and polearms cap at 5–6'
  }
  if (sockets === 5) {
    return 'a two-handed weapon that caps at 5 rolls up to 5 (about 33% for 5); a base that caps at 6 rolls up to 6, not 5'
  }
  return 'a two-handed weapon rolls up to its base socket cap'
}

function meleeNote(sockets: number): string {
  if (sockets === 2) {
    return 'a Scimitar or another 2-cap base rolls up to 2; a Crystal Sword caps at 4 at item level 26–40 and 6 above 40, and an axe with item level 25 or less caps at 4 (never 2), so both can roll more'
  }
  if (sockets === 3) {
    return 'a low-level melee base such as a Flail (item level 25 or less) caps at 3 → rolls up to 3; an axe caps at 4 even at item level 25 or less, and a Crystal Sword at item level 26+ caps higher, so find a 3-socket drop for those'
  }
  return 'a melee weapon rolls up to its base socket cap'
}

function genericWeaponNote(sockets: number): string {
  if (sockets === 2) {
    return 'a 2-cap base rolls up to 2; swords, axes and most higher bases can roll 3–4 or more'
  }
  if (sockets === 3) {
    return 'a low-level sword, mace or polearm (item level 25 or less) caps at 3 → rolls up to 3; axes and claws cap higher, so find a 3-socket drop for those'
  }
  if (sockets === 4) return GENERIC_WEAPON_4
  if (sockets === 5) {
    return 'a base that caps at 5 rolls up to 5 (about 33% for 5); a base that caps at 6 rolls up to 6, not 5'
  }
  if (sockets === 6) return 'a base that caps at 6 rolls up to 6 (about 17% for 6)'
  return 'rolls up to the base socket cap'
}

function familyNote(family: WeaponFamily, sockets: number): string {
  switch (family) {
    case 'staff':
      return staffNote(sockets)
    case 'mace':
      return maceNote(sockets)
    case 'sword':
      return swordNote(sockets)
    case 'two-handed-sword':
      return twoHandedSwordNote(sockets)
    case 'axe':
      return axeNote(sockets)
    case 'polearm':
      return polearmNote(sockets)
    case 'spear':
      return spearNote(sockets)
    case 'bow':
      return bowNote(sockets)
    case 'claw':
      return clawNote(sockets)
    case 'dagger':
      return daggerNote(sockets)
    case 'two-handed':
      return twoHandedNote(sockets)
    case 'melee':
      return meleeNote(sockets)
    case 'weapon':
      return genericWeaponNote(sockets)
    default:
      return simpleFamilyNote(family)
  }
}

/** Cube notes for a weapon base, one per allowed weapon family. */
export function weaponCubeNotes(
  word: Pick<Runeword, 'id' | 'base' | 'sockets'>,
): string[] {
  if (word.id === 'neophyte') {
    return [
      'a low-level orb or claw (item level 25 or less) caps at 2 → rolls up to 2; a Club caps at 2 → rolls up to 2; scepters and staves cap higher and can roll more',
    ]
  }
  const families = weaponFamiliesFor(word.base)
  return families.map((family) => familyNote(family, word.sockets))
}
