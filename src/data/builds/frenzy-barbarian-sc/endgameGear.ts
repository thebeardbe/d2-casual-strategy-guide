import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollEndgame)
const endgame = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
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
const bodyVaries = 'Base varies: Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded Leather 27 Str'
const body3 = 'Base varies for 3 sockets: Breast Plate 30 Str, Ring Mail 36 Str, Light Plate 41 Str, Mage Plate 55 Str'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Malice Flail', 'Open Wounds and 33% enhanced damage carry early levels; pair it with a Tal flail.', [scNormal(1499), scNormal(2684), d2data()], { base: '3-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Malice requires level 15', requiredStrength: 41, requiredDexterity: 35 }),
  opt('budget', 'Strength Flail', '25% crushing blow and 20 Strength on a cheap boss swap weapon.', [guide(630), scNormal(9621), d2data()], { base: '2-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Strength requires level 25', requiredStrength: 41, requiredDexterity: 35 }),
  opt('budget', 'Black Flail', '40% crushing blow, 120% enhanced damage, 15% IAS and 200 attack rating; knockback is the downside.', [scNightmare(6156), guide(550), d2data()], { base: '3-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Black requires level 35', requiredStrength: 41, requiredDexterity: 35 }),
  opt('mid', 'Honour War Scepter', '160% enhanced damage, +1 skills, 25% deadly strike, 200 attack rating and life steal; the main leveling weapon.', [scNormal(9441), scNightmare(15073), d2data()], { base: '5-socket War Scepter', requirement: 'War Scepter 55 Str; Honour requires level 27', requiredStrength: 55 }),
  opt('mid', 'Honour Divine Scepter', 'The stronger Honour scepter base at 103 Strength; the playthrough pairs it with a Knout Honour for dual Honour.', [scNightmare(17533), scNightmare(20386), d2data()], { base: '5-socket Divine Scepter', requirement: 'Divine Scepter 103 Str / level 25; Honour requires level 27', requiredStrength: 103 }),
  opt('mid', 'Unbending Will', '300 to 350% enhanced damage, 20 to 30% IAS, life steal and +3 combat skills on a 6-socket sword.', [endgame(), scNightmare(4739), d2data()], { base: '6-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Unbending Will requires level 41', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Grief Phase Blade', 'Adds 340 to 400 damage, 30 to 40% IAS, Ignore Target Defense, Venom and open wounds; the Maxroll Standard weapon.', [maxroll(), guide(404), scHell(6614), d2data()], { base: '5-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Grief Berserker Axe', 'The same Grief flat damage on a Berserker Axe; 138 Strength and 59 Dexterity frees Dexterity for Vitality.', [maxroll(), scNightmare(4739), d2data()], { base: '5-socket Berserker Axe', requirement: 'Berserker Axe 138 Str / 59 Dex / level 64; Grief requires level 59', requiredStrength: 138, requiredDexterity: 59 }),
  opt('best', 'Oath Balrog Blade', '210 to 340% enhanced damage, 30% IAS and Indestructible; the Maxroll Budget weapon for a self-found start.', [maxroll(), scHell(1962), d2data()], { base: '4-socket Balrog Blade', requirement: 'Balrog Blade 185 Str / 87 Dex / level 53; Oath requires level 49', requiredStrength: 185, requiredDexterity: 87 }),
  opt('best', 'Breath of the Dying Berserker Axe', '350 to 400% enhanced damage, 60% IAS, 12 to 15% life steal and +30 to all attributes.', [maxroll(), guide(417), d2data()], { base: '6-socket Berserker Axe', requirement: 'Berserker Axe 138 Str / 59 Dex / level 64; Breath of the Dying requires level 69', requiredStrength: 138, requiredDexterity: 59 }),
])

