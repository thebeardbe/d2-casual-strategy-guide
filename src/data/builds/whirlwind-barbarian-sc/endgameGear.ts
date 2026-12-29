import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra: {
    requirement: string
    base?: string
    requiredStrength?: number
    requiredDexterity?: number
  },
): EndgameGearOption {
  return {
    tier,
    item,
    ...(extra.base ? { base: extra.base } : {}),
    why,
    requirement: extra.requirement,
    ...(extra.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
    ...(extra.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const charmNoReq = 'Charms have no Strength or Dexterity requirement.'
const ringNoReq = 'Rings have no Strength or Dexterity requirement.'
const amuletNoReq = 'Amulets have no Strength or Dexterity requirement.'
const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Insight', 'Meditation aura solves Whirlwind mana, and a Bill is guaranteed 4 sockets from Larzuk; MrLlamaSC self-wielded Insight through Hell.', [nightmare1(2790), nightmare1(3986), maxroll(), d2data()], { base: '4-socket Bill', requirement: 'Bill 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
  opt('budget', 'Honour', '160% enhanced damage, +1 all skills, deadly strike, attack rating and life leech on a cheap 5-socket polearm.', [nightmare1(2808), maxroll(), d2data()], { base: '5-socket Partizan', requirement: 'Partizan 113 Str / 67 Dex / level 23; Honour requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
  opt('mid', 'Oath', '210 to 340% enhanced damage, Indestructible and a 4-frame capable mid-tier Whirlwind weapon; the Legend Sword costs 175 Strength.', [hell(15255), nightmare1(929), d2data()], { base: '4-socket Legend Sword', requirement: 'Legend Sword 175 Str / 100 Dex / level 44; Oath requires level 49', requiredStrength: 175, requiredDexterity: 100 }),
  opt('mid', 'Obedience', '370% enhanced damage, 40% crushing blow, Enchant on kill and resistances; the budget endgame polearm and the weapon the softcore run finished Hell with.', [hell(10331), nightmare1(949), maxroll(), d2data()], { base: '5-socket Thresher', requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
  opt('mid', 'Crescent Moon', 'Ignore Target Defense, open wounds and 20% IAS; its Static Field does not proc on Whirlwind.', [nightmare1(729), nightmare1(748), d2data()], { base: '3-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Crescent Moon requires level 47', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Grief', '+340 to 400 damage, 30 to 40% IAS, Ignore Target Defense, open wounds and Venom; the Maxroll softcore default in a Phase Blade.', [guide(472), maxroll(), d2data()], { base: '5-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Grief (Berserker Axe)', 'The same Grief damage on a Berserker Axe; 138 Strength and 59 Dexterity frees Dexterity for Vitality if your other gear already needs Strength.', [maxroll(), nightmare1(524), d2data()], { base: '5-socket Berserker Axe', requirement: 'Berserker Axe 138 Str / 59 Dex / level 64; Grief requires level 59', requiredStrength: 138, requiredDexterity: 59 }),
  opt('best', 'Unbending Will', '300 to 350% enhanced damage, 20 to 30% IAS, life steal and +3 combat skills on a cheap 6-socket sword.', [nightmare1(1200), hell(237), maxroll(), d2data()], { base: '6-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Unbending Will requires level 41', requiredStrength: 25, requiredDexterity: 136 }),
])

const offhand = slot('offhand', 'Off-hand', [
  opt('budget', 'Second Flail (Malice or rare)', 'A second fast one-hand weapon for dual-wield Whirlwind while you wait for a real off-hand; a Flail needs 41 Strength and 35 Dexterity.', [normal(4157), d2data()], { base: '3-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Malice requires level 15', requiredStrength: 41, requiredDexterity: 35 }),
  opt('budget', 'Strength', '25% crushing blow for act bosses and the Ancients on a cheap 2-socket Flail swap.', [nightmare1(706), hell(15602), d2data()], { base: '2-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Strength requires level 25', requiredStrength: 41, requiredDexterity: 35 }),
  opt('mid', 'Oath (off-hand)', 'A second Oath for dual-wield Whirlwind; an Executioner Sword hits hard but needs 170 Strength and 110 Dexterity.', [nightmare1(929), d2data()], { base: '4-socket Executioner Sword', requirement: 'Executioner Sword 170 Str / 110 Dex / level 25; Oath requires level 49', requiredStrength: 170, requiredDexterity: 110 }),
  opt('best', 'Grief Phase Blade (second)', 'Dual Grief Phase Blades add up to +800 damage; Maxroll calls it the top softcore weapon setup.', [maxroll(), guide(472), d2data()], { base: '5-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Last Wish', 'Magic find variant off-hand with Might aura, life steal and crushing blow chance on striking.', [maxroll(), d2data()], { base: '6-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Last Wish requires level 65', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Phoenix', 'Redemption aura and fire absorb on a Monarch for sustain; the base costs 156 Strength.', [maxroll(), d2data()], { base: '4-socket Monarch', requirement: 'Monarch 156 Str / level 54; Phoenix requires level 65', requiredStrength: 156 }),
  opt('best', 'Stormshield (Hardcore)', 'Damage reduction and high block for the Hardcore variant; the softcore plan carries no shield.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch 156 Str / level 54; Stormshield requires level 73', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Rockstopper', 'Cheap resistances, damage reduction and FHR; socket it with a Ral for light resistance.', [normal(261), normal(17102), d2data()], { base: 'Sallet', requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 }),
  opt('budget', 'Peasant Crown', '+1 skills, faster run/walk and 20 Vitality and Energy on a cheap War Hat.', [guide(1029), d2data()], { base: 'War Hat', requirement: 'War Hat 20 Str / level 22; Peasant Crown requires level 28', requiredStrength: 20 }),
  opt('mid', 'Lore', '+1 all skills, energy, lightning resistance and mana per kill on a cheap 2-socket Cap.', [leveling(), d2data()], { base: '2-socket Cap', requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
  opt('mid', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', [d2data()], { base: '3-socket helm', requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35' }),
  opt('best', "Arreat's Face", '+2 barbarian skills, +2 combat skills, 30 all resistances, 20% AR, 20 Strength and Dexterity, life steal and FHR.', [guide(438), leveling(), maxroll(), d2data()], { base: 'Slayer Guard', requirement: "Slayer Guard 118 Str; Arreat's Face requires level 42", requiredStrength: 118 }),
  opt('best', "Guillaume's Face", 'Crushing blow, deadly strike and FHR for boss killing; a strong mercenary or budget player helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
  opt('best', 'Vampire Gaze', 'Life and mana leech plus damage reduction on a Grim Helm.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
  opt('best', 'Crown of Ages', 'High damage reduction and resistances with two sockets on a Corona, but it needs 174 Strength and level 82.', [maxroll(), d2data()], { base: 'Corona', requirement: 'Corona 174 Str; Crown of Ages requires level 82', requiredStrength: 174 }),
  opt('best', 'Veil of Steel', 'High defense and all resistances on a Spired Helm; the 192 Strength cost is steep.', [maxroll(), d2data()], { base: 'Spired Helm', requirement: 'Spired Helm 192 Str; Veil of Steel requires level 73', requiredStrength: 192 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% faster run/walk, FCR and FHR from two cheap runes; weak by Hell but fine until an upgrade drops.', [normal(2664), leveling(), d2data()], { base: '2-socket Quilted Armor', requirement: 'Quilted Armor 12 Str; Stealth requires level 17', requiredStrength: 12 }),
  opt('budget', 'Smoke', '50 all resistances for a Lum; the cheap fix when your resistances are short for Hell.', [hell(277), maxroll(), d2data()], { base: '2-socket Quilted Armor', requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
  opt('mid', 'Treachery', '45% IAS and Fade procs make it strong on a mercenary and a fine self armor.', [guide(878), nightmare1(1024), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', 'Duress', 'Crushing blow, open wounds, cold damage, resistances and FHR on a cheap 3-socket armor.', [guide(866), leveling(), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Duress requires level 47', requiredStrength: 55 }),
  opt("mid", "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap unique Cuirass.', [leveling(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('mid', 'Twitchthroe', '20% IAS and 20% FHR with 10 Strength and Dexterity for a cheap attack speed armor.', [guide(862), d2data()], { base: 'Studded Leather', requirement: 'Studded Leather 27 Str; Twitchthroe requires level 16', requiredStrength: 27 }),
  opt('best', 'Fortitude', '300% enhanced damage, +2 life per level, resistances and damage to mana; the Maxroll damage alternative to Enigma.', [guide(482), maxroll(), d2data()], { base: '4-socket Dusk Shroud', requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
  opt('best', 'Enigma', 'Teleport, +2 skills, Strength and magic find; use Teleport to reposition your mercenary.', [maxroll(), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Enigma requires level 65', requiredStrength: 55 }),
  opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, damage reduction and life steal; a strong all-round endgame armor.', [maxroll(), d2data()], { base: '4-socket Dusk Shroud', requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', "Immortal King's Soul Cage", 'The full Immortal King set variant uses Mace Mastery and this Sacred Armor; 232 Strength is a heavy cost.', [maxroll(), d2data()], { base: 'Sacred Armor', requirement: "Sacred Armor 232 Str; Immortal King's Soul Cage requires level 76", requiredStrength: 232 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', '40 life, 10% IAS and 30% FHR on a zero Strength glove.', [normal(4447), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9', requiredStrength: 0 }),
  opt('budget', "Death's Hand", 'With Death\'s Guard it gives 30% IAS, 15 all resistances and Cannot Be Frozen; good until 75.', [leveling(), rotwNightmare(105), d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves 0 Str; Death's Hand requires level 6", requiredStrength: 0 }),
  opt('mid', 'Blood-crafted gloves', 'Crushing blow, life and life steal on crafted Heavy Gloves with a Perfect Ruby, Nef rune and jewel.', [nightmare2(153), leveling()], { requirement: craftedReq }),
  opt('mid', 'Chance Guards', 'Cheap magic find and gold find on Chain Gloves for farming runs.', [leveling(), d2data()], { base: 'Chain Gloves', requirement: 'Chain Gloves 25 Str; Chance Guards requires level 15', requiredStrength: 25 }),
  opt('mid', 'Lava Gout', 'Fire damage and enchant chance with IAS on Bramble Mitts.', [d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; Lava Gout requires level 42', requiredStrength: 50 }),
  opt('best', 'Laying of Hands', '350% damage to demons and fire resistance; the Maxroll softcore glove choice.', [guide(531), maxroll(), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63', requiredStrength: 50 }),
  opt('best', 'Steelrend', 'Crushing blow and enhanced damage on Ogre Gauntlets, but the base needs 185 Strength.', [maxroll(), d2data()], { base: 'Ogre Gauntlets', requirement: 'Ogre Gauntlets 185 Str; Steelrend requires level 70', requiredStrength: 185 }),
  opt('best', "Dracul's Grasp", 'Life steal and Open Wounds on Vampirebone Gloves; a strong physical damage glove at level 76.', [maxroll(), d2data()], { base: 'Vampirebone Gloves', requirement: "Vampirebone Gloves 50 Str; Dracul's Grasp requires level 76", requiredStrength: 50 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped 3-row belt', 'A plain Belt needs 25 Strength for three rows of potions and is the cheap early belt.', [d2data()], { base: 'Belt', requirement: 'Belt 25 Str', requiredStrength: 25 }),
  opt('budget', "Death's Guard", 'Cannot Be Frozen and part of the 30% IAS combo with Death\'s Hand; a Sash needs no Strength.', [leveling(), rotwNightmare(105), d2data()], { base: 'Sash', requirement: "Sash 0 Str; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('mid', 'String of Ears', 'Life steal, damage reduction and magic damage reduction on a cheap Demonhide Sash.', [guide(915), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 }),
  opt('mid', 'Goldwrap', 'IAS and magic find on a cheap unique belt.', [d2data()], { base: 'Heavy Belt', requirement: 'Heavy Belt 45 Str; Goldwrap requires level 27', requiredStrength: 45 }),
  opt('mid', "Immortal King's Detail", 'Part of the Immortal King set with Strength and resistances on a War Belt.', [d2data()], { base: 'War Belt', requirement: "War Belt 110 Str / level 25; Immortal King's Detail requires level 29", requiredStrength: 110 }),
  opt('best', "Verdungo's Hearty Cord", '30 to 40 Vitality, 10 to 15% damage reduction, 10% FHR and life regeneration.', [guide(608), maxroll(), d2data()], { base: 'Mithril Coil', requirement: "Mithril Coil 106 Str / level 56; Verdungo's Hearty Cord requires level 63", requiredStrength: 106 }),
  opt('best', "Thundergod's Vigor", 'Lightning resistance and absorb plus 20 Strength and Vitality; a strong area swap belt.', [guide(920), maxroll(), d2data()], { base: 'War Belt', requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('best', "Trang-Oul's Girth", 'Cannot Be Frozen, Vitality and mana on a Troll Belt, but the base needs 151 Strength.', [maxroll(), d2data()], { base: 'Troll Belt', requirement: "Troll Belt 151 Str / level 62; Trang-Oul's Girth requires level 47", requiredStrength: 151 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', '20 to 40% faster run/walk with resistances is the cheap target; chase fire and lightning resistance first.', [nightmare2(263), hell(208), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots 18 Str; shopped boots have no runeword level', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances on a cheap Chain Boots set boot.', [d2data()], { base: 'Chain Boots', requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on Sharkskin Boots.', [maxroll(), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: "Mesh Boots 65 Str / level 25; Natalya's Soul requires level 25", requiredStrength: 65 }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots.', [maxroll(), rotwHell(4934), d2data()], { base: 'Battle Boots', requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 }),
  opt('best', 'Gore Rider', '15% crushing blow, 10% open wounds, 15% deadly strike and 30% faster run/walk; best in slot boots.', [guide(631), maxroll(), d2data()], { base: 'War Boots', requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47', requiredStrength: 125 }),
  opt('best', 'Goblin Toe', '25% crushing blow on a cheap Light Plated Boots, a budget boss option before Gore Rider.', [d2data()], { base: 'Light Plated Boots', requirement: 'Light Plated Boots 50 Str; Goblin Toe requires level 22', requiredStrength: 50 }),
  opt('best', 'War Traveler', 'Magic find, damage and stats for the Magic Find variant on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and barbarian skills on a rare amulet while you wait for a target piece.', [leveling(), maxroll()], { requirement: amuletNoReq }),
  opt('budget', 'Mahim-Oak Curio', 'Cheap all-round stats, attack rating and resistances at level 25.', [nightmare2(49), d2data()], { requirement: `${amuletNoReq} Mahim-Oak Curio requires level 25` }),
  opt('mid', "Saracen's Chance", 'Stats, resistances and a chance to cast Iron Maiden on attack at level 47.', [d2data()], { requirement: `${amuletNoReq} Saracen's Chance requires level 47` }),
  opt('mid', "Atma's Scarab", 'Amplify Damage chance on striking, poison resistance and attack rating at level 60.', [maxroll(), d2data()], { requirement: `${amuletNoReq} Atma's Scarab requires level 60` }),
  opt('best', "Highlord's Wrath", '+1 all skills, 20% IAS, deadly strike per character level and 35 lightning resistance.', [guide(443), maxroll(), d2data()], { requirement: `${amuletNoReq} Highlord's Wrath requires level 65` }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances; top all-round amulet.', [maxroll(), d2data()], { requirement: `${amuletNoReq} Mara's Kaleidoscope requires level 67` }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Shopped attack rating ring', 'Attack rating, life and resistances from vendors while you wait for unique rings.', [normal(1373), leveling()], { requirement: ringNoReq }),
  opt('budget', 'Nagelring or Manald Heal', 'Cheap early magic find, mana and life leech on unique rings.', [leveling(), d2data()], { requirement: `${ringNoReq} Nagelring requires level 7; Manald Heal requires level 15` }),
  opt('mid', 'Angelic Halo with Angelic set', 'Part of the Angelic set for a large attack rating boost with Angelic Sickle or Mantle.', [guide(953), d2data()], { requirement: `${ringNoReq} Angelic Halo requires level 12` }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, 150 to 250 attack rating, 15 to 20 Dexterity, 40 mana and cold absorb.', [guide(505), d2data()], { requirement: `${ringNoReq} Raven Frost requires level 45` }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills and life per character level; pairs with Stone of Jordan or Raven Frost.', [maxroll(), d2data()], { requirement: `${ringNoReq} Bul-Kathos' Wedding Band requires level 58` }),
  opt('best', 'The Stone of Jordan', '+1 all skills and mana; a strong damage ring.', [maxroll(), leveling(), d2data()], { requirement: `${ringNoReq} The Stone of Jordan requires level 29` }),
  opt('best', 'Rare dual-leech ring with resistances', 'Life and mana leech with resistances is a strong alternative to a second unique ring.', [guide(776), maxroll()], { requirement: ringNoReq }),
  opt('best', 'Dwarf Star', 'Fire absorb, life and gold find for fire-heavy areas.', [maxroll(), d2data()], { requirement: `${ringNoReq} Dwarf Star requires level 45` }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life, mana and resistance small charms', 'Fill gaps with life, mana and resistance small charms until better charms drop.', [normal(4838), leveling()], { requirement: charmNoReq }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm slot.', [maxroll(), d2data()], { requirement: `${charmNoReq} Gheed's Fortune requires level 62` }),
  opt('mid', '+Warcries grand charms', 'Warcry skillers raise Battle Orders, Battle Command and your warcries; add life where you can.', [maxroll(), guide(1282)], { requirement: charmNoReq }),
  opt('mid', 'Attack rating and max damage grand charms', 'Sharp grand charms with max damage and attack rating help Whirlwind land hits; Maxroll swaps one for Bone Break.', [maxroll(), guide(1313)], { requirement: charmNoReq }),
  opt('best', 'Hellfire Torch and Annihilus', '+3 barbarian skills, stats and resistances on two charm slots.', [maxroll(), d2data()], { requirement: `${charmNoReq} Hellfire Torch requires level 75; Annihilus requires level 70` }),
  opt('best', 'Bone Break', 'Breaks physical immunity but leaves monsters at 95% physical resistance; pair it with Grim Ward or Decrepify.', [maxroll(), d2data()], { requirement: `${charmNoReq} Bone Break requires level 75` }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Travel and skipping walls; usable at 24 and shop from Ormus between 19 and 23.', [normal(5918), leveling(), d2data()], { base: 'staff with Teleport charges', requirement: 'Battle Staff 0 Str / no Dex; Teleport charges require level 24' }),
  opt('budget', 'Echoing throwing weapon', '+3 to Warcries stat sticks for a bigger Battle Orders and Battle Command on swap.', [guide(1282), d2data()], { base: 'Throwing weapon', requirement: 'Throwing weapon bases vary; an Echoing Short Spear needs 40 Str / 40 Dex' }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances on swap for warcry buffs.', [nightmare1(13322), d2data()], { base: '4-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Heart of the Oak requires level 55', requiredStrength: 41, requiredDexterity: 35 }),
  opt('best', 'Call to Arms', 'Battle Orders and Battle Command on swap for a bigger life and skill buff.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura keeps your mana up; a Bill is a guaranteed 4-socket base.', [maxroll(), nightmare1(2790), d2data()], { base: '4-socket Bill', requirement: 'Bill 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('budget', 'Obedience', 'Cheap high damage and crushing blow for the mercenary if you do not need Insight.', [maxroll(), nightmare1(949), d2data()], { base: '5-socket Partizan', requirement: 'Partizan 113 Str / 67 Dex / level 23; Obedience requires level 41', requiredStrength: 113, requiredDexterity: 67 }),
    opt('mid', "The Reaper's Toll", 'Decrepify on striking breaks physical immunity and slows enemies, with life steal and deadly strike.', [maxroll(), guide(1143), d2data()], { base: 'Thresher', requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Bonehew', 'High damage and two sockets on an Ogre Axe; a strong alternative if you have no Reaper\'s Toll.', [guide(1199), d2data()], { base: 'Ogre Axe', requirement: 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64', requiredStrength: 195, requiredDexterity: 75 }),
    opt('mid', 'Tomb Reaver', 'High damage, resistances and sockets on a Cryptic Axe.', [guide(1199), d2data()], { base: 'Cryptic Axe', requirement: 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84', requiredStrength: 165, requiredDexterity: 103 }),
    opt('best', "Ethereal The Reaper's Toll", 'Ethereal Reaper\'s Toll keeps the Decrepify proc and adds damage; Maxroll endgame mercenary weapon.', [maxroll(), guide(1143), d2data()], { base: 'Thresher', requirement: "Ethereal Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap all resistances for the mercenary.', [hell(277), maxroll(), d2data()], { base: '2-socket Quilted Armor', requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
    opt('mid', 'Treachery', '45% IAS and Fade procs keep the mercenary alive and hitting faster.', [guide(878), maxroll(), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
    opt('mid', 'Ironpelt', 'Damage reduction and magic damage reduction on a Trellised Armor for the mercenary.', [nightmare2(224), d2data()], { base: 'Trellised Armor', requirement: 'Trellised Armor 61 Str; Ironpelt requires level 33', requiredStrength: 61 }),
    opt('mid', 'Shaftstop', '30% damage reduction and 60 life on a Mesh Armor.', [guide(1199), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor 92 Str; Shaftstop requires level 38', requiredStrength: 92 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; Maxroll endgame mercenary armor.', [maxroll(), guide(1199), d2data()], { base: '4-socket Dusk Shroud', requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Lore', '+1 skills, lightning resistance and mana per kill on a cheap 2-socket Cap.', [leveling(), d2data()], { base: '2-socket Cap', requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
    opt('budget', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', [d2data()], { base: '3-socket Winged Helm', requirement: 'Winged Helm 115 Str / level 25; Bulwark requires level 35', requiredStrength: 115 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life steal, resistances and mana on a cheap set helm.', [maxroll(), d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech and damage reduction on a Grim Helm.', [guide(1199), maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [guide(1199), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', "Guillaume's Face", 'Crushing blow and deadly strike for boss killing on a Winged Helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
    opt('best', "Andariel's Visage", 'Life steal, IAS and +2 skills; socket with a Ral rune to cancel its minus 30 fire resistance.', [maxroll(), guide(1199), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
  ]),
]
