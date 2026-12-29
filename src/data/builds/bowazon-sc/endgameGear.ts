import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollStrafe)
const maxrollMulti = () => src(SOURCE.maxrollMultiShot)
const guide = (at: number) => src(SOURCE.guide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nm1 = (at: number) => src(SOURCE.nightmare1, at)
const nm2 = (at: number) => src(SOURCE.nightmare2, at)
const hell2 = (at: number) => src(SOURCE.hell2, at)
const hcNormal = (at: number) => src(SOURCE.rotwHcNormal, at)
const hcNm = (at: number) => src(SOURCE.rotwHcNightmare, at)
const hcHellPrep = (at: number) => src(SOURCE.rotwHcHellPrep, at)
const hcHell = (at: number) => src(SOURCE.rotwHcHell, at)
const d2data = () => src(SOURCE.d2data)

type Extra = {
  base?: string
  runewordId?: string
  sockets?: number
  requiredStrength?: number
  requiredDexterity?: number
}

function opt(tier: GearTier, item: string, why: string, sources: SourceRef[], extra: Extra & { requirement: string }): EndgameGearOption {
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

const weapon = slot('weapon', 'Weapon (bow)', [
  opt('budget', "Gemmed Hunter's Bow", 'Cheap early bow with Tal runes or gems for damage and mana per kill.', [hcNormal(1534), d2data()], { base: "Hunter's Bow", requirement: "Hunter's Bow 28 Dex / base level 5; 3 sockets", requiredDexterity: 28 }),
  opt('budget', 'Zephyr', '25% IAS, 25% faster run/walk and 66 attack rating for two cheap runes.', [normal(3237), d2data()], { base: '2-socket bow', sockets: 2, requirement: 'Any 2-socket bow; Zephyr requires level 21' }),
  opt('budget', 'Insight', 'Meditation, 180 to 250% attack rating, 200 to 260% enhanced damage and +5 all stats; D2R allows bows.', [hcNormal(10324), nm1(7488), d2data()], { base: '4-socket Double Bow', runewordId: 'insight', sockets: 4, requirement: 'Double Bow 58 Str / 73 Dex / level 25; Insight requires level 27', requiredStrength: 58, requiredDexterity: 73 }),
  opt('mid', 'Witchwild String', 'Cheap unique bow with 2 sockets, Amplify Damage proc, 40 all resistances and deadly strike per level.', [hcHellPrep(8192), d2data()], { base: 'Short Siege Bow', requirement: 'Short Siege Bow 65 Str / 80 Dex / level 25; Witchwild String requires level 39', requiredStrength: 65, requiredDexterity: 80 }),
  opt('mid', 'Cliffkiller', 'Knockback, +2 Amazon skills, 190 to 230% enhanced damage and +50 life; the 2026 Hardcore bow of choice.', [hcHellPrep(5440), d2data()], { base: 'Long Siege Bow', requirement: 'Long Siege Bow 80 Str / 95 Dex / level 25; Cliffkiller requires level 41', requiredStrength: 80, requiredDexterity: 95 }),
  opt('mid', 'Buriza-Do Kyanon', '100% piercing attack, +35 Dexterity, 80% IAS and freeze; Maxroll calls it irreplaceable early.', [maxroll(), maxrollMulti(), d2data()], { base: 'Ballista', requirement: 'Ballista 110 Str / 80 Dex / level 25; Buriza-Do Kyanon requires level 41', requiredStrength: 110, requiredDexterity: 80 }),
  opt('mid', "Lycander's Aim", '+2 Amazon skills, +2 bow skills, 20% IAS, 20% bonus attack rating and mana steal.', [maxroll(), d2data()], { base: 'Ceremonial Bow', requirement: "Ceremonial Bow 73 Str / 110 Dex / level 35; Lycander's Aim requires level 42", requiredStrength: 73, requiredDexterity: 110 }),
  opt('best', 'Faith', 'Level 12 to 15 Fanaticism, +1 to 2 skills, 300% attack rating and 280% enhanced damage; one of the two classic bows.', [guide(442), maxroll(), d2data()], { base: '5-socket Grand Matron Bow', sockets: 5, requirement: 'Grand Matron Bow 108 Str / 152 Dex / level 58; Faith requires level 65', requiredStrength: 108, requiredDexterity: 152 }),
  opt('best', 'Windforce', '250% enhanced damage plus damage per level, knockback, 6 to 8% mana steal and 20% IAS.', [guide(442), maxrollMulti(), d2data()], { base: 'Hydra Bow', requirement: 'Hydra Bow 134 Str / 167 Dex / level 63; Windforce requires level 73', requiredStrength: 134, requiredDexterity: 167 }),
  opt('best', 'Mist', 'Level 8 to 12 Concentration, 325 to 375% enhanced damage, 100% pierce and 40 all resistances.', [maxroll(), d2data()], { base: '5-socket Matriarchal Bow', runewordId: 'mist', sockets: 5, requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Mist requires level 67', requiredStrength: 87, requiredDexterity: 187 }),
  opt('best', 'Eternity', 'Maxroll S16 rates it above Windforce and Faith for damage; 300 to 390% enhanced damage, Cannot Be Frozen and slow.', [maxroll(), d2data()], { base: '5-socket Grand Matron Bow', sockets: 5, requirement: 'Grand Matron Bow 108 Str / 152 Dex / level 58; Eternity requires level 63', requiredStrength: 108, requiredDexterity: 152 }),
  opt('best', "M'avina's Caster", 'Set bow option with 40% increased attack speed on a Grand Matron Bow.', [maxroll(), d2data()], { base: 'Grand Matron Bow', requirement: "Grand Matron Bow 108 Str / 152 Dex / level 58; M'avina's Caster requires level 70", requiredStrength: 108, requiredDexterity: 152 }),
])

const offhand = slot('offhand', 'Off-hand (swap only)', [
  opt('budget', 'Lidless Wall', '+1 skills on swap with a cheap Grim Shield; a bow uses both hands so this is never a combat shield.', [guide(575), d2data()], { base: 'Grim Shield', requirement: 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41', requiredStrength: 58 }),
  opt('mid', "Sigon's Guard", '+1 all skills on a cheap set shield for the Call to Arms swap, but it needs 75 Strength.', [guide(575), d2data()], { base: 'Tower Shield', requirement: "Tower Shield 75 Str; Sigon's Guard requires level 6", requiredStrength: 75 }),
  opt('best', 'Spirit', '+2 skills, FCR, mana and resistances on a Monarch for the swap; 156 Strength is the price.', [maxroll(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, energy, lightning resistance and mana per kill on a 2-socket Cap.', [guide(772), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
  opt('budget', 'Hearth', 'Cannot Be Frozen plus cold resistance and cold absorb in a cheap 3-socket helm.', [nm1(7240), d2data()], { base: '3-socket helm', runewordId: 'hearth', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Hearth requires level 35' }),
  opt('budget', 'Bulwark', '4 to 6% life steal, 10 to 15% damage reduction, replenish life and 5% maximum life.', [hcNm(5086), hcHellPrep(12010), d2data()], { base: '3-socket helm', runewordId: 'bulwark', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35' }),
  opt('mid', "Guillaume's Face", '35% crushing blow, 15% deadly strike and 30% FHR on a Winged Helm; 115 Strength is steep.', [guide(481), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech, damage reduction and cold damage on a Grim Helm.', [guide(852), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
  opt('best', "Jeweler's Diadem of Nirvana or of Speed", 'Three sockets for 15% IAS jewels on a 0 Strength Diadem; the max damage helm in the Standard setup.', [maxroll(), d2data()], { base: 'Diadem', sockets: 3, requirement: 'Diadem 0 Str / level 64; 3 sockets', requiredStrength: 0 }),
  opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills on a Demonhead; a strong offensive helm.', [maxroll(), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
  opt('best', 'Harlequin Crest (Shako)', '+2 all skills, life, mana and magic find; the magic find variant helm.', [maxroll(), d2data()], { base: 'Shako', requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62', requiredStrength: 50 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% faster run/walk, FCR and FHR for two cheap runes; opens at level 17.', [hcNormal(2910), d2data()], { base: '2-socket Studded Leather', runewordId: 'stealth', sockets: 2, requirement: 'Studded Leather 27 Str; Stealth requires level 17', requiredStrength: 27 }),
  opt('budget', 'Peace', '+2 Amazon skills and a level 15 Valkyrie proc on striking for a cheap 3-socket armor.', [hcNm(3826), d2data()], { base: '3-socket Breast Plate', sockets: 3, requirement: 'Breast Plate 30 Str; Peace requires level 29', requiredStrength: 30 }),
  opt('budget', 'Smoke', '50 all resistances and 20% FHR for Nef and Lum; used on the mercenary in both runs.', [nm1(9005), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
  opt('mid', 'Treachery', '45% increased attack speed, Venom on striking and Fade for resistances and damage reduction.', [nm2(3762), hell2(2557), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', 'Duress', '15% crushing blow, 33% open wounds and 40% FHR on a cheap 3-socket armor.', [guide(653), d2data()], { base: '3-socket Mage Plate', runewordId: 'duress', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Duress requires level 47', requiredStrength: 55 }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap unique Cuirass.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('best', 'Fortitude', '300% enhanced damage, 25 to 30 all resistances and 8 to 12 life per level; the Maxroll best-in-slot armor.', [guide(534), maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
  opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, damage reduction and life steal on a 4-socket body.', [maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', 'Enigma', 'Teleport plus Strength and skills; the Amazon has poor cast frames so use it for travel and farming.', [maxroll(), d2data()], { base: '3-socket Dusk Shroud', runewordId: 'enigma', sockets: 3, requirement: 'Dusk Shroud 77 Str / level 49; Enigma requires level 65', requiredStrength: 77 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped IAS gloves', '10% or 20% increased attack speed with resistances from Nightmare vendors.', [guide(789), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; magic or rare gloves have no level requirement', requiredStrength: 0 }),
  opt('budget', 'Bloodfist', '10% IAS, 30% FHR, +40 life and +5 minimum damage on cheap Heavy Gloves.', [guide(789), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9', requiredStrength: 0 }),
  opt('mid', "Sigon's Gage", '30% IAS and attack rating with any other Sigon\'s piece; Gauntlets need 60 Strength.', [nm1(5275), d2data()], { base: 'Gauntlets', requirement: "Gauntlets 60 Str; Sigon's Gage requires level 6", requiredStrength: 60 }),
  opt('mid', 'Laying of Hands', '20% IAS and bonus damage to demons on Bramble Mitts; a strong Hell glove.', [maxroll(), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63', requiredStrength: 50 }),
  opt('mid', "Horazon's Hold", '10% crushing blow, attack rating, fire damage, Dexterity and life on Demonhide Gloves.', [hcHell(15119), d2data()], { base: 'Demonhide Gloves', requirement: "Demonhide Gloves 20 Str / level 21; Horazon's Hold requires level 48", requiredStrength: 20 }),
  opt('best', 'Rare or crafted 20% IAS gloves', '20% IAS with attack rating or knockback; Hit Power craft adds knockback.', [maxroll(), hcNm(5277), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; rare or crafted gloves have no runeword level', requiredStrength: 50 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped 3-row belt', 'A plain Belt needs 25 Strength for three potion rows.', [normal(4948), d2data()], { base: 'Belt', requirement: 'Belt 25 Str; 3 potion rows', requiredStrength: 25 }),
  opt('budget', "Death's Guard", "Cannot Be Frozen and part of the 30% IAS combo with Death's Hand; a Sash needs no Strength.", [maxrollMulti(), d2data()], { base: 'Sash', requirement: "Sash 0 Str; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('budget', "Sigon's Wrap", 'Part of the 30% IAS and attack rating partial with Sigon\'s Gage; needs 60 Strength.', [nm1(5275), d2data()], { base: 'Plated Belt', requirement: "Plated Belt 60 Str; Sigon's Wrap requires level 6", requiredStrength: 60 }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and FHR on a cheap Demonhide Sash.', [guide(684), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 }),
  opt('mid', 'Shopped life or resistance belt', 'A big life or resistance belt is easy and cheap from Nightmare vendors, like a 96 life Demonhide Sash.', [guide(691), hcHellPrep(6952), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; magic belt', requiredStrength: 20 }),
  opt('best', 'Razortail', '33% piercing attack pushes Pierce to 100% and is the default clear-speed belt.', [maxroll(), guide(559), d2data()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32', requiredStrength: 20 }),
  opt('best', "Nosferatu's Coil", '10% IAS, life steal and slows target on a Vampirefang Belt.', [guide(559), d2data()], { base: 'Vampirefang Belt', requirement: "Vampirefang Belt 50 Str / level 51; Nosferatu's Coil requires level 51", requiredStrength: 50 }),
  opt('best', "M'avina's Tenet", 'Set belt option on a cheap Sharkskin Belt from the endgame list; it needs 20 Strength and level 45.', [maxroll(), d2data()], { base: 'Sharkskin Belt', requirement: "Sharkskin Belt 20 Str / level 25; M'avina's Tenet requires level 45", requiredStrength: 20 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', '25% to 40% faster run/walk with resistances; fire and lightning come first.', [guide(806), hcNormal(13723), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots 18 Str; shopped boots have no runeword level', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", '20% faster run/walk and fire resistance with attack rating per level from the set partial.', [hcHellPrep(6040), d2data()], { base: 'Chain Boots', requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 }),
  opt('mid', 'Waterwalk', '20% faster run/walk, 15 Dexterity and maximum life on Sharkskin Boots.', [maxroll(), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 }),
  opt('mid', 'War Traveler', 'Added damage, magic find and stats on Battle Boots; Maxroll uses it for damage.', [hcHell(15119), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 }),
  opt('best', 'Gore Rider', '15% crushing blow, 15% deadly strike and 30% faster run/walk on War Boots.', [guide(570), d2data()], { base: 'War Boots', requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47', requiredStrength: 125 }),
  opt('best', 'Sandstorm Trek', 'Maxroll lists this unique boot option on Scarabshell Boots; 91 Strength and level 49 are the cost.', [maxroll(), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 }),
  opt('best', "Aldur's Advance", 'Maxroll lists this set boot option; Battle Boots need 95 Strength and level 45.', [maxroll(), d2data()], { base: 'Battle Boots', requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 }),
  opt('best', 'Rare tri-resist boots', '30 to 40% faster run/walk with three resistances; the Hardcore boot target.', [maxroll(), d2data()], { base: 'Heavy Boots', requirement: 'Rare boots: base requirement depends on the base; Heavy Boots need 18 Str', requiredStrength: 18 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and attack rating on a rare or shopped amulet.', [normal(9723), d2data()], { requirement: `Amulet: ${noReq}` }),
  opt('budget', 'The Eye of Etlich or Mahim-Oak Curio', 'Cheap early unique amulets with skills, stats or resistances.', [guide(730), d2data()], { requirement: 'The Eye of Etlich requires level 15; The Mahim-Oak Curio requires level 25; no Strength or Dexterity requirement' }),
  opt('mid', "The Cat's Eye", '30% faster run/walk, 20% IAS and 25 Dexterity on a strong bow amulet.', [maxroll(), d2data()], { requirement: "The Cat's Eye requires level 50; no Strength or Dexterity requirement" }),
  opt('mid', 'Angelic Wings with Angelic Halo', 'Two-piece set gives attack rating per level, +10 Dexterity and +75 life; the pair needs both slots.', [guide(737), d2data()], { requirement: 'Angelic Wings and Angelic Halo require level 12; no Strength or Dexterity requirement' }),
  opt('mid', 'Rare +2 Amazon skills amulet', '+2 Amazon skills with resistances or life from a rare amulet.', [maxroll(), d2data()], { requirement: 'Rare amulet: no Strength or Dexterity requirement' }),
  opt('best', "Atma's Scarab", '5% chance to cast level 2 Amplify Damage on striking breaks 99% of physical immunities.', [maxroll(), d2data()], { requirement: "Atma's Scarab requires level 60; no Strength or Dexterity requirement" }),
  opt('best', "Highlord's Wrath", '+1 all skills, 20% IAS and deadly strike per level; pick it when you already break immunities.', [guide(494), d2data()], { requirement: "Highlord's Wrath requires level 65; no Strength or Dexterity requirement" }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances; top all-round amulet.', [maxroll(), d2data()], { requirement: "Mara's Kaleidoscope requires level 67; no Strength or Dexterity requirement" }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Shopped or found attack rating ring', 'Attack rating, life, resistances and mana leech are the stats to look for.', [guide(549), hcHell(15116), d2data()], { requirement: `Ring: ${noReq}` }),
  opt('budget', 'Nagelring or Dwarf Star', 'Cheap magic find or fire absorb on unique rings.', [normal(13723), d2data()], { requirement: 'Nagelring requires level 7; Dwarf Star requires level 45; no Strength or Dexterity requirement' }),
  opt('mid', 'Angelic Halo with Angelic Wings', 'The set pair gives attack rating per level, +10 Dexterity and +75 life.', [guide(737), d2data()], { requirement: 'Angelic Halo and Angelic Wings require level 12; no Strength or Dexterity requirement' }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, cold absorb, 15 to 20 Dexterity and attack rating; the key survival ring.', [hcHellPrep(8145), d2data()], { requirement: 'Raven Frost requires level 45; no Strength or Dexterity requirement' }),
  opt('mid', 'The Stone of Jordan', '+1 all skills and mana; a simple damage ring.', [guide(564), d2data()], { requirement: 'The Stone of Jordan requires level 29; no Strength or Dexterity requirement' }),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 all skills and life steal on a level 58 ring.', [d2data()], { requirement: "Bul-Kathos' Wedding Band requires level 58; no Strength or Dexterity requirement" }),
  opt('best', 'Rare or crafted leech ring', 'Mana steal with attack rating, attributes and resistances; Maxroll pairs Raven Frost with this.', [maxroll(), hell2(8763), d2data()], { requirement: 'Rare or crafted ring: no Strength or Dexterity requirement' }),
  opt('best', 'Sling or Opalvein', 'RotW unique ring options Maxroll lists for the multiple shot spec at level 50.', [maxrollMulti(), d2data()], { requirement: 'Sling and Opalvein require level 50; no Strength or Dexterity requirement' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Max damage, attack rating, life and resistance charms', 'Flat damage charms are worth more than plus skills on a physical bow; add life and resists where you can.', [guide(378), nm1(8904), d2data()], { requirement: `Charms: ${noReq}` }),
  opt('mid', 'Grand charms with max damage and attack rating', 'A 3 max damage / 20 attack rating / 20 life style grand charm is the damage target; a 6/45 grand charm was valued above a Shael.', [hcHellPrep(10481), hcHell(15119), d2data()], { requirement: `Charms: ${noReq}` }),
  opt('mid', 'Small charms with max damage, life or resistances', 'Small charms fill resistance and life gaps while adding flat damage.', [guide(378), nm1(8904), d2data()], { requirement: `Charms: ${noReq}` }),
  opt('best', 'Hellfire Torch and Annihilus', 'Skills, stats and resistances on two charm slots.', [maxroll(), d2data()], { requirement: 'Hellfire Torch requires level 75; Annihilus requires level 70; no Strength or Dexterity requirement' }),
  opt('best', 'Bone Break', 'Physical sunder charm for the multiple shot spec; Strafe can also lean on Atma\'s Scarab instead.', [maxrollMulti(), maxroll(), d2data()], { requirement: 'Bone Break requires level 75; no Strength or Dexterity requirement' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Teleport staff', 'Travel and skipping packs; the Amazon has poor cast frames so do not rely on it in combat.', [normal(6983), nm2(184), d2data()], { base: 'staff with Teleport charges', requirement: 'Battle Staff 0 Str / 0 Dex; Teleport charges require level 24', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Harmony', 'Level 10 Vigor aura for run speed plus 200 to 275% enhanced damage and elemental damage.', [maxroll(), d2data()], { base: '4-socket bow', sockets: 4, requirement: 'Any 4-socket bow; Harmony requires level 39' }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
  opt('best', 'Spirit Monarch swap', '+2 skills, FCR, mana and resistances on the swap shield; pair it with Call to Arms.', [maxroll(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura supplies mana; a Partizan base needs 113 Strength and 67 Dexterity on the mercenary.', [maxroll(), nm1(6956), d2data()], { base: '4-socket Partizan', runewordId: 'insight', sockets: 4, requirement: 'Partizan 113 Str / 67 Dex / level 23; Insight requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
    opt('budget', 'Honor', 'Cheap 160% enhanced damage with +1 skills, 25% deadly strike and 200 attack rating; the 2026 run ended on it.', [hcHell(15224), d2data()], { base: '5-socket Partizan', sockets: 5, requirement: 'Partizan 113 Str / 67 Dex / level 23; Honor requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
    opt('mid', 'Obedience', 'Cheap high damage with 40% crushing blow and 20 to 30 all resistances for the mercenary.', [maxroll(), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5, requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', "The Reaper's Toll", 'Life leech and Decrepify on a Thresher for a strong mercenary alternative.', [guide(852), d2data()], { base: 'Thresher', requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Pride', 'Level 16 to 20 Concentration aura adds off-weapon enhanced damage; the mercenary needs a Great Poleaxe and care because low damage makes leeching harder.', [maxroll(), d2data()], { base: '4-socket Great Poleaxe', sockets: 4, requirement: 'Great Poleaxe 179 Str / 99 Dex / level 63; Pride requires level 67', requiredStrength: 179, requiredDexterity: 99 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '50 all resistances and 20% FHR for cheap Nef and Lum runes.', [nm1(9005), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
    opt('mid', 'Treachery', '45% increased attack speed and Fade keep the mercenary alive and hitting faster.', [nm2(3762), hell2(2557), maxroll(), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
    opt('mid', 'Duress', '15% crushing blow, open wounds and resistances; the 2026 Hardcore mercenary ended on Duress.', [hcHell(15224), d2data()], { base: '3-socket Dusk Shroud', runewordId: 'duress', sockets: 3, requirement: 'Dusk Shroud 77 Str / level 49; Duress requires level 47', requiredStrength: 77 }),
    opt('best', 'Fortitude', '300% enhanced damage, resistances and life per level; Maxroll endgame mercenary armor.', [maxroll(), guide(534), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '4 to 6% life steal, 10 to 15% damage reduction, replenish life and 5% maximum life.', [hcNm(5086), hcHellPrep(12010), d2data()], { base: '3-socket helm', runewordId: 'bulwark', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, resistances and mana on a cheap Death Mask.', [maxroll(), d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech and damage reduction on a Grim Helm.', [guide(852), maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [guide(852), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', "Guillaume's Face", 'Crushing blow and deadly strike for boss killing on a Winged Helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills on a Demonhead for the mercenary.', [maxroll(), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
  ]),
]
