import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { SOURCE, src, ts } from './sources'

const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyBB = () => src(SOURCE.icyBB)
const icyGear = () => src(SOURCE.icyGear)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: {
    base?: string
    runewordId?: string
    requirement?: string
    sockets?: number
    unique?: string | string[]
    requiredStrength?: number
    requiredDexterity?: number
  },
): EndgameGearOption {
  const requirement: {
    requirement: string
    requiredStrength?: number
    requiredDexterity?: number
  } = extra?.unique
    ? uniqueSetRequirement(extra.unique)
    : extra?.requirement
      ? { requirement: extra.requirement }
      : { requirement: 'No Strength or Dexterity requirement.' }
  const requiredStrength = extra?.requiredStrength ?? requirement.requiredStrength
  const requiredDexterity = extra?.requiredDexterity ?? requirement.requiredDexterity
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra?.sockets !== undefined ? { sockets: extra.sockets } : {}),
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

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, 25 to 35% FCR, FHR, mana and resistances in the cheapest sword base; Crystal Sword needs 43 Strength and Broad Sword 48.', [endgame(), normal(ts(112, 56)), hell(ts(0, 32)), icyGear()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4, requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25', requiredStrength: 43 }),
  opt('budget', 'Leaf', '+3 Fire skills, which boosts both Summon Tainted and Blood Boil, in a cheap 2-socket staff.', [normal(ts(52, 55)), nightmare(ts(2, 43)), d2data()], { base: '2-socket Battle Staff', requirement: 'Battle Staff base: no Strength or Dexterity requirement / level 0; Leaf requires level 19' }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances on a Flail; needs 41 Strength and 35 Dexterity.', [endgame(), planner(), icyBB(), d2data()], { base: 'Flail', runewordId: 'heart-of-the-oak', requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55', requiredStrength: 41, requiredDexterity: 35 }),
  opt('best', "Mang Song's Lesson", '+5 skills, 30% FCR and 15% fire resistance pierce on an Archon Staff, but rare and needs level 82.', [planner(), endgame(), d2data()], { base: 'Archon Staff', requirement: 'Archon Staff base: 34 Str / level 66; unique requires level 82', requiredStrength: 34 }),
  opt('best', 'Obsession', '+4 skills, 65% FCR, 60% FHR, 70 all resistances and 25% maximum life in a 6-socket staff; the Magic Find variant weapon.', [planner(), endgame(), icyBB(), d2data()], { base: '6-socket Archon Staff', runewordId: 'obsession', sockets: 6, requirement: 'Archon Staff base: 34 Str / level 66; Obsession requires level 69', requiredStrength: 34 }),
  opt('best', 'Void', '+2 all skills, 40% FCR, +3 Blood Boil, +3 Summon Tainted, +3 Summon Defiler and +12 all attributes in a 3-socket Kriss; the planner values are used here and differ slightly from the game data.', [planner(), endgame(), d2data()], { base: 'Kriss', runewordId: 'void', sockets: 3, requirement: 'Kriss base: 45 Dex / level 0; Void requires level 69', requiredDexterity: 45 }),
])

