import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const maxroll = () => src(SOURCE.maxrollSummoner)
const planner = () => src(SOURCE.maxrollPlanner)
const hcPlanner = () => src(SOURCE.maxrollHcPlanner)
const icyMagic = () => src(SOURCE.icyMagic)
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
  const sockets =
    extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.unique
    ? uniqueSetRequirement(extra.unique)
    : extra?.requirement
      ? { requirement: extra.requirement }
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(extra.base, sockets)
          : { requirement: 'No Strength or Dexterity requirement.' }
  const requiredStrength = extra?.requiredStrength ?? requirement.requiredStrength
  const requiredDexterity = extra?.requiredDexterity ?? requirement.requiredDexterity
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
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
  opt('budget', 'Spirit', '+2 skills, FCR, FHR and mana in the cheapest sword base; Crystal Sword needs 43 Strength, Broad Sword 48.', [maxroll(), planner(), normal(ts(196, 39)), d2data()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4 }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances; a Flail needs 41 Strength and 35 Dexterity.', [maxroll(), planner(), icyMagic()], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
  opt('mid', 'Wizardspike', '+skills, resistances, mana and 50% FCR on a Bone Knife, but it needs 75 Dexterity.', [planner(), maxroll(), d2data()], { unique: 'Wizardspike' }),
  opt('mid', "Ondal's Wisdom", '+2 skills, 45% FCR and experience on an Elder Staff with 44 Strength and 37 Dexterity.', [maxroll(), d2data()], { base: 'Elder Staff', requirement: 'Elder Staff base: 44 Str / 37 Dex / level 55; unique requires level 66', requiredStrength: 44, requiredDexterity: 37 }),
  opt('best', "Mang Song's Lesson", 'The strongest skill-rank option on an Archon Staff, but rare and needs better gear around it.', [maxroll(), d2data()], { base: 'Archon Staff', requirement: 'Archon Staff base: 34 Str / level 66; unique requires level 82', requiredStrength: 34 }),
  opt('best', 'Obsession', '+4 skills, 65 FCR, 60 FHR and 70 all resistances; the easier-to-acquire best weapon and the Magic Find setup pick.', [maxroll(), planner(), d2data()], { base: 'Archon Staff', runewordId: 'obsession', sockets: 6, requirement: 'Archon Staff base: 34 Str / level 66; Obsession requires level 69', requiredStrength: 34 }),
])