const offhand = slot('offhand', 'Off-hand', [
  opt('budget', 'Second Flail', 'A second one-handed weapon for Double Swing and Frenzy; use Malice, Strength or a Tal flail.', [scNormal(1499), scNormal(2684), d2data()], { base: '3-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Malice requires level 15', requiredStrength: 41, requiredDexterity: 35 }),
  opt('mid', 'Honour Knout', '160% enhanced damage, +1 skills, deadly strike and life steal; a Knout needs 82 Strength and 73 Dexterity.', [scNightmare(17533), scNightmare(20386), d2data()], { base: '5-socket Knout', requirement: 'Knout 82 Str / 73 Dex / level 25; Honour requires level 27', requiredStrength: 82, requiredDexterity: 73 }),
  opt('mid', 'Black Knout', 'Maxroll lists a Black Knout off-hand; 40% crushing blow and 15% IAS on a 3-socket mace.', [maxroll(), guide(550), d2data()], { base: '3-socket Knout', requirement: 'Knout 82 Str / 73 Dex / level 25; Black requires level 35', requiredStrength: 82, requiredDexterity: 73 }),
  opt('mid', 'Unbending Will off-hand', 'A second Unbending Will adds enhanced damage, IAS and life steal for a cheap dual-wield setup.', [maxroll(), scNightmare(4739), d2data()], { base: '6-socket Dimensional Blade', requirement: 'Dimensional Blade 85 Str / 60 Dex / level 25; Unbending Will requires level 41', requiredStrength: 85, requiredDexterity: 60 }),
  opt('best', 'Grief Phase Blade (second)', 'Dual Grief Phase Blades provide up to +800 damage and are the Maxroll Standard setup.', [maxroll(), guide(404), d2data()], { base: '5-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Last Wish Phase Blade', 'Magic Find off-hand with Life Tap, crushing blow and a level 17 Might aura.', [maxroll(), guide(1136), d2data()], { base: '6-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Last Wish requires level 65', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Beast Berserker Axe', 'Level 9 Fanaticism, 40% IAS, 240 to 270% enhanced damage and 25 to 40 Strength for you and the party.', [maxroll(), guide(451), d2data()], { base: '5-socket Berserker Axe', requirement: 'Berserker Axe 138 Str / 59 Dex / level 64; Beast requires level 63', requiredStrength: 138, requiredDexterity: 59 }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Travel and skipping walls before Enigma; usable at level 24 and shopped from Ormus or Malah.', [scNormal(5850), scNormal(6010), d2data()], { base: 'staff with Teleport charges', requirement: 'Battle Staff 0 Str / no Dex; Teleport charges require level 24' }),
  opt('budget', 'Strength on swap', 'Swap in Strength for 25% crushing blow on bosses when your runes are limited.', [guide(630), scNormal(9621), d2data()], { base: '2-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Strength requires level 25', requiredStrength: 41, requiredDexterity: 35 }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances on swap for bigger warcry buffs.', [maxroll(), scHell(13046), d2data()], { base: '4-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Heart of the Oak requires level 55', requiredStrength: 41, requiredDexterity: 35 }),
  opt('best', 'Call to Arms', 'Battle Orders and Battle Command on swap for a bigger life and skill buff.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, lightning resistance and 2 mana per kill on a cheap 2-socket helm.', [scNightmare(1726), scNightmare(6870), d2data()], { base: '2-socket Cap', requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
  opt('mid', 'Rockstopper', 'Cheap resistances, damage reduction and FHR; socket it with a Ral for lightning resistance.', [guide(804), d2data()], { base: 'Sallet', requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 }),
  opt('mid', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', [scNightmare(4496), scNightmare(6509), d2data()], { base: '3-socket helm', requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35' }),
  opt('mid', 'Darksight Helm', 'Cannot Be Frozen, 5% mana steal and 20 to 40 fire resistance on a Basinet.', [scHell(192), d2data()], { base: 'Basinet', requirement: 'Basinet 82 Str / level 25; Darksight Helm requires level 38', requiredStrength: 82 }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech plus damage reduction on a Grim Helm.', [maxroll(), guide(939), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
  opt('mid', "Crown of Thieves", 'Life steal, fire resistance and gold find on a Grand Crown.', [maxroll(), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
  opt('best', "Arreat's Face", '+2 barbarian skills, +2 combat skills, 30 all resistances, 20% attack rating, 20 Strength and Dexterity, life steal and FHR.', [guide(463), maxroll(), d2data()], { base: 'Slayer Guard', requirement: "Slayer Guard 118 Str / level 40; Arreat's Face requires level 42", requiredStrength: 118 }),
  opt('best', "Guillaume's Face", 'Crushing blow, deadly strike and FHR for boss killing; a strong cheap helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
  opt('best', "Immortal King's Will", '+2 warcries, two sockets and magic find on a cheap barbarian helm.', [guide(1040), d2data()], { base: 'Avenger Guard', requirement: "Avenger Guard 65 Str / level 18; Immortal King's Will requires level 47", requiredStrength: 65 }),
  opt('best', 'Crown of Ages', 'High damage reduction and resistances with two sockets on a Corona, but it needs 174 Strength and level 82.', [maxroll(), d2data()], { base: 'Corona', requirement: 'Corona 174 Str / level 66; Crown of Ages requires level 82', requiredStrength: 174 }),
  opt('best', 'Veil of Steel', 'High defense and 50 all resistances on a Spired Helm; the 192 Strength cost is steep.', [maxroll(), d2data()], { base: 'Spired Helm', requirement: 'Spired Helm 192 Str / level 59; Veil of Steel requires level 73', requiredStrength: 192 }),
  opt('best', 'Wisdom', 'Cannot Be Frozen, attack rating and mana steal on a RotW 3-socket helm.', [maxroll(), d2data()], { base: '3-socket helm', requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% faster run/walk, FCR and FHR from two cheap runes; weak by Hell but fine until an upgrade drops.', [scNormal(2651), leveling(), d2data()], { base: '2-socket body armor', requirement: `${bodyVaries}; Stealth requires level 17` }),
  opt('budget', 'Skin of the Vipermagi', '29 all resistances, 30% FCR and +1 skills; the playthrough wore it through Nightmare and Hell.', [scNightmare(20484), scHell(13046), d2data()], { base: 'Serpentskin Armor', requirement: 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29', requiredStrength: 43 }),
  opt('mid', 'Smoke', '50 all resistances and 20% FHR for a Lum; the cheap fix when resistances are short.', [guide(689), d2data()], { base: '2-socket body armor', requirement: `${bodyVaries}; Smoke requires level 37` }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap unique Cuirass.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('mid', 'Treachery', '45% IAS, Fade and Venom; strong on a mercenary and a fine self armor.', [guide(699), scHell(8646), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', 'Duress', 'Crushing blow, open wounds, cold damage and FHR on a cheap 3-socket armor.', [guide(671), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Duress requires level 47', requiredStrength: 55 }),
  opt('mid', 'Lionheart', 'Stats, life, resistances and enhanced damage on a cheap 3-socket armor.', [scHell(1958), d2data()], { base: '3-socket body armor', requirement: `${body3}; Lionheart requires level 41` }),
  opt('best', 'Fortitude', '300% enhanced damage, +2 life per level, resistances and damage to mana; the Maxroll damage armor.', [guide(482), maxroll(), d2data()], { base: '4-socket Archon Plate', requirement: 'Archon Plate 103 Str / level 63; Fortitude requires level 59', requiredStrength: 103 }),
  opt('best', 'Enigma', 'Teleport, +2 skills, Strength and magic find; use Teleport to reposition your mercenary.', [maxroll(), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Enigma requires level 65', requiredStrength: 55 }),
  opt('best', 'Chains of Honor', '+2 all skills, 50 all resistances, 8% life steal and 20 Strength on a 4-socket elite armor.', [maxroll(), d2data()], { base: '4-socket Archon Plate', requirement: 'Archon Plate 103 Str / level 63; Chains of Honor requires level 63', requiredStrength: 103 }),
  opt('best', 'Silks of the Victor', 'Ancient Armor unique added to the Maxroll pool; +1 skills and 2 mana per kill.', [maxroll(), d2data()], { base: 'Ancient Armor', requirement: 'Ancient Armor 100 Str; Victors Silk requires level 28', requiredStrength: 100 }),
  opt('best', "Tyrael's Might", 'High defense, cannot be frozen and massive damage to demons on a Sacred Armor, but the base needs 232 Strength.', [maxroll(), d2data()], { base: 'Sacred Armor', requirement: "Sacred Armor 232 Str / level 66; Tyrael's Might requires level 84", requiredStrength: 232 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped IAS gloves', 'Shop any gloves with 20% increased attack speed and resistances from vendors.', [guide(845), scNormal(3640)], { requirement: 'Heavy Gloves 0 Str; shopped gloves have no runeword level', requiredStrength: 0 }),
  opt('budget', 'Bloodfist', '40 life, 10% IAS and 30% FHR on a zero Strength glove.', [guide(845), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9', requiredStrength: 0 }),
  opt('budget', "Death's Hand", "With Death's Guard it gives 30% IAS, 15 all resistances and Cannot Be Frozen.", [scNightmare(177), d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves 0 Str; Death's Hand requires level 6", requiredStrength: 0 }),
  opt('mid', "McAuley's Taboo", "Sander's Taboo in game: 20% IAS, 40 life and 40 defense on Heavy Gloves.", [scNightmare(3223), scHell(223), d2data()], { base: 'Heavy Gloves', requirement: "Heavy Gloves 0 Str; McAuley's Taboo requires level 28", requiredStrength: 0 }),
  opt('mid', 'Chance Guards', 'Magic find and gold find on Chain Gloves for farming runs.', [leveling(), d2data()], { base: 'Chain Gloves', requirement: 'Chain Gloves 25 Str; Chance Guards requires level 15', requiredStrength: 25 }),
  opt('mid', 'Blood-crafted gloves', 'Crushing blow, life and life steal on crafted Heavy Gloves with a Perfect Ruby, Nef rune and jewel.', [leveling(), d2data()], { requirement: craftedReq }),
  opt('best', 'Laying of Hands', '350% damage to demons and fire resistance; the Maxroll Standard glove.', [guide(837), maxroll(), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63', requiredStrength: 50 }),
  opt('best', "Dracul's Grasp", 'Life steal and Open Wounds on Vampirebone Gloves at level 76.', [maxroll(), d2data()], { base: 'Vampirebone Gloves', requirement: "Vampirebone Gloves 50 Str / level 47; Dracul's Grasp requires level 76", requiredStrength: 50 }),
  opt('best', 'Steelrend', 'Crushing blow and enhanced damage on Ogre Gauntlets, but the base needs 185 Strength.', [maxroll(), d2data()], { base: 'Ogre Gauntlets', requirement: 'Ogre Gauntlets 185 Str / level 64; Steelrend requires level 70', requiredStrength: 185 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'A life and resistance belt from vendors is the cheap early choice.', [scNightmare(106), scHell(321)], { requirement: 'Heavy Belt 45 Str; shopped belt bases vary', requiredStrength: 45 }),
  opt('budget', "Death's Guard", "Cannot Be Frozen and part of the 30% IAS combo with Death's Hand; a Sash needs no Strength.", [scNightmare(177), d2data()], { base: 'Sash', requirement: "Sash 0 Str; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('mid', 'String of Ears', 'Life steal, damage reduction and magic damage reduction on a cheap Demonhide Sash.', [guide(758), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 }),
  opt('mid', 'Goldwrap', 'IAS and magic find on a cheap unique belt.', [guide(758), d2data()], { base: 'Heavy Belt', requirement: 'Heavy Belt 45 Str; Goldwrap requires level 27', requiredStrength: 45 }),
  opt('mid', "Immortal King's Detail", 'Part of the Immortal King set with Strength and resistances on a War Belt.', [d2data()], { base: 'War Belt', requirement: "War Belt 110 Str / level 25; Immortal King's Detail requires level 29", requiredStrength: 110 }),
  opt('best', "Verdungo's Hearty Cord", '30 to 40 Vitality, 10 to 15% damage reduction, 10% FHR and life regeneration.', [guide(608), maxroll(), d2data()], { base: 'Mithril Coil', requirement: "Mithril Coil 106 Str / level 56; Verdungo's Hearty Cord requires level 63", requiredStrength: 106 }),
  opt('best', "Thundergod's Vigor", 'Lightning resistance and absorb plus 20 Strength and Vitality; a strong area swap belt.', [guide(920), maxroll(), d2data()], { base: 'War Belt', requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('best', "Trang-Oul's Girth", 'Cannot Be Frozen, Vitality and mana on a Troll Belt, but the base needs 151 Strength.', [maxroll(), d2data()], { base: 'Troll Belt', requirement: "Troll Belt 151 Str / level 62; Trang-Oul's Girth requires level 47", requiredStrength: 151 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', '20 to 40% faster run/walk with resistances is the cheap target; chase fire and lightning resistance first.', [scNightmare(3223), scHell(321)], { requirement: 'Heavy Boots 18 Str; shopped boots have no runeword level', requiredStrength: 18 }),
  opt('budget', "McAuley's Riprap", "Sander's Riprap in game: 40% faster run/walk, 100 attack rating, 5 Strength and 10 Dexterity.", [scNightmare(3223), scHell(223), d2data()], { base: 'Heavy Boots', requirement: "Heavy Boots 18 Str; McAuley's Riprap requires level 20", requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances on a cheap Chain Boots set boot.', [d2data()], { base: 'Chain Boots', requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on Sharkskin Boots.', [maxroll(), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: "Mesh Boots 65 Str / level 25; Natalya's Soul requires level 25", requiredStrength: 65 }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 }),
  opt('best', 'Gore Rider', '15% crushing blow, 15% deadly strike, 10% open wounds and 30% faster run/walk; best in slot boots.', [guide(510), maxroll(), d2data()], { base: 'War Boots', requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47', requiredStrength: 125 }),
  opt('best', 'Goblin Toe', '25% crushing blow on a cheap Light Plated Boots for boss killing.', [guide(632), d2data()], { base: 'Light Plated Boots', requirement: 'Light Plated Boots 50 Str; Goblin Toe requires level 22', requiredStrength: 50 }),
  opt('best', 'War Traveler', 'Magic find, damage and stats for the Magic Find variant on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 }),
  opt('best', "Immortal King's Pillar", 'War Boots with Strength, life and magic find for the Immortal King option.', [d2data()], { base: 'War Boots', requirement: "War Boots 125 Str / level 25; Immortal King's Pillar requires level 31", requiredStrength: 125 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and barbarian skills on a rare amulet while you wait for a target piece.', [scHell(206), maxroll()], { requirement: amuletNoReq }),
  opt('budget', 'The Eye of Etlich', 'Cheap life steal, cold damage and skills early on.', [d2data()], { requirement: `${amuletNoReq} The Eye of Etlich requires level 15` }),
  opt('mid', 'Mahim-Oak Curio', 'Cheap all-round stats, attack rating and resistances at level 25.', [d2data()], { requirement: `${amuletNoReq} The Mahim-Oak Curio requires level 25` }),
  opt('mid', "Saracen's Chance", 'Stats, resistances and a chance to cast Iron Maiden on attack at level 47.', [d2data()], { requirement: `${amuletNoReq} Saracen's Chance requires level 47` }),
  opt('mid', "Atma's Scarab", 'Amplify Damage chance on striking, poison resistance and attack rating at level 60.', [maxroll(), d2data()], { requirement: `${amuletNoReq} Atma's Scarab requires level 60` }),
  opt('best', "Highlord's Wrath", '+1 all skills, 20% IAS, deadly strike per character level and 35 lightning resistance.', [guide(473), maxroll(), d2data()], { requirement: `${amuletNoReq} Highlord's Wrath requires level 65` }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances; top all-round amulet.', [maxroll(), d2data()], { requirement: `${amuletNoReq} Mara's Kaleidoscope requires level 67` }),
  opt('best', 'Blood-crafted amulet', 'Crafted amulet with +1 skills, life and life steal on a blue amulet base and jewel.', [maxroll(), d2data()], { requirement: craftedReq }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Shopped attack rating ring', 'Attack rating, life and resistances from vendors while you wait for unique rings.', [scHell(249), leveling()], { requirement: ringNoReq }),
  opt('budget', 'Nagelring or Manald Heal', 'Cheap early magic find, mana and life leech on unique rings.', [scHell(249), d2data()], { requirement: `${ringNoReq} Nagelring requires level 7; Manald Heal requires level 15` }),
  opt('mid', 'Angelic Halo with Angelic Wings', 'Part of the Angelic set for a large attack rating boost with Angelic Mantle or Sickle.', [guide(716), d2data()], { requirement: `${ringNoReq} Angelic Halo requires level 12` }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, 150 to 250 attack rating, 15 to 20 Dexterity, 40 mana and cold absorb.', [guide(487), d2data()], { requirement: `${ringNoReq} Raven Frost requires level 45` }),
  opt('mid', 'Dwarf Star', 'Fire absorb, life and gold find for fire-heavy areas.', [maxroll(), d2data()], { requirement: `${ringNoReq} Dwarf Star requires level 45` }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills and life per character level.', [maxroll(), d2data()], { requirement: `${ringNoReq} Bul-Kathos' Wedding Band requires level 58` }),
  opt('best', 'The Stone of Jordan', '+1 all skills and mana; a strong damage ring.', [maxroll(), d2data()], { requirement: `${ringNoReq} The Stone of Jordan requires level 29` }),
  opt('best', 'Rare dual-leech ring with resistances', 'Life and mana leech with resistances is a strong alternative to a second unique ring.', [scHell(255), maxroll()], { requirement: ringNoReq }),
  opt('best', 'Wisp Projector', 'Lightning absorb and magic find; a Hardcore-leaning swap for lightning packs.', [maxroll(), d2data()], { requirement: `${ringNoReq} Wisp Projector requires level 76` }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life, resistance and attack rating small charms', 'Fill gaps with life, resistance and attack rating small charms until better charms drop.', [scNormal(1184), leveling()], { requirement: charmNoReq }),
  opt('mid', 'Max damage and attack rating charms', 'Sharp grand charms and small charms with max damage and attack rating help Frenzy and Double Swing land hits.', [maxroll(), guide(864)], { requirement: charmNoReq }),
  opt('mid', '+Warcries or +Combat grand charms', 'Barbarian-only grand charms raise your warcries or combat skills without more points.', [maxroll()], { requirement: charmNoReq }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm slot.', [maxroll(), d2data()], { requirement: `${charmNoReq} Gheed's Fortune requires level 62` }),
  opt('best', 'Hellfire Torch', '+3 barbarian skills, stats and resistances on one charm slot.', [maxroll(), d2data()], { requirement: `${charmNoReq} Hellfire Torch requires level 75` }),
  opt('best', 'Annihilus', '+1 all skills, stats and resistances on one charm slot.', [maxroll(), d2data()], { requirement: `${charmNoReq} Annihilus requires level 70` }),
  opt('best', 'Bone Break', 'Breaks physical immunity but leaves monsters at 95% physical resistance; pair it with Grim Ward or Decrepify.', [maxroll(), d2data()], { requirement: `${charmNoReq} Bone Break requires level 75` }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, weaponSwap, helm, body, gloves, belt, boots, amulet, rings, charms]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura solves your mana; a Bill is a guaranteed 4-socket base.', [maxroll(), scNightmare(15073), d2data()], { base: '4-socket Bill', requirement: 'Bill 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('mid', 'Insight Partizan', 'An ethereal Partizan Insight is the playthrough mercenary weapon through Hell.', [scHell(91), scHell(93), d2data()], { base: '4-socket Partizan', requirement: 'Partizan 113 Str / 67 Dex / level 23; Insight requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
    opt('mid', 'Obedience', 'Cheap high damage and 40% crushing blow for the mercenary when you do not need Insight.', [maxroll(), d2data()], { base: '5-socket Thresher', requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', "The Reaper's Toll", '33% chance to cast Decrepify on striking breaks physical immunity and increases your physical damage; Maxroll Standard mercenary weapon.', [maxroll(), guide(939), d2data()], { base: 'Thresher', requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Lawbringer Phase Blade', 'Decrepify proc and Sanctuary aura for the Maxroll Magic Find mercenary; use a Phase Blade base.', [maxroll(), scHell(8444), d2data()], { base: '3-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Lawbringer requires level 43', requiredStrength: 25, requiredDexterity: 136 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap all resistances for the mercenary.', [guide(689), d2data()], { base: '2-socket body armor', requirement: `${bodyVaries}; Smoke requires level 37` }),
    opt('mid', 'Treachery', '45% IAS and Fade procs keep the mercenary alive and hitting faster.', [maxroll(), scHell(8646), d2data()], { base: '3-socket Mage Plate', requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
    opt('mid', 'Shaftstop', '30% damage reduction and 60 life on a Mesh Armor.', [guide(939), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap unique Cuirass.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('mid', "The Gladiator's Bane", 'Damage reduction and Cannot Be Frozen on a Wire Fleece for the mercenary.', [guide(1000), d2data()], { base: 'Wire Fleece', requirement: "Wire Fleece 111 Str / level 53; The Gladiator's Bane requires level 85", requiredStrength: 111 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; Maxroll endgame mercenary armor in a Sacred Armor.', [maxroll(), d2data()], { base: '4-socket Sacred Armor', requirement: 'Sacred Armor 232 Str / level 66; Fortitude requires level 59', requiredStrength: 232 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', [scNightmare(4496), scNightmare(6509), d2data()], { base: '3-socket Winged Helm', requirement: 'Winged Helm 115 Str / level 25; Bulwark requires level 35', requiredStrength: 115 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life steal, resistances and mana on a cheap set helm.', [maxroll(), d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech and damage reduction on a Grim Helm.', [maxroll(), guide(939), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [guide(939), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('best', "Andariel's Visage", 'Life steal, IAS and +2 skills; socket with a Ral rune to cancel its minus 30 fire resistance.', [maxroll(), guide(939), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
  ]),
]
