import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const bone = () => src(SOURCE.mrBone)
const planner = () => src(SOURCE.mrPlanner)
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
  opt('budget', 'Spirit', '+2 all skills, mana, resistances and 25 to 35 FCR on a cheap sword base.', 'Crystal Sword 43 Str / level 0, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Tal + Thul + Ort + Amn; Spirit requires level 25', [bone(), guide(ms(8, 59)), d2data()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4, requiredStrength: 43 }),
  opt('budget', "Ume's Lament", '+2 Necromancer skills, 20 FCR and mana on a zero Strength wand.', 'Grim Wand 0 Str / level 0; Ume\'s Lament requires level 28', [bone(), d2data()], { base: 'Grim Wand', requiredStrength: 0 }),
  opt('budget', 'Wizardspike', 'Big FCR, resistances and mana on a dagger, but the Bone Knife base needs 75 Dexterity.', 'Bone Knife 38 Str / 75 Dex / level 43; Wizardspike requires level 61', [bone(), guide(ms(10, 17)), d2data()], { base: 'Bone Knife', requiredStrength: 38, requiredDexterity: 75 }),
  opt('budget', 'Blade of Ali Baba', 'Magic find and extra gold on a Tulwar for farming runs.', 'Tulwar 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', [bone(), guide(ms(10, 17)), d2data()], { base: 'Tulwar', requiredStrength: 70, requiredDexterity: 42 }),
  opt('mid', 'White', '+3 Poison and Bone skills, 20 FCR and +10 Vitality in a 2-socket Bone Wand with +2 or +3 Bone Spear.', 'Bone Wand 0 Str / level 0; 2 sockets; Dol + Io; White requires level 35', [leveling(), nightmare(hms(1, 30, 44)), bone(), d2data()], { base: 'Bone Wand', sockets: 2, requiredStrength: 0 }),
  opt('mid', 'Heart of the Oak', '+3 all skills, 40 FCR and resistances, but the Flail base needs 35 Dexterity.', 'Flail 41 Str / 35 Dex / level 0; 4 sockets; Ko + Vex + Pul + Thul; Heart of the Oak requires level 55', [bone(), d2data()], { base: 'Flail', runewordId: 'heart-of-the-oak', sockets: 4, requiredStrength: 41, requiredDexterity: 35 }),
  opt('best', 'White in an Unearthed Wand', 'The planner best-in-slot White base with +3 Bone Spear staffmods, plus +3 Decrepify or +3 Corpse Explosion if you roll it.', 'Unearthed Wand 25 Str / level 64; 2 sockets; Dol + Io; White requires level 35', [bone(), planner(), d2data()], { base: 'Unearthed Wand', sockets: 2, requiredStrength: 25 }),
])

