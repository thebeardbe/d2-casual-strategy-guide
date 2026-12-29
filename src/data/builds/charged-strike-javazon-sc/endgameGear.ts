import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollLightningStrike)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const ubersPrep1 = (at: number) => src(SOURCE.ubersPrep1, at)
const ubersPrep2 = (at: number) => src(SOURCE.ubersPrep2, at)
const d2data = () => src(SOURCE.d2data)
const derivedData = (note: string): SourceRef => src(SOURCE.d2data, undefined, { derived: true, note })

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra: {
    requirement: string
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
    ...(extra.base ? { base: extra.base } : {}),
    ...(extra.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra.sockets !== undefined ? { sockets: extra.sockets } : {}),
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

const noReq = 'No Strength or Dexterity requirement'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Shopped or imbued javelin', 'Any javelin works because damage comes from skill level and throw speed; look for 30% increased attack speed or +Javelin and Spear skills.', [guide(929), leveling(), normal(2504), d2data()], { base: 'Maiden Javelin', requirement: 'Maiden Javelin 33 Str / 47 Dex / level 17; a plain Javelin has no requirement', requiredStrength: 33, requiredDexterity: 47 }),
  opt('mid', "Titan's Revenge", '+Javelin and Spear skills, faster run/walk, life and mana steal and replenish quantity; 109 Dexterity is the main cost.', [leveling(), maxroll(), hell(1173), d2data()], { base: 'Ceremonial Javelin', requirement: "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42", requiredStrength: 25, requiredDexterity: 109 }),
  opt('best', 'Thunderstroke', '-x% enemy lightning resistance is strong on lightning immunes and bosses, but the Strength and Dexterity cost is steep.', [maxroll(), d2data()], { base: 'Matriarchal Javelin', requirement: 'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69', requiredStrength: 107, requiredDexterity: 151 }),
  opt('best', 'Infinity (self-wield)', 'Conviction and -45-55% enemy lightning resistance apply to your own damage; it is two-handed, so there is no shield.', [maxroll(), d2data()], { base: 'Matriarchal Spear', runewordId: 'infinity', sockets: 4, requirement: 'Matriarchal Spear 114 Str / 142 Dex / level 45; Infinity requires level 63', requiredStrength: 114, requiredDexterity: 142 }),
  opt('best', 'Infinity (Maiden Spear)', 'Cheapest stat base for self-wielded Infinity if 114 Strength and 142 Dexterity is too expensive.', [maxroll(), d2data()], { base: 'Maiden Spear', runewordId: 'infinity', sockets: 4, requirement: 'Maiden Spear 54 Str / 40 Dex / level 14; Infinity requires level 63', requiredStrength: 54, requiredDexterity: 40 }),
  opt('best', "Ethereal upgraded Titan's Revenge", "Maxroll prefers ethereal Titans if you keep a backup because ethereal javelins regenerate and persist at 0 quantity; upgrading to Matriarchal raises physical damage and leech.", [maxroll(), d2data()], { base: 'Matriarchal Javelin', requirement: "Matriarchal Javelin 107 Str / 151 Dex / level 48; upgraded Titan's Revenge requires level 42", requiredStrength: 107, requiredDexterity: 151 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', 'Rhyme', 'Cannot Be Frozen plus 25 all resistances on a cheap Bone Shield; the cheapest CBF source if Raven Frost is missing.', [maxroll(), normal(9708), d2data()], { base: '2-socket Bone Shield', runewordId: 'rhyme', sockets: 2, requirement: 'Bone Shield 25 Str; Rhyme requires level 29', requiredStrength: 25 }),
  opt('budget', "Ancient's Pledge", "43 to 48 all resistances; Bone Shield 25 Str and Large Shield 34 Str are cheaper bases than Kite Shield.", [normal(9719), leveling(), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requirement: "Kite Shield 47 Str; Ancient's Pledge requires level 21", requiredStrength: 47 }),
  opt('mid', "Moser's Blessed Circle", "Two sockets for perfect diamonds make it a cheap resistance shield; 53 Strength is 6 over the respec baseline.", [leveling(), d2data()], { base: 'Round Shield', requirement: "Round Shield 53 Str / level 25; Moser's Blessed Circle requires level 31", requiredStrength: 53 }),
  opt('mid', 'Spirit', '+2 skills, FCR, mana and resistances; the Monarch costs 156 Strength.', [maxroll(), leveling(), hell(3219), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Stormshield', 'Damage reduction and high block for Ubers and Hardcore; socket with a Ber or a 5/5 lightning facet.', [maxroll(), hell(3219), d2data()], { base: 'Monarch', requirement: 'Monarch 156 Str / level 54; Stormshield requires level 73', requiredStrength: 156 }),
  opt('best', 'Sanctuary', 'Strong all-resistance shield with high block on a Troll Nest; 106 Strength is cheaper than a Monarch.', [maxroll(), d2data()], { base: '3-socket Troll Nest', sockets: 3, requirement: 'Troll Nest 106 Str / level 57; Sanctuary requires level 49', requiredStrength: 106 }),
  opt('best', "Jeweler's Monarch of Deflecting", 'Four sockets for lightning facets with high block on the max damage setup; still needs 156 Strength.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch 156 Str / level 54', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, energy, lightning resistance and mana per kill on a cheap 2-socket Cap.', [nightmare(49), leveling(), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
  opt('budget', 'Tarnhelm or Peasant Crown', 'Cheap +skills and mana or magic find while you wait for a unique helm.', [leveling(), d2data()], { requirement: 'Tarnhelm: Skull Cap 15 Str, level 15; Peasant Crown: War Hat 20 Str, level 28' }),
  opt('budget', 'Rockstopper', 'Damage reduction and resistances on a cheap unique Sallet.', [maxroll(), d2data()], { base: 'Sallet', requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 }),
  opt('mid', 'Harlequin Crest (Shako)', '+2 all skills, life, mana, damage reduction and magic find; socket with a jewel or perfect topaz.', [hell(3322), ubersPrep1(707), maxroll(), d2data()], { base: 'Shako', requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62', requiredStrength: 50 }),
  opt('mid', "Kira's Guardian", 'Cannot Be Frozen and high resistances on a Tiara; a strong survival helm swap.', [maxroll(), d2data()], { base: 'Tiara', requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0 }),
  opt('mid', 'Hearth', 'Cannot Be Frozen and cold absorb from cheap runes on a 3-socket helm.', [maxroll(), derivedData('Hearth level 35 is the highest rune level (Io 35).'), d2data()], { base: '3-socket Mask', runewordId: 'hearth', sockets: 3, requirement: 'Mask 23 Str; Hearth requires level 35', requiredStrength: 23 }),
  opt('best', "Griffon's Eye", '-x% enemy lightning resistance, +1 skills and FCR; the best damage helm.', [maxroll(), d2data()], { base: 'Diadem', requirement: "Diadem 0 Str / level 64; Griffon's Eye requires level 76", requiredStrength: 0 }),
  opt('best', 'Crown of Ages', 'Two sockets, skills, resistances and damage reduction; very high Strength.', [maxroll(), d2data()], { base: 'Corona', requirement: 'Corona 174 Str / level 66; Crown of Ages requires level 82', requiredStrength: 174 }),
  opt('best', 'Veil of Steel', '+2 skills, all resistances and high defense on a Spired Helm; 192 Strength is steep.', [maxroll(), d2data()], { base: 'Spired Helm', requirement: 'Spired Helm 192 Str / level 59; Veil of Steel requires level 73', requiredStrength: 192 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% faster run/walk, FCR and FHR for two cheap runes; weak by Hell but fine until an upgrade drops.', [leveling(), normal(2523), d2data()], { base: '2-socket Studded Leather', runewordId: 'stealth', sockets: 2, requirement: 'Studded Leather 27 Str; Stealth requires level 17', requiredStrength: 27 }),
  opt('budget', 'Smoke', '50 all resistances on a cheap armor; the budget fix if Stealth leaves you short in Hell.', [guide(1048), maxroll(), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
  opt('budget', 'Peace', '+2 Amazon skills and a level 15 Valkyrie proc on striking; one hard point in Valkyrie keeps the proc sturdier.', [nightmare(612), guide(1022), hell(232), d2data()], { base: '3-socket Breast Plate', sockets: 3, requirement: 'Breast Plate 30 Str; Peace requires level 29', requiredStrength: 30 }),
  opt('mid', 'Treachery', '45% increased attack speed and Fade; a fine self armor and great on the mercenary, and Fade is the Ubers pre-buff.', [maxroll(), ubersPrep1(1601), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', "Duriel's Shell", "Cannot Be Frozen, resistances and life on a cheap unique Cuirass.", [leveling(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('mid', "Skullder's Ire", '+1 all skills and magic find on a Russet Armor.', [maxroll(), d2data()], { base: 'Russet Armor', requirement: "Russet Armor 97 Str / level 25; Skullder's Ire requires level 42", requiredStrength: 97 }),
  opt('mid', 'Twitchthroe', '20% faster hit recovery and 25% increased blocking for a block-focused setup.', [leveling(), d2data()], { base: 'Studded Leather', requirement: 'Studded Leather 27 Str; Twitchthroe requires level 16', requiredStrength: 27 }),
  opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, damage reduction and life steal; MrLlamaSC calls it best-in-slot.', [guide(629), maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', 'Enigma', 'Teleport for a character with poor cast frames, plus Strength and skills; use it for travel and farming.', [maxroll(), guide(493), d2data()], { base: '3-socket Dusk Shroud', runewordId: 'enigma', sockets: 3, requirement: 'Dusk Shroud 77 Str / level 49; Enigma requires level 65', requiredStrength: 77 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'IAS, life and FHR on a cheap early glove.', [guide(757), maxroll(), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9', requiredStrength: 0 }),
  opt('budget', 'Shopped IAS gloves', '10% or 20% increased attack speed fills the Charged Strike breakpoints; Heavy Gloves of Alacrity can be shopped at 41.', [leveling(), hell(100), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; shop at level 41 for 20% increased attack speed', requiredStrength: 0 }),
  opt('mid', "Death's Hand", "With Death's Guard it gives 30% IAS, 15 all resistances and Cannot Be Frozen; good until 75 if you have the set.", [normal(10172), nightmare(129), d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves 0 Str; Death's Hand requires level 6", requiredStrength: 0 }),
  opt('mid', 'Laying of Hands', 'Listed mid glove option; the Bramble Mitts base needs 50 Strength and level 42.', [maxroll(), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63', requiredStrength: 50 }),
  opt('best', "Lancer's Gloves of Alacrity", '+3 Javelin and Spear skills with 20% increased attack speed is the endgame glove target; 2/20 rares are much more common.', [maxroll(), guide(750), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; magic and rare gloves have no level requirement', requiredStrength: 0 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped 3-row belt', 'A plain Belt needs 25 Strength for 3 rows of potions and is the cheap early belt.', [normal(1605), d2data()], { base: 'Belt', requirement: 'Belt 25 Str', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', 'IAS and magic find on a cheap unique belt.', [guide(1097), maxroll(), d2data()], { base: 'Heavy Belt', requirement: 'Heavy Belt 45 Str; Goldwrap requires level 27', requiredStrength: 45 }),
  opt('budget', "Death's Guard", "Cannot Be Frozen and part of the 30% IAS combo with Death's Hand; a Sash needs no Strength.", [normal(10172), nightmare(129), d2data()], { base: 'Sash', requirement: "Sash 0 Str; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and FHR on a cheap Demonhide Sash.', [guide(1097), maxroll(), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 }),
  opt('mid', "Tal Rasha's Fire-Spun Cloth", '10% FCR, mana and magic find on a cheap set belt.', [maxroll(), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt 58 Str / level 25; Tal Rasha's Fire-Spun Cloth requires level 53", requiredStrength: 58 }),
  opt('best', "Thundergod's Vigor", 'Lightning absorb for Burning Souls and Uber Mephisto; 110 Strength makes it an optional boss or area swap.', [maxroll(), hell(1229), d2data()], { base: 'War Belt', requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('best', "Verdungo's Hearty Cord", 'Life, damage reduction and FHR on a Mithril Coil; a strong survivability belt.', [maxroll(), d2data()], { base: 'Mithril Coil', requirement: "Mithril Coil 106 Str / level 56; Verdungo's Hearty Cord requires level 63", requiredStrength: 106 }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana for teleport mobility.', [maxroll(), d2data()], { base: 'Spiderweb Sash', requirement: 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', requiredStrength: 50 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', '20 to 40% faster run/walk with resistances is the cheap target; chase fire and lightning resistance first.', [leveling(), hell(100), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots 18 Str; shopped boots have no level requirement', requiredStrength: 18 }),
  opt('budget', 'Hotspur', 'Fire resistance on a cheap boot; the 2023 run wore them into Ubers prep.', [ubersPrep2(401), hell(4249), d2data()], { base: 'Boots', requirement: 'Boots 0 Str; Hotspur requires level 5', requiredStrength: 0 }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances on a cheap Chain Boots set boot.', [guide(836), d2data()], { base: 'Chain Boots', requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 }),
  opt('budget', "Cow King's Hoofs", 'Faster run/walk and magic find on cheap Heavy Boots.', [leveling(), d2data()], { base: 'Heavy Boots', requirement: "Heavy Boots 18 Str; Cow King's Hoofs requires level 13", requiredStrength: 18 }),
  opt('mid', 'Infernostride', 'Faster run/walk and fire resistance on Demonhide Boots.', [maxroll(), d2data()], { base: 'Demonhide Boots', requirement: 'Demonhide Boots 20 Str / level 24; Infernostride requires level 29', requiredStrength: 20 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on Sharkskin Boots.', [guide(836), maxroll(), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 }),
  opt('mid', 'Silkweave', 'Faster run/walk and mana on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots 65 Str / level 25; Silkweave requires level 36', requiredStrength: 65 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: "Mesh Boots 65 Str / level 25; Natalya's Soul requires level 25", requiredStrength: 65 }),
  opt('best', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots.', [guide(836), maxroll(), d2data()], { base: 'Battle Boots', requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 }),
  opt('best', 'War Traveler', 'Magic find, damage and stats on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 }),
  opt('best', 'Rare boots', 'Faster hit recovery, run/walk, resistances and dexterity on rare boots.', [maxroll(), guide(836)], { base: 'Boots', requirement: 'Boots 0 Str; rare boots have no level requirement', requiredStrength: 0 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Resistance amulet', 'Life and resistances on a rare or magic amulet; the 2023 run kept a +17 lightning resistance amulet for Uber Mephisto.', [hell(1229), leveling()], { requirement: `Amulet: ${noReq}` }),
  opt('budget', 'The Eye of Etlich or Mahim-Oak Curio', 'Cheap early unique amulets with skills, stats or resistances.', [guide(1168), leveling(), d2data()], { requirement: 'The Eye of Etlich: level 15; The Mahim-Oak Curio: level 25; no Strength or Dexterity requirement' }),
  opt('mid', 'Chromatic or rare skills amulet', 'Resistances or +Amazon skills on a cheap amulet while you wait for a target piece.', [leveling(), maxroll()], { requirement: 'Amulet: no Strength or Dexterity requirement; magic and rare amulets have no level requirement' }),
  opt('mid', "The Cat's Eye", 'Faster run/walk and attack speed on a cheap amulet.', [leveling(), maxroll(), d2data()], { requirement: "The Cat's Eye: level 50; no Strength or Dexterity requirement" }),
  opt('best', "Highlord's Wrath", '+1 skills, 20% increased attack speed and deadly strike make it a strong attack speed amulet.', [maxroll(), guide(641), d2data()], { requirement: "Highlord's Wrath: level 65; no Strength or Dexterity requirement" }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; top all-round amulet.', [maxroll(), d2data()], { requirement: "Mara's Kaleidoscope: level 67; no Strength or Dexterity requirement" }),
  opt('best', "Seraph's Hymn", '+2 skills and damage to demons and undead on a cheap skill amulet.', [maxroll(), d2data()], { requirement: "Seraph's Hymn: level 65; no Strength or Dexterity requirement" }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Resistance and life ring', 'Life and resistances from vendors while you wait for unique rings.', [guide(1171), leveling()], { requirement: `Ring: ${noReq}` }),
  opt('budget', 'Nagelring', 'Cheap early magic find on a unique ring.', [guide(1171), leveling(), d2data()], { requirement: 'Nagelring: level 7; no Strength or Dexterity requirement' }),
  opt('mid', 'Dwarf Star', 'Fire absorb, life and gold find for fire-heavy areas.', [maxroll(), d2data()], { requirement: 'Dwarf Star: level 45; no Strength or Dexterity requirement' }),
  opt('mid', 'Raven Frost', "Cannot Be Frozen, cold absorb, mana and Dexterity; lets you drop Rhyme for Ancient's Pledge.", [leveling(), normal(9708), d2data()], { requirement: 'Raven Frost: level 45; no Strength or Dexterity requirement' }),
  opt('mid', "Nature's Peace", 'Prevent Monster Heal and damage reduction for Nihlathak and hard-hitting bosses.', [maxroll(), d2data()], { requirement: "Nature's Peace: level 69; no Strength or Dexterity requirement" }),
  opt('mid', 'Opalvein or Sling', 'RotW ring options listed by Maxroll; pair with a resistance or leech ring.', [maxroll(), d2data()], { requirement: 'Opalvein: level 50; Sling: level 50; no Strength or Dexterity requirement' }),
  opt('best', 'The Stone of Jordan', '+1 all skills and mana; pairs with Raven Frost as the damage ring.', [maxroll(), leveling(), d2data()], { requirement: 'The Stone of Jordan: level 29; no Strength or Dexterity requirement' }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills and life; a strong second ring.', [maxroll(), d2data()], { requirement: "Bul-Kathos' Wedding Band: level 58; no Strength or Dexterity requirement" }),
  opt('best', 'Rare dual-leech ring with resistances', 'Life and mana leech with 11 all resistances is a strong alternative to a second unique ring.', [guide(776), maxroll()], { requirement: `Ring: ${noReq}; rare rings have no level requirement` }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life, mana and resistance small charms', 'Fill gaps with life, mana and resistance small charms until better charms drop.', [leveling(), ubersPrep1(95)], { requirement: `Charms: ${noReq}` }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm slot.', [maxroll(), d2data()], { requirement: "Charm: no Strength or Dexterity requirement; Gheed's Fortune requires level 62" }),
  opt('mid', '+1 Javelin and Spear skill grand charms', 'Skillers raise Charged Strike, Lightning Strike and their synergies; add life where you can.', [maxroll(), leveling()], { requirement: `Charms: ${noReq}; grand charms have no level requirement` }),
  opt('mid', 'Shimmering small charms with life', 'Resistances with life fill the remaining gaps in Hell.', [maxroll(), leveling()], { requirement: `Charms: ${noReq}` }),
  opt('best', 'Hellfire Torch and Annihilus', 'Skills, stats and resistances on two charm slots.', [guide(800), maxroll(), d2data()], { requirement: 'Hellfire Torch requires level 75; Annihilus requires level 70; charms have no Strength or Dexterity requirement' }),
  opt('best', 'Crack of the Heavens', 'Lightning sunder charm lets Charged Strike and Lightning Strike damage lightning immunes without Infinity.', [maxroll(), d2data()], { requirement: 'Crack of the Heavens requires level 75; charms have no Strength or Dexterity requirement' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Travel and skipping lightning immunes; the Amazon has poor cast frames, so do not rely on it in combat.', [leveling(), normal(5124), guide(493), d2data()], { requirement: 'Battle Staff 0 Str / no Dex; Teleport charges require level 24' }),
  opt('budget', 'Wand of Lower Resistance', 'Breaks some lightning immunities and helps on bosses; repair charges with a chipped gem and Ort rune.', [leveling(), hell(5204), d2data()], { requirement: 'Bone Wand 0 Str / no Dex; Lower Resist charges require level 36' }),
  opt('mid', 'Harmony', 'Level 10 Vigor aura for travel; the 2023 run deliberately avoided it for Ubers.', [maxroll(), derivedData('Harmony level 39 is the highest rune level (Ko 39).'), ubersPrep1(1891)], { base: 'Hunter\'s Bow', sockets: 4, requirement: "Hunter's Bow 0 Str / 28 Dex; Harmony requires level 39", requiredDexterity: 28 }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
  opt('best', 'Wizardspike and Spirit off-hand', 'High FCR and resistances for teleport swaps; pair Wizardspike with a Spirit Monarch in the off-hand.', [maxroll(), d2data()], { base: 'Bone Knife', requirement: 'Bone Knife 38 Str / 75 Dex / level 43; Wizardspike requires level 61; Spirit off-hand needs a Monarch 156 Str / level 54 and level 25', requiredStrength: 38, requiredDexterity: 75 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura supplies mana sustain for Charged Strike and Lightning Strike; a white Poleaxe base is enough.', [maxroll(), nightmare(1556), d2data()], { base: '4-socket Poleaxe', runewordId: 'insight', sockets: 4, requirement: 'Poleaxe 62 Str; Insight requires level 27', requiredStrength: 62 }),
    opt('mid', 'Malice', 'Cheap mercenary weapon with Prevent Monster Heal and Open Wounds; the playthrough gave one to his Act 2 mercenary.', [nightmare(2382), derivedData('Malice level 15 is the highest rune level (Eth 15, Ith 15).'), d2data()], { base: 'Poleaxe', runewordId: 'malice', sockets: 3, requirement: 'Poleaxe 62 Str; Malice requires level 15', requiredStrength: 62 }),
    opt('best', 'Infinity', 'Conviction aura breaks most lightning immunities and multiplies your lightning damage.', [maxroll(), d2data()], { base: '4-socket Giant Thresher', runewordId: 'infinity', sockets: 4, requirement: 'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63', requiredStrength: 188, requiredDexterity: 140 }),
    opt('best', 'Plague', 'Dual Plague on an Act 5 Frenzy mercenary procs high-level Lower Resist to break Uber Mephisto\'s lightning immunity.', [maxroll(), d2data()], { base: 'Phase Blade', runewordId: 'plague', sockets: 3, requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Plague requires level 67', requiredStrength: 25, requiredDexterity: 136 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap all resistances for the mercenary.', [guide(1048), maxroll(), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
    opt('budget', 'Goldskin', 'Cheap unique Full Plate Mail with resistances and gold find; the playthrough used one on his mercenary.', [nightmare(2382), d2data()], { base: 'Full Plate Mail', requirement: 'Full Plate Mail 80 Str; Goldskin requires level 28', requiredStrength: 80 }),
    opt('mid', 'Treachery', '45% increased attack speed and Fade procs keep the mercenary alive and hitting faster.', [maxroll(), ubersPrep1(1601), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
    opt('mid', 'Shaftstop', 'Damage reduction and life on a cheap Mesh Armor.', [maxroll(), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
    opt('mid', "Duriel's Shell", "Cannot Be Frozen, resistances and life on a cheap unique Cuirass.", [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; Maxroll endgame mercenary armor.', [maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
    opt('best', 'Chains of Honor', '+2 skills, resistance, life steal and damage reduction for the mercenary.', [maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life leech, damage reduction, replenish life and life; the cheapest mercenary survival helm.', [maxroll(), nightmare(6957), d2data()], { base: '3-socket Mask', runewordId: 'bulwark', sockets: 3, requirement: 'Mask 23 Str; Bulwark requires level 35', requiredStrength: 23 }),
    opt('budget', 'Cure', 'Cleansing aura strips poison and curses off you both, plus poison resistance and life.', [maxroll(), nightmare(6957), d2data()], { base: '3-socket Mask', runewordId: 'cure', sockets: 3, requirement: 'Mask 23 Str; Cure requires level 35', requiredStrength: 23 }),
    opt('budget', 'Undead Crown', 'Cheap life leech and resistances on a Crown.', [maxroll(), d2data()], { base: 'Crown', requirement: 'Crown 55 Str; Undead Crown requires level 29', requiredStrength: 55 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, resistances and mana on a cheap set helm.', [maxroll(), d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech and damage reduction on a Grim Helm.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [maxroll(), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', 'Rockstopper', 'Damage reduction and resistances on a cheap unique Sallet.', [maxroll(), d2data()], { base: 'Sallet', requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 }),
    opt('mid', "Kira's Guardian", 'Cannot Be Frozen and high resistances on a Tiara.', [maxroll(), d2data()], { base: 'Tiara', requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills; socket with a Ral rune to cancel its minus 30 fire resistance.', [maxroll(), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
    opt('best', "Guillaume's Face", 'Crushing Blow and deadly strike for boss killing on a Winged Helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
  ]),
]
