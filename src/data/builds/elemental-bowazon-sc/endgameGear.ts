import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const frostmaiden = (at: number): SourceRef => src(SOURCE.frostmaiden, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNightmare = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)
const maxFreezing = (): SourceRef => src(SOURCE.maxFreezing)
const maxExploding = (): SourceRef => src(SOURCE.maxExploding)
const maxLeveling = (): SourceRef => src(SOURCE.maxLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

type Extra = {
  base?: string
  runewordId?: string
  sockets?: number
  requiredStrength?: number
  requiredDexterity?: number
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra: Extra & { requirement: string },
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

const weapon = slot('weapon', 'Weapon (bow)', [
  opt('budget', "Gemmed Hunter's Bow", 'Rubies add fire damage to Exploding Arrow and Immolation Arrow explosions.', [normal(452), maxLeveling(), d2data()], { base: "Hunter's Bow", requirement: "Hunter's Bow 28 Dex / base level 5; 4 sockets", requiredDexterity: 28 }),
  opt('budget', 'Zephyr', '25% IAS, 25% faster run/walk, 25% enhanced damage and 66 attack rating for two cheap runes.', [hcNormal(9029), d2data()], { base: '2-socket bow', sockets: 2, requirement: 'Any 2-socket bow; Zephyr requires level 21' }),
  opt('budget', 'Edge', '35% IAS, +1 bow and crossbow skills and level 15 Thorns for cheap runes.', [normal(8627), hcNightmare(276), d2data()], { base: '3-socket bow', sockets: 3, requirement: 'Any 3-socket bow; Edge requires level 25' }),
  opt('budget', 'Melody', '+3 bow and crossbow skills, 20% IAS and knockback; extra bow skills on the base stack with it.', [hcNightmare(226), hell(7260), d2data()], { base: '3-socket bow', sockets: 3, requirement: 'Any 3-socket bow; Melody requires level 39' }),
  opt('budget', 'Harmony', 'Level 10 Vigor aura, added fire and cold damage and Valkyrie charges, but no IAS.', [nightmare(8649), hcNightmare(203), d2data()], { base: '4-socket bow', sockets: 4, requirement: 'Any 4-socket bow; Harmony requires level 39' }),
  opt('mid', 'Wizendraw', '-20% to enemy cold resistance and it fires Freezing Arrow on a cheap Long Battle Bow.', [guide(666), maxFreezing(), d2data()], { base: 'Long Battle Bow', requirement: 'Long Battle Bow 40 Str / 50 Dex; Wizendraw requires level 26', requiredStrength: 40, requiredDexterity: 50 }),
  opt('mid', 'Witchwild String', 'Cheap unique with 2 sockets, 40 all resistances, Magic Arrow and a deadly strike roll.', [d2data()], { base: 'Short Siege Bow', requirement: 'Short Siege Bow 65 Str / 80 Dex / level 25; Witchwild String requires level 39', requiredStrength: 65, requiredDexterity: 80 }),
  opt('mid', 'Cliffkiller', '+2 Amazon skills, knockback and +50 life on a Long Siege Bow.', [d2data()], { base: 'Long Siege Bow', requirement: 'Long Siege Bow 80 Str / 95 Dex / level 25; Cliffkiller requires level 41', requiredStrength: 80, requiredDexterity: 95 }),
  opt('mid', 'Buriza-Do Kyanon', '100% piercing attack and freeze on a Ballista; Maxroll lists it for the starter setup.', [maxFreezing(), d2data()], { base: 'Ballista', requirement: 'Ballista 110 Str / 80 Dex / level 25; Buriza-Do Kyanon requires level 41', requiredStrength: 110, requiredDexterity: 80 }),
  opt('mid', "Lycander's Aim", '+2 Amazon skills, +2 bow and crossbow skills, 20% IAS, +20 Dexterity and mana steal.', [guide(531), frostmaiden(839), d2data()], { base: 'Ceremonial Bow', requirement: "Ceremonial Bow 73 Str / 110 Dex / level 35; Lycander's Aim requires level 42", requiredStrength: 73, requiredDexterity: 110 }),
  opt('mid', 'Reflex Bow with +3 bow skills', 'A shopped +3 bow and crossbow skills Reflex Bow carried the 2022 Hell run and needs only 60 Dexterity.', [hell(4083), d2data()], { base: 'Reflex Bow', requirement: 'Reflex Bow 35 Str / 60 Dex / level 20; +3 bow and crossbow skills', requiredStrength: 35, requiredDexterity: 60 }),
  opt('mid', "M'avina's Caster", 'Set bow with 40% IAS, +2 bow and crossbow skills and Magic Arrow; a cheap all-round pick.', [guide(440), d2data()], { base: 'Grand Matron Bow', requirement: "Grand Matron Bow 108 Str / 152 Dex / level 58; M'avina's Caster requires level 70", requiredStrength: 108, requiredDexterity: 152 }),
  opt('best', 'Ice', 'Level 18 Holy Freeze, cold skill damage and -enemy cold resistance; the cold-focused top bow.', [maxFreezing(), guide(403), d2data()], { base: '5-socket Matriarchal Bow', sockets: 5, requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Ice requires level 65', requiredStrength: 87, requiredDexterity: 187 }),
  opt('best', 'Faith', 'Level 12 to 15 Fanaticism, +1 to 2 all skills and +120 fire damage for the fire side; Maxroll calls it the best fire bow.', [maxExploding(), guide(336), d2data()], { base: '5-socket Matriarchal Bow', sockets: 5, requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Faith requires level 65', requiredStrength: 87, requiredDexterity: 187 }),
  opt('best', 'Mist', '+3 all skills, 20% IAS, 40 all resistances and level 13 Concentration on a Matriarchal Bow.', [maxFreezing(), hell(7264), d2data()], { base: '5-socket Matriarchal Bow', runewordId: 'mist', sockets: 5, requirement: 'Matriarchal Bow 87 Str / 187 Dex / level 39; Mist requires level 67', requiredStrength: 87, requiredDexterity: 187 }),
])

const offhand = slot('offhand', 'Off-hand (swap only)', [
  opt('budget', 'Lidless Wall', '+1 skills on swap with a cheap Grim Shield; a bow uses both hands so this is never a combat shield.', [guide(694), frostmaiden(653), d2data()], { base: 'Grim Shield', requirement: 'Grim Shield 58 Str / level 25; Lidless Wall requires level 41', requiredStrength: 58 }),
  opt('mid', "Ancient's Pledge", 'Cheap all-resistance shield on swap for three low runes on a Kite Shield.', [maxFreezing(), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3, requirement: "Kite Shield 47 Str; Ancient's Pledge requires level 21", requiredStrength: 47 }),
  opt('best', 'Spirit', '+2 skills, FCR, mana and resistances on a Monarch for the Call to Arms swap; 156 Strength is the price.', [maxFreezing(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, 30 lightning resistance, 10 energy and 2 mana per kill on a 2-socket Cap.', [nightmare(1437), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
  opt('budget', '3-socket resistance helm', 'Ral, Ort and Thul in a 3-socket helm cover fire, cold and lightning resistance cheaply.', [hcNightmare(6849), d2data()], { base: '3-socket helm', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str' }),
  opt('budget', 'Hearth', 'Cannot Be Frozen plus cold resistance and cold absorb in a cheap 3-socket helm.', [d2data()], { base: '3-socket helm', runewordId: 'hearth', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Hearth requires level 35' }),
  opt('budget', 'Wisdom', '33% piercing attack, Cannot Be Frozen and 5 mana per kill in a 3-socket helm.', [hell(7464), d2data()], { base: '3-socket helm', runewordId: 'wisdom', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Wisdom requires level 45' }),
  opt('budget', 'Ground', 'Cheap resistance and defense runeword in a 3-socket helm; Maxroll lists it as a budget option.', [maxFreezing(), d2data()], { base: '3-socket helm', runewordId: 'ground', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Ground requires level 35' }),
  opt('budget', 'Temper', 'Cheap resistance and defense runeword in a 3-socket helm; Maxroll lists it as a budget option.', [maxFreezing(), maxExploding(), d2data()], { base: '3-socket helm', runewordId: 'temper', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Temper requires level 35' }),
  opt('budget', 'Tarnhelm', 'Cheap +1 all skills on a Skull Cap with magic find and gold find.', [guide(591), d2data()], { base: 'Skull Cap', requirement: 'Skull Cap 15 Str; Tarnhelm requires level 15', requiredStrength: 15 }),
  opt('mid', 'Peasant Crown', 'Cheap +1 all skills, energy and life on a War Hat.', [guide(593), d2data()], { base: 'War Hat', requirement: 'War Hat 20 Str / level 22; Peasant Crown requires level 28', requiredStrength: 20 }),
  opt('mid', 'Rockstopper', 'Resistances and damage reduction on a Sallet; both 2022 and 2026 runs wore it.', [nightmare(3121), d2data()], { base: 'Sallet', requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 }),
  opt('mid', 'Stealskull', 'Life and mana steal, IAS and magic find on a Casque.', [d2data()], { base: 'Casque', requirement: 'Casque 59 Str / level 25; Stealskull requires level 35', requiredStrength: 59 }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech, damage reduction and cold damage on a Grim Helm.', [d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
  opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, resistances and mana on a cheap Death Mask.', [d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
  opt('best', "Nightwing's Veil", '+2 all skills and 8 to 15% cold skill damage, but 192 Strength is out of reach for a normal stat spread.', [frostmaiden(581), d2data()], { base: 'Spired Helm', requirement: "Spired Helm 192 Str / level 59; Nightwing's Veil requires level 67", requiredStrength: 192 }),
  opt('best', 'Harlequin Crest (Shako)', '+2 all skills, life, mana and damage reduction; a simple top-end skills helm.', [guide(345), d2data()], { base: 'Shako', requirement: 'Shako 50 Str / level 43; Harlequin Crest requires level 62', requiredStrength: 50 }),
  opt('best', "Kira's Guardian", 'Cannot Be Frozen and resistances on a 0 Strength Tiara; one of the Maxroll helm options.', [maxFreezing(), d2data()], { base: 'Tiara', requirement: "Tiara 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0 }),
  opt('best', "Andariel's Visage", '+2 skills, IAS and life leech on a Demonhead; a strong offensive helm.', [maxFreezing(), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
  opt('best', 'Crown of Ages', '+1 skills, damage reduction, resistances and two sockets on a Corona; 174 Strength is steep.', [maxFreezing(), maxExploding(), d2data()], { base: 'Corona', requirement: 'Corona 174 Str / level 66; Crown of Ages requires level 82', requiredStrength: 174 }),
  opt('best', "Jeweler's Diadem of Speed or rare Diadem", 'Three sockets for IAS jewels on a 0 Strength Diadem; the standard top-end fire helm.', [maxFreezing(), maxExploding(), d2data()], { base: 'Diadem', sockets: 3, requirement: 'Diadem 0 Str / level 64; 3 sockets', requiredStrength: 0 }),
  opt('best', 'Flickering Flame', 'Level 8 Resist Fire aura, plus skills, fire skill damage and -enemy fire resistance on a Diadem.', [maxExploding(), d2data()], { base: '3-socket Diadem', runewordId: 'flickering-flame', sockets: 3, requirement: 'Diadem 0 Str / level 64; Flickering Flame requires level 55', requiredStrength: 0 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% faster run/walk, FCR and FHR for two cheap runes; opens at level 17.', [hcNormal(2005), d2data()], { base: '2-socket Studded Leather', runewordId: 'stealth', sockets: 2, requirement: 'Studded Leather 27 Str; Stealth requires level 17', requiredStrength: 27 }),
  opt('budget', 'Twitchthroe', '20% IAS and 20% FHR on a cheap Studded Leather unique.', [guide(483), d2data()], { base: 'Studded Leather', requirement: 'Studded Leather 27 Str; Twitchthroe requires level 16', requiredStrength: 27 }),
  opt('budget', 'Peace', '+2 Amazon skills, +2 Critical Strike and a 2% chance to cast level 15 Valkyrie on striking for a cheap 3-socket armor.', [nightmare(1481), hcNightmare(390), d2data()], { base: '3-socket Breast Plate', sockets: 3, requirement: 'Breast Plate 30 Str; Peace requires level 29', requiredStrength: 30 }),
  opt('budget', 'Smoke', '50 all resistances and 20% FHR for Nef and Lum; the fallback when Hell resistances are low.', [nightmare(8180), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
  opt('budget', 'Skin of the Vipermagi', '+1 all skills and 30 all resistances on a cheap Serpentskin Armor.', [guide(508), d2data()], { base: 'Serpentskin Armor', requirement: 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29', requiredStrength: 43 }),
  opt('budget', 'Silks of the Victor', '+1 all skills on an Ancient Armor; a cheap skills body if you can reach 100 Strength.', [maxFreezing(), d2data()], { base: 'Ancient Armor', requirement: 'Ancient Armor 100 Str; Silks of the Victor requires level 28', requiredStrength: 100 }),
  opt('mid', 'Treachery', '45% IAS, Venom on striking and Fade for resistances and damage reduction on a 3-socket Mage Plate.', [guide(492), frostmaiden(794), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('mid', 'Duress', '15% crushing blow, 33% open wounds and 40% FHR on a cheap 3-socket armor.', [maxFreezing(), d2data()], { base: '3-socket Mage Plate', runewordId: 'duress', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Duress requires level 47', requiredStrength: 55 }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap unique Cuirass.', [guide(512), d2data()], { base: 'Cuirass', requirement: "Cuirass 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
  opt('best', 'Fortitude', '300% enhanced damage, 25 to 30 all resistances and life per level on a 4-socket Dusk Shroud.', [maxFreezing(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
  opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, damage reduction and life steal on a 4-socket Dusk Shroud.', [guide(347), maxFreezing(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', 'Enigma', 'Teleport plus Strength and skills; the Amazon has poor cast frames so use it for travel and farming.', [maxFreezing(), d2data()], { base: '3-socket Dusk Shroud', runewordId: 'enigma', sockets: 3, requirement: 'Dusk Shroud 77 Str / level 49; Enigma requires level 65', requiredStrength: 77 }),
  opt('best', "Jeweler's Wire Fleece of the Whale", 'Four sockets for IAS and resistance jewels on a Wire Fleece; Maxroll lists it for the fire setup.', [maxExploding(), d2data()], { base: 'Wire Fleece', sockets: 4, requirement: 'Wire Fleece 111 Str / level 53; 4 sockets', requiredStrength: 111 }),
  opt('best', "M'avina's Embrace", 'Set armor on a Kraken Shell; part of the five-piece M\'avina\'s package with the Caster bow.', [maxFreezing(), d2data()], { base: 'Kraken Shell', requirement: "Kraken Shell 174 Str / level 61; M'avina's Embrace requires level 70", requiredStrength: 174 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped 20% IAS gloves', '20% IAS with resistances or life from Nightmare vendors; IAS is the main stat.', [frostmaiden(988), guide(618), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; magic or rare gloves have no runeword level', requiredStrength: 0 }),
  opt('budget', 'Bloodfist', '10% IAS, 30% FHR and +40 life on cheap Heavy Gloves.', [guide(615), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; Bloodfist requires level 9', requiredStrength: 0 }),
  opt('budget', 'Frostburn', '+40% maximum mana on Gauntlets; the simple fix for mana hunger.', [guide(625), d2data()], { base: 'Gauntlets', requirement: 'Gauntlets 60 Str; Frostburn requires level 29', requiredStrength: 60 }),
  opt('budget', "Death's Hand", 'Part of the 30% IAS partial with Death\'s Guard; Leather Gloves need no Strength.', [d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves 0 Str; Death's Hand requires level 6", requiredStrength: 0 }),
  opt('budget', 'Shopped +2 bow skills gloves', 'Magic gloves with +2 bow and crossbow skills roll from about level 40.', [nightmare(3382), d2data()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves 0 Str; +2 bow and crossbow skills roll from about level 40', requiredStrength: 0 }),
  opt('mid', "Horazon's Hold", '10% crushing blow, AR, Dexterity, 140 to 270 fire damage and life on Demonhide Gloves.', [hcNightmare(10317), maxExploding(), d2data()], { base: 'Demonhide Gloves', requirement: "Demonhide Gloves 20 Str / level 21; Horazon's Hold requires level 48", requiredStrength: 20 }),
  opt('mid', "M'avina's Icy Clutch", '+10 Strength, +15 Dexterity and 20% cold skill bonus with the set on Battle Gauntlets.', [maxFreezing(), d2data()], { base: 'Battle Gauntlets', requirement: "Battle Gauntlets 88 Str / level 25; M'avina's Icy Clutch requires level 32", requiredStrength: 88 }),
  opt('mid', 'Laying of Hands', '350% damage to demons, 50 fire resistance and 20% IAS on Bramble Mitts.', [maxFreezing(), maxExploding(), guide(630), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63', requiredStrength: 50 }),
  opt('mid', 'Lava Gout', 'Fire damage and IAS on Battle Gauntlets; Maxroll lists it for the fire setup.', [maxExploding(), d2data()], { base: 'Battle Gauntlets', requirement: 'Battle Gauntlets 88 Str / level 25; Lava Gout requires level 42', requiredStrength: 88 }),
  opt('best', 'Rare or crafted 20% IAS gloves', '20% IAS with bow skills, knockback or resistances; Hit Power and Archer\'s crafts are the common picks.', [maxFreezing(), maxExploding(), hcHell(16183), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts 50 Str / level 42; rare or crafted gloves have no runeword level', requiredStrength: 50 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped 3-row belt', 'A plain Belt needs 25 Strength for three potion rows and more mana potions.', [nightmare(181), d2data()], { base: 'Belt', requirement: 'Belt 25 Str / base level 12; 3 potion rows', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', '10% IAS and magic find on a Heavy Belt; useful if you find one.', [guide(543), hell(15771), d2data()], { base: 'Heavy Belt', requirement: 'Heavy Belt 45 Str; Goldwrap requires level 27', requiredStrength: 45 }),
  opt('budget', "Death's Guard", "Cannot Be Frozen and the 30% IAS partial with Death's Hand; a Sash needs no Strength.", [d2data()], { base: 'Sash', requirement: "Sash 0 Str; Death's Guard requires level 6", requiredStrength: 0 }),
  opt('budget', 'Nightsmoke', '+10 all resistances and mana on a cheap Belt.', [guide(555), d2data()], { base: 'Belt', requirement: 'Belt 25 Str; Nightsmoke requires level 20', requiredStrength: 25 }),
  opt('budget', 'Shopped life or resistance belt', 'A big life or dual resistance belt is cheap at Nightmare and Hell vendors.', [hcHell(16217), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; magic belt', requiredStrength: 20 }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and FHR on a cheap Demonhide Sash.', [frostmaiden(864), d2data()], { base: 'Demonhide Sash', requirement: 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 }),
  opt('mid', "M'avina's Tenet", 'Set belt option on a cheap Sharkskin Belt from the endgame list.', [maxFreezing(), d2data()], { base: 'Sharkskin Belt', requirement: "Sharkskin Belt 20 Str / level 25; M'avina's Tenet requires level 45", requiredStrength: 20 }),
  opt('mid', "Nosferatu's Coil", '10% IAS, life steal and slows target on a Vampirefang Belt; the 2021 guide\'s IAS belt.', [guide(546), frostmaiden(876), d2data()], { base: 'Vampirefang Belt', requirement: "Vampirefang Belt 50 Str / level 51; Nosferatu's Coil requires level 51", requiredStrength: 50 }),
  opt('mid', 'Credendum', 'All resistances and stats on a Mithril Coil; Maxroll lists it as a belt option.', [maxFreezing(), d2data()], { base: 'Mithril Coil', requirement: 'Mithril Coil 106 Str / level 56; Credendum requires level 65', requiredStrength: 106 }),
  opt('best', 'Razortail', '33% piercing attack stacks on Pierce and is the simplest way to push the build toward 100% pierce.', [maxFreezing(), guide(359), d2data()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32', requiredStrength: 20 }),
  opt('best', 'Arachnid Mesh', '+1 skills and 5% maximum mana on a Spiderweb Sash; Maxroll lists it as the skills belt.', [maxFreezing(), d2data()], { base: 'Spiderweb Sash', requirement: 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', requiredStrength: 50 }),
  opt('best', 'Garnet Belt of the Whale', 'A shop-rolled fire resistance and life belt; a simple way to fix both slots.', [maxFreezing(), d2data()], { base: 'Plated Belt', requirement: 'Plated Belt 60 Str; magic belt', requiredStrength: 60 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', '25% to 40% faster run/walk with resistances is the standard shop fix.', [guide(644), frostmaiden(1004), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots 18 Str; shopped boots have no runeword level', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", '20% faster run/walk and 25 fire resistance with the set partial on Chain Boots.', [guide(638), d2data()], { base: 'Chain Boots', requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 }),
  opt('budget', 'Infernostride', 'Fire resistance and faster run/walk on Demonhide Boots.', [frostmaiden(1014), d2data()], { base: 'Demonhide Boots', requirement: 'Demonhide Boots 20 Str / level 24; Infernostride requires level 29', requiredStrength: 20 }),
  opt('mid', 'Waterwalk', '20% faster run/walk, 15 Dexterity and maximum life on Sharkskin Boots.', [guide(654), d2data()], { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 }),
  opt('mid', 'Goblin Toe', '25% crushing blow on Light Plated Boots; a cheap boss boot.', [d2data()], { base: 'Light Plated Boots', requirement: 'Light Plated Boots 50 Str; Goblin Toe requires level 22', requiredStrength: 50 }),
  opt('mid', 'Tearhaunch', 'Resistances and faster run/walk on Greaves.', [d2data()], { base: 'Greaves', requirement: 'Greaves 70 Str; Tearhaunch requires level 29', requiredStrength: 70 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk and cold resistance on Mesh Boots from the Maxroll list.', [maxFreezing(), d2data()], { base: 'Mesh Boots', requirement: "Mesh Boots 65 Str / level 25; Natalya's Soul requires level 25", requiredStrength: 65 }),
  opt('mid', 'Silkweave', 'Mana per kill on Mesh Boots; Maxroll says it greatly reduces mana potion use.', [maxFreezing(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots 65 Str / level 25; Silkweave requires level 36', requiredStrength: 65 }),
  opt('best', "Aldur's Advance", '40% faster run/walk, 10 Dexterity, 50 life and fire resistance on Battle Boots.', [maxFreezing(), d2data()], { base: 'Battle Boots', requirement: "Battle Boots 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 }),
  opt('best', 'War Traveler', 'Added damage, magic find and stats on Battle Boots; Maxroll lists it for damage.', [maxFreezing(), d2data()], { base: 'Battle Boots', requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 }),
  opt('best', 'Rare tri-resist boots', '30% to 40% faster run/walk with dual or triple resistances; both playthroughs wore rare boots.', [hell(15829), hcHell(16235), d2data()], { base: 'Heavy Boots', requirement: 'Rare boots: base requirement depends on the base; Heavy Boots need 18 Str', requiredStrength: 18 }),
  opt('best', "Horazon's Legacy", '30% faster run/walk, 10 to 15 Strength and Dexterity and Cannot Be Frozen on Mirrored Boots.', [maxExploding(), d2data()], { base: 'Mirrored Boots', requirement: "Mirrored Boots 163 Str / level 60; Horazon's Legacy requires level 67", requiredStrength: 163 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life and resistance amulets are cheap and cover the missing shield slot.', [frostmaiden(903), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement' }),
  opt('budget', 'The Eye of Etlich', '+1 skills and cold damage on a cheap early amulet.', [hcNightmare(127), d2data()], { requirement: 'The Eye of Etlich requires level 15; no Strength or Dexterity requirement' }),
  opt('budget', 'The Mahim-Oak Curio', 'Stats and resistances on a cheap level 25 amulet.', [frostmaiden(928), d2data()], { requirement: 'The Mahim-Oak Curio requires level 25; no Strength or Dexterity requirement' }),
  opt('budget', 'Telling of Beads', 'Resistances and skills at level 30.', [frostmaiden(910), d2data()], { requirement: 'Telling of Beads requires level 30; no Strength or Dexterity requirement' }),
  opt('budget', 'Crafted prismatic amulet', 'Craft with one of each perfect gem for resistances; both playthroughs wore one.', [nightmare(8234), hell(168), hcHell(16125), d2data()], { requirement: 'Crafted amulet: no Strength or Dexterity requirement' }),
  opt('mid', "The Cat's Eye", '30% faster run/walk, 20% IAS and 25 Dexterity on a strong bow amulet.', [maxFreezing(), d2data()], { requirement: "The Cat's Eye requires level 50; no Strength or Dexterity requirement" }),
  opt('mid', "Saracen's Chance", 'Stats and resistances on a cheap unique amulet.', [frostmaiden(931), d2data()], { requirement: "Saracen's Chance requires level 47; no Strength or Dexterity requirement" }),
  opt('mid', "Seraph's Hymn", '+2 all skills and demon and undead bonuses on a level 65 amulet.', [frostmaiden(918), d2data()], { requirement: "Seraph's Hymn requires level 65; no Strength or Dexterity requirement" }),
  opt('mid', 'Highlord\'s Wrath', '+1 all skills and 20% IAS on a level 65 amulet; Maxroll lists it for the bow setup.', [maxFreezing(), d2data()], { requirement: "Highlord's Wrath requires level 65; no Strength or Dexterity requirement" }),
  opt('mid', 'Angelic Wings with Angelic Halo', 'The two-piece set gives attack rating per level, +10 Dexterity and +75 life; both slots needed.', [maxExploding(), d2data()], { requirement: 'Angelic Wings and Angelic Halo require level 12; no Strength or Dexterity requirement' }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances; the top all-round amulet.', [guide(347), maxFreezing(), d2data()], { requirement: "Mara's Kaleidoscope requires level 67; no Strength or Dexterity requirement" }),
  opt('best', 'The Rising Sun', 'Fire absorb and +2 fire skills; Maxroll lists it for the fire setup.', [maxExploding(), d2data()], { requirement: 'The Rising Sun requires level 65; no Strength or Dexterity requirement' }),
  opt('best', "Atma's Scarab", '5% chance to cast Amplify Damage on striking; Maxroll lists it as a cold setup option.', [maxFreezing(), d2data()], { requirement: "Atma's Scarab requires level 60; no Strength or Dexterity requirement" }),
  opt('best', 'Metalgrid', 'Attack rating, resistances and a chance to summon an Iron Golem; an expensive level 81 option.', [maxFreezing(), d2data()], { requirement: 'Metalgrid requires level 81; no Strength or Dexterity requirement' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Resistance, mana and mana per kill rings', 'Mana per kill and resistance rings are cheap and cover the early mana drain.', [normal(10659), hell(15825), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement' }),
  opt('budget', 'Nagelring or Dwarf Star', 'Cheap magic find or fire absorb and life on unique rings.', [hcNightmare(10354), frostmaiden(935), d2data()], { requirement: 'Nagelring requires level 7; Dwarf Star requires level 45; no Strength or Dexterity requirement' }),
  opt('mid', 'Angelic Halo with Angelic Wings', 'The set pair gives attack rating per level, +10 Dexterity and +75 life.', [maxExploding(), d2data()], { requirement: 'Angelic Halo and Angelic Wings require level 12; no Strength or Dexterity requirement' }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, cold absorb, 15 to 20 Dexterity and 150 to 250 attack rating.', [hell(7535), frostmaiden(617), d2data()], { requirement: 'Raven Frost requires level 45; no Strength or Dexterity requirement' }),
  opt('mid', 'The Stone of Jordan', '+1 all skills and mana; a simple damage ring.', [guide(356), frostmaiden(597), d2data()], { requirement: 'The Stone of Jordan requires level 29; no Strength or Dexterity requirement' }),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 all skills and life steal on a level 58 ring.', [frostmaiden(935), d2data()], { requirement: "Bul-Kathos' Wedding Band requires level 58; no Strength or Dexterity requirement" }),
  opt('mid', "Nature's Peace", 'Damage reduction, poison length reduction and monster rest on a level 69 ring.', [frostmaiden(938), d2data()], { requirement: "Nature's Peace requires level 69; no Strength or Dexterity requirement" }),
  opt('best', 'Two Stone of Jordans', '+2 skills and mana from two rings; the fire page pairs them with Horazon\'s Legacy for Cannot Be Frozen.', [maxExploding(), d2data()], { requirement: 'The Stone of Jordan requires level 29; no Strength or Dexterity requirement' }),
  opt('best', 'Rare resistance and mana per kill ring', 'A rare ring fills fire resistance, lightning resistance and mana per kill for Hell.', [hell(15825), hcHell(16211), d2data()], { requirement: 'Rare ring: no Strength or Dexterity requirement' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resistance, life and mana charms', 'Any charm with resistances, life, mana or faster run/walk helps fill the shield gap.', [hcHell(16260), hell(15838), d2data()], { requirement: 'Charms: no Strength or Dexterity requirement' }),
  opt('mid', 'Bow and crossbow skill grand charms', 'Skill grand charms add damage to Freezing Arrow and Immolation Arrow.', [maxFreezing(), maxExploding(), d2data()], { requirement: 'Grand charm: no Strength or Dexterity requirement' }),
  opt('mid', 'Added fire damage charms', 'Flat fire damage charms greatly increase Exploding Arrow and Immolation Arrow explosion damage.', [maxExploding(), d2data()], { requirement: 'Small or grand charm: no Strength or Dexterity requirement' }),
  opt('mid', 'Resistance and life small charms', 'Small charms fill fire, cold and lightning resistance and add life.', [hcNightmare(10354), hell(15838), d2data()], { requirement: 'Small charm: no Strength or Dexterity requirement' }),
  opt('best', 'Hellfire Torch and Annihilus', 'Two charm slots give skills, stats and resistances.', [maxFreezing(), maxExploding(), d2data()], { requirement: 'Hellfire Torch requires level 75; Annihilus requires level 70; no Strength or Dexterity requirement' }),
  opt('best', 'Cold Rupture or Renewed Flame Rift', 'Cold Rupture breaks all cold immunes to 95% resistance; Renewed Flame Rift breaks fire immunes.', [maxFreezing(), maxExploding(), d2data()], { requirement: 'Sunder charm requires level 75; no Strength or Dexterity requirement' }),
  opt('best', "Fletcher's Grand Charm of Vita or of Inertia", 'Bow skill grand charms with life or faster run/walk are the top charm targets.', [maxFreezing(), d2data()], { requirement: 'Grand charm: no Strength or Dexterity requirement' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Teleport staff', 'Travel, skipping packs and repositioning the Valkyrie and mercenary; check red-background staves.', [maxLeveling(), normal(7225), d2data()], { base: 'staff with Teleport charges', requirement: 'Battle Staff 0 Str / 0 Dex; Teleport charges require level 24', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Lower Resist wand', 'Breaks some cold and fire resistances; shop a wand with Lower Resist charges from level 31.', [guide(676), maxLeveling(), d2data()], { base: 'wand with Lower Resist charges', requirement: 'Any wand; Lower Resist charges require level 31', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [guide(694), maxFreezing(), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57', requiredStrength: 43 }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, mana and resistances on a Monarch shield for the swap; 156 Strength is the price.', [maxFreezing(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura supplies mana; a Partizan base needs 113 Strength and 67 Dexterity on the mercenary.', [maxFreezing(), nightmare(4353), guide(754), d2data()], { base: '4-socket Partizan', runewordId: 'insight', sockets: 4, requirement: 'Partizan 113 Str / 67 Dex / level 23; Insight requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
    opt('mid', 'Obedience', 'Cheap high damage with 40% crushing blow and resistances for the mercenary.', [guide(719), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5, requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', "The Reaper's Toll", 'Life leech and Decrepify on a Thresher for a strong mercenary alternative.', [guide(719), d2data()], { base: 'Thresher', requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Infinity', 'Level 12 Conviction pierces resistances and breaks some cold immunities; Maxroll uses a Giant Thresher.', [maxFreezing(), maxExploding(), d2data()], { base: '4-socket Giant Thresher', runewordId: 'infinity', sockets: 4, requirement: 'Giant Thresher 188 Str / 140 Dex / level 66; Infinity requires level 63', requiredStrength: 188, requiredDexterity: 140 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '50 all resistances and 20% FHR for cheap Nef and Lum; the 2026 Hell mercenary wore one from a Hellforge Lum.', [hcHell(16150), maxFreezing(), d2data()], { base: '2-socket Quilted Armor', runewordId: 'smoke', sockets: 2, requirement: 'Quilted Armor 12 Str; Smoke requires level 37', requiredStrength: 12 }),
    opt('mid', 'Treachery', '45% increased attack speed and Fade keep the mercenary alive and hitting faster.', [maxFreezing(), d2data()], { base: '3-socket Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
    opt('best', 'Fortitude', '300% enhanced damage, resistances and life per level; Maxroll endgame mercenary armor.', [maxFreezing(), guide(719), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59', requiredStrength: 77 }),
    opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, damage reduction and life steal on a 4-socket Dusk Shroud.', [maxFreezing(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '4 to 6% life steal, 10 to 15% damage reduction, replenish life and 5% maximum life in a 3-socket helm.', [maxFreezing(), maxExploding(), d2data()], { base: '3-socket helm', runewordId: 'bulwark', sockets: 3, requirement: '3-socket helm bases: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35' }),
    opt('budget', 'Lore', '+1 all skills, lightning resistance, energy and mana per kill on a cheap 2-socket Cap.', [nightmare(10998), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requirement: 'Cap 0 Str; Lore requires level 27', requiredStrength: 0 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and gold find on a Grand Crown.', [guide(719), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, resistances and mana on a cheap Death Mask.', [guide(719), d2data()], { base: 'Death Mask', requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66", requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech and damage reduction on a Grim Helm.', [guide(719), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills on a Demonhead; Maxroll sockets a Ruby Jewel of Fervor plus an El rune.', [maxFreezing(), maxExploding(), d2data()], { base: 'Demonhead', requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
    opt('best', 'Flickering Flame', 'Level 8 Resist Fire aura, plus skills and fire resistance on a Diadem; Maxroll lists it as a mercenary top-end helm.', [maxFreezing(), maxExploding(), d2data()], { base: '3-socket Diadem', runewordId: 'flickering-flame', sockets: 3, requirement: 'Diadem 0 Str / level 64; Flickering Flame requires level 55', requiredStrength: 0 }),
  ]),
]