const offhand = slot('offhand', 'Shield or necromancer head', [
  opt('budget', "Ancient's Pledge", '+48 all resistances in a cheap 3-socket shield; Kite Shield avoids the Large Shield movement penalty.', 'Kite Shield 47 Str, Large Shield 34 Str or Gothic Shield 60 Str; 3 sockets; Ral + Ort + Tal; Ancient\'s Pledge requires level 21', [leveling(), normal(hms(2, 42, 0)), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requiredStrength: 47 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and 25 magic find in a 2-socket head or shield.', 'Any 2-socket necromancer head (Preserved Head 12 Str / level 3 to Demon Head 25 Str / level 18) or 2-socket shield; Shael + Eth; Rhyme requires level 29', [guide(ms(13, 24)), d2data()], { base: '2-socket necromancer head', runewordId: 'rhyme', sockets: 2, requiredStrength: 12 }),
  opt('budget', 'Splendor', '+1 all skills, 10 FCR and 20 mana in a cheap 2-socket head or shield.', 'Any 2-socket necromancer head such as Demon Head 25 Str / level 18 or a 2-socket shield; Eth + Lum; Splendor requires level 37', [leveling(), planner(), d2data()], { base: '2-socket necromancer head', sockets: 2, requiredStrength: 25 }),
  opt('mid', 'Lidless Wall', '+1 all skills, 20 FCR, mana and mana per kill on a Grim Shield.', 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41', [bone(), d2data()], { base: 'Grim Shield', requiredStrength: 58 }),
  opt('mid', 'Homunculus', '+2 Necromancer skills, +40 all resistances, +20 Energy and 30 FBR.', 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42', [leveling(), guide(ms(12, 49)), d2data()], { base: 'Heirophant Trophy', requiredStrength: 58 }),
  opt('mid', "Trang-Oul's Wing", '+2 Poison and Bone skills, resistances and block on a Cantor Trophy.', 'Cantor Trophy 50 Str / level 36; 2 sockets; Trang-Oul\'s Wing requires level 54', [bone(), d2data()], { base: 'Cantor Trophy', sockets: 2, requiredStrength: 50 }),
  opt('best', 'Spirit Monarch', '+2 all skills, 25 to 35 FCR, 55 FHR and big mana, but the Monarch base costs 156 Strength.', 'Monarch 156 Str / level 54; 4 sockets; Tal + Thul + Ort + Amn; Spirit requires level 25', [bone(), guide(ms(12, 49)), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requiredStrength: 156 }),
  opt('best', 'Darkforce Spawn', '+1 to +3 Poison and Bone skills, 30 FCR and +10% mana on a 106 Strength head.', 'Bloodlord Skull 106 Str / level 65; 2 sockets; Darkforce Spawn requires level 64', [bone(), guide(ms(13, 52)), d2data()], { base: 'Bloodlord Skull', sockets: 2, requiredStrength: 106 }),
  opt('best', 'Stormshield', '35% damage reduction and high block on a Monarch; mainly a Hardcore option.', 'Monarch 156 Str / level 54; Stormshield requires level 73', [bone(), d2data()], { base: 'Monarch', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, +10 Energy, lightning resistance and damage reduction on a cheap 2-socket helm.', 'Cap 0 Str, Skull Cap 15 Str, Mask 23 Str or Crown 55 Str; 2 sockets; Ort + Sol; Lore requires level 27', [leveling(), nightmare(hms(2, 53, 24)), d2data()], { base: '2-socket helm', runewordId: 'lore', sockets: 2 }),
  opt('budget', 'Peasant Crown', '+1 all skills, Energy and faster run/walk on a War Hat.', 'War Hat 20 Str / level 22; Peasant Crown requires level 28', [bone(), d2data()], { base: 'War Hat', requiredStrength: 20 }),
  opt('budget', 'Tarnhelm', '+1 all skills and magic find on a low Strength Skull Cap.', 'Skull Cap 15 Str / level 0; Tarnhelm requires level 15', [bone(), d2data()], { base: 'Skull Cap', requiredStrength: 15 }),
  opt('budget', 'Wormskull', '+1 Necromancer skills, life and poison resistance on a Bone Helm.', 'Bone Helm 25 Str / level 0; Wormskull requires level 21', [bone(), d2data()], { base: 'Bone Helm', requiredStrength: 25 }),
  opt('mid', "Trang-Oul's Guise", '+2 Poison and Bone skills, resistances and FHR on a heavy Bone Visage.', 'Bone Visage 106 Str / level 63; Trang-Oul\'s Guise requires level 65', [bone(), d2data()], { base: 'Bone Visage', requiredStrength: 106 }),
  opt('mid', 'Rare circlet or Coronet', 'Rare circlet with +2 Necromancer skills, FCR, resistances and life on a zero Strength base.', 'Circlet 0 Str / level 16, Coronet 0 Str / level 39 or Tiara 0 Str / level 52; rare caster stats', [bone(), d2data()], { base: 'Circlet', requiredStrength: 0 }),
  opt('mid', 'Magic +3 Poison and Bone Circlet', 'Magic circlet with +3 Poison and Bone skills on a zero Strength base before you find a Diadem.', 'Circlet 0 Str / level 16 or Coronet 0 Str / level 39; magic with +3 Poison and Bone skills', [bone(), d2data()], { base: 'Circlet', requiredStrength: 0 }),
  opt('best', 'Magic +3 Poison and Bone Diadem', 'The planner best-in-slot helm with +3 Poison and Bone skills and 2 sockets for a jewel and an Um rune.', 'Diadem 0 Str / level 64; 2 sockets; magic with +3 Poison and Bone skills', [planner(), d2data()], { base: 'Diadem', sockets: 2, requiredStrength: 0 }),
  opt('best', 'Harlequin Crest', '+2 all skills, +2 all attributes, life, mana, damage reduction and 50 magic find.', 'Shako 50 Str / level 43; Harlequin Crest requires level 62', [bone(), guide(ms(9, 16)), d2data()], { base: 'Shako', requiredStrength: 50 }),
  opt('best', 'Coven', 'RotW runeword with +1 all skills, 20 FCR and magic find on a 3-socket helm; optional on d2r.', 'Any 3-socket helm such as Cap 0 Str, Mask 23 Str, Death Mask 55 Str / level 25 or Crown 55 Str; 3 sockets; Ist + Ral + Io; Coven requires level 51', [bone(), d2data()], { base: '3-socket helm', sockets: 3 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25 FCR, 25 FHR, 25 FRW and mana regeneration for Tal and Eth.', 'Quilted 12 Str, Leather 15, Hard Leather 20, Studded 27 or Ring Mail 36; 2 sockets; Tal + Eth; Stealth requires level 17', [leveling(), normal(ms(24, 1)), hell(ms(2, 19)), d2data()], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 }),
  opt('budget', 'Smoke', '+50 all resistances on a cheap 2-socket armor when Stealth leaves you short in Hell.', 'Quilted 12 Str, Leather 15, Hard Leather 20, Studded 27 or Ring Mail 36; 2 sockets; Nef + Lum; Smoke requires level 37', [bone(), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('budget', 'Skin of the Vipermagi', '+1 all skills, 30 FCR and 20 to 35 all resistances on a Serpentskin Armor.', 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29', [leveling(), guide(ms(11, 17)), d2data()], { base: 'Serpentskin Armor', requiredStrength: 43 }),
  opt('budget', 'The Spirit Shroud', '+1 all skills, Cannot Be Frozen and magic find on a Ghost Armor.', 'Ghost Armor 38 Str / level 22; The Spirit Shroud requires level 28', [bone(), guide(ms(10, 58)), d2data()], { base: 'Ghost Armor', requiredStrength: 38 }),
  opt('budget', "Que-Hegan's Wisdom", '+1 all skills, 20 FCR and mana on a Mage Plate.', 'Mage Plate 55 Str / level 25; Que-Hegan\'s Wisdom requires level 51', [bone(), d2data()], { base: 'Mage Plate', requiredStrength: 55 }),
  opt('budget', "Skullder's Ire", '+1 all skills and big magic find on a Russet Armor.', 'Russet Armor 97 Str / level 25; Skullder\'s Ire requires level 42', [bone(), d2data()], { base: 'Russet Armor', requiredStrength: 97 }),
  opt('mid', "Trang-Oul's Scales", '+2 Poison and Bone skills, resistances and faster run/walk on a Chaos Armor.', 'Chaos Armor 140 Str / level 25; Trang-Oul\'s Scales requires level 49', [bone(), d2data()], { base: 'Chaos Armor', requiredStrength: 140 }),
  opt('mid', 'Bone', '+2 Necromancer skills on a cheap 3-socket body armor.', 'Any 3-socket body armor such as Breast Plate 30 Str, Light Plate 41 Str or Mage Plate 55 Str / level 25; 3 sockets; Sol + Um + Um; Bone requires level 47', [bone(), d2data()], { base: '3-socket body armor', sockets: 3 }),
  opt('best', 'Enigma', '+2 all skills, Teleport, Strength per level and magic find; the default endgame armor.', 'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Jah + Ith + Ber; Enigma requires level 65', [bone(), guide(ms(9, 19)), planner(), d2data()], { base: '3-socket Mage Plate', runewordId: 'enigma', sockets: 3, requiredStrength: 55 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Magefist', '+1 Fire Skills raises Corpse Explosion skill level and gives 20 FCR.', 'Light Gauntlets 45 Str / level 0; Magefist requires level 23', [leveling(), nightmare(hms(2, 51, 44)), d2data()], { base: 'Light Gauntlets', requiredStrength: 45 }),
  opt('budget', 'Chance Guards', 'Magic find and extra gold for farming runs, but keep Trang-Oul\'s Claws for damage.', 'Chain Gloves 25 Str / level 0; Chance Guards requires level 15', [bone(), guide(ms(9, 1)), d2data()], { base: 'Chain Gloves', requiredStrength: 25 }),
  opt('mid', 'Rare FCR gloves', 'Rare gloves with 20 FCR and resistances as a bridge before Trang-Oul\'s Claws.', 'Any gloves base you can wear such as Chain Gloves 25 Str or Light Gauntlets 45 Str; rare with 20 FCR and resistances', [bone()], { base: 'Chain Gloves', requiredStrength: 25 }),
  opt('best', "Trang-Oul's Claws", '20 FCR and +2 Curses; the glove slot target for the endgame kit.', 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45', [guide(ms(14, 17)), bone(), d2data()], { base: 'Heavy Bracers', requiredStrength: 58 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Belt with 12 potion slots', 'A 25 Strength belt adds a third potion row and holds 12 potions.', 'Belt 25 Str; holds 12 potions', [guide(ms(6, 17)), d2data()], { base: 'Belt', requiredStrength: 25 }),
  opt('budget', 'String of Ears', 'Damage reduction and life steal on a low Strength Demonhide Sash.', 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', [guide(ms(12, 21)), bone(), repoData(), d2data()], { base: 'Demonhide Sash', requiredStrength: 20 }),
  opt('budget', 'Goldwrap', 'Magic find and extra gold on a Heavy Belt.', 'Heavy Belt 45 Str / level 0; Goldwrap requires level 27', [bone(), d2data()], { base: 'Heavy Belt', requiredStrength: 45 }),
  opt('mid', "Verdungo's Hearty Cord", 'Big life and damage reduction on a Mithril Coil, but the base needs 106 Strength.', 'Mithril Coil 106 Str / level 56; Verdungo\'s Hearty Cord requires level 63', [bone(), repoData(), d2data()], { base: 'Mithril Coil', requiredStrength: 106 }),
  opt('mid', "Trang-Oul's Girth", 'Life, resistances and Cannot Be Frozen on a high Strength Troll Belt.', 'Troll Belt 151 Str / level 62; Trang-Oul\'s Girth requires level 47', [bone(), d2data()], { base: 'Troll Belt', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20 FCR and slow on a Spiderweb Sash; a key piece of the 125 FCR setup.', 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', [bone(), planner(), hell(hms(2, 7, 3)), d2data()], { base: 'Spiderweb Sash', requiredStrength: 50 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and cold resistance on cheap Chain Boots.', 'Chain Boots 30 Str / level 0; Hsarus\' Iron Heel requires level 3', [leveling(), d2data()], { base: 'Chain Boots', requiredStrength: 30 }),
  opt('budget', "Sander's Riprap", 'Faster run/walk and life on Heavy Boots.', 'Heavy Boots 18 Str / level 0; Sander\'s Riprap requires level 20', [leveling(), d2data()], { base: 'Heavy Boots', requiredStrength: 18 }),
  opt('budget', 'Rare FRW boots with cold or lightning resist', 'Any shopped 30% to 40% faster run/walk boots with cold or lightning resistance; the playthrough ran 30 FRW boots with 14 cold resistance.', 'Any boots base such as Heavy Boots 18 Str or Demonhide Boots 20 Str / level 24; rare with faster run/walk and resistances', [hell(ms(3, 1)), guide(ms(14, 54)), d2data()], { base: 'Heavy Boots', requiredStrength: 18 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life and cold resistance on Sharkskin Boots.', 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', [bone(), guide(ms(14, 54)), d2data()], { base: 'Sharkskin Boots', requiredStrength: 47 }),
  opt('mid', 'Silkweave', 'Faster run/walk and mana on Mesh Boots.', 'Mesh Boots 65 Str / level 25; Silkweave requires level 36', [bone(), d2data()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', 'Mesh Boots 65 Str / level 25; Natalya\'s Soul requires level 25', [bone(), hell(hms(2, 6, 31)), d2data()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots.', 'Battle Boots 95 Str / level 25; Aldur\'s Advance requires level 45', [bone(), hell(hms(2, 6, 31)), d2data()], { base: 'Battle Boots', requiredStrength: 95 }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison resistance on Scarabshell Boots; the planner pick.', 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64', [bone(), planner(), d2data()], { base: 'Scarabshell Boots', requiredStrength: 91 }),
  opt('best', 'Marrowwalk', 'Strength, Vitality and Bone Prison charges on Boneweave Boots.', 'Boneweave Boots 118 Str / level 54; Marrowwalk requires level 66', [bone(), d2data()], { base: 'Boneweave Boots', requiredStrength: 118 }),
  opt('best', 'War Traveler', 'Magic find, damage and stats on Battle Boots.', 'Battle Boots 95 Str / level 25; War Traveler requires level 42', [bone(), guide(ms(14, 54)), d2data()], { base: 'Battle Boots', requiredStrength: 95 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare +1 skills amulet', '+1 Necromancer skills with life and resistances.', 'Amulet: no Strength or Dexterity requirement; rare with +1 Necromancer skills', [guide(ms(12, 10))]),
  opt('budget', 'The Eye of Etlich', '+1 skills, cold damage and life leech on a low-level amulet.', 'Amulet: no Strength or Dexterity requirement; The Eye of Etlich requires level 15', [leveling(), d2data()]),
  opt('budget', 'Telling of Beads', 'Cheap +1 all skills with resistances.', 'Amulet: no Strength or Dexterity requirement; Telling of Beads requires level 30', [leveling(), d2data()]),
  opt('mid', 'Rare +2 Necromancer amulet', 'The planner amulet: +2 Necromancer skills, 10 FCR, 30 Strength, 20 mana and 60 fire resistance.', 'Amulet: no Strength or Dexterity requirement; rare with +2 Necromancer skills, 10 FCR and Strength', [bone(), planner()]),
  opt('mid', 'Entropy Locket', 'RotW unique amulet option for RotW play; optional on d2r.', 'Amulet: no Strength or Dexterity requirement; Entropy Locket requires level 54', [bone(), d2data()]),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances.', 'Amulet: no Strength or Dexterity requirement; Mara\'s Kaleidoscope requires level 67', [bone(), guide(ms(9, 16)), d2data()]),
])

const rings = slot('ring', 'Rings', [
  opt('budget', '10% FCR ring with resistances', '10 FCR with resistances, life or mana for the 75 and 125 FCR targets.', 'Ring: no Strength or Dexterity requirement; rare or magic with 10 FCR and resistances', [guide(ms(12, 4)), bone()]),
  opt('budget', 'Nagelring', 'Magic find, Attack Rating and small lightning resistance.', 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7', [guide(ms(9, 22)), d2data()]),
  opt('mid', 'Rare FCR and dual resistance ring', '10 FCR with two resistances and life for the 75 and 125 FCR targets.', 'Ring: no Strength or Dexterity requirement; rare with 10 FCR and dual resistances', [bone()]),
  opt('mid', 'The Stone of Jordan', '+1 all skills and more mana.', 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', [bone(), guide(ms(9, 22)), hell(hms(2, 6, 31)), d2data()]),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 all skills with life on a unique ring.', 'Ring: no Strength or Dexterity requirement; Bul-Kathos\' Wedding Band requires level 58', [bone(), repoData(), d2data()]),
  opt('best', 'Sling', 'RotW unique ring with +1 to a skill, 10 FCR and 20 magic find; the planner uses two; optional on d2r.', 'Ring: no Strength or Dexterity requirement; Sling requires level 50', [planner(), d2data()]),
  opt('best', 'Opalvein', 'RotW unique ring option in the planner theorycraft profile; optional on d2r.', 'Ring: no Strength or Dexterity requirement; Opalvein requires level 50', [planner(), d2data()]),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Poison and Bone skillers and resist small charms', 'Fungal grand charms and life or resistance small charms carry the build cheaply.', 'Charms: no Strength or Dexterity requirement; Fungal Grand Charm of Vita, of Balance or plain Fungal, plus resist and life small charms', [bone(), planner()]),
  opt('mid', "Gheed's Fortune", 'Experience, extra gold and magic find on one charm.', 'Charm: no Strength or Dexterity requirement; Gheed\'s Fortune requires level 62', [bone(), d2data()]),
  opt('mid', 'Hellfire Torch and Annihilus', 'Torch gives +3 skills, resistances and stats; Annihilus gives +1 skills, stats and resistances.', 'Charms: no Strength or Dexterity requirement; Hellfire Torch requires level 75; Annihilus requires level 70', [bone(), d2data()]),
  opt('best', 'Bone Break and Flame Rift', 'Bone Break removes physical immunes and raises the physical half of Corpse Explosion; Flame Rift removes fire immunes. Add skillers and life charms around them.', 'Charms: no Strength or Dexterity requirement; Bone Break and Flame Rift require level 75', [bone(), d2data()]),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges are the only escape tool before Enigma and get you out of Bone Prison. Repair charges with a chipped gem and an Ort rune.', 'Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24', [leveling(), normal(hms(1, 26, 37)), bone(), d2data()], { base: 'staff with Teleport charges', requiredStrength: 0 }),
  opt('mid', "Naj's Puzzler", 'Teleport charges with +skills on an Elder Staff.', 'Elder Staff 44 Str / 37 Dex / level 55; Naj\'s Puzzler requires level 78', [bone(), d2data()], { base: 'Elder Staff', requiredStrength: 44, requiredDexterity: 37 }),
  opt('best', 'Call to Arms plus Spirit Monarch', 'Battle Orders and Battle Command on swap, with a Spirit Monarch in the off-hand for +skills.', 'Crystal Sword 43 Str / level 0; 5 sockets; Amn + Ral + Mal + Ist + Ohm; Call to Arms requires level 57. Spirit Monarch: Monarch 156 Str / level 54; 4 sockets; Tal + Thul + Ort + Amn; Spirit requires level 25', [bone(), planner(), d2data()], { base: '5-socket Crystal Sword', sockets: 5, requiredStrength: 43 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]
