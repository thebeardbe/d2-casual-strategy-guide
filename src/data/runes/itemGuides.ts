import { areaLinkFor, type SocketAreaLink } from './areaLinks'

export interface ItemGuide {
  name: string
  larzuk?: string
  find?: string
  findAreas?: SocketAreaLink[]
  buy: string
}

function area(
  difficulty: SocketAreaLink['difficulty'],
  min: number,
  max: number,
): SocketAreaLink[] {
  const link = areaLinkFor(difficulty, min, max)
  return link ? [link] : []
}

function areas(...groups: SocketAreaLink[][]): SocketAreaLink[] {
  return groups.flat()
}

/** Reusable base item advice, keyed by item and socket count. */
export const ITEM_GUIDES: Record<string, ItemGuide> = {
  'crystal-sword-4': {
    name: 'Crystal Sword',
    larzuk: 'item level 26–40 gives 4 sockets. Above 40 he gives 6, below 26 he gives 3.',
    find: 'drops from Normal onward; for a 4-socket one take one from Normal areas 26–40 (Act IV–V) or Nightmare areas 36–40 (Act I).',
    findAreas: areas(area('normal', 26, 40), area('nightmare', 36, 40)),
    buy: 'no vendor sells socketed swords; this one is drop, Larzuk or cube only.',
  },
  'broad-sword-4': {
    name: 'Broad Sword',
    larzuk: 'item level 26 or higher gives 4 sockets; its maximum is 4, so he never gives more.',
    find: 'any area level 26 or higher (Normal Act IV–V, Nightmare or Hell).',
    findAreas: areas(area('normal', 26, 43), area('nightmare', 36, 68), area('hell', 67, 87)),
    buy: 'not sold socketed by any vendor.',
  },
  'monarch-4': {
    name: 'Monarch',
    larzuk: 'any white Monarch gets 4 sockets (it caps at 4).',
    find: 'Hell only, area level 72+; the Hell Cow Level (81) drops 4-socket Monarchs.',
    findAreas: areas(area('hell', 72, 87)),
    buy: 'not an option; a Monarch is a Hell-only base and no Normal vendor stocks it.',
  },
  'paladin-shield-4': {
    name: 'Paladin shield',
    larzuk: 'any white Paladin shield with item level 26 or higher gives 4 sockets.',
    find: 'Paladin shields drop from Normal; elite bases such as Sacred Targe (character level 47) drop from area level 63+ (Nightmare 63–68 or Hell).',
    findAreas: areas(area('nightmare', 63, 68), area('hell', 67, 87)),
    buy: 'Fara in Act II Normal can sell 2–3 socket shields, but never 4; a 4-socket Paladin shield has to drop or come from Larzuk on a white one from area 26+.',
  },
  'light-armor-2': {
    name: 'Quilted Armor, Leather Armor, Hard Leather Armor or Studded Leather',
    larzuk: 'gives 2 sockets; these bases can have at most 2.',
    find: 'drop from Act I Normal onward; any item level works because the base caps at 2.',
    findAreas: areas(area('normal', 1, 43)),
    buy: 'Fara in Act II Normal can sell 2-socket armors.',
  },
  'mage-plate-3': {
    name: 'Mage Plate',
    larzuk:
      'Hell, area level 60+, caps at 3 so he always gives 3; Dusk Shroud and Archon Plate cap at 4 and would get 4, too many for this runeword.',
    find: 'drops from area level 60+ (Nightmare 60–68 and Hell).',
    findAreas: areas(area('nightmare', 60, 68), area('hell', 67, 87)),
    buy: 'not sold by Normal vendors; find one or use the cube.',
  },
  'dusk-archon-4': {
    name: 'Dusk Shroud or Archon Plate',
    larzuk: 'Hell; Dusk Shroud 65+, Archon Plate 84+; both get 4.',
    find: 'Dusk Shroud Hell 65+, Archon Plate Hell 84+ (the Hell Cow Level at 81 is too low for Archon Plate).',
    findAreas: areas(area('hell', 65, 87), area('hell', 84, 87)),
    buy: 'not sold by Normal vendors; find one or use the cube.',
  },
  'scimitar-2': {
    name: 'Scimitar',
    larzuk:
      'a Scimitar caps at 2 sockets so he always gives 2; other 2-cap bases: Short Sword, Saber, Falchion, Hand Axe, Club or Mace; do not bring a Crystal Sword or an axe (Larzuk gives those 3–4).',
    find: 'drops from Normal Act I onward.',
    findAreas: areas(area('normal', 1, 43)),
    buy: 'Charsi in Act I Normal sells 2-socket Scimitars.',
  },
  'flail-4': {
    name: 'Flail',
    larzuk: 'item level 26–40 gives 4 sockets; above 40 he gives 5, below 26 he gives 3.',
    find: 'Normal 26–40 or Nightmare 36–40.',
    findAreas: areas(area('normal', 26, 40), area('nightmare', 36, 40)),
    buy: 'no Normal vendor sells a 4-socket Flail; find one or use the cube.',
  },
  'staff-4': {
    name: 'Any staff',
    larzuk:
      'staves cap at 5 sockets (item level 25 or less) or 6 (item level 26+), so Larzuk never gives 4; find a 4-socket staff that dropped or use the cube (a 26+ staff rolls up to 6, not 4).',
    find: 'staves drop from Normal onward; 4-socket ones are drops or cube results.',
    buy: 'no Normal vendor sells 4-socket staves; the Flail above is the usual base.',
  },
  'flail-5': {
    name: 'Flail',
    larzuk: 'item level 41+ gives 5 sockets (it caps at 5).',
    find: 'Nightmare 41–68 or Hell.',
    findAreas: areas(area('nightmare', 41, 68), area('hell', 67, 87)),
    buy: 'no Normal vendor sells a 5-socket Flail; find one or use the cube.',
  },
  'flail-3': {
    name: 'Flail',
    larzuk: 'item level 25 or less gives 3 sockets (Normal Act I–II); above that he gives 4.',
    find: 'Normal areas 1–25, or find a 3-socket Flail anywhere.',
    findAreas: areas(area('normal', 1, 25)),
    buy: 'no Normal vendor sells a 3-socket Flail; find one or use the cube.',
  },
  'phase-blade-5': {
    name: 'Phase Blade',
    larzuk: 'a Phase Blade caps at 6 sockets, so he gives 6, not 5; the base only drops from area level 73+ (Hell).',
    find: 'Hell area level 73+; look for one that dropped with 5 sockets.',
    findAreas: areas(area('hell', 73, 87)),
    buy: 'not sold by Normal vendors; Hell-only base.',
  },
  'axe-5': {
    name: 'Ettin Axe or Decapitator',
    larzuk:
      'Hell; Ettin Axe from area level 70+ and Decapitator from 73+; both cap at 5 sockets, so he gives 5. Berserker Axe and Champion Axe cap at 6 and would get 6.',
    find: 'Hell, area level 70+',
    findAreas: areas(area('hell', 70, 87)),
    buy: 'not sold by Normal vendors; Hell-only bases.',
  },
  'colossus-blade-6': {
    name: 'Colossus Blade',
    larzuk: 'Hell, area level 85, gives 6; the Hell Cow Level (81) is too low.',
    find: 'Hell area level 85.',
    findAreas: areas(area('hell', 85, 85)),
    buy: 'not sold by Normal vendors; Hell-only bases.',
  },
  'colossus-blade-or-zerker-6': {
    name: 'Colossus Blade or Berserker Axe',
    larzuk: 'Hell, area level 85, gives 6; the Hell Cow Level (81) is too low.',
    find: 'Hell area level 85.',
    findAreas: areas(area('hell', 85, 85)),
    buy: 'not sold by Normal vendors; Hell-only bases.',
  },
  'balrog-4': {
    name: 'Balrog Blade',
    larzuk:
      'Hell area level 71+, caps at 4 so he always gives 4; ethereal is fine because Oath is Indestructible.',
    find: 'Hell area level 71+.',
    findAreas: areas(area('hell', 71, 87)),
    buy: 'not sold by Normal vendors.',
  },
  'oath-other-4': {
    name: 'Small Crescent, Feral Axe or Legendary Mallet',
    larzuk:
      'all three cap at 4 sockets, so he gives 4. Small Crescent drops from area level 61+, Feral Axe from 57+ and Legendary Mallet from 82+. Other elite axes and maces cap at 5–6 and would get 5–6.',
    find: 'Hell; Small Crescent 61+, Feral Axe 57+, Legendary Mallet 82+ (Nightmare areas 57–68 and Hell)',
    findAreas: areas(area('nightmare', 57, 68), area('hell', 67, 87)),
    buy: 'not sold by Normal vendors; find one or use the cube.',
  },
  'polearm-insight-4': {
    name: 'Any 4-socket polearm (for the Act II mercenary)',
    larzuk:
      'a white polearm at item level 26–40 gets 4 from Larzuk; below 26 he gives 3, above 40 he gives 6.',
    find: 'Normal areas 26–40 (Act IV–V); the Normal Cow Level (area 28) drops 4-socket polearms.',
    findAreas: areas(area('normal', 26, 40)),
    buy: 'Fara in Act II Normal sells 2–3 socket polearms, not 4; a 4-socket one has to drop or come from Larzuk.',
  },
  'colossus-voulge-4': {
    name: 'Colossus Voulge',
    larzuk:
      'Hell, area level 64+, caps at 4 so he always gives 4; Thresher and Cryptic Axe cap at 5 and Giant Thresher at 6, so those must drop with 4 sockets (Hell Cow Level, 81) or come from the cube.',
    find: 'Hell 64+.',
    findAreas: areas(area('hell', 67, 87)),
    buy: 'not sold by Normal vendors.',
  },
  'bow-insight-4': {
    name: 'Bow',
    larzuk:
      'item level 26–40 gives 4 sockets (bows cap at 4 in that range; above 40 he gives 6, below 26 he gives 3).',
    find: 'Normal areas 26–40 or Nightmare areas 36–40',
    findAreas: areas(area('normal', 26, 40), area('nightmare', 36, 40)),
    buy: 'no Normal vendor sells 4-socket bows; find one or use the cube.',
  },
  'staff-insight-4': {
    name: 'Staff',
    larzuk:
      'staves cap at 5 sockets at item level 25 or less and 6 at item level 26+, so Larzuk never gives 4; find a 4-socket staff that dropped or use the cube (a 26+ staff rolls up to 6, not 4).',
    find: 'staves drop from Normal onward; a 4-socket one is a drop or cube result.',
    buy: 'no Normal vendor sells 4-socket staves.',
  },
  'thresher-5': {
    name: 'Thresher',
    larzuk:
      'Hell area level 71+, caps at 5 so he always gives 5; Cryptic Axe also caps at 5 and Giant Thresher caps at 6, so those get more.',
    find: 'Hell area level 71+; the Hell Cow Level (81) drops 5-socket polearms.',
    findAreas: areas(area('hell', 71, 87)),
    buy: 'not sold by Normal vendors.',
  },
  'bow-5': {
    name: 'Matriarchal Bow or Grand Matron Bow',
    larzuk: 'both cap at 5 sockets so he gives 5; a Hydra Bow caps at 6 and would get 6.',
    find: 'Matriarchal Bow from area level 53+ (late Nightmare or Hell), Grand Matron Bow from 78+ (Hell).',
    findAreas: areas(area('nightmare', 53, 68), area('hell', 67, 87)),
    buy: 'not sold by Normal vendors.',
  },
  'staff-2': {
    name: 'Staff',
    larzuk: 'staves never get 2 sockets from Larzuk.',
    find: 'staves drop from Normal onward.',
    buy: 'Akara (Act I Normal) and Drognan (Act II Normal) sell 2-socket staves (a Sorceress wants +3 to Fire Ball).',
  },
  'staff-6': {
    name: 'Staff',
    larzuk: 'item level 26 or higher gives 6 sockets; item level 25 or less gives 5.',
    find: 'Normal 26–43, Nightmare 36–68 or Hell.',
    findAreas: areas(area('normal', 26, 43), area('nightmare', 36, 68), area('hell', 67, 87)),
    buy: 'no Normal vendor sells 6-socket staves; find one or use the cube.',
  },
  'helm-2': {
    name: 'Helm',
    larzuk:
      'any white helm with item level 40 or less gets 2 sockets (Normal or early Nightmare).',
    find: 'drops from Normal onward.',
    findAreas: areas(area('normal', 1, 43), area('nightmare', 36, 40)),
    buy: 'Fara in Act II Normal sells 2-socket helms.',
  },
  'helm-3': {
    name: 'Helm',
    larzuk: 'item level 41 or higher gives 3 sockets; below 41 he gives 2.',
    find: 'Nightmare 41–68 or Hell.',
    findAreas: areas(area('nightmare', 41, 68), area('hell', 67, 87)),
    buy: 'Fara in Act II Normal sells only 2-socket helms; find one or use Larzuk on a 41+ white helm.',
  },
  'shield-2': {
    name: 'Bone Shield, Spiked Shield or Small Shield',
    larzuk: 'these bases cap at 2 so he always gives 2; other shields get 3–4.',
    find: 'drop from Normal Act I onward.',
    findAreas: areas(area('normal', 1, 43)),
    buy: 'Fara in Act II Normal can sell 2-socket shields.',
  },
  'voodoo-head-2': {
    name: 'Voodoo Head (Necromancer shield)',
    larzuk: 'these bases cap at 2 sockets, so any white Voodoo Head gets 2.',
    find: 'drop from Normal onward',
    findAreas: areas(area('normal', 1, 43)),
    buy: 'no Normal vendor sells socketed Voodoo Heads; find one or use the cube.',
  },
  'grimoire-2': {
    name: 'Grimoire',
    larzuk: '2 sockets at item level 25 or less; at item level 26+ he can give 3.',
    find: 'a 2-socket drop or the cube is the reliable route.',
    buy: 'no Normal vendor sells socketed grimoires; find one or use the cube.',
  },
  'auric-shield-2': {
    name: 'Paladin shield (auric)',
    larzuk:
      'Paladin shields cap at 3–4 sockets and never get 2 from Larzuk: find a 2-socket one that dropped or use the cube.',
    find: 'Paladin shields drop from Normal onward.',
    buy: 'Fara in Act II Normal can sell 2-socket shields.',
  },
  'shield-3': {
    name: 'Kite Shield or Large Shield',
    larzuk: 'both cap at 3 so he gives 3.',
    find: 'drop from Normal Act I–II onward.',
    findAreas: areas(area('normal', 1, 43)),
    buy: 'Fara in Act II Normal can sell 3-socket shields.',
  },
  'claw-3': {
    name: 'Claw',
    larzuk:
      'claws cap at 3 sockets; item level 26 or higher gives 3, below 26 he gives 2.',
    find: 'Normal 26–40 or Nightmare 36–40.',
    findAreas: areas(area('normal', 26, 40), area('nightmare', 36, 40)),
    buy: 'no Normal vendor sells 3-socket claws (Charsi sells 2-socket Katars only).',
  },
  'dagger-3': {
    name: 'Dagger',
    larzuk:
      'item level 26 or higher gives 3 sockets; below 26 he gives 2; Blade, Cinquedeas, Fanged Knife and Legend Spike cap at 3.',
    find: 'Normal 26–40 or Nightmare 36–40.',
    findAreas: areas(area('normal', 26, 40), area('nightmare', 36, 40)),
    buy: 'no Normal vendor sells 3-socket daggers; find one or use the cube.',
  },
  'wand-2': {
    name: 'Wand',
    larzuk: 'wands cap at 2 so any white wand gets 2.',
    find: 'drop from Normal Act I onward.',
    findAreas: areas(area('normal', 1, 43)),
    buy: 'Drognan in Act II Normal sells wands.',
  },
  'two-hander-6': {
    name: 'Two-handed weapon',
    larzuk:
      'Colossus Blade, War Pike, Archon Staff and Giant Thresher cap at 6 and drop in Hell area level 85; he gives 6.',
    find: 'Hell 85.',
    findAreas: areas(area('hell', 85, 85)),
    buy: 'not sold by Normal vendors.',
  },
  'weapon-5': {
    name: 'Weapon',
    larzuk:
      'bases that cap at 5 from Hell (Thresher, Cryptic Axe, Grand Matron Bow, area level 71+) get 5; bases capping at 6 get 6.',
    find: 'Hell 71+ or find a 5-socket drop.',
    findAreas: areas(area('hell', 71, 87)),
    buy: 'not sold by Normal vendors.',
  },
  'weapon-4': {
    name: 'Weapon',
    larzuk:
      'most elite weapons get 5–6 from Larzuk, too many for 4 sockets; use a base that caps at 4 (Balrog Blade, Colossus Voulge) or one that dropped with 4 sockets.',
    find: 'Hell 4-socket drop (for example Balrog Blade from area 71+) or cube.',
    findAreas: areas(area('hell', 71, 87)),
    buy: 'not sold by Normal vendors.',
  },
  'weapon-3': {
    name: 'Weapon',
    larzuk:
      'item level 25 or less gives 3 sockets on swords, maces and polearms (Normal areas 1–25); bows and spears also give 3 at 25 or less; axes and claws get more, so find a 3-socket drop or cube for those.',
    find: 'Normal 1–25 or a 3-socket drop.',
    findAreas: areas(area('normal', 1, 25)),
    buy: 'no Normal vendor sells 3-socket versions of these bases; find one or use the cube.',
  },
  'neophyte-2': {
    name: 'Any 2-socket base (orbs, claws, scepters, clubs or staves)',
    larzuk:
      'only low-level orbs, claws and clubs (item level 25 or less) get 2 from Larzuk; scepters and staves cap higher.',
    find: 'a 2-socket drop from Normal or the cube.',
    buy: 'Akara in Act I Normal sells 2-socket staves and scepters; orbs, claws and clubs have to drop or come from the cube.',
  },
  'polearm-spear-staff-4': {
    name: 'Any 4-socket polearm, spear or staff',
    larzuk:
      'a white polearm at item level 26–40 gets 4 from Larzuk (below 26 he gives 3, above 40 he gives 6); Thresher, Cryptic Axe and Giant Thresher cap higher, so find a 4-socket one or use the cube.',
    find: 'Normal 26–40 or Nightmare 36–40 for a 4-socket polearm; a 4-socket spear or staff is a lucky drop.',
    findAreas: areas(area('normal', 26, 40), area('nightmare', 36, 40)),
    buy: 'Fara in Act II Normal sells 2–3 socket polearms, never 4; a 4-socket one has to drop or come from Larzuk.',
  },
}
