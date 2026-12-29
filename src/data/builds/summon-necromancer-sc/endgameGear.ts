import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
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
  opt('budget', 'Spirit', '+2 all skills, mana, resistances and FCR on a cheap sword base.', 'Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25', [leveling(), nightmare(1870), hell(636)], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4, requiredStrength: 43 }),
  opt('budget', 'White', '+4 Skeleton Mastery and Poison and Bone skills on a cheap 2-socket Bone Wand.', 'Bone Wand 0 Str; 2 sockets; White requires level 35', [leveling(), guide(644)], { base: 'Bone Wand', requiredStrength: 0 }),
  opt('budget', 'Arm of King Leoric', 'Strong summoner wand with +skills and skeleton bonuses when it drops.', 'Tomb Wand 25 Str / level 25; Arm of King Leoric requires level 36', [guide(560), d2data(), summoner()], { base: 'Tomb Wand', requiredStrength: 25 }),
  opt('budget', "Ume's Lament", '+2 Necromancer skills and mana on a zero Strength wand.', 'Grim Wand 0 Str; Ume\'s Lament requires level 28', [guide(560), summoner()], { base: 'Grim Wand', requiredStrength: 0 }),
  opt('budget', 'Suicide Branch', 'Cheap +1 skills and FCR wand while you wait for Heart of the Oak or a Spirit sword.', 'Burnt Wand 25 Str / level 19; Suicide Branch requires level 33', [summoner()], { base: 'Burnt Wand', requiredStrength: 25 }),
  opt('mid', 'Heart of the Oak', '+3 all skills, 40% FCR and resistances; strong caster weapon if you accept 35 Dexterity.', 'Flail 41 Str / 35 Dex; 4 sockets; Heart of the Oak requires level 55', [guide(560), summoner()], { base: 'Flail', runewordId: 'heart-of-the-oak', sockets: 4, requiredStrength: 41, requiredDexterity: 35 }),
  opt('mid', 'Wizardspike', 'Faster cast rate, all resistances and mana for magic find runs, but it needs 75 Dexterity.', 'Bone Knife 38 Str / 75 Dex / level 43; Wizardspike requires level 61', [summoner()], { base: 'Bone Knife', requiredStrength: 38, requiredDexterity: 75 }),
  opt('mid', 'Blade of Ali Baba', 'Magic find and extra gold on a Tulwar once clear speed is safe.', 'Tulwar 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', [summoner()], { base: 'Tulwar', requiredStrength: 70, requiredDexterity: 42 }),
  opt('best', 'Beast', 'Level 9 Fanaticism for the whole army; the best damage variant weapon.', 'Double Axe 43 Str or Berserker Axe 138 Str / 59 Dex / level 64; 5 sockets; Beast requires level 63', [guide(522), summoner()], { base: '5-socket Double Axe', requiredStrength: 43 }),
  opt('best', 'Heart of the Oak (125 FCR variant)', 'Keep Heart of the Oak when you chase the 125% FCR breakpoint instead of Beast.', 'Flail 41 Str / 35 Dex; 4 sockets; Heart of the Oak requires level 55', [summoner()], { base: 'Flail', runewordId: 'heart-of-the-oak', sockets: 4, requiredStrength: 41, requiredDexterity: 35 }),
])