const offhand = slot('offhand', 'Book or shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a 3-socket Kite Shield (47 Strength) or Large Shield (34 Strength).', [maxroll(), planner(), normal(ts(163, 20)), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and 25 magic find in a 2-socket Compendium with 20 Strength.', [planner(), hell(ts(15, 10)), hell(ts(53, 10)), d2data()], { base: '2-socket Compendium', runewordId: 'rhyme', sockets: 2, requirement: 'Compendium base: 20 Str / level 15; Rhyme requires level 29', requiredStrength: 20 }),
  opt('mid', 'Splendor', '+1 all skills, 10 FCR and resistances in a 2-socket Grimoire with 25 Strength.', [maxroll(), nightmare(ts(190, 59)), hell(ts(15, 42)), d2data()], { base: '2-socket Grimoire', sockets: 2, requirement: 'Grimoire base: 25 Str / level 18; Splendor requires level 37', requiredStrength: 25 }),
  opt('mid', 'Lidless Wall', '+1 skills, FCR and mana on a cheap Grim Shield unique.', [maxroll(), planner(), d2data()], { unique: 'Lidless Wall' }),
  opt('best', "Ars Dul'Mephistos", '30 FCR, 30 FHR, +2 Warlock skills and -enemy magic resistance on an Occult Tome; the Standard setup Book.', [planner(), maxroll(), d2data()], { base: 'Occult Tome', requirement: 'Occult Tome base: 82 Str / level 49; unique requires level 78', requiredStrength: 82 }),
  opt('best', "Ars Tor'Baalos", '+2 Demon skills, +3 Demonic Mastery, +4 Blood Boil, +3 Engorge, +3 Consume and 10% damage reduction; the alternative Demon Book.', [hcPlanner(), maxroll(), d2data()], { base: 'Blasphemous Compendium', requirement: 'Blasphemous Compendium base: 95 Str / level 60; unique requires level 73', requiredStrength: 95 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills and 30 lightning resistance in a 2-socket Skull Cap with 15 Strength.', [maxroll(), nightmare(ts(39, 47)), d2data()], { base: '2-socket Skull Cap', runewordId: 'lore', sockets: 2 }),
  opt('mid', 'Peasant Crown', 'Cheap +1 skills, energy and life regen on a War Hat.', [maxroll(), d2data()], { unique: 'Peasant Crown' }),
  opt('mid', 'Tarnhelm', 'Cheap +1 skills and magic find on a Skull Cap.', [planner(), d2data()], { unique: 'Tarnhelm' }),
  opt('mid', "Horazon's Countenance", 'Set helm option on a Demonhead; needs 102 Strength and level 62.', [maxroll(), d2data()], { base: 'Demonhead', requirement: 'Demonhead base: 102 Str / level 55; set item requires level 62', requiredStrength: 102 }),
  opt('best', 'Rare Diadem with skills and FCR', 'The planner rare Diadem: +2 Warlock skills, 20 FCR, 20 all resistances, 30 FRW, 40 life and sockets; no Strength requirement.', [planner(), maxroll(), d2data()], { base: 'Diadem', requirement: 'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes require level 64' }),
  opt('best', 'Harlequin Crest', '+2 skills, 50 magic find, life, mana and damage reduction; the Magic Find setup helm.', [planner(), maxroll(), d2data()], { unique: 'Harlequin Crest' }),
  opt('best', 'Crown of Ages', '30 all resistances and 15% damage reduction with sockets; a Hardcore swap that needs 174 Strength.', [maxroll(), d2data()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25 FRW, 25 FCR, 25 FHR and poison resistance for two cheap runes in a 2-socket body armor.', [maxroll(), normal(ts(14, 56)), d2data()], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 }),
  opt('mid', 'Authority', '+2 Warlock skills, 20 FHR and 30 fire resistance in a 3-socket Mage Plate with 55 Strength.', [maxroll(), nightmare(ts(119, 7)), src(SOURCE.authorityRuneword), d2data()], { base: 'Mage Plate', runewordId: 'authority', sockets: 3, requirement: 'Mage Plate base: 55 Str / level 25; Authority requires level 29', requiredStrength: 55 }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, FCR and resistances on a cheap Serpentskin Armor with 43 Strength.', [maxroll(), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find on a Russet Armor with 97 Strength.', [maxroll(), planner(), d2data()], { unique: "Skullder's Ire" }),
  opt('mid', "Que-Hegan's Wisdom", '+1 skills, FCR, mana per kill and damage reduction on a Mage Plate.', [maxroll(), d2data()], { base: 'Mage Plate', requirement: 'Mage Plate base: 55 Str / level 25; unique requires level 51', requiredStrength: 55 }),
  opt('mid', "Tal Rasha's Guardianship", 'Set body armor option on Lacquered Plate with 208 Strength and level 71.', [maxroll(), d2data()], { base: 'Lacquered Plate', requirement: 'Lacquered Plate base: 208 Str / level 62; set item requires level 71', requiredStrength: 208 }),
  opt('best', 'Enigma', 'Teleport replaces Blade Warp, with +2 all skills, Strength per level and magic find in a 55 Strength Mage Plate.', [planner(), maxroll(), d2data()], { base: 'Mage Plate', runewordId: 'enigma', sockets: 3, requirement: 'Mage Plate base: 55 Str / level 25; Enigma requires level 65', requiredStrength: 55 }),
  opt('best', 'Chains of Honor', '+2 skills, 65 all resistances, 8% life steal and 8% damage reduction in a 4-socket Archon Plate.', [maxroll(), d2data()], { base: 'Archon Plate', runewordId: 'chains-of-honor', sockets: 4, requirement: 'Archon Plate base: 103 Str / level 63; Chains of Honor requires level 63', requiredStrength: 103 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Magic or rare gloves with resistances and life', 'The Starter planner gloves are Heavy Gloves with fire resistance and magic find; Heavy Gloves have no Strength requirement.', [planner(), maxroll()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves base: no Strength or Dexterity requirement / level 0' }),
  opt('mid', 'Magefist', '20 FCR and mana on Light Gauntlets with 45 Strength.', [maxroll(), planner(), d2data()], { unique: 'Magefist' }),
  opt('best', "Trang-Oul's Claws", '20 FCR on Heavy Bracers; its +2 skill tab is not the Demon tab, so treat it as FCR only.', [maxroll(), planner(), d2data()], { unique: "Trang-Oul's Claws" }),
  opt('best', 'Chance Guards', '40 magic find and gold find on Chain Gloves for the Magic Find setup.', [planner(), maxroll(), d2data()], { unique: 'Chance Guards' }),
  opt('mid', "Horazon's Hold", '+30 life on Demonhide Gloves; the playthrough Hell gloves.', [hell(ts(0, 47)), d2data()], { base: 'Demonhide Gloves', requirement: 'Demonhide Gloves base: 20 Str / level 21; set item requires level 48', requiredStrength: 20 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Crafted caster belt', 'A crafted Sharkskin Belt adds 5 to 10 FCR, 10 FHR and resistances.', [planner(), maxroll(), d2data()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt base: 20 Str / level 25; crafted caster belt', requiredStrength: 20 }),
  opt('mid', 'Goldwrap', '10 IAS, 30 magic find and extra gold on a Heavy Belt with 45 Strength.', [maxroll(), planner(), d2data()], { unique: 'Goldwrap' }),
  opt('mid', "Gheed's Wager", '20 FRW, FCR and FHR plus 15 all resistances on a Troll Belt with 151 Strength.', [maxroll(), planner(), d2data()], { base: 'Troll Belt', requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20 FCR and maximum mana on a Spiderweb Sash with 50 Strength.', [planner(), maxroll(), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Rare or magic boots with FRW and resistances', 'The Starter planner uses Heavy Boots with FRW and cold resistance; Charsi imbue boots are the early base.', [planner(), normal(ts(63, 8)), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots base: 18 Str / level 0; rare or magic boots', requiredStrength: 18 }),
  opt('mid', 'Waterwalk', '20 FRW, 15 Dexterity, cold resistance and maximum fire resistance on Sharkskin Boots.', [maxroll(), d2data()], { unique: 'Waterwalk' }),
  opt('mid', 'Silkweave', '30 FRW and mana after each kill on Mesh Boots with 65 Strength.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots base: 65 Str / level 25; unique requires level 36', requiredStrength: 65 }),
  opt('mid', 'War Traveler', '25 FRW, 50 magic find and attributes on Battle Boots with 95 Strength.', [planner(), maxroll(), d2data()], { unique: 'War Traveler' }),
  opt('mid', "Aldur's Advance", '40 FRW, life and maximum fire resistance on Battle Boots.', [maxroll(), d2data()], { unique: "Aldur's Advance" }),
  opt('best', 'Wraithstep', '+1 Demon skills, 30 FRW, 20 FHR and +15 Dexterity on Mirrored Boots; needs 163 Strength.', [planner(), maxroll(), d2data()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; unique requires level 67', requiredStrength: 163 }),
  opt('best', "Horazon's Legacy", 'Strength, Dexterity, Cannot Be Frozen and magic damage reduction on Mirrored Boots.', [maxroll(), d2data()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; set item requires level 67', requiredStrength: 163 }),
  opt('best', 'Sandstorm Trek', '20 FHR, 20 FRW, Strength, Vitality and replenish life on Scarabshell Boots with 91 Strength.', [maxroll(), planner(), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; unique requires level 64', requiredStrength: 91 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', 'A cheap +1 skills amulet early on.', [planner(), maxroll(), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 15' }),
  opt('mid', 'Entropy Locket', '10 FCR, 40 lightning resistance and mana at level 54.', [planner(), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 54' }),
  opt('mid', 'Rare +2 Warlock skills amulet', 'A rare +2 Warlock skills amulet with resistances, life or FCR fills the slot until Mara\'s.', [maxroll(), planner()], { requirement: 'Rare amulet: no Strength or Dexterity requirement.' }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills, 30 all resistances and +5 all stats.', [planner(), maxroll(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Rare +3 Demon skills amulet', 'A rare or crafted +3 Demon skills amulet for maximum Demon ranks when resistances are already covered.', [planner(), maxroll()], { requirement: 'Rare or crafted amulet: no Strength or Dexterity requirement.' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare resistance or life ring', 'Resistance and life rings fill gaps while you level; keep cold, fire and lightning swaps.', [planner(), maxroll()], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('mid', 'Rare 10% FCR ring', '10 FCR rings with resistances help reach 75% and 125% Faster Cast Rate.', [planner(), maxroll()], { requirement: 'Rare ring: no Strength or Dexterity requirement.' }),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 skills and life on a cheap unique ring.', [maxroll(), d2data()], { unique: "Bul-Kathos' Wedding Band" }),
  opt('best', 'Stone of Jordan', '+1 skills and 25% maximum mana.', [planner(), maxroll(), d2data()], { unique: 'Stone of Jordan' }),
  opt('best', 'Rare 10% FCR, Strength and resistance ring', 'The planner rare ring: 10 FCR, 20 Strength, 11 all resistances and 10 magic find.', [planner(), maxroll()], { requirement: 'Rare ring: no Strength or Dexterity requirement.' }),
  opt('best', 'Sling', '10 FCR, slow and 20 magic find; a strong Magic Find variant ring.', [planner(), maxroll(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
  opt('best', 'Opalvein', 'Elemental damage, resistances and mana and life after each kill.', [planner(), maxroll(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Shimmering and life small charms fill resistance and life gaps before Hell.', [maxroll(), planner()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('mid', 'Demon skiller Grand Charms', 'Demon skiller Grand Charms with life boost Goatman, Demonic Mastery, Bind Demon and every Demon skill.', [planner(), maxroll()], { requirement: 'Charm: +Demon skiller grand charms have no Strength or Dexterity requirement.' }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [planner(), maxroll(), d2data()], { unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch', 'A Warlock Hellfire Torch adds +3 Warlock skills, +20 all stats and 20 all resistances.', [planner(), maxroll(), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 all skills, +20 all stats, 20 all resistances and experience.', [planner(), maxroll(), d2data()], { unique: 'Annihilus' }),
  opt('best', 'Crafted Bone Break (physical sunder)', 'Sunders Physical Immunity so your demons can finish physical immunes; the charm is level 75.', [maxroll(), planner(), d2data()], { requirement: 'Charm: no Strength or Dexterity requirement; physical sunder charm requires level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges before Enigma for walls, danger and skipping content; repair with an Ort rune and chipped gem.', [normal(ts(95, 49)), maxroll(), d2data()], { base: 'staff with Teleport charges' }),
  opt('mid', 'Call to Arms', 'Battle Orders and Battle Command on swap for more life, mana and skills for you and your demons.', [planner(), maxroll(), d2data()], { base: 'Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Call to Arms plus Spirit Monarch', 'Call to Arms paired with a Spirit Monarch swap shield for +2 skills, FCR and resistances; Monarch needs 156 Strength.', [planner(), maxroll(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4 }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation supplies mana and the polearm gives the mercenary damage; Partizan needs 113 Strength and 67 Dexterity at level 23.', [planner(), maxroll(), nightmare(ts(107, 33)), d2data()], { base: 'Partizan', requirement: 'Partizan base: 113 Str / 67 Dex / level 23; Insight requires level 27', requiredStrength: 113, requiredDexterity: 67 }),
  opt('mid', 'Insight (elite polearm)', 'An ethereal Giant Thresher or Cryptic Axe Insight gives much more damage while keeping Meditation.', [planner(), maxroll(), d2data()], { base: 'Cryptic Axe', requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Insight requires level 27', requiredStrength: 165, requiredDexterity: 103 }),
  opt('mid', "The Reaper's Toll", 'Decrepify slows and breaks physical resistance; Thresher needs 152 Strength and 118 Dexterity.', [maxroll(), d2data()], { base: 'Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; unique requires level 75', requiredStrength: 152, requiredDexterity: 118 }),
  opt('best', 'Infinity', 'Conviction lowers enemy Defense so your demons hit more often, plus Crushing Blow; Giant Thresher needs 188 Strength and 140 Dexterity at level 66.', [planner(), maxroll(), d2data()], { base: 'Giant Thresher', runewordId: 'infinity', sockets: 4, requirement: 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63', requiredStrength: 188, requiredDexterity: 140 }),
  opt('best', 'Pride', 'Concentration aura is the popular alternative, but the mercenary struggles to survive without a strong leeching weapon.', [planner(), maxroll(), d2data()], { base: 'Cryptic Axe', requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Pride requires level 67', requiredStrength: 165, requiredDexterity: 103 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Nef + Lum give +50 all resistances, the cheapest resistance fix for the mercenary.', [maxroll(), planner(), d2data()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('mid', 'Treachery', 'Fade resistances and 45 IAS on the mercenary; Mage Plate needs 55 Strength and level 25.', [planner(), maxroll(), d2data()], { base: 'Mage Plate', runewordId: 'treachery', sockets: 3, requirement: 'Mage Plate base: 55 Str / level 25; Treachery requires level 43', requiredStrength: 55 }),
  opt('best', 'Fortitude', '300% enhanced damage and resistances on an ethereal Archon Plate; the base needs 103 Strength and level 63.', [planner(), maxroll(), d2data()], { base: 'Archon Plate', runewordId: 'fortitude', sockets: 4, requirement: 'Archon Plate base: 103 Str / level 63; Fortitude requires level 59', requiredStrength: 103 }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Life steal, damage reduction, defense and replenish life in a 3-socket Crown with 55 Strength.', [planner(), maxroll(), nightmare(ts(121, 47)), d2data()], { base: '3-socket Crown', runewordId: 'bulwark', sockets: 3 }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Resistances, life steal, mana and life on a Death Mask with 55 Strength.', [maxroll(), planner(), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech, damage reduction and cold damage on a Grim Helm with 58 Strength.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; unique requires level 41', requiredStrength: 58 }),
  opt('best', "Andariel's Visage", 'Life steal, 20 IAS and +2 skills for the mercenary; socket it with a Ral rune for fire resistance.', [planner(), maxroll(), d2data()], { unique: "Andariel's Visage" }),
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
