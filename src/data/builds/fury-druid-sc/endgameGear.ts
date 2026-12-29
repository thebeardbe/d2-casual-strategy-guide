import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollFury)
const d2data = () => src(SOURCE.d2data)
const guide = (minutes: number, seconds: number) => src(SOURCE.furyGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.scNormal, ts(minutes, seconds))
const scHell = (minutes: number, seconds: number) => src(SOURCE.scHell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number) => src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number) => src(SOURCE.rotwHell, ts(minutes, seconds))

interface OptionExtra {
  base?: string
  runewordId?: string
  requirement?: string
  sockets?: number
  unique?: string | string[]
  itemLevel?: number
  requiredStrength?: number
  requiredDexterity?: number
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: OptionExtra,
): EndgameGearOption {
  const sockets =
    extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.unique
    ? uniqueSetRequirement(extra.unique, extra.itemLevel)
    : extra?.requirement
      ? { requirement: extra.requirement }
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(
              extra.base,
              sockets,
              extra.itemLevel !== undefined ? { levelOverride: extra.itemLevel } : {},
            )
          : { requirement: 'No Strength or Dexterity requirement.' }
  const requiredStrength = extra?.requiredStrength ?? requirement.requiredStrength
  const requiredDexterity = extra?.requiredDexterity ?? requirement.requiredDexterity
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement: requirement.requirement,
    ...(requiredStrength !== undefined ? { requiredStrength } : {}),
    ...(requiredDexterity !== undefined ? { requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'
const noReq = 'No Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Steel', 'Open Wounds and 25 IAS for two cheap runes in a fast axe base.', [rotwNormal(48, 14), d2data()], { base: '2-socket axe', requirement: '2-socket axe base: Large Axe 35 Str / level 0; Steel requires level 13', requiredStrength: 35 }),
  opt('budget', 'Malice', 'Open Wounds, Prevent Monster Heal and lower defense per hit for cheap runes.', [normal(15, 56), normal(16, 19), d2data()], { base: '3-socket melee weapon', requirement: '3-socket melee weapon base: Large Axe 35 Str / level 0; Malice requires level 15', requiredStrength: 35 }),
  opt('budget', 'Ribcracker', 'The classic mid-game unique with 50% crushing blow and a 50 IAS class mod source.', [guide(10, 4), scHell(4, 11), d2data()], { base: 'Quarterstaff', requirement: 'Quarterstaff base: 25 Str / level 23; Ribcracker requires level 31', requiredStrength: 25 }),
  opt('budget', 'Black', '40% crushing blow and 15 IAS in a 3-socket maul for cheap runes.', [scHell(6, 47), scHell(9, 50), d2data()], { base: '3-socket maul', requirement: 'Maul base: 69 Str / level 0; Black requires level 35', requiredStrength: 69 }),
  opt('mid', 'Headstriker', 'The Nightmare weapon; with Twitchthroe on you only need 82 Strength and 33 Dexterity base.', [scHell(83, 41), scHell(120, 45), d2data()], { base: 'Battle Sword', requirement: 'Battle Sword base: 92 Str / 43 Dex / level 25; Headstriker requires level 39', requiredStrength: 92, requiredDexterity: 43 }),
  opt('mid', "Crescent Moon", "Static Field, 20 IAS, open wounds and Ignore Target's Defense off a 3-socket axe.", [scHell(136, 52), scHell(137, 27), scHell(138, 56), rotwHell(151, 37), d2data()], { base: '3-socket Bearded Axe', requirement: 'Bearded Axe base: 92 Str / level 25; Crescent Moon requires level 47', requiredStrength: 92 }),
  opt('mid', 'Steeldriver', 'Low requirements for its damage and a favourite levelling two-hander.', [rotwNormal(41, 52), rotwNormal(42, 16), d2data()], { base: 'Great Maul', requirement: 'Great Maul base: 99 Str / level 0; Steeldriver requires level 29', requiredStrength: 99 }),
  opt('mid', 'Hustle', 'Cheap big two-hander damage; Hustle can add Fanaticism for the character.', [endgame(), d2data()], { base: 'Feral Axe', requirement: 'Feral Axe base: 196 Str / level 42; Hustle requires level 39', requiredStrength: 196 }),
  opt('mid', 'Oath', 'Indestructible and 50 IAS with big enhanced damage on an ethereal axe base.', [endgame(), d2data()], { base: 'Feral Axe', requirement: 'Feral Axe base: 196 Str / level 42; Oath requires level 49', requiredStrength: 196 }),
  opt('mid', 'Unbending Will', 'Budget two-handed sword damage on a Colossus Blade with high Strength and Dexterity.', [endgame(), d2data()], { base: 'Colossus Blade', requirement: 'Colossus Blade base: 189 Str / 110 Dex / level 63; Unbending Will requires level 41', requiredStrength: 189, requiredDexterity: 110 }),
  opt('best', 'Eternity', 'Standard and Ubers best weapon; Revive charges add crushing blow Urdars.', [endgame(), d2data()], { base: 'Archon Staff', requirement: 'Archon Staff base: 34 Str / level 66; Eternity requires level 61', requiredStrength: 34 }),
  opt('best', 'Breath of the Dying', 'Close to the highest overall DPS with very consistent damage; ethereal preferred.', [endgame(), d2data()], { base: 'Archon Staff', runewordId: 'breath-of-the-dying', requirement: 'Archon Staff base: 34 Str / level 66; Breath of the Dying requires level 69', requiredStrength: 34 }),
  opt('best', 'Tomb Reaver', 'Magic Find variant weapon with 60 IAS, sockets and huge undead damage.', [endgame(), d2data()], { base: 'Cryptic Axe', requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84', requiredStrength: 165, requiredDexterity: 103 }),
  opt('best', 'Grief', 'Optional Phase Blade route with big raw damage, but it needs 136 Dexterity.', [endgame(), d2data()], { base: 'Phase Blade', runewordId: 'grief' }),
  opt('best', 'Upgraded Ribcracker', 'Ethereal upgraded Ribcracker hits hard, but without a Zod rune it breaks.', [endgame(), d2data()], { base: 'Stalagmite', requirement: 'Stalagmite base: 63 Str / 35 Dex / level 49; upgraded Ribcracker needs a Zod rune', requiredStrength: 63, requiredDexterity: 35 }),
])

const offhand = slot('offhand', 'Off-hand (optional)', [
  opt('budget', 'None (two-hander)', 'Two-handers are the plan; a shapeshifted block uses slow hit recovery frames.', [rotwNormal(8, 36), rotwNormal(9, 12), endgame()], { requirement: 'Two-handed weapon: no off-hand slot.' }),
  opt('mid', 'Rhyme', 'Cannot Be Frozen and 25 all resistances in a cheap shield; only use it if you need CBF.', [guide(12, 5), endgame()], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('best', 'Sanctuary', 'Optional shield with high block and resistances on a 3-socket base.', [endgame(), d2data()], { base: '3-socket shield', requirement: '3-socket shield base: Bone Shield 25 Str, Kite Shield 47 Str, Monarch 156 Str / level 54; Sanctuary requires level 49' }),
  opt('best', 'Stormshield', 'Optional strong survival shield with 35% damage reduction, but Hardcore builds want 75% block with it.', [endgame()], { unique: 'Stormshield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, lightning resistance and mana per kill in a cheap 2-socket helm or pelt.', [leveling(), d2data()], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Rockstopper', 'Resistances, damage reduction and Vitality when you have not found Jalal\'s Mane.', [guide(14, 19), guide(14, 34), endgame()], { unique: 'Rockstopper' }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Life, life steal and resistances for a cheap helmet or mercenary helm.', [endgame()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech with damage reduction for the mercenary or while you wait for Jalal\'s.', [endgame(), d2data()], { base: 'Grim Helm', requirement: "Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41", requiredStrength: 58 }),
  opt('mid', "Cerebus' Bite", '+Shape Shifting skills and attack rating on a Blood Spirit.', [endgame(), d2data()], { base: 'Blood Spirit', requirement: "Blood Spirit base: 86 Str / level 46; Cerebus' Bite requires level 63", requiredStrength: 86 }),
  opt('mid', 'Spirit Keeper', '+2 Druid skills, FHR, resistances and absorb on an Earth Spirit.', [endgame(), d2data()], { base: 'Earth Spirit', requirement: 'Earth Spirit base: 104 Str / level 57; Spirit Keeper requires level 67', requiredStrength: 104 }),
  opt('mid', "Guillaume's Face", 'Crushing blow and deadly strike for bosses and Ubers on a Winged Helm.', [endgame(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
  opt('best', 'Jalal\'s Mane', '+2 Druid, +2 Shape Shifting, 30 FHR, 30 all resistances and mana per kill.', [guide(8, 26), guide(8, 37), d2data()], { base: 'Totemic Mask', requirement: "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42", requiredStrength: 65 }),
  opt('best', 'Metamorphosis', 'Mark of the Wolf and Mark of the Bear plus +5 Shape Shifting, crushing blow and Cannot Be Frozen.', [endgame(), d2data()], { base: '3-socket pelt', runewordId: 'metamorphosis', requirement: '3-socket pelt base: Wolf Head 16 Str, Hawk Helm 20 Str, Antlers 24 Str, Falcon Mask 28 Str, Spirit Mask 30 Str, Hunter\'s Guise 56 Str, Totemic Mask 65 Str, Blood Spirit 86 Str, Earth Spirit 104 Str, Destroyer Helm 151 Str; Metamorphosis requires level 67' }),
  opt('best', 'Crown of Ages', 'Damage reduction, resistances and sockets on a high-Strength helm.', [endgame()], { unique: 'Crown of Ages' }),
  opt('best', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find for the Magic Find variant.', [endgame()], { unique: 'Harlequin Crest' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FHR and mana regen for two cheap runes.', [rotwNormal(49, 15), d2data()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'All resistances +50 for a Lum; the cheapest resistance fix.', [rotwHell(2, 50), endgame()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Treachery', '45 IAS and a Fade proc for resistances, curse reduction and damage reduction.', [rotwHell(115, 3), rotwHell(116, 20), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', '40 FHR, crushing blow, open wounds, 15 all resistances and 45 cold resist.', [scHell(137, 50), scHell(138, 18), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap Cuirass.', [endgame(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('mid', 'Shaftstop', '30% damage reduction for cheap survival on a Mesh Armor.', [endgame(), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
  opt('mid', 'Hustle (body)', 'Cheap run speed and attack speed body armor before Treachery or Duress.', [endgame(), d2data()], { base: '3-socket body armor', runewordId: 'hustle' }),
  opt('best', 'Fortitude', '300% enhanced damage body armor and a strong mercenary upgrade.', [guide(8, 42), endgame(), d2data()], { base: '4-socket body armor', runewordId: 'fortitude' }),
  opt('best', 'Chains of Honor', '+2 skills, resistances and damage reduction for Ubers.', [endgame(), d2data()], { base: '4-socket body armor', runewordId: 'chains-of-honor' }),
  opt('best', 'Leviathan', 'Heavy defense and damage reduction on a Kraken Shell.', [endgame(), d2data()], { base: 'Kraken Shell', requirement: 'Kraken Shell base: 174 Str / level 61; Leviathan requires level 65', requiredStrength: 174 }),
  opt('best', 'Silks of the Victor', 'Cheap +1 skills armor, though heavy at 100 Strength.', [endgame(), d2data()], { base: 'Ancient Armor', requirement: 'Ancient Armor base: 100 Str / level 0; Silks of the Victor requires level 28', requiredStrength: 100 }),
  opt('best', "Skullder's Ire", '+1 skills and magic find for the Magic Find variant.', [endgame()], { unique: "Skullder's Ire" }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', "Death's Hand", "Two-piece Death's set gives 30 IAS, Cannot Be Frozen and 15 all resistances.", [rotwNormal(68, 13), rotwNormal(69, 2), d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves base: 0 Str / level 0; Death's Hand requires level 6", requiredStrength: 0 }),
  opt('budget', 'Bloodfist', 'Cheap life and FHR gloves early.', [endgame()], { unique: 'Bloodfist' }),
  opt('mid', 'Laying of Hands', '350% damage to demons, 20 IAS and fire resistance.', [guide(8, 42), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63', requiredStrength: 50 }),
  opt('mid', 'Lava Gout', '20 IAS and enchant proc on a Battle Gauntlets base.', [endgame(), d2data()], { base: 'Battle Gauntlets', requirement: 'Battle Gauntlets base: 88 Str / level 25; Lava Gout requires level 42', requiredStrength: 88 }),
  opt('mid', 'Soul Drainer', 'Life and mana leech with lower defense on hit.', [endgame(), d2data()], { base: 'Vambraces', requirement: 'Vambraces base: 106 Str / level 51; Soul Drainer requires level 74', requiredStrength: 106 }),
  opt('mid', "Magnus' Skin", '20 IAS, attack rating and fire resistance on cheap gloves.', [endgame(), d2data()], { base: 'Sharkskin Gloves', requirement: "Sharkskin Gloves base: 20 Str / level 25; Magnus' Skin requires level 37", requiredStrength: 20 }),
  opt('best', "Dracul's Grasp", 'Life Tap for Ubers on a Vampirebone Gloves base.', [endgame(), d2data()], { base: 'Vampirebone Gloves', requirement: "Vampirebone Gloves base: 50 Str / level 47; Dracul's Grasp requires level 76", requiredStrength: 50 }),
  opt('best', 'Steelrend', 'Crushing blow and enhanced damage on heavy Ogre Gauntlets.', [endgame(), d2data()], { base: 'Ogre Gauntlets', requirement: 'Ogre Gauntlets base: 185 Str / level 64; Steelrend requires level 70', requiredStrength: 185 }),
  opt('best', 'Blood crafted gloves', 'Crafted gloves with crushing blow, life leech and resistances.', [endgame()], { requirement: craftedReq, requiredStrength: 0 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', "Death's Guard", "Two-piece Death's set gives 30 IAS, Cannot Be Frozen and 15 all resistances.", [rotwNormal(68, 13), rotwNormal(69, 2), d2data()], { base: 'Sash', requirement: "Sash base: 0 Str / level 0; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('budget', 'Goldwrap', 'Cheap IAS and magic find belt.', [endgame()], { unique: 'Goldwrap' }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and FHR on a cheap Demonhide Sash.', [endgame()], { unique: 'String of Ears' }),
  opt('mid', "Verdungo's Hearty Cord", 'Vitality, FHR and damage reduction; needs 106 Strength and level 63.', [endgame()], { unique: "Verdungo's Hearty Cord" }),
  opt('mid', "Thundergod's Vigor", 'Lightning absorb and maximum lightning resistance for Souls and Ubers.', [endgame(), d2data()], { base: 'War Belt', requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('mid', "Nosferatu's Coil", '10 IAS and slows target on a Vampirefang Belt.', [endgame(), d2data()], { base: 'Vampirefang Belt', requirement: "Vampirefang Belt base: 50 Str / level 51; Nosferatu's Coil requires level 51", requiredStrength: 50 }),
  opt('best', 'Blood crafted belt', 'Crafted belt with life, resistances and damage reduction.', [endgame()], { requirement: craftedReq, requiredStrength: 0 }),
  opt('best', "Gheed's Wager", 'RotW belt option with high Strength and level 71 requirement.', [endgame(), d2data()], { base: 'Troll Belt', requirement: "Troll Belt base: 151 Str; Gheed's Wager requires level 71", requiredStrength: 151 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Sigon's Sabot", 'Cheap faster run/walk and cold resistance boots.', [endgame(), d2data()], { base: 'Greaves', requirement: "Greaves base: 70 Str / level 0; Sigon's Sabot requires level 6", requiredStrength: 70 }),
  opt('budget', 'Goblin Toe', '25% crushing blow for cheap.', [endgame(), d2data()], { base: 'Light Plated Boots', requirement: 'Light Plated Boots base: 50 Str / level 0; Goblin Toe requires level 22', requiredStrength: 50 }),
  opt('budget', 'Infernostride', 'Cheap fire resistance and faster run/walk boots.', [endgame(), d2data()], { base: 'Demonhide Boots', requirement: 'Demonhide Boots base: 20 Str / level 25; Infernostride requires level 29', requiredStrength: 20 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb.', [endgame()], { unique: 'Waterwalk' }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance; needs 95 Strength and level 45.', [endgame()], { unique: "Aldur's Advance" }),
  opt('mid', "Immortal King's Pillar", 'War Boots with faster run/walk, life and attack rating.', [endgame(), d2data()], { base: 'War Boots', requirement: "War Boots base: 125 Str / level 25; Immortal King's Pillar requires level 31", requiredStrength: 125 }),
  opt('best', 'Gore Rider', '15 crushing blow, 15 deadly strike, 10 open wounds and 30 faster run/walk.', [guide(9, 8), endgame(), d2data()], { base: 'War Boots', requirement: 'War Boots base: 125 Str / level 25; Gore Rider requires level 47 and has -25% requirements', requiredStrength: 125 }),
  opt('best', 'War Traveler', 'Damage, Strength, Vitality and magic find for the Magic Find variant.', [endgame()], { unique: 'War Traveler' }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and maximum poison resistance.', [endgame(), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare resist / +skills amulet', 'Rare amulet with life, resistances and skills while you wait for a target piece.', [endgame()], { requirement: noReq, requiredStrength: 0 }),
  opt('budget', 'Angelic Wings', 'Cheap life and light radius amulet; pair with Angelic Halo for attack rating.', [endgame()], { requirement: 'Amulet: no Strength or Dexterity requirement; Angelic Wings requires level 12', requiredStrength: 0 }),
  opt('mid', "Atma's Scarab", 'Amplify Damage proc helps physical damage and physical immunes.', [endgame()], { requirement: "Amulet: no Strength or Dexterity requirement; Atma's Scarab requires level 60", requiredStrength: 0 }),
  opt('mid', "The Cat's Eye", '30 faster run/walk and 20 IAS on a cheap amulet.', [endgame()], { requirement: "Amulet: no Strength or Dexterity requirement; The Cat's Eye requires level 50", requiredStrength: 0 }),
  opt('best', "Highlord's Wrath", '20 IAS, +1 skills and Deadly Strike; the main amulet target.', [guide(8, 40), endgame(), d2data()], { requirement: "Amulet: no Strength or Dexterity requirement; Highlord's Wrath requires level 65", requiredStrength: 0 }),
  opt('best', 'Metalgrid', 'High attack rating, resistances and Iron Golem charges.', [endgame()], { requirement: 'Amulet: no Strength or Dexterity requirement; Metalgrid requires level 81', requiredStrength: 0 }),
  opt('best', 'Blood crafted amulet', 'Crafted amulet with life, leech and resistances.', [endgame()], { requirement: craftedReq, requiredStrength: 0 }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare resist ring', 'Resistances, life and attack rating on a rare ring.', [guide(13, 44), guide(13, 53), endgame()], { requirement: 'Ring: no Strength or Dexterity requirement', requiredStrength: 0 }),
  opt('budget', 'Nagelring or Manald Heal', 'Cheap magic find or mana and life leech ring early.', [endgame()], { requirement: 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7 and Manald Heal requires level 15', requiredStrength: 0 }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen plus Dexterity and attack rating.', [guide(8, 51), guide(8, 54), endgame()], { unique: 'Raven Frost' }),
  opt('mid', 'Dwarf Star', 'Fire absorb and damage reduction for fire-heavy areas.', [endgame()], { requirement: 'Ring: no Strength or Dexterity requirement; Dwarf Star requires level 45', requiredStrength: 0 }),
  opt('mid', "Nature's Peace", 'Prevent monster heal and corpse disposal for dangerous areas.', [endgame()], { requirement: "Ring: no Strength or Dexterity requirement; Nature's Peace requires level 69", requiredStrength: 0 }),
  opt('best', 'Rare AR / leech / resist ring', 'Rare ring with attack rating, life leech, resistances and life.', [guide(13, 44), endgame()], { requirement: 'Ring: no Strength or Dexterity requirement', requiredStrength: 0 }),
  opt('best', 'Blood crafted ring', 'Crafted ring with life, leech and resistances.', [endgame()], { requirement: craftedReq, requiredStrength: 0 }),
  opt('best', 'Wisp Projector', 'Lightning absorb and Oak Sage charges; level 76.', [endgame()], { requirement: 'Ring: no Strength or Dexterity requirement; Wisp Projector requires level 76', requiredStrength: 0 }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resist small charms', 'Resist, life and faster hit recovery charms plug gaps before Hell.', [guide(15, 6), leveling()], { requirement: noReq, requiredStrength: 0 }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [endgame()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Sharp or Steel grand charms', 'Max damage and attack rating grand charms add directly to Fury hits.', [guide(15, 6), guide(15, 14), endgame()], { requirement: noReq, requiredStrength: 0 }),
  opt('mid', 'Fine small charms', 'Max damage and attack rating small charms fill the last charm slots.', [guide(15, 6), endgame()], { requirement: noReq, requiredStrength: 0 }),
  opt('best', 'Spiritual grand charms of Vita', '+Shape Shifting skills with life raise Werewolf, Lycanthropy, Fury and Feral Rage together.', [endgame()], { requirement: noReq, requiredStrength: 0 }),
  opt('best', 'Druid Hellfire Torch', '+3 Druid skills and attributes; needs level 75.', [endgame()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 skills, attributes, resistances and experience; needs level 70.', [endgame()], { unique: 'Annihilus' }),
  opt('best', 'Bone Break', 'Physical immunity sunder charm; pair it with Amplify Damage or Decrepify.', [endgame()], { requirement: 'Charm: no Strength or Dexterity requirement; Bone Break requires level 75', requiredStrength: 0 }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and skipping walls; shop Ormus at 20 to 23.', [rotwNormal(126, 50), rotwNormal(127, 2), d2data()], { base: 'staff with Teleport charges', ...baseRequirement('staff with Teleport charges') }),
  opt('mid', 'Harmony', 'Vigor aura on a 4-socket bow for travel on swap.', [endgame(), d2data()], { base: '4-socket bow', requirement: '4-socket bow base: 0 Str; Harmony requires level 39', requiredStrength: 0 }),
  opt('mid', 'Demon Limb', 'Enchant charges for Ubers pre-buff on a Tyrant Club.', [endgame(), d2data()], { base: 'Tyrant Club', requirement: 'Tyrant Club base: 133 Str / level 42; Demon Limb requires level 63', requiredStrength: 133 }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [endgame()], { base: 'Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Spirit Monarch', '+2 skills, mana and resistances on swap; needs 156 Strength and base level 54.', [endgame()], { base: '4-socket Monarch', runewordId: 'spirit' }),
  opt('best', 'Brand', 'Amplify Damage proc outlet for high player counts on a 4-socket bow.', [endgame(), d2data()], { base: '4-socket bow', requirement: '4-socket bow base: 0 Str; Brand requires level 65', requiredStrength: 0 }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation aura solves mana while you level; a cheap first mercenary weapon.', [leveling(), endgame()], { base: '4-socket Bill', runewordId: 'insight' }),
  opt('mid', 'Obedience', 'Crushing Blow and big damage for mid runes in a polearm.', [endgame(), leveling()], { base: '5-socket Thresher', runewordId: 'obedience' }),
  opt('mid', 'Lawbringer', 'Sanctuary aura and Decrepify proc for crowd control on a 3-socket sword.', [endgame(), d2data()], { base: '3-socket sword', requirement: '3-socket sword base: Crystal Sword 43 Str, Long Sword 55 Str / 39 Dex; Lawbringer requires level 43' }),
  opt('best', "The Reaper's Toll", 'Decrepify breaks physical immunes and slows bosses, but the mercenary lags behind in werewolf form.', [guide(15, 26), guide(15, 36), endgame(), d2data()], { base: 'Thresher', requirement: "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
  opt('best', 'Pride', 'Concentration aura boosts mercenary and Fury damage endgame.', [endgame(), d2data()], { base: '4-socket polearm', requirement: '4-socket polearm base: Thresher 152 Str / 118 Dex / level 53, Giant Thresher 188 Str / 140 Dex / level 66; Pride requires level 67' }),
  opt('best', 'Faith', 'Fanaticism aura on an Act 1 mercenary for attack speed and damage.', [guide(15, 20), endgame(), d2data()], { base: 'Matriarchal Bow', requirement: 'Matriarchal Bow base: 87 Str / 187 Dex / level 39; Faith requires level 65', requiredStrength: 87, requiredDexterity: 187 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', [leveling(), endgame()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Treachery', 'Fade resistances and 45 increased attack speed for the mercenary.', [endgame(), leveling()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for the mercenary.', [endgame()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('mid', 'Lionheart', 'Cheap stats, life and resistances for the mercenary.', [endgame(), d2data()], { base: '3-socket body armor', requirement: '3-socket body armor base: Breast Plate 30 Str, Ring Mail 36, Light Plate 41, Mage Plate 55 Str / level 25; Lionheart requires level 41' }),
  opt('best', 'Shaftstop', '30% damage reduction for the mercenary; standard kit armor.', [endgame(), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
  opt('best', "Duriel's Shell", 'Cannot Be Frozen, resistances and life for the mercenary.', [endgame(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('best', "The Gladiator's Bane", 'Damage reduction and Cannot Be Frozen on a Wire Fleece.', [guide(15, 16), endgame(), d2data()], { base: 'Wire Fleece', requirement: "Wire Fleece base: 111 Str / level 53; The Gladiator's Bane requires level 85", requiredStrength: 111 }),
  opt('best', 'Guardian Angel', 'Enhanced defense and maximum resistances on a Templar Coat.', [guide(15, 16), endgame(), d2data()], { base: 'Templar Coat', requirement: 'Templar Coat base: 118 Str / level 25; Guardian Angel requires level 45', requiredStrength: 118 }),
  opt('best', 'Fortitude', '300% enhanced damage and resistances; top mercenary armor on an ethereal Sacred Armor.', [endgame(), d2data()], { base: 'Sacred Armor', runewordId: 'fortitude', requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59', requiredStrength: 232 }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Cheap survivability helm runeword with life leech and damage reduction.', [endgame(), leveling()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('budget', 'Cure', 'Cleansing aura and poison length reduction for the mercenary.', [endgame(), leveling()], { base: '3-socket helm', runewordId: 'cure' }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Life, life steal and resistances; needs 55 Strength and level 66.', [endgame()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold on a Grand Crown.', [guide(15, 16), endgame(), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown base: 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
  opt('mid', 'Stealskull', 'Life and mana leech with magic find on a Casque.', [endgame(), d2data()], { base: 'Casque', requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35', requiredStrength: 59 }),
  opt('best', 'Vampire Gaze', 'Life and mana leech with damage reduction.', [endgame(), d2data()], { base: 'Grim Helm', requirement: "Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41", requiredStrength: 58 }),
  opt('best', "Guillaume's Face", 'Crushing blow and deadly strike; Ubers mercenary helm.', [endgame(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
  opt('best', "Andariel's Visage", 'Life steal, attack speed and +2 skills; socket it with a Ral rune for fire resistance.', [endgame()], { unique: "Andariel's Visage" }),
  opt('best', "Kira's Guardian", 'Cannot Be Frozen and high resistances on a Tiara.', [endgame(), d2data()], { base: 'Tiara', requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [
  weapon,
  offhand,
  helm,
  body,
  gloves,
  belt,
  boots,
  amulet,
  rings,
  charms,
  weaponSwap,
]

export const MERC_GEAR: EndgameGearSlot[] = [mercWeapon, mercArmor, mercHelm]
