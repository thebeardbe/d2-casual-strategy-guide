import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const poison = () => src(SOURCE.mrPoison)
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

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation gives you and the mercenary steady mana on a cheap 4-socket polearm; the playthrough makes it in a Bill and never replaces it.', 'Bill 95 Str / level 25, Scythe 41 Str / 41 Dex / level 0, Battle Scythe 82/82 / level 25, Partizan 113 Str / 67 Dex / level 23 or Thresher 152 Str / 118 Dex / level 53; 4 sockets; Ral + Tir + Tal + Sol; Insight requires level 27', [nightmare(ms(14, 37)), guide(ms(15, 56)), poison(), d2data()], { base: '4-socket Bill', runewordId: 'insight', sockets: 4, requiredStrength: 95 }),
    opt('budget', 'Hustle', 'Cheap 3-socket weapon or armor runeword with attack speed and resistances for the mercenary.', 'Any 3-socket weapon or body armor; Shael + Ko + Eld; Hustle requires level 39', [poison(), d2data()], { base: '3-socket weapon', sockets: 3 }),
    opt('mid', 'Obedience', 'Cheap high damage for the mercenary once you no longer need Insight mana.', 'Thresher 152 Str / 118 Dex / level 53 or Colossus Voulge 210 Str / 55 Dex / level 48; 5 sockets; Hel + Ko + Thul + Eth + Fal; Obedience requires level 41', [poison(), hell(hms(2, 32, 50)), d2data()], { base: '5-socket Thresher', sockets: 5, requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', "The Reaper's Toll", 'Chance to cast Decrepify on striking slows bosses and breaks some physical immunes.', 'Thresher 152 Str / 118 Dex / level 53; The Reaper\'s Toll requires level 75', [guide(ms(15, 24)), poison(), d2data()], { base: 'Thresher', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Bonehew', 'High damage and two sockets on an Ogre Axe for a cheap mercenary upgrade.', 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64', [guide(ms(15, 24)), poison(), d2data()], { base: 'Ogre Axe', requiredStrength: 195, requiredDexterity: 75 }),
    opt('mid', 'Tomb Reaver', 'Resistances, magic find and sockets on a fast Cryptic Axe for the mercenary.', 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84', [guide(ms(15, 24)), poison(), d2data()], { base: 'Cryptic Axe', requiredStrength: 165, requiredDexterity: 103 }),
    opt('best', 'Infinity', 'Conviction breaks immunities for the mercenary and boosts Corpse Explosion fire damage; it never lowers poison resistance.', 'Thresher 152 Str / 118 Dex / level 53 or Colossus Voulge 210 Str / 55 Dex / level 48; 4 sockets; Ber + Mal + Ber + Ist; Infinity requires level 63', [poison(), guide(ms(15, 30)), d2data()], { base: '4-socket Thresher', runewordId: 'infinity', sockets: 4, requiredStrength: 152, requiredDexterity: 118 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Nef + Lum; Smoke requires level 37', [poison(), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
    opt('budget', 'Lionheart', 'Stats, life and resistances on a cheap 3-socket armor.', 'Any 3-socket body armor such as Breast Plate 30 Str, Light Plate 41 Str or Mage Plate 55 Str / level 25; Hel + Lum + Fal; Lionheart requires level 41', [poison(), d2data()], { base: '3-socket body armor', sockets: 3 }),
    opt('budget', 'Skin of the Flayed One', 'Life leech and high defense against undead on a cheap Demonhide Armor.', 'Demonhide Armor 50 Str / level 25; Skin of the Flayed One requires level 31', [poison(), repoData()], { base: 'Demonhide Armor', requiredStrength: 50 }),
    opt('budget', 'Goldskin', 'All resistances and extra gold on a Full Plate Mail.', 'Full Plate Mail 80 Str / level 0; Goldskin requires level 28', [poison(), d2data()], { base: 'Full Plate Mail', requiredStrength: 80 }),
    opt('budget', 'Rockfleece', 'Damage reduction and Strength on a cheap Field Plate.', 'Field Plate 55 Str / level 0; Rockfleece requires level 28', [poison(), d2data()], { base: 'Field Plate', requiredStrength: 55 }),
    opt('mid', 'Treachery', 'Fade, increased attack speed and survivability for the mercenary.', 'Breast Plate 30 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Shael + Thul + Lem; Treachery requires level 43', [guide(ms(15, 24)), poison(), d2data()], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
    opt('mid', 'Duress', 'Faster hit recovery, Crushing Blow and resistances on a cheap 3-socket armor.', 'Any 3-socket body armor; Shael + Um + Thul; Duress requires level 47', [poison(), d2data()], { base: '3-socket body armor', runewordId: 'duress', sockets: 3 }),
    opt('mid', 'Shaftstop', '30% damage reduction and life on a Mesh Armor.', 'Mesh Armor 92 Str / level 25; Shaftstop requires level 38', [poison(), d2data()], { base: 'Mesh Armor', requiredStrength: 92 }),
    opt('mid', "The Gladiator's Bane", 'Cannot Be Frozen, damage reduction and resistances on a Wire Fleece.', 'Wire Fleece 111 Str / level 53; The Gladiator\'s Bane requires level 85', [poison(), d2data()], { base: 'Wire Fleece', requiredStrength: 111 }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a Cuirass.', 'Cuirass 65 Str / level 25; Duriel\'s Shell requires level 41', [poison(), d2data()], { base: 'Cuirass', requiredStrength: 65 }),
    opt('mid', 'Guardian Angel', 'Raises maximum resistances on a Templar Coat.', 'Templar Coat 118 Str / level 25; Guardian Angel requires level 45', [poison(), d2data()], { base: 'Templar Coat', requiredStrength: 118 }),
    opt('mid', 'Gemmed Dusk Shroud', 'Four open sockets on a Dusk Shroud for resistance or life jewels and runes.', 'Dusk Shroud 77 Str / level 49; 4 sockets', [poison(), d2data()], { base: 'Dusk Shroud', sockets: 4, requiredStrength: 77 }),
    opt('best', 'Fortitude', '300% enhanced damage, life and resistances; the default top-end mercenary armor.', 'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; El + Sol + Dol + Lo; Fortitude requires level 59', [guide(ms(15, 24)), poison(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requiredStrength: 77 }),
    opt('best', 'Chains of Honor', '+2 all skills, resistances, life steal and damage reduction on a 4-socket armor.', 'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; Dol + Um + Ber + Ist; Chains of Honor requires level 63', [poison(), d2data()], { base: '4-socket Dusk Shroud', sockets: 4, requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', 'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Shael + Io + Sol; Bulwark requires level 35', [nightmare(ms(14, 53)), poison(), d2data()], { base: '3-socket helm', runewordId: 'bulwark', sockets: 3 }),
    opt('budget', 'Cure', 'Cleansing aura with 3-socket helm runes for curse and poison relief.', 'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Shael + Io + Tal; Cure requires level 35', [poison(), d2data()], { base: '3-socket helm', sockets: 3 }),
    opt('budget', 'Temper', 'Fire absorb and resistances from a cheap 3-socket helm runeword.', 'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Shael + Io + Ral; Temper requires level 35', [poison(), d2data()], { base: '3-socket helm', sockets: 3 }),
    opt('budget', 'Undead Crown', 'Life leech and poison resistance on a Crown.', 'Crown 55 Str / level 0; Undead Crown requires level 29', [poison(), d2data()], { base: 'Crown', requiredStrength: 55 }),
    opt('budget', 'The Face of Horror', 'Strength, life and monster flee on a Mask.', 'Mask 23 Str / level 0; The Face of Horror requires level 20', [poison(), d2data()], { base: 'Mask', requiredStrength: 23 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, mana leech, resistances and life on a Death Mask.', 'Death Mask 55 Str / level 25; Tal Rasha\'s Horadric Crest requires level 66', [poison(), d2data()], { base: 'Death Mask', requiredStrength: 55 }),
    opt('mid', "Guillaume's Face", 'Crushing Blow, deadly strike and FHR for a damage mercenary.', 'Winged Helm 115 Str / level 25; Guillaume\'s Face requires level 34', [poison(), d2data()], { base: 'Winged Helm', requiredStrength: 115 }),
    opt('mid', 'Vampire Gaze', 'Life leech, mana leech and damage reduction on a Grim Helm.', 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', [poison(), d2data()], { base: 'Grim Helm', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and extra gold on a Grand Crown.', 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', [poison(), d2data()], { base: 'Grand Crown', requiredStrength: 103 }),
    opt('mid', 'Stealskull', 'Life and mana leech with magic find on a Casque.', 'Casque 59 Str / level 25; Stealskull requires level 35', [poison(), d2data()], { base: 'Casque', requiredStrength: 59 }),
    opt('mid', "Kira's Guardian", 'Cannot Be Frozen, resistances and FHR on a zero Strength Tiara.', 'Tiara 0 Str / level 52; Kira\'s Guardian requires level 77', [poison(), d2data()], { base: 'Tiara', requiredStrength: 0 }),
    opt('mid', 'Rockstopper', 'Damage reduction and resistances on a Sallet.', 'Sallet 43 Str / level 25; Rockstopper requires level 31', [poison(), d2data()], { base: 'Sallet', requiredStrength: 43 }),
    opt('best', "Andariel's Visage", 'Life leech, increased attack speed and +2 skills for the mercenary; socket it with a Ruby Jewel of Fervor for fire resistance and speed.', 'Demonhead 102 Str / level 55; Andariel\'s Visage requires level 83', [poison(), guide(ms(15, 24)), d2data()], { base: 'Demonhead', requiredStrength: 102 }),
  ]),
]
