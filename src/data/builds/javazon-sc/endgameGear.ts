import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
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
const craftedReq = 'Crafted item: no Strength or Dexterity requirement'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Shopped or imbued javelin', 'Any javelin works because damage comes from skill level and throw speed; look for 30% increased attack speed or +Javelin and Spear skills.', [guide(929), leveling(), normal(9590), d2data()], { base: 'Maiden Javelin', requirement: 'Maiden Javelin 33 Str / 47 Dex / level 17; a plain Javelin has no requirement', requiredStrength: 33, requiredDexterity: 47 }),
  opt('mid', "Titan's Revenge", '+Javelin and Spear skills, faster run/walk, life and mana steal and replenish quantity make it the best all-round clear weapon.', [leveling(), maxroll(), normal(591), d2data()], { base: 'Ceremonial Javelin', requirement: "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42", requiredStrength: 25, requiredDexterity: 109 }),
  opt('best', 'Thunderstroke', '-x% enemy lightning resistance for lightning immunes and bosses; much steeper stats than Titan\'s Revenge.', [maxroll(), normal(793), d2data()], { base: 'Matriarchal Javelin', requirement: 'Matriarchal Javelin 107 Str / 151 Dex / level 48; Thunderstroke requires level 69', requiredStrength: 107, requiredDexterity: 151 }),
  opt('best', "Ethereal upgraded Titan's Revenge", 'Maxroll prefers ethereal Titans if you keep a backup because ethereal javelins regenerate and persist at 0 quantity, and upgrading to Matriarchal boosts physical damage and leech.', [maxroll(), d2data()], { base: 'Matriarchal Javelin', requirement: "Matriarchal Javelin 107 Str / 151 Dex / level 48; upgraded Titan's Revenge requires level 42", requiredStrength: 107, requiredDexterity: 151 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a Kite Shield with no movement penalty; Bone Shield 25 Str and Large Shield 34 Str are cheaper bases.', [normal(8582), leveling(), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requirement: "Kite Shield 47 Str; Ancient's Pledge requires level 21", requiredStrength: 47 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen plus 25 all resistances on a cheap shield; the budget answer and the cheapest CBF source if Raven Frost is missing.', [maxroll(), nightmare(1014), hell(64), d2data()], { base: '2-socket Bone Shield', runewordId: 'rhyme', sockets: 2, requirement: 'Bone Shield 25 Str; Rhyme requires level 29', requiredStrength: 25 }),
  opt('mid', 'Spirit', '+2 skills, FCR, mana and resistances; Maxroll Standard best-in-slot, but a Monarch costs 156 Strength.', [maxroll(), leveling(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Sanctuary', 'Strong all-resistance shield with high block on a Troll Nest; 106 Strength is cheaper than a Monarch.', [maxroll(), d2data()], { base: '3-socket Troll Nest', sockets: 3, requirement: 'Troll Nest 106 Str / level 57; Sanctuary requires level 49', requiredStrength: 106 }),
  opt('best', 'Phoenix', 'Redemption aura and fire absorb on a Monarch for sustain; runeword runes need level 65.', [maxroll(), d2data()], { base: '4-socket Monarch', sockets: 4, requirement: 'Monarch 156 Str / level 54; Phoenix requires level 65', requiredStrength: 156 }),
  opt('best', "Jeweler's Monarch of Deflecting", 'Four sockets for lightning Rainbow Facets with high block on the max-damage setup; still needs 156 Strength.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch 156 Str / level 54', requiredStrength: 156 }),
  opt('best', 'Stormshield', 'Damage reduction and high block for Hardcore; the softcore build prefers Spirit, Sanctuary or facets.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch 156 Str / level 54; Stormshield requires level 73', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, energy, lightning resistance and mana per kill on a cheap 2-socket Cap.', [nightmare(470), leveling(), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
  opt('budget', 'Tarnhelm or Peasant Crown', 'Cheap +skills and mana or magic find while you wait for a circlet or unique helm.', [leveling(), d2data()], { requirement: 'Tarnhelm: Skull Cap 15 Str, level 15; Peasant Crown: War Hat 20 Str, level 28' }),
  opt('mid', 'Wisdom', '33% piercing attack, Cannot Be Frozen and mana steal for Amazons; a cheap pierce source if you do not have Razortail.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'wisdom', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45' }),
  opt('mid', 'Rockstopper', 'Damage reduction and resistances on a cheap unique Sallet.', [maxroll(), d2data()], { base: 'Sallet', requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 }),
  opt('best', 'Harlequin Crest (Shako)', '+2 all skills, life, mana, damage reduction and magic find; socket with a jewel or perfect topaz.', [hell(7069), maxroll(), d2data()], { base: 'Shako', requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62', requiredStrength: 50 }),
  opt('best', "Griffon's Eye", '-x% enemy lightning resistance, +1 skills and FCR; the best damage helm.', [maxroll(), d2data()], { base: 'Diadem', requirement: "Diadem 0 Str / level 64; Griffon's Eye requires level 76", requiredStrength: 0 }),
  opt('best', "Kira's Guardian", 'Cannot Be Frozen and high resistances on a Tiara; a strong survival helm swap.', [maxroll(), d2data()], { base: 'Tiara', requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% faster run/walk, FCR and FHR for two cheap runes; weak by Hell but fine until an upgrade drops.', [leveling(), normal(2562), rotwNormal(2278), d2data()], { base: '2-socket Studded Leather', runewordId: 'stealth', sockets: 2, requirement: 'Studded Leather 27 Str; Stealth requires level 17', requiredStrength: 27 }),
  opt('budget', 'Smoke', '50 all resistances on a cheap armor; the budget fix if Stealth leaves you short in Hell.', [guide(1048), rotwHell(82), maxroll(), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
  opt('mid', 'Peace', '+2 Amazon skills and a level 15 Valkyrie proc on striking for a cheap armor.', [nightmare(254), nightmare(1047), leveling(), d2data()], { base: '3-socket Breast Plate', sockets: 3, requirement: 'Breast Plate 30 Str; Peace requires level 29', requiredStrength: 30 }),
  opt('mid', 'Treachery', '45% increased attack speed and Fade; very strong on the mercenary and a fine self armor.', [guide(1524), maxroll(), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap unique Cuirass.', [leveling(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('mid', 'Twitchthroe', '20% faster hit recovery and 25% increased blocking for a block-focused setup.', [leveling(), d2data()], { base: 'Studded Leather', requirement: 'Studded Leather 27 Str; Twitchthroe requires level 16', requiredStrength: 27 }),
  opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, damage reduction and life steal; MrLlamaSC calls it best-in-slot.', [guide(629), maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', 'Enigma', 'Teleport for a character with poor cast frames, plus Strength and skills; use it for travel and farming.', [maxroll(), guide(493), d2data()], { base: '3-socket Dusk Shroud', runewordId: 'enigma', sockets: 3, requirement: 'Dusk Shroud 77 Str / level 49; Enigma requires level 65', requiredStrength: 77 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'IAS, life and FHR on a cheap early glove.', [guide(1374), maxroll(), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9', requiredStrength: 0 }),
  opt('budget', 'Shopped IAS gloves', '10% or 20% increased attack speed fills the Charged Strike and Lightning Fury breakpoints; Heavy Gloves of Alacrity can be shopped at 41.', [leveling(), hell(71), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; shop at level 41 for 20% increased attack speed', requiredStrength: 0 }),
  opt('mid', "Death's Hand", 'With Death\'s Guard it gives 30% IAS, 15 all resistances and Cannot Be Frozen; good until 75 if you have the set.', [leveling(), d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves 0 Str; Death's Hand requires level 6", requiredStrength: 0 }),
  opt('mid', '2/20 gloves', '+2 Javelin and Spear skills with 20% increased attack speed is the target; shop at Anya in Nightmare or Hell.', [maxroll(), nightmare(7688), hell(178)], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; magic or rare gloves have no runeword level', requiredStrength: 0 }),
  opt('best', "Lancer's Chain Gloves of Alacrity", '+3 Javelin and Spear skills and 20% increased attack speed is the endgame glove target; 2/20 is much more common.', [maxroll(), leveling(), d2data()], { base: 'Chain Gloves', requirement: 'Chain Gloves 25 Str; rare or crafted gloves have no runeword level', requiredStrength: 25 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped 3-row belt', 'A plain Belt needs 25 Strength for 3 rows of potions and is the cheap early belt.', [normal(1621), d2data()], { base: 'Belt', requirement: 'Belt 25 Str', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', 'IAS and magic find on a cheap unique belt.', [guide(1097), maxroll(), d2data()], { base: 'Heavy Belt', requirement: 'Heavy Belt 45 Str; Goldwrap requires level 27', requiredStrength: 45 }),
  opt('budget', "Death's Guard", 'Cannot Be Frozen and part of the 30% IAS combo with Death\'s Hand; a Sash needs no Strength.', [leveling(), d2data()], { base: 'Sash', requirement: "Sash 0 Str; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and FHR on a cheap Demonhide Sash.', [guide(1097), maxroll(), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 }),
  opt('mid', "Tal Rasha's Fire-Spun Cloth", '10% FCR, mana and magic find on a cheap set belt.', [maxroll(), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt 58 Str / level 25; Tal Rasha's Fire-Spun Cloth requires level 53", requiredStrength: 58 }),
  opt('mid', "Thundergod's Vigor", '+3 Lightning Fury and lightning absorb for Burning Souls; 110 Strength makes it an optional boss or area swap.', [guide(666), maxroll(), d2data()], { base: 'War Belt', requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('best', 'Razortail', '33% piercing attack pushes Pierce to 100% and is the default clear-speed belt.', [guide(662), guide(664), maxroll(), d2data()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32', requiredStrength: 20 }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana for teleport mobility and Magic Find variants.', [maxroll(), d2data()], { base: 'Spiderweb Sash', requirement: 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', requiredStrength: 50 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', '20 to 40% faster run/walk with resistances is the cheap target; chase fire and lightning resistance first.', [leveling(), guide(1427), hell(71), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots 18 Str; shopped boots have no runeword level', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances on a cheap Chain Boots set boot.', [guide(1427), leveling(), d2data()], { base: 'Chain Boots', requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 }),
  opt('budget', "Cow King's Hoofs", 'Faster run/walk and magic find on cheap Heavy Boots.', [leveling(), d2data()], { base: 'Heavy Boots', requirement: "Heavy Boots 18 Str; Cow King's Hoofs requires level 13", requiredStrength: 18 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on Sharkskin Boots.', [guide(1427), maxroll(), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: "Mesh Boots 65 Str / level 25; Natalya's Soul requires level 25", requiredStrength: 65 }),
  opt('best', "Aldur's Advance", 'High faster run/walk, life and fire resistance; the guide calls it the best boot slot at the end.', [guide(1427), maxroll(), d2data()], { base: 'Battle Boots', requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 }),
  opt('best', 'War Traveler', 'Magic find, damage and stats for the Magic Find variant on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and Amazon skills on a rare amulet while you wait for a target piece.', [leveling(), maxroll()], { requirement: `Amulet: ${noReq}` }),
  opt('budget', 'The Eye of Etlich or Mahim-Oak Curio', 'Cheap early unique amulets with skills, stats or resistances.', [guide(1171), leveling(), d2data()], { requirement: 'The Eye of Etlich: level 15; Mahim-Oak Curio: level 25; no Strength or Dexterity requirement' }),
  opt('mid', 'Caster crafted amulet', 'Skills, FCR and resistances on a crafted amulet; helps the teleport breakpoint.', [maxroll()], { requirement: craftedReq }),
  opt('mid', 'The Cat\'s Eye', 'Faster run/walk and attack speed on a cheap amulet.', [leveling(), maxroll(), d2data()], { requirement: "The Cat's Eye: level 50; no Strength or Dexterity requirement" }),
  opt('mid', "Seraph's Hymn", '+2 skills and demon and undead damage on a cheap skill amulet.', [maxroll(), d2data()], { requirement: "Seraph's Hymn: level 65; no Strength or Dexterity requirement" }),
  opt('best', "Highlord's Wrath", '+1 skills, 20% IAS and deadly strike make it a strong attack speed amulet.', [maxroll(), guide(641), d2data()], { requirement: "Highlord's Wrath: level 65; no Strength or Dexterity requirement" }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; top all-round amulet.', [maxroll(), d2data()], { requirement: "Mara's Kaleidoscope: level 67; no Strength or Dexterity requirement" }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Shopped resistance and life ring', 'Life and resistances from vendors while you wait for unique rings.', [guide(1202), leveling()], { requirement: `Ring: ${noReq}` }),
  opt('budget', 'Nagelring or Manald Heal', 'Cheap early magic find, mana and life leech on unique rings.', [guide(1202), leveling(), d2data()], { requirement: 'Nagelring: level 7; Manald Heal: level 15; no Strength or Dexterity requirement' }),
  opt('mid', 'Dwarf Star', 'Fire absorb, life and gold find for fire-heavy areas.', [maxroll(), d2data()], { requirement: 'Dwarf Star: level 45; no Strength or Dexterity requirement' }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, cold absorb, mana and Dexterity; lets you drop Rhyme for Ancient\'s Pledge.', [leveling(), guide(1263), d2data()], { requirement: 'Raven Frost: level 45; no Strength or Dexterity requirement' }),
  opt('mid', "Nature's Peace", 'Prevent Monster Heal and damage reduction for Nihlathak and hard-hitting bosses.', [maxroll(), d2data()], { requirement: "Nature's Peace: level 69; no Strength or Dexterity requirement" }),
  opt('best', 'The Stone of Jordan', '+1 all skills and mana; a strong damage ring.', [maxroll(), leveling(), d2data()], { requirement: 'The Stone of Jordan: level 29; no Strength or Dexterity requirement' }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills and life; pairs with Stone of Jordan or Raven Frost.', [d2data(), maxroll()], { requirement: "Bul-Kathos' Wedding Band: level 58; no Strength or Dexterity requirement" }),
  opt('best', 'Rare dual-leech ring with resistances', 'Life and mana leech with 11 all resistances is a strong alternative to a second unique ring.', [guide(776), maxroll()], { requirement: `Ring: ${noReq}` }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life, mana and resistance small charms', 'Fill gaps with life, mana and resistance small charms until better charms drop.', [normal(9665), leveling()], { requirement: `Charms: ${noReq}` }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm slot.', [maxroll(), d2data()], { requirement: "Charm: no Strength or Dexterity requirement; Gheed's Fortune requires level 62" }),
  opt('mid', '+1 Javelin and Spear skill grand charms', 'Skillers raise Lightning Fury, Charged Strike and their synergies; add life where you can.', [maxroll(), leveling()], { requirement: `Charms: ${noReq}` }),
  opt('mid', 'Shimmering small charms with life', 'Resistances with life fill the remaining gaps in Hell.', [maxroll(), leveling()], { requirement: `Charms: ${noReq}` }),
  opt('best', 'Hellfire Torch and Annihilus', 'Skills, stats and resistances on two charm slots.', [guide(800), maxroll(), d2data()], { requirement: 'Hellfire Torch: level 75; Annihilus: level 70; no Strength or Dexterity requirement' }),
  opt('best', 'Crack of the Heavens', 'Lightning sunder charm lets Lightning Fury and Charged Strike damage lightning immunes without Infinity.', [maxroll(), d2data()], { requirement: 'Crack of the Heavens: level 75; no Strength or Dexterity requirement' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Travel and skipping lightning immunes; the Amazon has poor cast frames, so do not rely on it in combat.', [leveling(), normal(6212), guide(493), hell(3039), d2data()], { requirement: 'Battle Staff 0 Str / no Dex; Teleport charges require level 24' }),
  opt('budget', 'Wand of Lower Resistance', 'Breaks some lightning immunities and helps on bosses; repair charges with a chipped gem and Ort rune.', [leveling(), nightmare(3736), guide(1882), d2data()], { requirement: 'Bone Wand 0 Str / no Dex; Lower Resist charges require level 36' }),
  opt('mid', 'Crescent Moon', 'Swap in after throwing to apply -enemy lightning resistance; Phase Blade is the fastest base at 136 Dexterity.', [maxroll(), d2data()], { base: '3-socket Phase Blade', requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Crescent Moon requires level 47', requiredStrength: 25, requiredDexterity: 136 }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
  opt('best', 'Spirit Monarch swap', '+2 skills, FCR, mana and resistances on the swap shield; a Monarch base needs 156 Strength.', [maxroll(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura supplies mana sustain for Lightning Fury; a white Poleaxe or Bill base is enough.', [maxroll(), nightmare(1472), d2data()], { base: '4-socket Poleaxe', runewordId: 'insight', sockets: 4, requirement: 'Poleaxe 62 Str; Insight requires level 27', requiredStrength: 62 }),
    opt('budget', 'Obedience', 'Cheap high damage for the mercenary if Insight is not needed.', [maxroll(), guide(1492), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5, requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', "The Reaper's Toll", 'Life leech and Decrepify on a Thresher; listed as a strong mercenary alternative.', [guide(1492), d2data()], { base: 'Thresher', requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Bonehew', 'High damage and two sockets on an Ogre Axe; listed as a mercenary alternative.', [guide(1492), d2data()], { base: 'Ogre Axe', requirement: 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64', requiredStrength: 195, requiredDexterity: 75 }),
    opt('best', 'Infinity', 'Conviction aura and -85% enemy lightning resistance break most lightning immunities; the main reason lightning immunes die.', [maxroll(), guide(1478), d2data()], { base: '4-socket Giant Thresher', runewordId: 'infinity', sockets: 4, requirement: 'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63', requiredStrength: 188, requiredDexterity: 140 }),
    opt('best', 'Tomb Reaver', 'High damage with resistances and sockets on a Cryptic Axe; a strong alternative if you have no Infinity.', [guide(1492), d2data()], { base: 'Cryptic Axe', requirement: 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84', requiredStrength: 165, requiredDexterity: 103 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap all resistances for the mercenary.', [guide(1048), maxroll(), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
    opt('mid', 'Treachery', '45% increased attack speed and Fade procs keep the mercenary alive and hitting faster.', [guide(1524), maxroll(), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; Maxroll endgame mercenary armor.', [maxroll(), guide(1518), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '6% life steal, 13% damage reduction, replenish life and life; the cheapest life leech and damage reduction helm.', [maxroll(), d2data()], { base: '3-socket Winged Helm', runewordId: 'bulwark', sockets: 3, requirement: 'Winged Helm 115 Str / level 25; Bulwark requires level 35', requiredStrength: 115 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, resistances and mana on a cheap set helm.', [maxroll(), d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech and damage reduction on a Grim Helm.', [guide(1558), maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [guide(1558), maxroll(), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', "Guillaume's Face", 'Crushing Blow and deadly strike for boss killing on a Winged Helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills; socket with a Ral rune to cancel its minus 30 fire resistance.', [maxroll(), guide(1558), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
    opt('best', "Kira's Guardian", 'Cannot Be Frozen and high resistances if you need a survival mercenary helm.', [maxroll(), d2data()], { base: 'Tiara', requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0 }),
  ]),
]
