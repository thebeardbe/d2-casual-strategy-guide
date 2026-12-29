import type { EndgameGearOption, EndgameGearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const nm = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const d2runesA = () => src(SOURCE.d2runesHustleA)
const d2runesW = () => src(SOURCE.d2runesHustleW)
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

function slot(slotId: 'merc-weapon' | 'merc-armor' | 'merc-helm', label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura keeps your mana up while re-summoning the pack; the default Act 2 mercenary weapon.', 'Scythe 41 Str / 41 Dex / level 0, Battle Scythe 82/82 / level 25, Bill 95 Str / level 25, Partizan 113/67 / level 23 or Thresher 152/118 / level 53; 4 sockets; Insight requires level 27', [leveling(), summoner(), d2data()], { base: '4-socket Scythe', runewordId: 'insight', sockets: 4, requiredStrength: 41, requiredDexterity: 41 }),
    opt('mid', 'Obedience', 'Cheap high damage and Crushing Blow for the mercenary once Insight mana is not needed.', 'Thresher 152 Str / 118 Dex / level 53 or another 5-socket polearm; Hel + Ko + Thul + Eth + Fal; Obedience requires level 41', [summoner(), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5, requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Hustle', 'Level 1 Fanaticism on the mercenary is cheap, but it adds only about 6% to mages; the armor version is the better use.', 'Any 3-socket weapon; Shael + Ko + Eld; Hustle requires level 39', [d2runesW(), nm(ms(23, 18)), nm(ms(24, 4))], { base: '3-socket weapon', runewordId: 'hustle', sockets: 3 }),
    opt('best', 'Infinity', 'Conviction breaks elemental immunities and multiplies mage damage; the real endgame damage upgrade.', 'Thresher 152 Str / 118 Dex / level 53 or Giant Thresher 188 Strength / 140 Dexterity / level 66; 4 sockets; Infinity requires level 63', [summoner(), nm(ms(24, 58)), hell(hms(4, 27, 8)), d2data()], { base: '4-socket Thresher', runewordId: 'infinity', sockets: 4, requiredStrength: 152, requiredDexterity: 118 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '+50 all resistances for the mercenary on a cheap 2-socket armor.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str or Ring Mail 36 Str; 2 sockets; Smoke requires level 37', [summoner(), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
    opt('mid', 'Treachery', 'Fade gives resistances and damage reduction, and 45 increased attack speed keeps the mercenary swinging.', 'Breast Plate 30 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Treachery requires level 43', [summoner(), d2data()], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
    opt('mid', 'Hustle', '65 faster run/walk, 40 increased attack speed and +10 all resistances for the mercenary.', 'Breast Plate 30 Str, Light Plate 41 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Hustle requires level 39', [d2runesA(), d2data()], { base: '3-socket body armor', runewordId: 'hustle', sockets: 3 }),
    opt('best', 'Bramble', 'Thorns aura and poison damage from Maxroll\'s Summoner guide; Fortitude is the stronger general mercenary armor.', '4-socket body armor such as Dusk Shroud 77 Str / level 49 or Sacred Armor 232 Str / level 66; Ral + Ohm + Sur + Eth; Bramble requires level 61', [summoner(), d2data()], { base: '4-socket body armor', sockets: 4 }),
    opt('best', 'Fortitude', '300% enhanced damage, life and resistances; the default top-end mercenary armor.', 'Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; Fortitude requires level 59', [summoner(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'fortitude', sockets: 4, requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life steal, damage reduction and replenish life on a cheap 3-socket helm.', 'Cap 0 Str, Mask 23 Str, Crown 55 Str or Death Mask 55 Str / level 25; 3 sockets; Bulwark requires level 35', [nm(ms(47, 29)), d2data()], { base: '3-socket helm', runewordId: 'bulwark', sockets: 3 }),
    opt('budget', 'Cure', 'Cleansing aura strips poison and curses from you and the mercenary; he wanted one for the curse reduction.', 'Cap 0 Str, Mask 23 Str, Crown 55 Str or Death Mask 55 Str / level 25; 3 sockets; Cure requires level 35', [nm(ms(47, 29)), d2data()], { base: '3-socket helm', runewordId: 'cure', sockets: 3 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life leech, mana leech, resistances and life on a Death Mask.', 'Death Mask 55 Str / level 25; Tal Rasha\'s Horadric Crest requires level 66', [summoner(), d2data()], { base: 'Death Mask', requiredStrength: 55 }),
    opt('mid', "Guillaume's Face", 'Crushing Blow, deadly strike and faster hit recovery for a damage mercenary.', 'Winged Helm 115 Str / level 25; Guillaume\'s Face requires level 34', [summoner(), d2data()], { base: 'Winged Helm', requiredStrength: 115 }),
    opt('mid', 'Vampire Gaze', 'Life leech, mana leech and damage reduction on a Grim Helm.', 'Grim Helm 58 Str / level 25; Vampire Gaze requires level 41', [summoner(), d2data()], { base: 'Grim Helm', requiredStrength: 58 }),
    opt('best', "Andariel's Visage", 'Life leech, increased attack speed and +2 skills for the mercenary; socket a Ruby Jewel of Fervor for fire resistance and speed.', 'Demonhead 102 Str / level 55; Andariel\'s Visage requires level 83', [summoner(), d2data()], { base: 'Demonhead', requiredStrength: 102 }),
  ]),
]
