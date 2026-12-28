import type {
  BuildEndgame,
  EndgameGearOption,
  EndgameGearSlot,
  FarmStop,
  GearSlot,
  GearTier,
  SourceRef,
} from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'
import { findRunewordById } from '../../runes/runewords'

const maxroll = () => src(SOURCE.maxrollZealot)
const maxrollLeveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.zealotGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: { base?: string; runewordId?: string; requirement?: string; sockets?: number },
): EndgameGearOption {
  const sockets = extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.requirement
    ? { requirement: extra.requirement }
    : extra?.base
      ? baseRequirement(extra.base, sockets)
      : { requirement: 'No single base is pinned; use the base you find.' }
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement: requirement.requirement,
    ...(requirement.requiredStrength !== undefined
      ? { requiredStrength: requirement.requiredStrength }
      : {}),
    ...(requirement.requiredDexterity !== undefined
      ? { requiredDexterity: requirement.requiredDexterity }
      : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Steel', 'Cheap IAS and Open Wounds weapon while Holy Fire carries damage.', [guide(670), normal(1843), maxrollLeveling()], { base: '2-socket Scimitar', runewordId: 'steel' }),
  opt('budget', 'Unbending Will', "Maxroll's Starter variant names Unbending Will as a low-budget weapon that works well.", [maxroll()], { base: 'sword', runewordId: 'unbending-will' }),
  opt('budget', "Upgraded Butcher's Pupil", "Maxroll's Starter variant calls an Upgraded Butcher's Pupil strong and relatively easy to acquire.", [maxroll()]),
  opt('mid', 'Honor', 'MrLlamaSC likes Honor as a mid-tier weapon entering Nightmare Act 1; Maxroll also lists Honor Naga.', [guide(681), nightmare(1065), maxroll()], { base: 'Naga or other melee weapon' }),
  opt('mid', 'Oath', 'Solid mid weapon; Maxroll lists Oath as a budget-to-endgame step and MrLlamaSC calls it fantastic when runes allow.', [maxroll(), nightmare(1205)], { base: 'elite sword, axe or mace', runewordId: 'oath' }),
  opt('mid', 'Crescent Moon', 'MrLlamaSC says if an Um drops, Crescent Moon is better than Duress on a Zealot who hits a lot because of the Static Field proc.', [nightmare(1159), hell(627)], { base: 'sword, axe or polearm' }),
  opt('mid', "Fleshrender or Nord's Tenderizer", 'MrLlamaSC likes Fleshrender for damage, Crushing Blow and Deadly Strike, and Nord\'s Tenderizer for raw damage.', [guide(701), guide(709)]),
  opt('best', 'Grief', 'Standard best in slot. MrLlamaSC calls Grief the best weapon in the game; Maxroll lists Grief Phase Blade first.', [guide(495), nightmare(821), hell(10728), maxroll()], { base: 'Phase Blade', runewordId: 'grief' }),
  opt('best', 'Last Wish', 'Safety option with Life Tap procs. MrLlamaSC lists it as a safer switch and Maxroll lists it under Ubers.', [guide(617), maxroll()], { base: 'Phase Blade' }),
  opt('best', 'Breath of the Dying', 'Maxroll lists ethereal Breath of the Dying Berserker Axe among the top weapon options.', [maxroll()], { base: 'Ethereal Berserker Axe', runewordId: 'breath-of-the-dying' }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", 'Cheap all-resist shield; MrLlamaSC puts it in a Paladin shield for extra resistances.', [guide(855), normal(6739), src(SOURCE.paladinLeveling, 447)], { base: '3-socket Paladin shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and cheap resists. MrLlamaSC aims for it in a 2-socket Paladin shield.', [guide(855), nightmare(1289), normal(9373), maxroll()], { base: '2-socket Paladin shield', runewordId: 'rhyme' }),
  opt('mid', 'Spirit', 'Skills, FCR, mana and resistances on a Paladin shield; Maxroll levels with it and MrLlamaSC mentions Spirit in Paladin shields.', [maxrollLeveling(), hell(93), normal(73), maxroll()], { base: '4-socket Paladin shield', runewordId: 'spirit' }),
  opt('mid', 'Sanctuary', 'MrLlamaSC shows a Sanctuary in a Paladin shield with 115 all resistances.', [guide(862)], { base: 'Paladin shield' }),
  opt('best', 'Herald of Zakarum', 'MrLlamaSC says Herald of Zakarum also works; Maxroll calls it the best shield for stacking resistances.', [guide(556), maxroll()], { base: 'Gilded Shield' }),
  opt('best', 'Exile', 'Life Tap, Freeze target and plus maximum resistances. MrLlamaSC calls Exile really nice; Maxroll lists it as a top shield option.', [guide(549), maxroll()], { base: 'Paladin shield' }),
  opt('best', 'Phoenix', 'Redemption aura for survivability and corpse control. MrLlamaSC lists it as a safer shield and Maxroll notes it for Nihlathak.', [guide(626), maxroll()], { base: 'Paladin shield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', 'Skills and cheap runes. MrLlamaSC makes Lore in Nightmare and Maxroll creates it after the Nightmare Countess.', [maxrollLeveling(), nightmare(3947)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Rockstopper or Crown of Thieves', 'MrLlamaSC lists Rockstopper and Crown of Thieves as solid low-cost helm options.', [guide(906), guide(916)]),
  opt('budget', "Tal Rasha's Horadric Crest", 'Life, life steal, resists and stats; MrLlamaSC lists it as a good option and Maxroll includes it.', [guide(911), maxroll()]),
  opt('mid', 'Bulwark', 'Cheap survivability helm runeword; Maxroll lists it in the helmet options.', [maxroll()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('mid', 'Temper', 'Budget fire-resist helm option from Maxroll leveling and endgame lists.', [maxrollLeveling(), maxroll()], { base: '3-socket helm', runewordId: 'temper' }),
  opt('best', "Guillaume's Face", 'Crushing Blow, Deadly Strike, Strength and FHR. Both MrLlamaSC and Maxroll use it as the standard best-in-slot helm.', [guide(486), guide(581), maxroll()]),
  opt('best', 'Crown of Ages or Veil of Steel', 'Maxroll lists Crown of Ages and Veil of Steel among the top helm options, with Crown of Ages used in Hardcore setups.', [maxroll()]),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'MrLlamaSC calls Stealth an amazing starting armor; great until Treachery or Duress.', [guide(744), normal(6311), maxrollLeveling()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'Budget resistances if Treachery runes are not ready. MrLlamaSC and Maxroll both list it.', [guide(1061), nightmare(1305), maxroll()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', 'Twitchthroe or Skin of the Vipermagi', 'MrLlamaSC likes Twitchthroe early and Skin of the Vipermagi for resists and plus skills.', [guide(749), guide(780)]),
  opt('budget', "Duriel's Shell or Spirit Shroud", 'Cannot Be Frozen options MrLlamaSC likes while leveling.', [guide(773), guide(776)]),
  opt('mid', 'Treachery', 'Fade, IAS and survivability. MrLlamaSC makes it from the Nightmare Forge and Maxroll still lists it in endgame options.', [guide(755), nightmare(9532), hell(73), maxroll()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', 'Affordable Crushing Blow, Open Wounds and resists. MrLlamaSC likes it and Maxroll lists it for player and mercenary.', [guide(753), maxroll()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('best', 'Fortitude', 'MrLlamaSC calls Fortitude best in slot for the Zealot because of the 300% enhanced damage; Maxroll lists it first among top armors.', [guide(570), maxroll()], { base: 'body armor', runewordId: 'fortitude' }),
  opt('best', 'Enigma', 'Teleport and strength; Maxroll lists Enigma first in its body armor options.', [maxroll()], { base: 'body armor', runewordId: 'enigma' }),
  opt('best', 'Chains of Honor', 'Skills, resists and damage to demons and undead; Maxroll lists it among top body armors and Hardcore options.', [maxroll()], { base: 'body armor', runewordId: 'chains-of-honor' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'Life, IAS and FHR; MrLlamaSC and Maxroll both list it as a strong budget glove.', [guide(933), maxrollLeveling(), maxroll()]),
  opt('budget', "Death's Hand", "Maxroll lists Death's Hand as a cheap glove option, especially with Death's Guard.", [maxroll()]),
  opt('mid', 'Blood Crafted Gloves', 'Crushing Blow and life; Maxroll lists Blood Crafted Gloves as a strong option.', [maxroll()]),
  opt('mid', 'Steelrend', 'Big damage and Crushing Blow; MrLlamaSC likes Steelrend as a top damage glove option.', [guide(454), guide(514), maxroll()]),
  opt('best', 'Laying of Hands', 'Big fire resistance, damage to demons and IAS. MrLlamaSC loves it and Maxroll lists it first.', [guide(448), guide(503), maxroll()]),
  opt('best', "Dracul's Grasp", 'Life Tap for Ubers and dangerous fights; Maxroll lists it as the glove for the Ubers setup.', [maxroll()]),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Goldwrap', 'IAS and magic find; MrLlamaSC and Maxroll list it as a cheap option.', [guide(844), maxroll()]),
  opt('budget', "Death's Guard or a big life belt", 'MrLlamaSC likes Death\'s Guard for Cannot Be Frozen with Death\'s Hand, or any big life belt early.', [guide(839), guide(849), maxroll()]),
  opt('mid', "String of Ears", 'Damage reduction, life leech and FHR; MrLlamaSC calls it great.', [guide(843), maxroll()]),
  opt('mid', "Nosferatu's Coil", 'IAS, life leech and strength; MrLlamaSC lists it and Maxroll includes it.', [guide(846), maxroll()]),
  opt('best', "Verdungo's Hearty Cord", 'FHR, vitality and damage reduction; MrLlamaSC uses it in his standard build and Maxroll lists it.', [guide(528), maxroll()]),
  opt('best', "Thundergod's Vigor", 'Lightning absorb and maximum lightning resistance for Souls; Maxroll recommends it for Hardcore and dangerous areas.', [maxroll()]),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Sander's Riprap or Hsarus' Iron Heel", 'Faster Run/Walk and attributes; Maxroll lists both as common shared-stash options and MrLlamaSC likes resist and FRW boots.', [maxrollLeveling(), guide(947)]),
  opt('budget', 'Goblin Toe', 'Crushing Blow on a budget; MrLlamaSC mentions Goblin Toe and Maxroll lists it.', [guide(958), maxroll()]),
  opt('mid', 'War Traveler', 'Damage, stats and magic find; Maxroll lists War Traveler among top boots.', [maxroll()]),
  opt('best', 'Gore Rider', 'Crushing Blow, Open Wounds, Deadly Strike and FRW. MrLlamaSC calls it best in slot boots and Maxroll lists it.', [guide(539), guide(563), maxroll()]),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'MrLlamaSC prioritizes life and resists on amulets early.', [guide(790), maxrollLeveling()]),
  opt('budget', "Mahim-Oak Curio or Saracen's Chance", 'Stats and resistances; MrLlamaSC lists both as nice budget amulets.', [guide(802), guide(808)]),
  opt('budget', 'Angelic Wings with Angelic Halo', 'MrLlamaSC calls the Angelic ring and amulet combination super budget attack rating.', [guide(820), maxroll()]),
  opt('mid', "Highlord's Wrath", 'IAS, Deadly Strike, plus skills and lightning resist. MrLlamaSC uses it in the standard build; Maxroll lists it first.', [guide(468), guide(588), maxroll()]),
  opt('best', "Mara's Kaleidoscope", 'Plus skills and all resistances; Maxroll lists it as a top amulet.', [maxroll()]),
  opt('best', 'Caster Crafted or Teleport Charge Amulet', 'Maxroll lists crafted caster amulets and a teleport charge amulet as endgame options.', [maxroll()]),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Angelic Halo', 'MrLlamaSC calls Angelic rings and amulet the go-to budget attack rating setup.', [guide(820), maxroll()]),
  opt('budget', 'Dwarf Star', 'Life and fire absorb; MrLlamaSC lists it as a good option.', [guide(814), maxroll()]),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, Dexterity, Attack Rating and cold absorb. MrLlamaSC calls it best in slot; Maxroll lists it first.', [guide(467), guide(520), maxroll()]),
  opt('mid', 'Dual leech rare ring', 'Life and mana leech; MrLlamaSC likes a dual leech ring on the Zealot.', [guide(472), guide(532)]),
  opt('best', 'Rare, Blood Crafted or Caster Crafted Ring', 'Maxroll lists rare, blood crafted and caster crafted rings for attack rating, leech, FCR, life and resists.', [maxroll()]),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'MrLlamaSC fills gaps with life, mana and resist charms; Maxroll lists life and resist small charms.', [guide(479), maxroll()]),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find; Maxroll lists it as a unique charm option.', [maxroll()]),
  opt('mid', 'Paladin Hellfire Torch and Annihilus', 'MrLlamaSC lists both as core charms for the Zealot.', [guide(364), guide(366), guide(368), maxroll()]),
  opt('best', 'Maximum damage and Attack Rating charms', 'MrLlamaSC prefers max damage and AR charms, with 3/20/20 small charms as the ideal.', [guide(371), guide(388), guide(398), maxroll()]),
  opt('best', 'Bone Break', 'Sunders physical immunity so Decrepify can take full effect; Maxroll lists it as a unique charm.', [maxroll()]),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Shop Ormus between level 20 and 23 and use it for Teleport charges until Enigma.', [maxrollLeveling(), normal(5374), normal(6239), maxroll()], { base: 'staff with Teleport charges' }),
  opt('mid', "Naj's Puzzler or Wizardspike", 'Maxroll lists Naj\'s Puzzler for Teleport charges and Wizardspike for Faster Cast Rate on swap.', [maxroll()]),
  opt('mid', 'Spirit offhand', 'Skills, FCR and resistances on the swap; Maxroll lists Spirit as the swap shield.', [maxroll()], { base: '4-socket Paladin shield', runewordId: 'spirit' }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap; Maxroll lists it first for the weapon swap.', [maxroll()], { base: 'sword, axe or mace', runewordId: 'call-to-arms' }),
])

const mercGear: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'MrLlamaSC uses Insight mainly for mercenary damage; Maxroll lists Insight as an early merc weapon and notes it works on Act 2 Might.', [guide(1014), nightmare(6825), maxroll()], { base: '4-socket polearm', runewordId: 'insight' }),
    opt('budget', 'Obedience', 'Massive damage for the mercenary; MrLlamaSC and Maxroll list it as a cheap option.', [guide(1023), nightmare(1207), maxroll()], { base: '5-socket polearm', runewordId: 'obedience' }),
    opt('mid', 'Lawbringer', 'Decrepify and Battle Cry make the Starter mercenary safe and break physical immunes. Maxroll prefers it in the Starter setup.', [maxroll(), nightmare(1185)], { base: 'sword' }),
    opt('best', "The Reaper's Toll", 'Decrepify procs for -50% enemy physical resistance; Maxroll Standard mercenary weapon and MrLlamaSC lists it too.', [maxroll(), guide(993)]),
    opt('best', 'Pride', 'Might aura for extra damage; MrLlamaSC lists Pride as a mercenary option.', [guide(999)], { base: 'polearm' }),
    opt('best', 'Breath of the Dying', 'MrLlamaSC lists Breath of the Dying as a mercenary weapon option.', [guide(991)], { base: 'Ethereal Berserker Axe', runewordId: 'breath-of-the-dying' }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap resistances; MrLlamaSC and Maxroll list it for the mercenary.', [guide(1061), maxroll()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Treachery', 'Fade, IAS and survivability; MrLlamaSC and Maxroll use it on the mercenary.', [guide(1050), maxroll()], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('mid', 'Duress', 'Crushing Blow and resists; Maxroll lists it as a mercenary armor option.', [maxroll()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('best', 'Fortitude', 'Maxroll calls Fortitude a top mercenary armor and MrLlamaSC puts Fortitude on his Act 2 mercenary.', [maxroll(), guide(1006)], { base: 'body armor', runewordId: 'fortitude' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Crown of Thieves', 'Life leech, life and fire resist; MrLlamaSC and Maxroll list it as a cheap helm.', [guide(1067), maxroll()]),
    opt('budget', 'Bulwark', 'Cheap survivability; Maxroll lists it in the early mercenary helmet options.', [maxroll()], { base: '3-socket helm', runewordId: 'bulwark' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, leech and resists; MrLlamaSC and Maxroll list it.', [guide(1067), maxroll()]),
    opt('mid', 'Rockstopper', 'Resists and damage reduction; Maxroll lists it as a mid mercenary helm.', [maxroll()]),
    opt('best', "Guillaume's Face", 'Crushing Blow and Deadly Strike for mercenary damage; Maxroll uses it in the Standard mercenary setup.', [maxroll()]),
    opt('best', "Vampire Gaze or Kira's Guardian", 'Life leech, damage reduction or resists; Maxroll lists both as endgame mercenary helm options.', [maxroll()]),
  ]),
]

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
): FarmStop {
  return {
    id,
    fromLevel: 75,
    toLevel: 99,
    name,
    difficulty,
    act,
    target,
    why,
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Maxroll marks the Hell Countess as starter-friendly for runes and the Key of Terror.', [maxroll()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and leveling.', 'Maxroll marks the Pit as a starter-friendly maximum area level farming stop.', [maxroll()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Maxroll marks Hell Andariel as a starter-friendly stop.', [maxroll()], true),
  farm('endgame-stony-tomb', 'Stony Tomb', 'hell', 2, 'All item types, maximum area level and leveling.', 'Maxroll marks Stony Tomb as a starter-friendly maximum area level stop.', [maxroll()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types, maximum area level and leveling.', 'Maxroll lists Ancient Tunnels as a maximum area level farming stop.', [maxroll()]),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Maxroll lists the Summoner for the Key of Hate.', [maxroll()]),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 'hell', 3, 'All item types, maximum area level and leveling.', 'Maxroll marks Arachnid Lair as a starter-friendly maximum area level stop.', [maxroll()], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Maxroll marks Lower Kurast as a starter-friendly rune and base stop.', [maxroll()], true),
  farm('endgame-ruined-temple', 'Ruined Temple', 'hell', 3, 'All item types.', 'Maxroll marks Ruined Temple as a starter-friendly stop for all item types.', [maxroll()], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Maxroll marks Travincal starter-friendly and recommends running it with 3 players or /Players3.', [maxroll()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques and sets.', 'Maxroll marks Hell Mephisto as a starter-friendly stop; MrLlamaSC calls Hell Mephisto nice farming.', [maxroll(), hell(11490)], true),
  farm('endgame-chaos-sanctuary', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and leveling.', 'Maxroll lists Chaos Sanctuary as a maximum area level stop and says jumping elite packs feels natural for the Zealer.', [maxroll()]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and leveling.', 'Maxroll lists Diablo for uniques, sets and leveling.', [maxroll()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Maxroll marks Eldritch as a starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Maxroll marks Shenk as a starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Maxroll marks Pindleskin as a starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and leveling.', 'Maxroll says physical damage has no immunity issue here, and Phoenix Redemption can clear corpses before Corpse Explosion.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and leveling.', 'Maxroll lists Worldstone Keep and Throne of Destruction as a maximum area level stop.', [maxroll()]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and leveling.', 'Maxroll lists Baal and the waves as a maximum area level stop.', [maxroll()]),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Maxroll leveling lists the Secret Cow Level at 75+ for runes, bases and charms; MrLlamaSC mentions farming the Nightmare Cow King as well.', [maxrollLeveling(), hell(6300)]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'You are a physical Zeal Paladin powered by Fanaticism. You hit fast, crush bosses with Smite and Crushing Blow, and farm almost anywhere once your gear is ready.',
  summarySources: [maxroll(), guide(1139), guide(1152)],
  skillPlan: {
    currentAt75:
      'At level 75 this plan has 20 Zeal, 20 Fanaticism, 20 Sacrifice, 10 Holy Shield, and one point in Smite, Charge, Cleansing, Vigor, Might, Blessed Aim, Concentration and Prayer.',
    finalTarget:
      'Max out Zeal, Fanaticism, Sacrifice and Holy Shield, with one point each in Smite, Charge, Cleansing and Vigor. Maxroll puts remaining points past level 80 into Defiance and/or Resist Lightning.',
    remaining:
      'The level pages assign only the four Normal quest skill points; the Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further points that go here. Put those 4 quest points and the next level-up points into Holy Shield to max it (10 points remain at level 75), then Defiance and/or Resist Lightning. MrLlamaSC 2021 dumps leftover points into Resist Lightning and Resist Fire for passive maximum resistance bonuses; Maxroll 2026 says Defiance and/or Resist Lightning past level 80.',
    differenceNote:
      "MrLlamaSC maxes Fanaticism first while leveling and lists Defiance, Resist Lightning and Resist Fire as leftover dumps; Maxroll's endgame order is Zeal, Fanaticism, Sacrifice, Holy Shield, with Defiance and/or Resist Lightning past 80. The leveling route follows MrLlamaSC for the Zealot-specific path and switches to Maxroll's endgame targets at 75. The four quest points assigned by level 75 are Normal only; the Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further points, unassigned on the level pages and covered in the remaining plan.",
    sources: [maxroll(), guide(72), guide(108), guide(253), guide(292)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: 'Enough for your gear. Extra Strength is optional.',
      note: 'MrLlamaSC says enough Strength for gear, then everything else into Vitality. Maxroll also notes extra Strength increases Zeal damage.',
      sources: [guide(306), maxroll()],
    },
    {
      stat: 'Dexterity',
      target: 'Enough for 75% chance to block with Holy Shield active.',
      note: 'Re-check the character screen with Holy Shield on after every shield swap. MrLlamaSC says three Vitality and two Dexterity per level keeps roughly maximum block while leveling.',
      sources: [guide(306), guide(315), maxroll()],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points.',
      note: 'MrLlamaSC puts everything else into Vitality; Maxroll says put all remaining points into Vitality after Strength and max block.',
      sources: [guide(306), maxroll()],
    },
    {
      stat: 'Energy',
      target: 'None planned.',
      note: 'Neither the Zealot guide nor Maxroll allocates Energy for this build.',
      sources: [guide(306), maxroll()],
    },
  ],
  gear: [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap],
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: "MrLlamaSC prefers the Act 2 Might mercenary over Holy Freeze because Might adds damage. Maxroll's Standard setup also uses Act 2 Might with The Reaper's Toll, Fortitude and Guillaume's Face.",
    differenceNote:
      "Maxroll's Starter variant prefers an Act 5 Frenzy mercenary with two 1-hand Lawbringers, or an Act 5 Bash mercenary with a 2-hand Lawbringer, for Decrepify and Battle Cry, and notes an Act 2 Might mercenary with Insight also works. MrLlamaSC 2021 lists Act 2 Might or Holy Freeze and prefers Might. Both sources agree on Act 2 Might The Reaper's Toll, Fortitude and Guillaume's Face for the standard setup.",
    sources: [guide(976), guide(1086), maxroll()],
    gear: mercGear,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '48% FCR on weapon swap for Enigma Teleport.',
      note: 'Maxroll aims for the 48% FCR breakpoint on weapon swap for the Standard Build and notes FCR only controls animation speed, not cooldowns.',
      sources: [maxroll()],
    },
    {
      name: 'Increased Attack Speed (IAS)',
      target: 'Weapon-base specific.',
      note: 'Maxroll says weapon bases have different IAS breakpoints and points to the d2planner to optimize for your weapon.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '48% FHR if possible.',
      note: 'Maxroll recommends aiming for the 48% FHR breakpoint.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No extra FBR needed.',
      note: 'Maxroll says Holy Shield already reduces the block animation to 2 frames through a hidden mechanic; MrLlamaSC also notes Holy Shield improves blocking frames.',
      sources: [maxroll(), guide(61)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Mercenary preference differs between sources',
      text: "MrLlamaSC 2021 prefers Act 2 Might over Holy Freeze for the damage aura. Maxroll 2026 agrees on Act 2 Might with The Reaper's Toll, Fortitude and Guillaume's Face for the Standard setup, but its Starter variant recommends Act 5 Lawbringers for Decrepify and Battle Cry and notes Act 2 Might with Insight also works.",
      sources: [guide(976), guide(1086), maxroll()],
    },
    {
      title: 'Leftover skills differ between 2021 and 2026',
      text: "MrLlamaSC dumps remaining points into Resist Lightning and Resist Fire for passive maximum resistance bonuses. Maxroll puts remaining points past level 80 into Defiance and/or Resist Lightning. This page follows Maxroll for the endgame target and notes the older option.",
      sources: [guide(108), maxroll()],
    },
    {
      title: 'Physical immunes and the mercenary',
      text: "Maxroll uses Decrepify from The Reaper's Toll or Lawbringers plus Bone Break to handle physical immunes and skip monsters that stay immune. MrLlamaSC's Hell playthrough uses the mercenary and physical damage tools through Hell.",
      sources: [maxroll(), hell(18520)],
    },
    {
      title: 'Ubers',
      text: "Maxroll says the Zeal Paladin is one of the best Uber builds, with a separate Ubers variant using Exile, Dracul's Grasp or a Life Tap wand for sustain, Fortitude or Chains of Honor, and Crushing Blow gear.",
      sources: [maxroll()],
    },
    {
      title: 'Hardcore survivability',
      text: "In Hardcore stack resistances beyond 75, aim for around 175 total in Hell, and add 85 extra resistance to negate Conviction and Lower Resist. Cap damage reduction with Crown of Ages, Enigma, Herald of Zakarum and Verdungo's Hearty Cord or String of Ears, or use Stormshield for 35% damage reduction. Equip Thundergod's Vigor for Burning Souls in Worldstone Keep and Throne of Destruction, and keep Cannot Be Frozen on your gear.",
      sources: [maxroll()],
    },
  ],
}
