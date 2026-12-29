import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const poison = () => src(SOURCE.mrPoison)
const repoData = () => src(SOURCE.repoData)
const d2data = () => src(SOURCE.d2data)

function opt(
  tier: GearTier,
  item: string,
  why: string,
  requirement: string,
  sources: SourceRef[],
  extra?: {
    base?: string
    runewordId?: string
    sockets?: number
    requiredStrength?: number
    requiredDexterity?: number
  },
): EndgameGearOption {
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra?.sockets !== undefined ? { sockets: extra.sockets } : {}),
    why,
    requirement,
    ...(extra?.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
    ...(extra?.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 all skills, mana, resistances and 25 to 35 FCR on a cheap sword base.', 'Crystal Sword 43 Str / level 0, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25', [leveling(), guide(ms(10, 28)), nightmare(ms(4, 28)), d2data()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4, requiredStrength: 43 }),
  opt('budget', 'White', '+3 Poison and Bone skills, 20 FCR and +10 Vitality in a 2-socket Bone Wand with +2 or +3 Poison Nova.', 'Bone Wand 0 Str / level 0; 2 sockets; Dol + Io; White requires level 35', [guide(ms(10, 48)), poison(), nightmare(ms(4, 28)), d2data()], { base: 'Bone Wand', sockets: 2, requiredStrength: 0 }),
  opt('budget', "Ume's Lament", '+2 Necromancer skills and mana on a zero Strength wand.', 'Grim Wand 0 Str / level 0; Ume\'s Lament requires level 28', [poison(), d2data()], { base: 'Grim Wand', requiredStrength: 0 }),
  opt('budget', 'Suicide Branch', '+1 all skills and FCR on a cheap Burnt Wand.', 'Burnt Wand 25 Str / level 19; Suicide Branch requires level 33', [poison(), d2data()], { base: 'Burnt Wand', requiredStrength: 25 }),
  opt('mid', 'Heart of the Oak', '+3 all skills, 40 FCR and resistances if you accept 35 Dexterity.', 'Flail 41 Str / 35 Dex / level 0; 4 sockets; Heart of the Oak requires level 55', [poison(), d2data()], { base: 'Flail', runewordId: 'heart-of-the-oak', sockets: 4, requiredStrength: 41, requiredDexterity: 35 }),
  opt('mid', 'Plague', 'Cleansing aura and Lower Resist proc on a 3-socket sword or knife base.', 'Crystal Sword 43 Str / level 0 or Fanged Knife 42 Str / 86 Dex / level 62; 3 sockets; Cham + Shael + Um; Plague requires level 67', [poison(), d2data()], { base: '3-socket sword', sockets: 3, requiredStrength: 43 }),
  opt('best', "Death's Web", 'The build definer: +2 all skills, -40 to -50% enemy poison resistance and +1 to +2 Poison and Bone skills. Socket it with a 5/5 poison facet.', 'Unearthed Wand 25 Str / level 64, 2 sockets; Death\'s Web requires level 66', [guide(ms(7, 33)), nightmare(ms(26, 39)), poison(), d2data()], { base: 'Unearthed Wand', sockets: 2, requiredStrength: 25 }),
  opt('best', 'Gemmed Crystal Sword', 'Variant with six 5/5 poison Rainbow Facets for maximum -enemy poison resistance.', 'Crystal Sword 43 Str / level 0; 6 sockets; fill with six 5/5 poison Rainbow Facets', [poison(), d2data()], { base: 'Crystal Sword', sockets: 6, requiredStrength: 43 }),
])

