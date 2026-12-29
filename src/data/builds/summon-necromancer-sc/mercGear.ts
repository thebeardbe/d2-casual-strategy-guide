import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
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

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura gives you and the mercenary steady mana on a cheap 4-socket polearm.', 'Scythe 41 Str / 41 Dex / level 0, Bill 95 Str / level 25 or Partizan 113 Str / 67 Dex / level 23; 4 sockets; Insight requires level 27', [leveling(), nightmare(hms(1, 47, 50)), summoner()], { base: '4-socket Scythe', runewordId: 'insight', sockets: 4, requiredStrength: 41, requiredDexterity: 41 }),
    opt('mid', 'Obedience', 'Cheap high damage for the mercenary when you no longer need Insight mana.', 'Thresher 152 Str / 118 Dex / level 53 or other 5-socket polearm; Obedience requires level 41', [summoner(), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5, requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', "The Reaper's Toll", 'Chance to cast Decrepify on striking slows bosses and breaks some physical immunes for your army.', 'Thresher 152 Str / 118 Dex / level 53; The Reaper\'s Toll requires level 75', [guide(972), guide(1002), d2data()], { base: 'Thresher', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Bonehew', 'High damage with sockets for extra damage or life leech on a cheap unique polearm.', 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64', [summoner(), d2data()], { base: 'Ogre Axe', requiredStrength: 195, requiredDexterity: 75 }),
    opt('mid', 'Tomb Reaver', 'Resistances, magic find and sockets on a fast Cryptic Axe for the mercenary.', 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84', [summoner(), d2data()], { base: 'Cryptic Axe', requiredStrength: 165, requiredDexterity: 103 }),
    opt('best', 'Infinity', 'Conviction breaks immunities and the mercenary kills what your army cannot; Maxroll endgame target.', 'Thresher 152 Str / 118 Dex / level 53; 4 sockets; Infinity requires level 63', [summoner(), guide(1002), d2data()], { base: '4-socket Thresher', runewordId: 'infinity', sockets: 4, requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Hustle', 'Level 1 Fanaticism for the whole army is the cheap current pick in the 2025 playthrough.', 'Any 3-socket weapon or body armor; Shael + Ko + Eld; Hustle requires level 39', [nightmare(hms(2, 13, 32)), hell(1107), hell(1109)], { base: '3-socket weapon', runewordId: 'hustle', sockets: 3 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Smoke requires level 37', [summoner(), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
    opt('budget', 'Lionheart', 'Stats, life and resistances on a cheap 3-socket armor.', 'Any 3-socket body armor; Hel + Lum + Fal; Lionheart requires level 41', [summoner(), d2data()], { base: '3-socket body armor', sockets: 3 }),
    opt('budget', 'Skin of the Flayed One', 'Life leech and high defense against undead on a cheap Demonhide Armor.', 'Demonhide Armor 50 Str / level 25; Skin of the Flayed One requires level 31', [summoner(), d2data()], { base: 'Demonhide Armor', requiredStrength: 50 }),
    opt('budget', 'Goldskin', 'All resistances and extra gold on a Full Plate Mail mercenary armor.', 'Full Plate Mail 80 Str; Goldskin requires level 28', [summoner(), d2data()], { base: 'Full Plate Mail', requiredStrength: 80 }),
    opt('budget', 'Rockfleece', 'Damage reduction and strength on a cheap Field Plate.', 'Field Plate 55 Str; Rockfleece requires level 28', [summoner(), d2data()], { base: 'Field Plate', requiredStrength: 55 }),
    opt('budget', 'Venom Ward', 'Poison resistance and poison length reduction on a cheap Breast Plate.', 'Breast Plate 30 Str; Venom Ward requires level 20', [summoner(), d2data()], { base: 'Breast Plate', requiredStrength: 30 }),
    opt('mid', 'Treachery', 'Fade, increased attack speed and survivability for the mercenary.', 'Breast Plate 30 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Treachery requires level 43', [nightmare(2075), summoner()], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
    opt('mid', 'Duress', 'Faster hit recovery, Crushing Blow and resistances on a cheap 3-socket armor.', 'Any 3-socket body armor; Shael + Um + Thul; Duress requires level 47', [summoner()], { base: '3-socket body armor', runewordId: 'duress', sockets: 3 }),
    opt('mid', 'Shaftstop', '30% damage reduction and life on a Mesh Armor.', 'Mesh Armor 92 Str / level 25; Shaftstop requires level 38', [summoner(), d2data()], { base: 'Mesh Armor', requiredStrength: 92 }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a Cuirass.', 'Cuirass 65 Str / level 25; Duriel\'s Shell requires level 41', [summoner(), d2data()], { base: 'Cuirass', requiredStrength: 65 }),
    opt('mid', 'Guardian Angel', 'Raises maximum resistances on a Templar Coat.', 'Templar Coat 118 Str / level 25; Guardian Angel requires level 45', [summoner(), d2data()], { base: 'Templar Coat', requiredStrength: 118 }),
    opt('mid', 'Wealth', 'Extra gold and magic find on a cheap 3-socket armor.', 'Any 3-socket body armor; Lem + Ko + Tir; Wealth requires level 43', [summoner(), d2data()], { base: '3-socket body armor', sockets: 3 }),
    opt('best', 'Fortitude', '300% enhanced damage, life and resistances; the default top-end mercenary armor.', 'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; Fortitude requires level 59', [guide(986), summoner(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requiredStrength: 77 }),
    opt('best', 'Bramble', 'Thorns aura option on a 4-socket armor when you want reflect damage.', 'Sacred Armor 232 Str / level 66 or 4-socket body armor; Ral + Ohm + Sur + Eth; Bramble requires level 61', [summoner(), d2data()], { base: '4-socket Sacred Armor', sockets: 4, requiredStrength: 232 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', 'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Bulwark requires level 35', [hell(939), hell(1090), d2data()], { base: '3-socket helm', runewordId: 'bulwark', sockets: 3 }),
    opt('budget', 'Cure, Ground or Temper', 'Cheap 3-socket D2R helm runewords for poison, lightning or fire absorb and resistances.', 'Cap 0 Str, Mask 23 Str, Crown 55 Str or Death Mask 55 Str; 3 sockets; Cure (Shael Io Tal), Ground (Shael Io Ort), Temper (Shael Io Ral) and Bulwark (Shael Io Sol) require level 35', [nightmare(hms(2, 19, 56)), leveling(), d2data()], { base: '3-socket helm', sockets: 3 }),
    opt('budget', 'Undead Crown', 'Life leech and poison resistance on a Crown.', 'Crown 55 Str; Undead Crown requires level 29', [summoner(), d2data()], { base: 'Crown', requiredStrength: 55 }),
    opt('budget', 'The Face of Horror', 'Strength, life and monster flee on a Mask.', 'Mask 23 Str; The Face of Horror requires level 20', [summoner(), d2data()], { base: 'Mask', requiredStrength: 23 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, mana leech, resistances and life on a Death Mask.', 'Death Mask 55 Str / level 25; Tal Rasha\'s Horadric Crest requires level 66', [summoner(), d2data()], { base: 'Death Mask', requiredStrength: 55 }),
    opt('mid', 'Vampire Gaze', 'Life leech, mana leech and damage reduction on a Grim Helm.', 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', [guide(1006), summoner(), d2data()], { base: 'Grim Helm', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire resistance and extra gold on a Grand Crown.', 'Grand Crown 103 Str / level 25; Crown of Thieves requires level 49', [summoner(), d2data()], { base: 'Grand Crown', requiredStrength: 103 }),
    opt('mid', 'Stealskull', 'Life and mana leech with magic find on a Casque.', 'Casque 59 Str / level 25; Stealskull requires level 35', [summoner(), d2data()], { base: 'Casque', requiredStrength: 59 }),
    opt('mid', 'Rockstopper', 'Damage reduction and resistances on a Sallet.', 'Sallet 43 Str / level 25; Rockstopper requires level 31', [summoner(), d2data()], { base: 'Sallet', requiredStrength: 43 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills for the mercenary; socket a Ral rune for fire resistance.', 'Demonhead 102 Str / level 55; Andariel\'s Visage requires level 83', [summoner(), guide(1017), d2data()], { base: 'Demonhead', requiredStrength: 102 }),
    opt('best', "Guillaume's Face", 'Crushing Blow, deadly strike and FHR for a damage mercenary.', 'Winged Helm 115 Str / level 25; Guillaume\'s Face requires level 34', [summoner(), d2data()], { base: 'Winged Helm', requiredStrength: 115 }),
    opt('best', "Kira's Guardian", 'Cannot Be Frozen, resistances and FHR on a zero Strength Tiara.', 'Tiara 0 Str / level 52; Kira\'s Guardian requires level 77', [summoner(), d2data()], { base: 'Tiara', requiredStrength: 0 }),
  ]),
]