const offhand = slot('offhand', 'Book or shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a 3-socket Kite Shield (47 Strength) or Large Shield (34 Strength); a Kite Shield has no movement penalty.', [normal(ts(94, 46)), nightmare(ts(47, 7)), hell(ts(75, 34)), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requirement: '3-socket Kite Shield base: 47 Str; Ancients\' Pledge requires level 21', requiredStrength: 47 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and magic find in a 2-socket Book; the run ended on Rhyme in a Book because the Lum was wanted for Smoke.', [nightmare(ts(28, 52)), nightmare(ts(47, 18)), d2data()], { base: '2-socket Compendium', runewordId: 'rhyme', sockets: 2, requirement: 'Compendium base: 20 Str / level 15; Rhyme requires level 29', requiredStrength: 20 }),
  opt('mid', 'Splendor', '+1 all skills, 10% FCR and resistances in a 2-socket Book; only make it with a spare Lum.', [nightmare(ts(28, 52)), nightmare(ts(29, 27)), d2data()], { base: '2-socket Compendium', requirement: 'Compendium base: 20 Str / level 15; Splendor requires level 37', requiredStrength: 20 }),
  opt('mid', 'Lidless Wall', '+1 skills, FCR, mana and resistances on a cheap Grim Shield unique.', [endgame(), planner(), d2data()], { base: 'Grim Shield', requirement: 'Grim Shield base: 58 Str / level 25; unique requires level 41', requiredStrength: 58 }),
  opt('mid', 'Vigilance', '+35 all resistances, 30% FBR, +40 life and mana and +3 Sigil Death, Blood Boil and Summon Tainted in a 2-socket Codex; the Hardcore block swap.', [endgame(), planner(), d2data()], { base: 'Codex', runewordId: 'vigilance', sockets: 2, requirement: 'Codex base: 18 Str / level 12; Vigilance requires level 53', requiredStrength: 18 }),
  opt('mid', "Horazon's Secrets", 'Warlock Book option from the Horazon\'s Splendor set on an Occult Codex; needs 91 Strength.', [endgame(), d2data()], { base: 'Occult Codex', requirement: 'Occult Codex base: 91 Str / level 50; set item requires level 57', requiredStrength: 91 }),
  opt('best', "Ars Tor'Baalos", '+2 Demon skills, +4 Blood Boil, +3 Engorge, +3 Demonic Mastery, +3 Consume and 10% damage reduction on a Blasphemous Compendium; the Icy Veins best shield and the Hardcore block book.', [icyGear(), planner(), d2data()], { base: 'Blasphemous Compendium', requirement: 'Blasphemous Compendium base: 95 Str / level 60; unique requires level 73', requiredStrength: 95 }),
  opt('best', "Ars Dul'Mephistos", '30% FCR, 30% FHR, +2 skills and 20% magic resistance pierce on an Occult Tome; the Standard planner Book.', [planner(), endgame(), d2data()], { base: 'Occult Tome', requirement: 'Occult Tome base: 82 Str / level 49; unique requires level 78', requiredStrength: 82 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills and 30 lightning resistance in a cheap 2-socket Skull Cap.', [endgame(), hell(ts(75, 34)), d2data()], { base: '2-socket Skull Cap', runewordId: 'lore', sockets: 2, requirement: '2-socket Skull Cap base: 15 Str; Lore requires level 27', requiredStrength: 15 }),
  opt('budget', 'Peasant Crown', '+1 skills, Energy and life regen on a cheap War Hat.', [planner(), d2data()], { base: 'War Hat', requirement: 'War Hat base: 20 Str / level 22; unique requires level 28', requiredStrength: 20 }),
  opt('mid', 'Coven', '+1 skills, 20% FCR, magic find and 30 fire resistance in a 3-socket Diadem; the Diadem needs level 64.', [nightmare(ts(46, 22)), planner(), d2data()], { base: '3-socket Diadem', runewordId: 'coven', sockets: 3, requirement: '3-socket Diadem base: no Strength or Dexterity requirement / level 64; Coven requires level 51' }),
  opt('mid', "Hellwarden's Will", '+1 skills, 8% enemy fire resistance pierce, 20% FCR and 20% IAS on a Death Mask.', [planner(), icyGear(), d2data()], { base: 'Death Mask', requirement: 'Death Mask base: 55 Str / level 25; unique requires level 50', requiredStrength: 55 }),
  opt('mid', "Horazon's Countenance", 'Helm option from Horazon\'s Splendor on a Demonhead; needs 102 Strength.', [endgame(), d2data()], { base: 'Demonhead', requirement: 'Demonhead base: 102 Str / level 55; set item requires level 62', requiredStrength: 102 }),
  opt('best', 'Harlequin Crest', '+2 all skills, 50% magic find, life and mana per level and 10% damage reduction on a Shako; the Magic Find variant head.', [planner(), endgame(), d2data()], { base: 'Shako', requirement: 'Shako base: 50 Str / level 43; unique requires level 62', requiredStrength: 50 }),
  opt('best', 'Rare Diadem with skills and FCR', 'The planner rare Diadem: +2 Warlock skills, 20% FCR, 20 all resistances, 30% FRW and 25% magic find; Diadem needs level 64 and no Strength.', [planner(), icyBB(), d2data()], { base: 'Diadem', requirement: 'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes require level 64' }),
  opt('best', 'Crown of Ages', '30 all resistances, 15% damage reduction and sockets on a Corona; a Hardcore swap that needs 174 Strength.', [endgame(), planner(), d2data()], { base: 'Corona', requirement: 'Corona base: 174 Str / level 66; unique requires level 82', requiredStrength: 174 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% FRW, 25% FCR, 25% FHR and poison resistance for two cheap runes in a 2-socket Leather Armor.', [endgame(), normal(ts(38, 35)), d2data()], { base: '2-socket Leather Armor', runewordId: 'stealth', sockets: 2, requirement: '2-socket Leather Armor base: 15 Str; Stealth requires level 17', requiredStrength: 15 }),
  opt('budget', 'Smoke', 'Nef and Lum give +50 all resistances, the cheapest resistance fix when Stealth is not enough.', [endgame(), nightmare(ts(22, 42)), d2data()], { base: '2-socket Leather Armor', runewordId: 'smoke', sockets: 2, requirement: '2-socket Leather Armor base: 15 Str; Smoke requires level 37', requiredStrength: 15 }),
  opt('mid', 'Authority', '+2 Warlock skills, 20% FHR and 30 fire resistance in a 3-socket light armor; Breast Plate is 30 Strength and Mage Plate 55 Strength and level 25.', [nightmare(ts(45, 38)), nightmare(ts(48, 47)), d2data()], { base: '3-socket Breast Plate', runewordId: 'authority', sockets: 3, requirement: '3-socket Breast Plate base: 30 Str; Authority requires level 29', requiredStrength: 30 }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, resistances and FCR on a cheap unique Serpentskin Armor.', [endgame(), icyGear(), d2data()], { base: 'Serpentskin Armor', requirement: 'Serpentskin Armor base: 43 Str / level 24; unique requires level 29', requiredStrength: 43 }),
  opt('mid', "Que-Hegan's Wisdom", '+1 skills, FCR, mana per kill and damage reduction on a Mage Plate.', [endgame(), d2data()], { base: 'Mage Plate', requirement: 'Mage Plate base: 55 Str / level 25; unique requires level 51', requiredStrength: 55 }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find for the Magic Find setup on a Russet Armor.', [planner(), endgame(), d2data()], { base: 'Russet Armor', requirement: 'Russet Armor base: 97 Str / level 25; unique requires level 42', requiredStrength: 97 }),
  opt('mid', "Horazon's Dominion", 'Set body armor option from Horazon\'s Splendor on a Russet Armor.', [endgame(), d2data()], { base: 'Russet Armor', requirement: 'Russet Armor base: 97 Str / level 25; set item requires level 55', requiredStrength: 97 }),
  opt('best', 'Enigma', 'Teleport for demons, +2 all skills, Strength per level and magic find in a 55 Strength Mage Plate; replaces Blade Warp.', [endgame(), planner(), icyBB(), d2data()], { base: 'Mage Plate', runewordId: 'enigma', sockets: 3, requirement: 'Mage Plate base: 55 Str / level 25; Enigma requires level 65', requiredStrength: 55 }),
  opt('best', 'Chains of Honor', '+2 skills, 65 all resistances, 8% life steal and 8% damage reduction in a 4-socket Archon Plate.', [endgame(), d2data()], { base: '4-socket Archon Plate', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Archon Plate base: 103 Str / level 63; Chains of Honor requires level 63', requiredStrength: 103 }),
  opt('best', "Tal Rasha's Guardianship", 'Set body armor option on a Lacquered Plate with 208 Strength and level 71; out of reach for the 48 Strength Softcore plan without gear.', [endgame(), d2data()], { base: 'Lacquered Plate', requirement: 'Lacquered Plate base: 208 Str / level 62; set item requires level 71', requiredStrength: 208 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Rare gloves with fire resistance and magic find', 'The Starter planner gloves are Heavy Gloves with fire resistance and magic find; Heavy Gloves have no Strength requirement.', [planner(), endgame(), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves base: no Strength or Dexterity requirement / level 0' }),
  opt('mid', 'Chance Guards', '40% magic find and extra gold on Chain Gloves for the Magic Find setup.', [planner(), endgame(), d2data()], { base: 'Chain Gloves', requirement: 'Chain Gloves base: 25 Str / level 0; unique requires level 15', requiredStrength: 25 }),
  opt('mid', "Trang-Oul's Claws", '20% FCR on Heavy Bracers; its +2 skill tab does not help a Warlock, so treat it as FCR only.', [endgame(), planner(), d2data()], { base: 'Heavy Bracers', requirement: 'Heavy Bracers base: 58 Str / level 25; set item requires level 45', requiredStrength: 58 }),
  opt('best', 'Magefist', '20% FCR and +1 Fire skills on Light Gauntlets, which boost both Blood Boil and Summon Tainted; Light Gauntlets need 45 Strength.', [endgame(), planner(), d2data()], { base: 'Light Gauntlets', requirement: 'Light Gauntlets base: 45 Str / level 0; unique requires level 23', requiredStrength: 45 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Caster crafted belt', 'A crafted Sharkskin Belt adds 5 to 10% FCR, 10% FHR, resistances and mana; save a Perfect Amethyst for it.', [planner(), endgame(), d2data()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt base: 20 Str / level 25; crafted caster belt', requiredStrength: 20 }),
  opt('budget', "Bane's Authority", '10% FCR and +20 life on a cheap Light Belt set piece from level 8.', [planner(), d2data()], { base: 'Light Belt', requirement: 'Light Belt base: no Strength or Dexterity requirement / level 0; set item requires level 8' }),
  opt('mid', 'Goldwrap', '30% magic find and extra gold on a Heavy Belt; a cheap Magic Find belt.', [endgame(), planner(), d2data()], { base: 'Heavy Belt', requirement: 'Heavy Belt base: 45 Str / level 0; unique requires level 27', requiredStrength: 45 }),
  opt('mid', "Gheed's Wager", '20% FRW, 20% FCR, 20% FHR and 15 all resistances on a Troll Belt; needs 151 Strength and level 71.', [planner(), d2data()], { base: 'Troll Belt', requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20% FCR and maximum mana on a Spiderweb Sash; the top caster belt at level 80.', [planner(), endgame(), d2data()], { base: 'Spiderweb Sash', requirement: 'Spiderweb Sash base: 50 Str / level 46; unique requires level 80', requiredStrength: 50 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Rare boots with FRW and resistances', 'The Starter planner uses rare Heavy Boots with 30 to 40% FRW and 40 fire and cold resistance.', [planner(), endgame(), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots base: 18 Str / level 0; rare or magic boots', requiredStrength: 18 }),
  opt('mid', 'Waterwalk', '20% FRW, life, fire resistance and cold absorb on Sharkskin Boots.', [endgame(), planner(), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots base: 47 Str / level 25; unique requires level 32', requiredStrength: 47 }),
  opt('mid', 'Infernostride', 'FRW and fire resistance on Light Plated Boots, a cheap early Hell boot.', [endgame(), d2data()], { base: 'Light Plated Boots', requirement: 'Light Plated Boots base: 20 Str / level 24; unique requires level 29', requiredStrength: 20 }),
  opt('mid', 'Silkweave', '30% FRW and mana after each kill on Mesh Boots.', [endgame(), planner(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots base: 65 Str / level 25; unique requires level 36', requiredStrength: 65 }),
  opt('mid', "Aldur's Advance", '40% FRW, life and fire resistance on Battle Boots.', [endgame(), planner(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots base: 95 Str / level 25; set item requires level 45', requiredStrength: 95 }),
  opt('best', 'Wraithstep', '+1 Demon skills, 15 Strength, 15 Dexterity, 20% FHR and 30% FRW on Mirrored Boots; needs 163 Strength.', [planner(), endgame(), d2data()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; unique requires level 67', requiredStrength: 163 }),
  opt('best', 'War Traveler', 'Magic find, damage, Strength and Vitality on Battle Boots for the Magic Find setup.', [planner(), endgame(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots base: 95 Str / level 25; unique requires level 42', requiredStrength: 95 }),
  opt('best', 'Sandstorm Trek', '20% FHR, 20% FRW, Strength, Vitality and poison resistance on Scarabshell Boots.', [endgame(), planner(), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; unique requires level 64', requiredStrength: 91 }),
  opt('best', "Horazon's Legacy", 'Strength, Dexterity, Cannot Be Frozen and magic damage reduction on Mirrored Boots.', [planner(), d2data()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; set item requires level 67', requiredStrength: 163 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', 'A cheap +1 skills amulet early on.', [planner(), icyBB(), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 15' }),
  opt('budget', 'Entropy Locket', '+10% FCR, 40 lightning resistance, 15% maximum mana and 12 magic damage reduction at level 54.', [planner(), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 54' }),
  opt('mid', 'Caster crafted amulet', '+2 Warlock skills, 15% FCR, 20 mana, 10% mana regen and resistances on a caster craft.', [planner(), endgame(), d2data()], { requirement: 'Crafted amulet: no Strength or Dexterity requirement.' }),
  opt('mid', 'Rare +2 Warlock skills amulet', 'A rare +2 Warlock skills amulet with resistances, life or FCR fills the slot until Mara\'s.', [endgame(), icyBB(), d2data()], { requirement: 'Rare amulet: no Strength or Dexterity requirement.' }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances, the top all-round amulet.', [planner(), endgame(), icyGear(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Rare +3 Warlock Demon skills amulet', 'A rare +3 Warlock Demon skills amulet for maximum Demon ranks when resistances are already covered.', [icyBB(), planner(), d2data()], { requirement: 'Rare amulet: no Strength or Dexterity requirement.' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare FCR and resistance ring', 'The Starter planner rare rings have 10% FCR, 20 life and 6 to 15 all resistances; fill resistance gaps while you level.', [planner(), endgame()], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('mid', 'Rare 10% FCR ring', '10% FCR rings with resistances and life help you reach 75% and 125% Faster Cast Rate.', [planner(), hell(ts(68, 43)), nightmare(ts(103, 7))], { requirement: 'Rare ring: no Strength or Dexterity requirement.' }),
  opt('best', 'Stone of Jordan', '+1 all skills and 25% maximum mana on a classic unique ring.', [endgame(), planner(), d2data()], { unique: 'Stone of Jordan' }),
  opt('best', 'Opalvein', '5% fire skill damage, 10% FCR and 8 all resistances on a unique ring; Icy Veins calls it Fire Opalvein.', [planner(), icyBB(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 skills and life on a cheap unique ring.', [endgame(), planner(), d2data()], { unique: "Bul-Kathos' Wedding Band" }),
  opt('best', 'Sling', '10% FCR, 15 Energy and 20% magic find on a strong Magic Find variant ring.', [planner(), endgame(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resistance and life charms', 'The Starter planner uses three 15 all resistance grand charms plus life and resistance small charms to fill gaps before Hell.', [planner(), endgame()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [planner(), endgame(), d2data()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Demon skiller Grand Charms', 'Demon skiller Grand Charms with life boost Blood Boil, Summon Tainted and every Demon skill; the Starter planner has +1 Demon skills and +45 life grand charms.', [planner(), icyBB()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('best', 'Hellfire Torch', 'A Warlock Hellfire Torch adds +3 Warlock skills, attributes and resistances.', [planner(), endgame(), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 all skills, attributes, resistances and experience.', [planner(), endgame(), d2data()], { unique: 'Annihilus' }),
  opt('best', 'Crafted Flame Rift (fire sunder)', 'Sunders monster fire immunity to 95%, adds 10% fire pierce, 24% FHR, 65 life and 25% magic find, with -70% own fire resistance; Icy Veins calls it Renewed Flame Rift.', [planner(), endgame(), icyBB(), d2data()], { requirement: 'Charm: no Strength or Dexterity requirement; fire sunder unique requires level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Lower resist wand', 'Use Lower Resist on bosses before fire spells; it lowers fire resistance but does not break immunities by itself.', [nightmare(ts(18, 32)), hell(ts(73, 14)), d2data()], { base: 'Wand', requirement: 'Wand base: no Strength or Dexterity requirement / level 0; magic affix with Lower Resist charges' }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more skills, life and mana for you, your demons and the mercenary.', [planner(), endgame(), d2data()], { base: 'Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requirement: 'Crystal Sword base: 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
  opt('best', 'Call to Arms plus Spirit Monarch', 'Adds a Spirit Monarch swap shield for +2 skills, FCR and resistances; Monarch needs 156 Strength and level 54, so it relies on Enigma and charms on a 48 Strength Softcore plan.', [planner(), endgame(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation supplies mana and the polearm gives the mercenary damage; Partizan needs 113 Strength and 67 Dexterity at level 23.', [planner(), endgame(), nightmare(ts(17, 3)), d2data()], { base: 'Partizan', runewordId: 'insight', sockets: 4, requirement: 'Partizan base: 113 Str / 67 Dex / level 23; Insight requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
  opt('mid', 'Insight (Cryptic Axe)', 'An ethereal Cryptic Axe Insight gives much more damage while keeping Meditation; Cryptic Axe needs 165 Strength and 103 Dexterity at level 59.', [endgame(), planner(), d2data()], { base: 'Cryptic Axe', runewordId: 'insight', sockets: 4, requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Insight requires level 27', requiredStrength: 165, requiredDexterity: 103 }),
  opt('mid', 'Obedience', 'Crushing Blow and high damage for mid runes in a 5-socket Thresher; Thresher needs 152 Strength and 118 Dexterity at level 53.', [endgame(), icyGear(), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5, requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
  opt('best', 'Infinity', 'Conviction raises fire damage output and Crushing Blow helps bosses; the Standard and Magic Find planner mercenary weapon on a Cryptic Axe.', [endgame(), planner(), d2data()], { base: 'Cryptic Axe', runewordId: 'infinity', sockets: 4, requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Infinity requires level 63', requiredStrength: 165, requiredDexterity: 103 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Nef and Lum give +50 all resistances, the cheapest resistance fix for the mercenary.', [endgame(), nightmare(ts(22, 42)), d2data()], { base: '2-socket Leather Armor', runewordId: 'smoke', sockets: 2, requirement: '2-socket Leather Armor base: 15 Str; Smoke requires level 37', requiredStrength: 15 }),
  opt('mid', 'Treachery', 'Fade resistances and 45% IAS on the mercenary in a 3-socket Mage Plate; the Starter mercenary armor.', [planner(), endgame(), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate base: 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a Templar Coat; found on Normal and Nightmare Baal in the run.', [hell(ts(1, 12)), d2data()], { base: 'Templar Coat', requirement: 'Templar Coat base: 65 Str / level 25; unique requires level 41', requiredStrength: 65 }),
  opt('best', 'Fortitude', '300% enhanced damage and resistances for the mercenary in an Archon Plate; the base needs 103 Strength and level 63.', [planner(), endgame(), d2data()], { base: 'Archon Plate', runewordId: 'fortitude', sockets: 4, requirement: 'Archon Plate base: 103 Str / level 63; Fortitude requires level 59', requiredStrength: 103 }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Life steal, damage reduction, defense and replenish life in a 3-socket Crown; the Starter mercenary helm.', [planner(), endgame(), nightmare(ts(121, 47)), d2data()], { base: '3-socket Crown', runewordId: 'bulwark', sockets: 3, requirement: '3-socket Crown base: 55 Str; Bulwark requires level 35', requiredStrength: 55 }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Resistances, life steal, mana and life on a Death Mask.', [endgame(), planner(), d2data()], { base: 'Death Mask', requirement: 'Death Mask base: 55 Str / level 25; set item requires level 66', requiredStrength: 55 }),
  opt('mid', "Guillaume's Face", 'Crushing Blow, Deadly Strike and FHR for the mercenary on a Winged Helm.', [endgame(), d2data()], { base: 'Winged Helm', requirement: 'Winged Helm base: 115 Str / level 25; set item requires level 34', requiredStrength: 115 }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech, damage reduction and cold damage on a Grim Helm.', [endgame(), icyGear(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; unique requires level 41', requiredStrength: 58 }),
  opt('best', "Andariel's Visage", 'Life steal, 20% IAS and +2 skills for the mercenary; socket it with a Ral rune for fire resistance.', [planner(), endgame(), d2data()], { base: 'Demonhead', requirement: 'Demonhead base: 102 Str / level 55; unique requires level 83', requiredStrength: 102 }),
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