const offhand = slot('offhand', 'Shield or necromancer head', [
  opt('budget', "Ancient's Pledge", '+48 all resistances in a cheap 3-socket shield; Kite Shield avoids the Large Shield movement penalty.', 'Kite Shield 47 Str, Large Shield 34 Str or Gothic Shield 60 Str; 3 sockets; Ral + Ort + Tal; Ancient\'s Pledge requires level 21', [leveling(), guide(ms(13, 20)), normal(hms(4, 14, 22)), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requiredStrength: 47 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances, 25 magic find and 20% block in a 2-socket head or shield.', 'Any 2-socket necromancer head (Preserved Head 12 Str / level 3 to Demon Head 25 Str / level 18) or 2-socket shield; Shael + Eth; Rhyme requires level 29', [guide(ms(13, 24)), nightmare(ms(15, 8)), d2data()], { base: '2-socket necromancer head', runewordId: 'rhyme', sockets: 2, requiredStrength: 12 }),
  opt('budget', 'Splendor', '+1 all skills, 10 FCR and 20 mana in a cheap 2-socket head or shield.', 'Any 2-socket necromancer head (Preserved Head 12 Str / level 3 to Demon Head 25 Str / level 18) or 2-socket shield; Eth + Lum; Splendor requires level 37', [nightmare(ms(17, 38)), d2data()], { base: '2-socket necromancer head', sockets: 2, requiredStrength: 12 }),
  opt('budget', 'Venomous Demon Head', 'Magic head with +2 or +3 Poison and Bone skills as a cheap +skills off-hand.', 'Demon Head 25 Str / level 18 or other necromancer head 12 to 25 Str; magic with +Poison and Bone skills', [poison(), d2data()], { base: 'Demon Head', requiredStrength: 25 }),
  opt('mid', 'Lidless Wall', 'Cheap +1 all skills and 20 FCR at 58 Strength; prefers over Spirit Monarch if you stay low Strength.', 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41', [guide(ms(8, 44)), poison(), d2data()], { base: 'Grim Shield', requiredStrength: 58 }),
  opt('mid', 'Homunculus', '+2 Necromancer skills, +40 all resistances, +20 Energy and 30 FBR at 58 Strength.', 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42', [guide(ms(5, 40)), poison(), d2data()], { base: 'Heirophant Trophy', requiredStrength: 58 }),
  opt('mid', "Trang-Oul's Wing", '+2 Poison and Bone skills, resistances and block on a Cantor Trophy for three-piece Trang-Oul\'s.', 'Cantor Trophy 50 Str / level 36, 2 sockets; Trang-Oul\'s Wing requires level 54', [poison(), d2data()], { base: 'Cantor Trophy', sockets: 2, requiredStrength: 50 }),
  opt('mid', "Moser's Blessed Circle", 'Cheap resistance and block shield with two sockets on a low Strength base.', 'Round Shield 53 Str / level 25, 2 sockets; Moser\'s Blessed Circle requires level 31', [poison(), d2data()], { base: 'Round Shield', sockets: 2, requiredStrength: 53 }),
  opt('best', 'Spirit Monarch', '+2 all skills, 25 to 35 FCR, mana and resistances, but the Monarch base costs 156 Strength and level 54.', 'Monarch 156 Str / level 54; 4 sockets; Tal + Thul + Ort + Amn; Spirit requires level 25', [poison(), guide(ms(8, 44)), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requiredStrength: 156 }),
  opt('best', 'Darkforce Spawn', '+1 to +3 Poison and Bone skills, 30 FCR and +10% mana on a 106 Strength head.', 'Bloodlord Skull 106 Str / level 65, 2 sockets; Darkforce Spawn requires level 64', [guide(ms(13, 52)), poison(), d2data()], { base: 'Bloodlord Skull', sockets: 2, requiredStrength: 106 }),
  opt('best', 'Stormshield', '35% damage reduction and high block on a Monarch if you commit 156 Strength; mainly a Hardcore option.', 'Monarch 156 Str / level 54; Stormshield requires level 73', [poison(), d2data()], { base: 'Monarch', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, 10 Energy, 30 lightning resistance and 7 damage reduction on a cheap 2-socket helm.', 'Cap 0 Str, Skull Cap 15 Str, Mask 23 Str or Crown 55 Str; 2 sockets; Ort + Sol; Lore requires level 27', [nightmare(ms(14, 26)), hell(ms(1, 44)), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requiredStrength: 0 }),
  opt('budget', 'Peasant Crown', '+1 all skills, Energy and faster run/walk on a War Hat.', 'War Hat 20 Str / level 22; Peasant Crown requires level 28', [poison(), d2data()], { base: 'War Hat', requiredStrength: 20 }),
  opt('budget', 'Tarnhelm', '+1 all skills and magic find on a low Strength Skull Cap.', 'Skull Cap 15 Str / level 0; Tarnhelm requires level 15', [poison(), d2data()], { base: 'Skull Cap', requiredStrength: 15 }),
  opt('mid', 'Venomous Circlet of the Magus', 'Magic circlet with +2 or +3 Poison and Bone skills and 20 FCR on a zero Strength base.', 'Circlet 0 Str / level 16; magic with +Poison and Bone skills and 20 FCR', [poison(), d2data()], { base: 'Circlet', requiredStrength: 0 }),
  opt('mid', 'Rare circlet', 'Rare circlet with +2 Necromancer skills, 20 FCR, resistances and life on a zero Strength base.', 'Circlet 0 Str / level 16, Coronet 0 Str / level 39, Tiara 0 Str / level 52 or Diadem 0 Str / level 64', [poison(), d2data()], { base: 'Diadem', requiredStrength: 0 }),
  opt('mid', "Hellwarden's Will", 'RotW unique Death Mask with +1 all skills, enemy fire resistance pierce, FCR and magic find.', 'Death Mask 55 Str / level 25; Hellwarden\'s Will requires level 50', [poison(), repoData()], { base: 'Death Mask', requiredStrength: 55 }),
  opt('mid', 'Cure', '3-socket helm runeword with Cleansing for curse and poison relief.', 'Any 3-socket helm such as Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; Shael + Io + Tal; Cure requires level 35', [poison(), d2data()], { base: '3-socket helm', sockets: 3 }),
  opt('best', "Trang-Oul's Guise", '+2 Poison and Bone skills, resistances and FHR; completes three-piece Trang-Oul\'s with Claws and Wing for -25% enemy poison resistance on the helm.', 'Bone Visage 106 Str / level 63; Trang-Oul\'s Guise requires level 65', [guide(ms(11, 43)), poison(), d2data()], { base: 'Bone Visage', requiredStrength: 106 }),
  opt('best', 'Harlequin Crest', '+2 all skills, +2 all attributes, 10% life and mana, damage reduction and 50 magic find.', 'Shako 50 Str / level 43; Harlequin Crest requires level 62', [guide(ms(8, 31)), poison(), d2data()], { base: 'Shako', requiredStrength: 50 }),
  opt('best', 'Coven', 'RotW runeword with +1 all skills, FCR and magic find on a 3-socket helm.', 'Any 3-socket helm such as Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; Ist + Ral + Io; Coven requires level 51', [poison(), d2data()], { base: '3-socket helm', sockets: 3 }),
  opt('best', 'Crown of Ages', '2-socket unique Corona with resistances and damage reduction; mainly a Hardcore helm.', 'Corona 174 Str / level 66, 2 sockets; Crown of Ages requires level 82', [poison(), d2data()], { base: 'Corona', sockets: 2, requiredStrength: 174 }),
  opt('best', 'Veil of Steel', '+2 all skills and big resistances on a very heavy Spired Helm; RotW options list pick.', 'Spired Helm 192 Str / level 59; Veil of Steel requires level 73', [poison(), repoData(), d2data()], { base: 'Spired Helm', requiredStrength: 192 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25 FCR, 25 FHR, 25 FRW and mana regeneration for Tal and Eth.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Tal + Eth; Stealth requires level 17', [guide(ms(11, 9)), normal(ms(11, 38)), hell(hms(2, 36, 13)), d2data()], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 }),
  opt('budget', 'Smoke', '+50 all resistances on a cheap 2-socket armor when Stealth leaves you short in Hell.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Nef + Lum; Smoke requires level 37', [guide(ms(11, 19)), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('budget', 'Skin of the Vipermagi', '+1 all skills, 30 FCR and 20 to 35 all resistances on a Serpentskin Armor.', 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29', [guide(ms(11, 25)), d2data()], { base: 'Serpentskin Armor', requiredStrength: 43 }),
  opt('mid', "Trang-Oul's Scales", '+2 Poison and Bone skills with resistances and faster run/walk on a Chaos Armor.', 'Chaos Armor 140 Str / level 25; Trang-Oul\'s Scales requires level 49', [poison(), d2data()], { base: 'Chaos Armor', requiredStrength: 140 }),
  opt('mid', "Skullder's Ire", '+1 all skills and magic find on a Russet Armor.', 'Russet Armor 97 Str / level 25; Skullder\'s Ire requires level 42', [poison(), d2data()], { base: 'Russet Armor', requiredStrength: 97 }),
  opt('mid', 'Silks of the Victor', 'Cheap +1 all skills unique armor, though heavy at 100 Strength.', 'Ancient Armor 100 Str / level 0; Silks of the Victor requires level 28', [poison(), repoData()], { base: 'Ancient Armor', requiredStrength: 100 }),
  opt('mid', 'Bone', '+2 Necromancer skills on a cheap 3-socket body armor.', 'Any 3-socket body armor such as Breast Plate 30 Str, Light Plate 41 Str or Mage Plate 55 Str / level 25; Sol + Um + Um; Bone requires level 47', [poison(), d2data()], { base: '3-socket body armor', sockets: 3 }),
  opt('best', 'Enigma', '+2 all skills, Teleport, Strength per level and magic find; the default endgame armor.', 'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Jah + Ith + Ber; Enigma requires level 65', [guide(ms(8, 29)), poison(), d2data()], { base: '3-socket Mage Plate', runewordId: 'enigma', sockets: 3, requiredStrength: 55 }),
  opt('best', 'Bramble', '25 to 50% poison skill damage as the damage variant, at the cost of Enigma teleport.', 'Any 4-socket body armor such as Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 4 sockets; Ral + Ohm + Sur + Eth; Bramble requires level 61', [guide(ms(13, 39)), hell(hms(1, 9, 8)), poison(), d2data()], { base: '4-socket body armor', sockets: 4, requiredStrength: 55 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Magefist', '+1 fire skills raises Corpse Explosion damage and gives 20 FCR.', 'Light Gauntlets 45 Str / level 0; Magefist requires level 23', [guide(ms(14, 50)), d2data()], { base: 'Light Gauntlets', requiredStrength: 45 }),
  opt('budget', 'Frostburn', 'More mana and +5% maximum mana for cheap.', 'Gauntlets 60 Str / level 0; Frostburn requires level 29', [guide(ms(14, 50)), d2data()], { base: 'Gauntlets', requiredStrength: 60 }),
  opt('budget', 'Chance Guards', 'Magic find and extra gold for farming runs, but keep Trang-Oul\'s Claws for damage.', 'Chain Gloves 25 Str / level 0; Chance Guards requires level 15', [guide(ms(14, 50)), d2data()], { base: 'Chain Gloves', requiredStrength: 25 }),
  opt('mid', 'Rare FCR gloves', 'Rare gloves with 20 FCR, resistances and life as a bridge before Trang-Oul\'s Claws.', 'Any gloves base you can wear, such as Chain Gloves 25 Str or Light Gauntlets 45 Str; rare with 20 FCR', [poison()], { base: 'Chain Gloves', requiredStrength: 25 }),
  opt('best', "Trang-Oul's Claws", '20 FCR and +25% poison skill damage; the only glove for this character.', 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45', [guide(ms(14, 41)), hell(hms(2, 36, 49)), d2data()], { base: 'Heavy Bracers', requiredStrength: 58 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Belt with 12 potion slots', 'A 25 Strength belt adds a third potion row and is the first gear upgrade.', 'Belt 25 Str; holds 12 potions', [normal(hms(1, 9, 11)), guide(ms(12, 18)), d2data()], { base: 'Belt', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', 'Magic find and extra gold on a Heavy Belt; MrLlamaSC swaps to it before Chance Guards.', 'Heavy Belt 45 Str / level 0; Goldwrap requires level 27', [guide(ms(11, 39)), guide(ms(10, 12)), d2data()], { base: 'Heavy Belt', requiredStrength: 45 }),
  opt('budget', 'String of Ears', 'Damage reduction, life steal and FHR on a low Strength Demonhide Sash.', 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', [guide(ms(11, 39)), d2data()], { base: 'Demonhide Sash', requiredStrength: 20 }),
  opt('mid', 'Crafted caster belt', 'FCR, mana, resistances and life on a cheap crafted belt.', 'Crafted item: no Strength or Dexterity requirement.', [poison()]),
  opt('mid', "Verdungo's Hearty Cord", 'Life and damage reduction on a Mithril Coil.', 'Mithril Coil 106 Str / level 56; Verdungo\'s Hearty Cord requires level 63', [poison(), d2data()], { base: 'Mithril Coil', requiredStrength: 106 }),
  opt('mid', "Thundergod's Vigor", 'Lightning resistance and absorb for Burning Souls; costs 110 Strength.', 'War Belt 110 Str / level 25; Thundergod\'s Vigor requires level 47', [poison(), repoData()], { base: 'War Belt', requiredStrength: 110 }),
  opt('mid', "Gheed's Wager", 'RotW unique Troll Belt for extra gold and magic find if you have the Strength.', 'Troll Belt 151 Str / level 62; Gheed\'s Wager requires level 71', [poison(), d2data()], { base: 'Troll Belt', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20 FCR and slow on a Spiderweb Sash; key piece of the 125 FCR setup.', 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', [poison(), d2data()], { base: 'Spiderweb Sash', requiredStrength: 50 }),
  opt('best', "Trang-Oul's Girth", 'Life, resistances and Cannot Be Frozen for three-piece Trang-Oul\'s on a high Strength Troll Belt.', 'Troll Belt 151 Str / level 62; Trang-Oul\'s Girth requires level 47', [poison(), d2data()], { base: 'Troll Belt', requiredStrength: 151 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Rare FRW boots with resistances', '30% to 40% faster run/walk with cold and lightning resistance; the playthrough ran 30 FRW boots with 14 cold resistance.', 'Any boots base you can wear, such as Heavy Boots 18 Str or Demonhide Boots 20 Str / level 24', [nightmare(hms(2, 30, 43)), hell(ms(1, 44))], { base: 'Heavy Boots', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and cold resistance on cheap Chain Boots.', 'Chain Boots 30 Str / level 0; Hsarus\' Iron Heel requires level 3', [leveling(), d2data()], { base: 'Chain Boots', requiredStrength: 30 }),
  opt('budget', "Sander's Riprap", 'Faster run/walk and life on Heavy Boots.', 'Heavy Boots 18 Str / level 0; Sander\'s Riprap requires level 20', [leveling(), d2data()], { base: 'Heavy Boots', requiredStrength: 18 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life and cold resistance on Sharkskin Boots.', 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', [poison(), guide(ms(15, 2)), d2data()], { base: 'Sharkskin Boots', requiredStrength: 47 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', 'Mesh Boots 65 Str / level 25; Natalya\'s Soul requires level 25', [poison(), d2data()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('mid', 'Rite of Passage', 'Cheap faster run/walk and life on Demonhide Boots.', 'Demonhide Boots 20 Str / level 24; Rite of Passage requires level 29', [poison(), d2data()], { base: 'Demonhide Boots', requiredStrength: 20 }),
  opt('best', 'War Traveler', 'Magic find, damage and stats on Battle Boots.', 'Battle Boots 95 Str / level 25; War Traveler requires level 42', [poison(), guide(ms(15, 2)), d2data()], { base: 'Battle Boots', requiredStrength: 95 }),
  opt('best', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots.', 'Battle Boots 95 Str / level 25; Aldur\'s Advance requires level 45', [poison(), d2data()], { base: 'Battle Boots', requiredStrength: 95 }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison resistance on Scarabshell Boots.', 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64', [poison(), d2data()], { base: 'Scarabshell Boots', requiredStrength: 91 }),
  opt('best', 'Sapphire Chain Boots of Acceleration', 'RotW options list magic boots with cold resistance and faster run/walk on a low Strength base.', 'Chain Boots 30 Str / level 0; magic with Sapphire cold resistance and Acceleration faster run/walk', [poison(), d2data()], { base: 'Chain Boots', requiredStrength: 30 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Telling of Beads', 'Cheap +1 all skills with resistances.', 'Amulet: no Strength or Dexterity requirement; Telling of Beads requires level 30', [poison(), d2data()]),
  opt('budget', 'The Eye of Etlich', '+1 skills, cold damage and life leech on a low-level amulet.', 'Amulet: no Strength or Dexterity requirement; The Eye of Etlich requires level 15', [guide(ms(12, 27)), d2data()]),
  opt('budget', 'Rare +1 skills amulet', '+1 Necromancer skills with resistances or 10 FCR.', 'Amulet: no Strength or Dexterity requirement; rare with +Necromancer skills', [guide(ms(12, 27)), nightmare(ms(3, 44))]),
  opt('mid', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances.', 'Amulet: no Strength or Dexterity requirement; Mara\'s Kaleidoscope requires level 67', [poison(), d2data()]),
  opt('mid', 'Venomous Amulet of the Apprentice', 'Magic +2 or +3 Poison and Bone skills with 10 FCR.', 'Amulet: no Strength or Dexterity requirement; magic with +Poison and Bone skills and 10 FCR', [poison()]),
  opt('mid', 'Caster Crafted Amulet', 'Crafted amulet with FCR, +skills, resistances and mana.', 'Amulet: no Strength or Dexterity requirement; crafted caster amulet', [poison()]),
  opt('best', 'Rare +2 Necromancer amulet', '+2 Necromancer skills with 10 to 20 FCR, resistances and life.', 'Amulet: no Strength or Dexterity requirement; rare with +2 Necromancer skills and 10 to 20 FCR', [poison()]),
  opt('best', 'Venomous Amulet of Teleportation', '+Poison and Bone skills with Teleport charges as the pre-Enigma mobility option.', 'Amulet: no Strength or Dexterity requirement; magic with +Poison and Bone skills and Teleport charges', [poison(), guide(ms(12, 27))]),
])

const rings = slot('ring', 'Rings', [
  opt('budget', '10% FCR ring with resistances', '10 FCR with resistance, life, mana, Strength or Dexterity for cheap.', 'Ring: no Strength or Dexterity requirement; rare or magic with 10 FCR and resistances', [guide(ms(12, 47))]),
  opt('budget', 'Nagelring', 'Magic find, Attack Rating and small lightning resistance.', 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7', [guide(ms(10, 22)), d2data()]),
  opt('mid', 'Rare FCR and dual resistance ring', '10 FCR with two resistances and life for the 75 and 125 FCR targets.', 'Ring: no Strength or Dexterity requirement; rare with 10 FCR and dual resistances', [poison()]),
  opt('mid', 'Blood Crafted Ring', 'Life, life steal and extra stats on a cheap crafted ring.', 'Ring: no Strength or Dexterity requirement; crafted Blood ring', [poison()]),
  opt('mid', 'Fortuitous Ring of Fortune', 'Magic find ring for farming runs once clear speed is safe.', 'Ring: no Strength or Dexterity requirement; magic with magic find', [poison()]),
  opt('mid', 'Wisp Projector', 'Lightning absorb and magic find on a unique ring.', 'Ring: no Strength or Dexterity requirement; Wisp Projector requires level 76', [poison(), d2data()]),
  opt('mid', 'Opalvein or Sling', 'RotW unique rings listed by Maxroll as gear options.', 'Ring: no Strength or Dexterity requirement; RotW unique requires level 50', [poison()]),
  opt('best', 'The Stone of Jordan', '+1 all skills and more mana.', 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', [poison(), guide(ms(8, 11)), d2data()]),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills with life on a unique ring.', 'Ring: no Strength or Dexterity requirement; Bul-Kathos\' Wedding Band requires level 58', [poison(), repoData()]),
  opt('best', 'The Stone of Jordan plus 10 FCR ring', '+1 skills from Stone of Jordan plus 10 FCR and dual resistances on a rare ring to hit the breakpoint.', 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', [poison(), guide(ms(8, 11))]),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Fungal grand charms and resistance small charms', '+Poison and Bone skillers plus life and resistance small charms carry the build cheaply.', 'Charms: no Strength or Dexterity requirement; Fungal Grand Charm of Vita, of Balance or plain Fungal', [poison(), guide(ms(12, 27))]),
  opt('mid', "Gheed's Fortune", 'Experience, extra gold and magic find on one charm.', 'Charm: no Strength or Dexterity requirement; Gheed\'s Fortune requires level 62', [poison(), d2data()]),
  opt('mid', 'Hellfire Torch and Annihilus', 'Torch gives +3 skills, resistances and stats; Annihilus gives +1 skills, stats and resistances.', 'Charms: no Strength or Dexterity requirement; Hellfire Torch requires level 75; Annihilus requires level 70', [poison(), d2data()]),
  opt('best', 'Rotting Fissure, Flame Rift and Bone Break', 'Sunders remove poison, fire and physical immunities for the curse and Corpse Explosion rotation; add skillers and life charms around them.', 'Charms: no Strength or Dexterity requirement; Rotting Fissure, Flame Rift and Bone Break require level 75', [poison(), d2data()]),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges are the only escape tool and gather the mercenary; repair charges with a chipped gem and an Ort rune.', 'Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24', [normal(hms(2, 24, 5)), hell(ms(24, 26)), poison(), d2data()], { base: 'staff with Teleport charges', requiredStrength: 0 }),
  opt('mid', "Naj's Puzzler", 'Teleport charges with +skills on an Elder Staff.', 'Elder Staff 44 Str / 37 Dex / level 55; Naj\'s Puzzler requires level 78', [poison(), d2data()], { base: 'Elder Staff', requiredStrength: 44, requiredDexterity: 37 }),
  opt('best', 'Call to Arms plus Spirit Monarch or Lidless Wall', 'Battle Orders and Battle Command on swap, with a Spirit Monarch or Lidless Wall in the off-hand for +skills.', 'Crystal Sword 43 Str / level 0; 5 sockets; Amn + Ral + Mal + Ist + Ohm; Call to Arms requires level 57. Spirit Monarch: Monarch 156 Str / level 54; Spirit requires level 25', [poison(), hell(hms(1, 9, 37)), guide(ms(8, 44)), d2data()], { base: '5-socket Crystal Sword', sockets: 5, requiredStrength: 43 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]