const offhand = slot('offhand', 'Shield or necromancer head', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a cheap 3-socket shield with no movement penalty on a Kite Shield.', 'Kite Shield 47 Str, Large Shield 34 Str or Gothic Shield 60 Str; 3 sockets; Ancient\'s Pledge requires level 21', [leveling(), normal(3242), hell(636)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requiredStrength: 47 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances, 25% magic find and 20% block; optional for Softcore.', 'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str) or shield; Shael + Eth; Rhyme requires level 29', [guide(800), leveling()], { base: '2-socket necromancer head', runewordId: 'rhyme', sockets: 2, requiredStrength: 12 }),
  opt('budget', 'Splendor', '+1 all skills, 10% FCR and 20% block on a 2-socket head or shield.', 'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str) or shield; Eth + Lum; Splendor requires level 37', [leveling()], { base: '2-socket necromancer head', sockets: 2, requiredStrength: 12 }),
  opt('mid', 'Spirit Monarch', '+2 all skills, FCR, mana and resistances, but a Monarch base costs 156 Strength and level 54.', 'Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25', [summoner(), leveling()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requiredStrength: 156 }),
  opt('mid', 'Homunculus', '+2 all skills, resistances and block on a 58 Strength head.', 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42', [leveling(), summoner()], { base: 'Heirophant Trophy', requiredStrength: 58 }),
  opt('mid', "Trang-Oul's Wing", '+2 Summoning skills, resistances and block on a Cantor Trophy.', 'Cantor Trophy 50 Str / level 36; Trang-Oul\'s Wing requires level 54', [summoner()], { base: 'Cantor Trophy', requiredStrength: 50 }),
  opt('best', 'Spirit Monarch (125 FCR setup)', 'Best shield for the 125% FCR endgame setup.', 'Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25', [summoner()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requiredStrength: 156 }),
  opt('best', 'Boneflame or Darkforge Spawn', '+3 Summoning skills head for maximum skill levels when you do not need Spirit block or FCR.', 'Succubus Skull 95 Str / level 60; Boneflame requires level 72. Bloodlord Skull 106 Str / level 65; Darkforge Spawn requires level 64', [guide(805), guide(817), summoner()], { base: 'Succubus Skull', requiredStrength: 95 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, 10 Energy, 30 lightning resistance and 7 damage reduction on a cheap 2-socket helm.', 'Cap 0 Str, Skull Cap 15 Str, Mask 23 Str or Helm 26 Str; 2 sockets; Lore requires level 27', [leveling(), nightmare(2567)], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requiredStrength: 0 }),
  opt('budget', 'Tarnhelm', '+1 all skills, magic find and extra gold on a low-Strength Skull Cap.', 'Skull Cap 15 Str; Tarnhelm requires level 15', [summoner()], { base: 'Skull Cap', requiredStrength: 15 }),
  opt('budget', 'Wormskull', '+1 Necromancer skills and life leech on a Bone Helm.', 'Bone Helm 25 Str; Wormskull requires level 21', [summoner()], { base: 'Bone Helm', requiredStrength: 25 }),
  opt('budget', 'Peasant Crown', '+1 all skills, Energy and faster run/walk on a War Hat.', 'War Hat 20 Str / level 22; Peasant Crown requires level 28', [summoner()], { base: 'War Hat', requiredStrength: 20 }),
  opt('mid', "Trang-Oul's Guise", '+2 Summoning skills with resistances and faster hit recovery on a high-Strength head.', 'Bone Visage 106 Str / level 63; Trang-Oul\'s Guise requires level 65', [summoner()], { base: 'Bone Visage', requiredStrength: 106 }),
  opt('mid', 'Rare or magic diadem', '+2 Necromancer skills with 20% FCR, resistances and life on a zero Strength circlet class base.', 'Tiara 0 Str / level 52 or Diadem 0 Str / level 64; no Strength or Dexterity requirement', [summoner()], { base: 'Tiara', requiredStrength: 0 }),
  opt('best', 'Harlequin Crest', '+2 all skills, 10% life and mana, damage reduction and 50% magic find.', 'Shako 50 Str / level 43; Harlequin Crest requires level 62', [summoner()], { base: 'Shako', requiredStrength: 50 }),
  opt('best', 'Rare diadem with +2 skills and 20 FCR', 'Rare diadem with +2 Necromancer skills, 20% FCR, resistances and life can beat Harlequin Crest for the 125% FCR setup.', 'Diadem 0 Str / level 64; no Strength or Dexterity requirement', [summoner()], { base: 'Diadem', requiredStrength: 0 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25 FCR, 25 FHR, 25 faster run/walk and mana regeneration for two cheap runes.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Stealth requires level 17', [leveling(), normal(2729)], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 }),
  opt('budget', 'Smoke', '+50 all resistances on a cheap 2-socket armor when Stealth leaves you short in Hell.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Smoke requires level 37', [leveling(), hell(636)], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('budget', 'The Spirit Shroud', '+1 all skills and Cannot Be Frozen on a low-Strength Ghost Armor.', 'Ghost Armor 38 Str / level 22; The Spirit Shroud requires level 28', [summoner()], { base: 'Ghost Armor', requiredStrength: 38 }),
  opt('budget', 'Skin of the Vipermagi', '+1 all skills, 20 to 35 all resistances and 30% FCR on a Serpentskin Armor.', 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29', [summoner(), hell(636)], { base: 'Serpentskin Armor', requiredStrength: 43 }),
  opt('mid', "Trang-Oul's Scales", '+2 Summoning skills with resistances and faster run/walk on a Chaos Armor.', 'Chaos Armor 140 Str / level 25; Trang-Oul\'s Scales requires level 49', [summoner()], { base: 'Chaos Armor', requiredStrength: 140 }),
  opt('mid', 'Bone', '+2 Necromancer skills on a cheap 3-socket body armor.', 'Any 3-socket body armor; Sol + Um + Um; Bone requires level 47', [summoner()], { base: '3-socket body armor', sockets: 3 }),
  opt('best', 'Enigma', '+2 all skills, Teleport for the whole army, Strength and magic find.', 'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Enigma requires level 65', [guide(531), summoner()], { base: '3-socket Mage Plate', runewordId: 'enigma', sockets: 3, requiredStrength: 55 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Magefist', '+1 fire skills raises Corpse Explosion and gives 20% FCR.', 'Light Gauntlets 45 Str; Magefist requires level 23', [guide(858), summoner()], { base: 'Light Gauntlets', requiredStrength: 45 }),
  opt('budget', 'Bloodfist', 'Life, FHR and 10% IAS on zero Strength Heavy Gloves.', 'Heavy Gloves 0 Str; Bloodfist requires level 9', [summoner()], { base: 'Heavy Gloves', requiredStrength: 0 }),
  opt('budget', 'Chance Guards', 'Magic find and extra gold for farming runs.', 'Chain Gloves 25 Str; Chance Guards requires level 15', [summoner()], { base: 'Chain Gloves', requiredStrength: 25 }),
  opt('mid', "Trang-Oul's Claws", '+1 fire skills raises Corpse Explosion and gives 20% FCR on Heavy Bracers.', 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45', [guide(858), summoner()], { base: 'Heavy Bracers', requiredStrength: 58 }),
  opt('best', "Trang-Oul's Claws or Magefist", 'Use whichever keeps the 125% FCR breakpoint; swap in Chance Guards for magic find runs.', 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45. Light Gauntlets 45 Str; Magefist requires level 23', [summoner(), guide(858)], { base: 'Heavy Bracers', requiredStrength: 45 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Goldwrap', 'Increased attack speed, magic find and extra gold on a Heavy Belt.', 'Heavy Belt 45 Str; Goldwrap requires level 27', [guide(700), summoner()], { base: 'Heavy Belt', requiredStrength: 45 }),
  opt('budget', 'Nightsmoke', 'Damage taken goes to mana and resistances on a 25 Strength Belt.', 'Belt 25 Str; Nightsmoke requires level 20', [summoner()], { base: 'Belt', requiredStrength: 25 }),
  opt('budget', 'String of Ears', 'Damage reduction, life leech and FHR on a low-Strength Demonhide Sash.', 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', [guide(700), summoner()], { base: 'Demonhide Sash', requiredStrength: 20 }),
  opt('budget', 'Crafted caster belt', '10% FCR plus resistances and life on a cheap crafted belt.', 'Crafted item: no Strength or Dexterity requirement.', [summoner()]),
  opt('mid', "Trang-Oul's Girth", 'Life, resistances and Cannot Be Frozen on a Troll Belt.', 'Troll Belt 151 Str / level 62; Trang-Oul\'s Girth requires level 47', [summoner()], { base: 'Troll Belt', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20% FCR and more mana; key piece of the 125% FCR setup.', 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', [summoner()], { base: 'Spiderweb Sash', requiredStrength: 50 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and cold resistance on cheap Chain Boots.', 'Chain Boots 30 Str; Hsarus\' Iron Heel requires level 3', [normal(8293), summoner()], { base: 'Chain Boots', requiredStrength: 30 }),
  opt('budget', "Sander's Riprap", 'Faster run/walk and life on Heavy Boots.', 'Heavy Boots 18 Str; Sander\'s Riprap requires level 20', [leveling(), summoner()], { base: 'Heavy Boots', requiredStrength: 18 }),
  opt('budget', 'Silkweave', 'Faster run/walk and mana on Mesh Boots.', 'Mesh Boots 65 Str / level 25; Silkweave requires level 36', [summoner()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('budget', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', 'Mesh Boots 65 Str / level 25; Natalya\'s Soul requires level 25', [summoner()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('mid', 'War Traveler', 'Magic find, damage and stats for magic find runs.', 'Battle Boots 95 Str / level 25; War Traveler requires level 42', [summoner()], { base: 'Battle Boots', requiredStrength: 95 }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots.', 'Battle Boots 95 Str / level 25; Aldur\'s Advance requires level 45', [summoner()], { base: 'Battle Boots', requiredStrength: 95 }),
  opt('mid', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison resistance on Scarabshell Boots.', 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64', [summoner()], { base: 'Scarabshell Boots', requiredStrength: 91 }),
  opt('best', 'Marrowwalk', '+1 to 2 Skeleton Mastery plus Strength, Vitality and resistances on Boneweave Boots.', 'Boneweave Boots 118 Str / level 54; Marrowwalk requires level 66', [summoner()], { base: 'Boneweave Boots', requiredStrength: 118 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', '+1 skills, cold damage and life leech on a low-level amulet.', 'Amulet: no Strength or Dexterity requirement; The Eye of Etlich requires level 15', [guide(747), summoner()]),
  opt('budget', 'Magic or rare amulet', '+Necromancer or +Summoning skills with 10% FCR, resistances or life.', 'Amulet: no Strength or Dexterity requirement', [leveling(), summoner()]),
  opt('mid', "Seraph's Hymn", '+2 skills and bonus damage against demons and undead.', 'Amulet: no Strength or Dexterity requirement; Seraph\'s Hymn requires level 65', [guide(764), summoner()]),
  opt('mid', "Highlord's Wrath", '+1 skills with lightning resistance and deadly strike.', 'Amulet: no Strength or Dexterity requirement; Highlord\'s Wrath requires level 65', [summoner()]),
  opt('mid', 'Rare +2 Necromancer amulet', '+2 Necromancer skills with resistances, life or 10% FCR.', 'Amulet: no Strength or Dexterity requirement', [guide(747), summoner()]),
  opt('best', "Mara's Kaleidoscope", '+2 all skills, 20 to 30 all resistances and stats.', 'Amulet: no Strength or Dexterity requirement; Mara\'s Kaleidoscope requires level 67', [guide(531), summoner()]),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Nagelring', 'Magic find, Attack Rating and small lightning resistance.', 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7', [guide(725), summoner()]),
  opt('budget', 'Rare FCR and resistance ring', '10% FCR with dual resistances and life for cheap.', 'Ring: no Strength or Dexterity requirement', [hell(636), summoner()]),
  opt('budget', 'Raven Frost', 'Cannot Be Frozen protects your teleport and cast speed, plus Dexterity and cold absorb.', 'Ring: no Strength or Dexterity requirement; Raven Frost requires level 45', [guide(744), summoner()]),
  opt('budget', 'Dwarf Star', 'Fire absorb, life and extra gold on a cheap ring.', 'Ring: no Strength or Dexterity requirement; Dwarf Star requires level 45', [guide(744), summoner()]),
  opt('mid', 'The Stone of Jordan', '+1 all skills and more mana.', 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', [guide(725), summoner()]),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 all skills with life.', 'Ring: no Strength or Dexterity requirement; Bul-Kathos\' Wedding Band requires level 58', [summoner()]),
  opt('best', 'The Stone of Jordan plus rare FCR ring', '+1 skills from Stone of Jordan plus 10% FCR and dual resistances on a rare ring.', 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', [guide(725), summoner()]),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance charms', 'Grand and small charms with life and resistances fill the gaps to 75% before Hell.', 'Charms: no Strength or Dexterity requirement', [leveling(), hell(hms(1, 36, 25))]),
  opt('budget', "Gheed's Fortune", 'Experience, extra gold and magic find on one charm.', 'Charm: no Strength or Dexterity requirement; Gheed\'s Fortune requires level 62', [summoner()]),
  opt('mid', '+1 Summoning or +1 Necromancer grand charms', 'Skillers raise every summon, curse and Corpse Explosion at once.', 'Grand Charm: no Strength or Dexterity requirement', [guide(459), guide(545), summoner()]),
  opt('mid', 'Hellfire Torch and Annihilus', 'Torch gives +3 skills, resistances and stats; Annihilus gives +1 skills, stats and resistances.', 'Hellfire Torch requires level 75; Annihilus requires level 70', [summoner()]),
  opt('best', 'Sunder charms and skillers', 'Bone Break sunders physical immunes and Flame Rift sunders fire immunes for Corpse Explosion; add skillers for damage.', 'Bone Break and Flame Rift require level 75; Hellfire Torch requires level 75; Annihilus requires level 70', [summoner()]),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges gather the whole army and set up Tele-stomping; repair charges with an Ort rune and chipped gem.', 'Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24', [leveling(), normal(6001), d2data()], { base: 'staff with Teleport charges', requiredStrength: 0 }),
  opt('mid', "Naj's Puzzler", 'Teleport charges with +skills on an Elder Staff.', 'Elder Staff 44 Str / 37 Dex / level 55; Naj\'s Puzzler requires level 78', [summoner()], { base: 'Elder Staff', requiredStrength: 44, requiredDexterity: 37 }),
  opt('best', 'Call to Arms plus Spirit Monarch', 'Battle Orders and Battle Command on swap, plus +2 skills from a Spirit Monarch on swap.', 'Crystal Sword 43 Str; 5 sockets; Call to Arms requires level 57. Spirit Monarch: Monarch 156 Str / level 54; Spirit requires level 25', [guide(550), summoner()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requiredStrength: 43 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]
