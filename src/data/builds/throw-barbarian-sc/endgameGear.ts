import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const guide = (at: number) => src(SOURCE.guide, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const ubersPrep = (at: number) => src(SOURCE.ubersPrep, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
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
  let requirement = extra?.requirement
  let requiredStrength = extra?.requiredStrength
  let requiredDexterity = extra?.requiredDexterity
  if (!requirement) {
    if (extra?.unique) {
      const result = uniqueSetRequirement(extra.unique)
      requirement = result.requirement
      requiredStrength = result.requiredStrength
      requiredDexterity = result.requiredDexterity
    } else if (extra?.runewordId && extra.base) {
      const result = runewordRequirement(extra.base, extra.runewordId, sockets)
      requirement = result.requirement
      requiredStrength = result.requiredStrength
      requiredDexterity = result.requiredDexterity
    } else if (extra?.base) {
      const result = baseRequirement(extra.base, sockets)
      requirement = result.requirement
      requiredStrength = result.requiredStrength
      requiredDexterity = result.requiredDexterity
    } else {
      requirement = 'No Strength or Dexterity requirement.'
    }
  }
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement,
    ...(requiredStrength !== undefined ? { requiredStrength } : {}),
    ...(requiredDexterity !== undefined ? { requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'
const noReq = 'No Strength or Dexterity requirement.'

const rareThrowReq =
  'Base varies: Hurlbat 25 Str / 106 Dex level 25, Winged Axe 96 Str / 122 Dex level 60, Flying Axe 88 Str / 108 Dex level 42, War Dart 25 Str / 97 Dex level 25'

const weapon = slot('weapon', 'Main throwing weapon', [
  opt(
    'budget',
    'Imbued or gambled rare throwing weapon',
    'The build is weapon dependent and has no throwing runewords, so a rare or magic throwing weapon with enhanced damage, IAS and attack rating carries you.',
    [endgame(), hell1(10161), hell1(10296), d2data()],
    { requirement: rareThrowReq },
  ),
  opt(
    'budget',
    'Blood crafted throwing axe',
    'Craft on a Hurlbat or Winged Axe base for 1-4% life steal, +10-20 life and +35-60% enhanced damage.',
    [endgame(), hell1(1352), hell1(1373), hell1(10236), d2data()],
    {
      requirement:
        'Crafted item on Hurlbat 25 Str / 106 Dex level 25 or Winged Axe 96 Str / 122 Dex level 60',
    },
  ),
  opt(
    'budget',
    'Deathbit',
    '40% Deadly Strike, 130-180% enhanced damage, attack rating, life and mana steal, and replenish quantity make it a strong budget unique.',
    [endgame(), guide(799), guide(818), d2data()],
    { base: 'Battle Dart', requirement: 'Battle Dart 25 Str / 52 Dex / level 44' },
  ),
  opt(
    'budget',
    'The Scalper',
    '20% IAS, 33% Open Wounds, 150-200% enhanced damage, life steal and 4 mana per kill with replenish quantity.',
    [endgame(), guide(799), d2data()],
    { base: 'Francisca', requirement: 'Francisca 25 Str / 80 Dex / level 57' },
  ),
  opt(
    'mid',
    'Gimmershred',
    'Elemental damage kills physical immunes the rest of the kit cannot, with 30% IAS; its 60 stack is small, so keep it as a swap.',
    [endgame(), normal(2889), hell1(1430), d2data()],
    { base: 'Flying Axe', requirement: 'Flying Axe 88 Str / 108 Dex / level 70' },
  ),
  opt(
    'mid',
    "Demon's Arch",
    '30% IAS, life steal, fire and lightning damage and replenish quantity on a Balrog Spear.',
    [endgame(), guide(517), d2data()],
    { base: 'Balrog Spear', requirement: 'Balrog Spear 127 Str / 95 Dex / level 68' },
  ),
  opt(
    'mid',
    "Gargoyle's Bite",
    '9-15% life steal, poison damage and replenish quantity on a fast Winged Harpoon base.',
    [endgame(), d2data()],
    { base: 'Winged Harpoon', requirement: 'Winged Harpoon 76 Str / 145 Dex / level 70' },
  ),
  opt(
    'mid',
    'Wraith Flight',
    'The endgame guide lists it as a throwing weapon option; its ethereal-friendly Ghost Glaive base needs heavy Dexterity.',
    [endgame(), d2data()],
    { base: 'Ghost Glaive', requirement: 'Ghost Glaive 89 Str / 137 Dex / level 76' },
  ),
  opt(
    'best',
    'Ethereal Lacerator',
    '33% chance to cast level 3 Amplify Damage on striking, 30% IAS, 33% Open Wounds, Prevent Monster Heal and replenish quantity; ethereal is best because Throwing Mastery restocks crits.',
    [endgame(), guide(517), guide(533), guide(558), d2data()],
    { base: 'Winged Axe', requirement: 'Winged Axe 96 Str / 122 Dex / level 68' },
  ),
  opt(
    'best',
    'Ethereal Warshrike',
    '50% Deadly Strike, 50% Pierce, 30% IAS and replenish quantity; it adds the biggest pierce chunk and pairs with Lacerator.',
    [endgame(), guide(564), guide(585), d2data()],
    { base: 'Winged Knife', requirement: 'Winged Knife 45 Str / 142 Dex / level 75' },
  ),
])

const offhand = slot('offhand', 'Off-hand throwing weapon', [
  opt(
    'budget',
    'Second rare or crafted throwing weapon',
    'You dual-wield two throwing weapons, so a second rare or Blood crafted weapon with high enhanced damage and IAS works.',
    [endgame(), hell2(3201), hell2(3212), d2data()],
    { requirement: rareThrowReq },
  ),
  opt(
    'budget',
    'The Scalper (off-hand)',
    'Open Wounds, IAS and replenish quantity on a cheap unique.',
    [endgame(), guide(799), d2data()],
    { base: 'Francisca', requirement: 'Francisca 25 Str / 80 Dex / level 57' },
  ),
  opt(
    'mid',
    "Demon's Arch (off-hand)",
    'Life steal and elemental damage help sustain and cover physical immunes.',
    [endgame(), guide(517), d2data()],
    { base: 'Balrog Spear', requirement: 'Balrog Spear 127 Str / 95 Dex / level 68' },
  ),
  opt(
    'mid',
    "Gargoyle's Bite (off-hand)",
    'High life steal and replenish quantity make it a comfortable off-hand.',
    [endgame(), d2data()],
    { base: 'Winged Harpoon', requirement: 'Winged Harpoon 76 Str / 145 Dex / level 70' },
  ),
  opt(
    'best',
    'Ethereal Lacerator (off-hand)',
    'A second Lacerator doubles up Amplify Damage chances and keeps Open Wounds and Prevent Monster Heal live.',
    [endgame(), guide(517), guide(533), d2data()],
    { base: 'Winged Axe', requirement: 'Winged Axe 96 Str / 122 Dex / level 68' },
  ),
  opt(
    'best',
    'Ethereal Warshrike (off-hand)',
    'Pair Lacerator with Warshrike for Amplify Damage plus 50% pierce and 50% Deadly Strike.',
    [endgame(), guide(564), guide(585), d2data()],
    { base: 'Winged Knife', requirement: 'Winged Knife 45 Str / 142 Dex / level 75' },
  ),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, lightning resistance and 2 mana per kill on a cheap 2-socket helm.', [nightmare1(8353), hell2(3218)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Hearth', 'Cannot Be Frozen, cold resistance and cold absorb; your shield-free Cannot Be Frozen fix.', [nightmare1(3879), rotwHell(14896), endgame()], { base: '3-socket helm', runewordId: 'hearth' }),
  opt('budget', 'Wisdom', '33% Pierce, mana steal, attack rating, 5 mana per kill and Cannot Be Frozen in one helm.', [endgame(), nightmare1(985), d2data()], { base: '3-socket helm', runewordId: 'wisdom' }),
  opt('mid', 'Rockstopper', 'Resistances, damage reduction and FHR on a cheap unique Sallet.', [endgame(), guide(1008), d2data()], { unique: 'Rockstopper' }),
  opt('mid', 'Immortal King\'s Will', '+2 barbarian skills, two sockets and 25-40% magic find on an Avenger Guard.', [endgame(), d2data()], { requirement: 'Avenger Guard 65 Str / level 47' }),
  opt('mid', 'Coven', '+1 all skills, 20% FCR, 1-15% magic find and damage on a Destroyer Helm base.', [endgame(), d2data()], { base: 'Destroyer Helm', requirement: 'Destroyer Helm 151 Str / level 54; Coven requires level 51' }),
  opt('best', "Arreat's Face", '+2 barbarian skills, +2 combat skills, 20% attack rating, 30% FHR, life steal, +20 Strength and Dexterity and 30 all resistances.', [endgame(), guide(587), guide(596), d2data()], { base: 'Slayer Guard', requirement: 'Slayer Guard 118 Str / level 42' }),
  opt('best', "Guillaume's Face", '35% Crushing Blow, 15% Deadly Strike and 30% FHR for bosses and Ubers.', [endgame(), guide(710), d2data()], { requirement: 'Winged Helm 115 Str / level 34' }),
  opt('best', 'Crown of Ages', '+1 all skills, 10-15% damage reduction, 20-30 all resistances, 30% FHR and sockets.', [endgame(), d2data()], { unique: 'Crown of Ages' }),
  opt('best', 'Harlequin Crest', '+2 all skills, 50% magic find, damage reduction and life and mana per level.', [endgame(), d2data()], { unique: 'Harlequin Crest' }),
  opt('best', 'Artisan\'s Diadem of Speed', 'A rare or magic Diadem with three sockets for 15% IAS jewels when you need attack speed.', [endgame(), d2data()], { base: 'Diadem', requirement: 'Diadem 0 Str / 0 Dex / level 64' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FCR and FHR for two cheap runes while you level.', [normal(646), normal(2214), leveling()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Peace', '+2 Critical Strike, a level 15 Valkyrie, FHR and cold resistance; crits feed quantity replenish.', [nightmare1(7370), nightmare1(7462), endgame()], { base: '3-socket body armor', requirement: 'Base varies for 3 sockets: Breast Plate 30 Str, Ring Mail 36 Str, Light Plate 41 Str, Mage Plate 55 Str; Peace requires level 29' }),
  opt('budget', 'Myth', '+2 barbarian skills and life on a 3-socket body armor.', [rotwNightmare(833), d2data()], { base: '3-socket body armor', requirement: 'Base varies for 3 sockets: Breast Plate 30 Str, Ring Mail 36 Str, Light Plate 41 Str, Mage Plate 55 Str; Myth requires level 25' }),
  opt('mid', 'Smoke', 'All resistances on a cheap 2-socket armor if your resistances are short.', [endgame(), leveling()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Lionheart', '+15 Strength, +15 Dexterity, +20 Vitality, +50 life and 30 all resistances.', [guide(862), d2data()], { base: '3-socket body armor', requirement: 'Base varies for 3 sockets: Breast Plate 30 Str, Ring Mail 36 Str, Light Plate 41 Str, Mage Plate 55 Str; Lionheart requires level 41' }),
  opt('mid', 'Treachery', '45% IAS, Fade for resistances and damage reduction, and Venom on striking.', [rotwHell(14930), ubersPrep(12223), endgame()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Hustle', '65% faster run/walk, 40% IAS, Evade and 10 all resistances.', [endgame(), d2data()], { base: '3-socket body armor', runewordId: 'hustle' }),
  opt('mid', "Skin of the Vipermagi", '+1 all skills, 20-35 all resistances and FCR.', [rotwHell(14934), endgame()], { unique: 'Skin of the Vipermagi' }),
  opt('best', 'Fortitude', '300% enhanced damage, big life and 25-30 all resistances; the endgame armor target.', [guide(630), guide(635), endgame()], { base: '4-socket body armor', runewordId: 'fortitude' }),
  opt('best', 'Enigma', 'Teleport and Strength on a Mage Plate; use it with a 105% FCR swap for fast teleporting.', [endgame(), d2data()], { base: 'Mage Plate', runewordId: 'enigma' }),
  opt('best', 'Chains of Honor', '+2 all skills, 65 all resistances, 8% life steal and damage to demons and undead.', [endgame(), d2data()], { base: 'Dusk Shroud', runewordId: 'chains-of-honor' }),
  opt('best', "Skullder's Ire", '+1 all skills and magic find for the magic find setup.', [endgame(), d2data()], { unique: "Skullder's Ire" }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', '40 life, 10% IAS and 30% FHR for the whole leveling process.', [guide(1086), leveling()], { unique: 'Bloodfist' }),
  opt('budget', "Sigon's Gage", 'Gauntlets for the Sigon\'s two-piece with Sigon\'s Wrap for IAS and 10% life steal.', [hell2(3241), d2data()], { requirement: 'Gauntlets 60 Str / level 6' }),
  opt('budget', "Death's Hand", 'Paired with Death\'s Guard for 30% IAS, 15% all resistances and Cannot Be Frozen.', [guide(887), leveling(), d2data()], { requirement: 'Leather Gloves 0 Str / level 6' }),
  opt('budget', 'Blood crafted gloves', '5-10% crushing blow, 1-3% life steal and +10-20 life from Heavy Gloves.', [normal(8703), leveling()], { requirement: craftedReq }),
  opt('mid', 'Rare IAS gloves', 'Rare or Hit Power gloves with 20% IAS, life and resistances.', [endgame()], { requirement: noReq }),
  opt('best', 'Laying of Hands', '20% IAS, 350% damage to demons and 50% fire resistance; the endgame glove target.', [endgame(), guide(635), guide(641)], { unique: 'Laying of Hands' }),
  opt('best', "Immortal King's Forge", '+20 Strength and +20 Dexterity plus two sockets.', [endgame(), d2data()], { requirement: 'War Gauntlets 110 Str / level 30' }),
  opt('best', 'Magefist or Trang-Oul\'s Claws', 'FCR and mana or cold resistance on a cheap unique or set glove.', [endgame(), d2data()], { unique: ['Magefist', "Trang-Oul's Claws"] }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'A rare plated belt with life and lightning or fire resistance carries you through Hell.', [hell2(3218), hell2(3255), d2data()], { requirement: 'Plated Belt 60 Str / level 0' }),
  opt('budget', 'Goldwrap', '10% IAS and 30% magic find for cheap.', [guide(916), endgame()], { unique: 'Goldwrap' }),
  opt('budget', "String of Ears", '10-15% damage reduction and 6-8% life steal.', [guide(914), endgame()], { unique: 'String of Ears' }),
  opt('mid', "Nosferatu's Coil", '10% IAS, 5-7% life steal, slows target and +15 Strength.', [guide(916), endgame()], { requirement: 'Vampirefang Belt 50 Str / level 51' }),
  opt('mid', "Thundergod's Vigor", '+20 Strength and Vitality, 20 lightning absorb and +10 maximum lightning resistance.', [guide(722), endgame(), d2data()], { requirement: 'War Belt 110 Str / level 47' }),
  opt('mid', "Verdungo's Hearty Cord", '30-40 Vitality, 10-15% damage reduction and 10% FHR for a big life buffer.', [guide(646), endgame()], { unique: "Verdungo's Hearty Cord" }),
  opt('mid', "Gheed's Wager", 'High Strength troll belt option with life and magic find; only if you push Strength to 151.', [endgame(), d2data()], { requirement: 'Troll Belt 151 Str / level 71' }),
  opt('best', 'Razortail', '33% piercing attack plus 15 Dexterity and 10 maximum damage; the pierce belt for the 100% pierce target.', [endgame(), nightmare1(985), d2data()], { requirement: 'Sharkskin Belt 20 Str / level 32' }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20% FCR and maximum mana for the FCR swap.', [endgame()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped FRW and resistance boots', 'Elzix sells boots with 30-40% faster run/walk and fire or lightning resistance.', [rotwHell(14991), rotwHell(14996), d2data()], { requirement: 'Heavy Boots 18 Str / level 0' }),
  opt('budget', "Hsarus' Iron Heel", 'Cheap faster run/walk and resistances for early and mid game.', [guide(1145), leveling()], { unique: "Hsarus' Iron Heel" }),
  opt('budget', 'Goblin Toe', '25% Crushing Blow for bosses and Ubers.', [guide(1122), endgame(), d2data()], { requirement: 'Light Plated Boots 50 Str / level 22' }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance.', [endgame()], { unique: "Natalya's Soul" }),
  opt('mid', 'War Traveler', '30-50% magic find, +15-25 damage and 25% faster run/walk for magic find runs.', [endgame(), guide(1122)], { unique: 'War Traveler' }),
  opt('best', 'Gore Rider', '15% Deadly Strike, 15% Crushing Blow, 10% Open Wounds and 30% faster run/walk.', [guide(603), guide(607), endgame(), d2data()], { requirement: 'War Boots 125 Str / level 47' }),
  opt('best', "Aldur's Advance", 'High faster run/walk, life and fire resistance.', [endgame()], { unique: "Aldur's Advance" }),
  opt('best', "Immortal King's Pillar", 'Faster run/walk, life and attack rating on a War Boots base.', [endgame(), d2data()], { requirement: 'War Boots 125 Str / level 31' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare skills and resistance amulet', 'Barbarian skills, life and resistances on a rare amulet while you wait for a target piece.', [endgame(), hell2(3223)], { requirement: noReq }),
  opt('budget', 'The Mahim-Oak Curio', '+10 all stats, +10 all resistances and attack rating for cheap.', [guide(971), rotwHell(14922)], { requirement: 'level 25' }),
  opt('budget', "Saracen's Chance", 'All resistances, Strength, Dexterity and attack rating.', [guide(971), rotwHell(14922)], { requirement: 'level 47' }),
  opt('mid', "Atma's Scarab", '5% chance to cast level 2 Amplify Damage on striking, 20% attack rating and 75% poison resistance; your second Amplify Damage source.', [endgame(), guide(962), guide(965)], { requirement: 'level 60' }),
  opt('mid', "The Cat's Eye", '20% IAS, 30% faster run/walk, 25 Dexterity and 100 attack rating.', [endgame()], { requirement: 'level 50' }),
  opt('mid', "Seraph's Hymn", '+all skills and attack rating and damage against demons and undead.', [guide(969), endgame()], { requirement: 'level 65' }),
  opt('best', "Highlord's Wrath", '20% IAS, +1 all skills, Deadly Strike per level and 35 lightning resistance.', [endgame(), guide(596), guide(602)], { requirement: 'level 65' }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills, 20-30 all resistances and +5 all stats.', [endgame()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Metalgrid', 'Attack rating, resistances and an Iron Golem charge; a very late option.', [guide(965), endgame()], { requirement: 'level 81' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare attack rating ring', 'Big attack rating with life, resistances and Strength is the budget ring target.', [guide(976), guide(988), hell2(3260)], { requirement: noReq }),
  opt('budget', 'Angelic Halo and Angelic Wings (2-piece)', 'Massive attack rating, +10 Dexterity and big life from the two-piece set.', [guide(946), guide(961)], { requirement: 'level 12 for both pieces' }),
  opt('budget', 'Nagelring or Manald Heal', 'Magic find or mana on a cheap unique ring.', [hell2(3249), guide(987), endgame()], { requirement: 'Nagelring level 7; Manald Heal level 15' }),
  opt('mid', 'Dwarf Star', '40 life, 15% fire absorb and 12-15 magic damage reduction.', [guide(988), endgame()], { requirement: 'level 45' }),
  opt('mid', "Nature's Peace", 'Slain monsters rest in peace and physical damage reduction.', [endgame()], { requirement: 'level 69' }),
  opt('mid', 'Rare damage and attack rating ring', 'Minimum and maximum damage, attack rating, life and magic find on a rare ring.', [hell2(3260), hell2(3265)], { requirement: noReq }),
  opt('best', 'Raven Frost', 'Cannot Be Frozen, 150-250 attack rating and 15-20 Dexterity, but it adds cold damage that can shatter corpses.', [endgame(), guide(641), guide(646)], { unique: 'Raven Frost' }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills, life per level and 3-5% life steal.', [guide(653), guide(657), endgame()], { requirement: 'level 58' }),
  opt('best', 'Wisp', 'Lightning absorb and mana for Uber preparation.', [guide(731), guide(734)], { requirement: 'level 76' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Max damage, attack rating, life and resistance charms', 'Small and grand charms with maximum damage, attack rating, life or resistances fill your gaps.', [guide(663), guide(686), hell2(3265)], { requirement: noReq }),
  opt('mid', 'Warcries skiller grand charms', '+Warcries grand charms raise Battle Orders, Battle Command and Find Item.', [endgame(), leveling()], { requirement: noReq }),
  opt('mid', 'Resistance small charms with life', 'Shimmering, ruby, sapphire and amethyst small charms with life cover Hell resistance gaps.', [endgame(), hell2(3265)], { requirement: noReq }),
  opt('best', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [endgame(), d2data()], { unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch and Annihilus', 'Barbarian torch and Annihilus add skills, stats and resistances.', [endgame(), guide(407), guide(437)], { unique: ['Hellfire Torch', 'Annihilus'] }),
  opt('best', 'Bone Break', 'Physical sunder charm sets physical immune monsters to 95% physical resistance so Amplify Damage and Grim Ward work.', [endgame(), d2data()], { requirement: 'level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and skipping walls before Enigma; shop Ormus at level 19 to 23.', [leveling(), rotwNormal(2386), normal(6732)], { base: 'staff with Teleport charges' }),
  opt('budget', '2x Hustle Phase Blade', 'Double Swing procs level 1 Burst of Speed from the 5% chance to cast on striking for faster run/walk and attack speed.', [endgame(), d2data()], { base: 'Phase Blade', runewordId: 'hustle' }),
  opt('mid', 'Harmony bow', 'Level 10 Vigor aura for faster running between packs and to town.', [ubersPrep(10173), endgame()], { base: 'Ward Bow', requirement: 'Ward Bow 72 Str / 146 Dex / level 60; Harmony requires level 39' }),
  opt('mid', 'Naj\'s Puzzler', 'Teleport charges on a cheap set staff if you do not have Enigma yet.', [endgame(), d2data()], { requirement: 'level 78' }),
  opt('mid', 'Wizardspike', 'Cannot Be Frozen, big mana and all resistances as a defensive swap; a hardcore favorite.', [endgame(), d2data()], { unique: 'Wizardspike' }),
  opt('best', 'Enigma and Spirit Monarch', 'Teleport and Strength from Enigma plus +2 skills, FCR and mana from Spirit; a Monarch base needs 156 Strength and level 54.', [endgame(), d2data()], { base: 'Mage Plate', runewordId: 'enigma', requirement: 'Mage Plate 55 Str / level 25; Enigma requires level 65; Spirit Monarch 156 Str / level 54; Spirit requires level 25' }),
  opt('best', 'Heart of the Oak', '+3 all skills, 40% FCR and resistances on a Flail.', [endgame(), d2data()], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura and solid damage; a Bill base is cheap and easy to find.', [nightmare2(2044), hell2(3305), leveling()], { base: '4-socket Bill', runewordId: 'insight', requirement: 'Bill 95 Str / level 25; Insight requires level 27' }),
    opt('budget', 'Hustle', 'Level 1 Fanaticism aura for damage and attack speed; the starter mercenary weapon from the endgame guide.', [endgame(), d2data()], { base: 'Phase Blade', runewordId: 'hustle' }),
    opt('mid', 'Lawbringer', 'Chance to cast Decrepify and Sanctuary aura on a sword, hammer or scepter.', [nightmare2(8520), endgame()], { requirement: 'Flail 41 Str / 35 Dex / level 0; Lawbringer requires level 43' }),
    opt('mid', 'Obedience', 'Cheap high damage polearm with Crushing Blow and Enchant on the mercenary.', [guide(1330), endgame()], { base: '5-socket Thresher', runewordId: 'obedience' }),
    opt('best', 'Faith', 'Act 1 Fire Rogue with Fanaticism for attack speed, damage and attack rating; avoids cold damage that would shatter corpses for Find Item.', [endgame(), d2data()], { base: 'Ward Bow', requirement: 'Ward Bow 72 Str / 146 Dex / level 60; Faith requires level 65' }),
    opt('best', "The Reaper's Toll", 'Act 2 Might mercenary weapon with Decrepify; it overwrites Amplify Damage with Decrepify but still slows and raises damage taken.', [guide(1227), guide(1235), d2data()], { requirement: 'Thresher 152 Str / 118 Dex / level 75' }),
    opt('best', 'Pride', 'Higher raw mercenary damage on a polearm, but its Freezes Target can interfere with Find Item and its Blind can interfere with Amplify Damage procs.', [endgame(), guide(1201), d2data()], { requirement: 'Thresher 152 Str / 118 Dex / level 53; Pride requires level 67' }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap resistances for the mercenary.', [endgame(), leveling()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Duress', 'Crushing Blow, Open Wounds, resistances and FHR on a cheap armor.', [nightmare2(1243), hell2(3298), endgame()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', 'Treachery', 'Fade, 45% IAS and Venom for the mercenary.', [endgame(), ubersPrep(12223), rotwHell(14930)], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('best', 'Shaftstop', '30% damage reduction and big defense for the mercenary.', [endgame(), d2data()], { requirement: 'Mesh Armor 92 Str / level 38' }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances for the mercenary.', [endgame()], { base: '4-socket body armor', runewordId: 'fortitude' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '10-15% damage reduction, 4-6% life steal, 5% life and replenish life.', [nightmare1(3867), endgame()], { base: '3-socket helm', runewordId: 'bulwark' }),
    opt('budget', 'Cure', 'Poison resistance and Cleansing aura to clear curses on the mercenary and you.', [endgame(), d2data()], { base: '3-socket helm', runewordId: 'cure' }),
    opt('mid', "Rockstopper or Tal Rasha's Horadric Crest", 'Resistances, damage reduction and life steal on a cheap unique or set helm.', [endgame()], { unique: ['Rockstopper', "Tal Rasha's Horadric Crest"] }),
    opt('mid', "Vampire Gaze", 'Life and mana steal, damage reduction and cold damage on the mercenary.', [endgame(), d2data()], { requirement: 'Grim Helm 58 Str / level 41' }),
    opt('best', "Andariel's Visage", 'Life steal, IAS and +2 skills; socket a Ral rune to cover its fire resistance penalty.', [endgame(), d2data()], { unique: "Andariel's Visage" }),
  ]),
]
