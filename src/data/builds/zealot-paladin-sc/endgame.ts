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
  opt('budget', 'Steel', 'Cheap IAS and Open Wounds while Holy Fire carries your damage.', [guide(670), normal(1843), maxrollLeveling()], { base: '2-socket Scimitar', runewordId: 'steel' }),
  opt('budget', 'Unbending Will', 'Starter pick for a low-budget weapon that works well.', [maxroll()], { base: 'sword', runewordId: 'unbending-will' }),
  opt('budget', "Upgraded Butcher's Pupil", 'Starter pick that is strong and relatively easy to get.', [maxroll()]),
  opt('mid', 'Honor', 'Solid mid-tier weapon for entering Nightmare Act 1.', [guide(681), nightmare(1065), maxroll()], { base: 'Naga or other melee weapon' }),
  opt('mid', 'Oath', 'Solid mid weapon and a strong step toward endgame.', [maxroll(), nightmare(1205)], { base: 'elite sword, axe or mace', runewordId: 'oath' }),
  opt('mid', 'Crescent Moon', 'If an Um drops, its Static Field proc beats Duress for a fast-hitting Zealot.', [nightmare(1159), hell(627)], { base: 'sword, axe or polearm' }),
  opt('mid', "Fleshrender or Nord's Tenderizer", "Fleshrender brings damage, Crushing Blow and Deadly Strike; Nord's Tenderizer brings raw damage.", [guide(701), guide(709)]),
  opt('best', 'Grief', 'Best in slot weapon and the endgame target.', [guide(495), nightmare(821), hell(10728), maxroll()], { base: 'Phase Blade', runewordId: 'grief' }),
  opt('best', 'Last Wish', 'Safer pick with Life Tap procs, also listed for Ubers.', [guide(617), maxroll()], { base: 'Phase Blade' }),
  opt('best', 'Breath of the Dying', 'Ethereal Berserker Axe option with top-end damage.', [maxroll()], { base: 'Ethereal Berserker Axe', runewordId: 'breath-of-the-dying' }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", 'Cheap all-resist shield, best in a Paladin shield for extra resistances.', [guide(855), normal(6739), src(SOURCE.paladinLeveling, 447)], { base: '3-socket Paladin shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and cheap resistances in a 2-socket Paladin shield.', [guide(855), nightmare(1289), normal(9373), maxroll()], { base: '2-socket Paladin shield', runewordId: 'rhyme' }),
  opt('mid', 'Spirit', 'Skills, FCR, mana and resistances on a Paladin shield.', [maxrollLeveling(), hell(93), normal(73), maxroll()], { base: '4-socket Paladin shield', runewordId: 'spirit' }),
  opt('mid', 'Sanctuary', 'Shown in a Paladin shield with 115 all resistances.', [guide(862)], { base: 'Paladin shield' }),
  opt('best', 'Herald of Zakarum', 'Best shield for stacking resistances.', [guide(556), maxroll()], { base: 'Gilded Shield' }),
  opt('best', 'Exile', 'Life Tap, Freeze target and boosted maximum resistances.', [guide(549), maxroll()], { base: 'Paladin shield' }),
  opt('best', 'Phoenix', 'Redemption aura for survivability and corpse control, useful at Nihlathak.', [guide(626), maxroll()], { base: 'Paladin shield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', 'Cheap skills on a 2-socket helm.', [maxrollLeveling(), nightmare(3947)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Rockstopper or Crown of Thieves', 'Solid low-cost helm options.', [guide(906), guide(916)]),
  opt('budget', "Tal Rasha's Horadric Crest", 'Life, life steal, resists and stats.', [guide(911), maxroll()]),
  opt('mid', 'Bulwark', 'Cheap survivability helm runeword.', [maxroll()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('mid', 'Temper', 'Budget fire-resist helm option.', [maxrollLeveling(), maxroll()], { base: '3-socket helm', runewordId: 'temper' }),
  opt('best', "Guillaume's Face", 'Crushing Blow, Deadly Strike, Strength and FHR; the standard best-in-slot helm.', [guide(486), guide(581), maxroll()]),
  opt('best', 'Crown of Ages or Veil of Steel', 'Top helm options; Crown of Ages also shows up in Hardcore setups.', [maxroll()]),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Great starting armor until Treachery or Duress.', [guide(744), normal(6311), maxrollLeveling()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'Budget resistances when Treachery runes are not ready.', [guide(1061), nightmare(1305), maxroll()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', 'Twitchthroe or Skin of the Vipermagi', 'Twitchthroe is good early; Skin of the Vipermagi adds resists and skills.', [guide(749), guide(780)]),
  opt('budget', "Duriel's Shell or Spirit Shroud", 'Easy Cannot Be Frozen options while leveling.', [guide(773), guide(776)]),
  opt('mid', 'Treachery', 'Fade, IAS and survivability; still a solid endgame option.', [guide(755), nightmare(9532), hell(73), maxroll()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', 'Affordable Crushing Blow, Open Wounds and resists for you or your mercenary.', [guide(753), maxroll()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('best', 'Fortitude', 'Best in slot for the 300% enhanced damage.', [guide(570), maxroll()], { base: 'body armor', runewordId: 'fortitude' }),
  opt('best', 'Enigma', 'Teleport and Strength, and a top armor option.', [maxroll()], { base: 'body armor', runewordId: 'enigma' }),
  opt('best', 'Chains of Honor', 'Skills, resists, and damage to demons and undead; a Hardcore favorite.', [maxroll()], { base: 'body armor', runewordId: 'chains-of-honor' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'Life, IAS and FHR on a budget.', [guide(933), maxrollLeveling(), maxroll()]),
  opt('budget', "Death's Hand", "Cheap glove option, especially with Death's Guard.", [maxroll()]),
  opt('mid', 'Blood Crafted Gloves', 'Crushing Blow and life on a strong crafted option.', [maxroll()]),
  opt('mid', 'Steelrend', 'Big damage and Crushing Blow.', [guide(454), guide(514), maxroll()]),
  opt('best', 'Laying of Hands', 'Fire resistance, damage to demons and IAS.', [guide(448), guide(503), maxroll()]),
  opt('best', "Dracul's Grasp", 'Life Tap for Ubers and dangerous fights.', [maxroll()]),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Goldwrap', 'Cheap IAS and magic find.', [guide(844), maxroll()]),
  opt('budget', "Death's Guard or a big life belt", "Death's Guard gives Cannot Be Frozen with Death's Hand; otherwise use any big life belt.", [guide(839), guide(849), maxroll()]),
  opt('mid', "String of Ears", 'Damage reduction, life leech and FHR.', [guide(843), maxroll()]),
  opt('mid', "Nosferatu's Coil", 'IAS, life leech and Strength.', [guide(846), maxroll()]),
  opt('best', "Verdungo's Hearty Cord", 'FHR, vitality and damage reduction.', [guide(528), maxroll()]),
  opt('best', "Thundergod's Vigor", 'Lightning absorb and max lightning resistance for Souls.', [maxroll()]),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Sander's Riprap or Hsarus' Iron Heel", 'Faster Run/Walk and attributes on common stash finds.', [maxrollLeveling(), guide(947)]),
  opt('budget', 'Goblin Toe', 'Budget Crushing Blow.', [guide(958), maxroll()]),
  opt('mid', 'War Traveler', 'Damage, stats and magic find.', [maxroll()]),
  opt('best', 'Gore Rider', 'Crushing Blow, Open Wounds, Deadly Strike and FRW; best-in-slot boots.', [guide(539), guide(563), maxroll()]),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Early life and resists on a rare amulet.', [guide(790), maxrollLeveling()]),
  opt('budget', "Mahim-Oak Curio or Saracen's Chance", 'Nice budget stats and resistances.', [guide(802), guide(808)]),
  opt('budget', 'Angelic Wings with Angelic Halo', 'Super cheap Attack Rating combo with the Angelic ring.', [guide(820), maxroll()]),
  opt('mid', "Highlord's Wrath", 'IAS, Deadly Strike, plus skills and lightning resistance; standard build pick.', [guide(468), guide(588), maxroll()]),
  opt('best', "Mara's Kaleidoscope", 'Top amulet for plus skills and all resistances.', [maxroll()]),
  opt('best', 'Caster Crafted or Teleport Charge Amulet', 'Crafted caster amulets or a teleport charge amulet for endgame.', [maxroll()]),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Angelic Halo', 'Go-to budget Attack Rating ring with the Angelic amulet.', [guide(820), maxroll()]),
  opt('budget', 'Dwarf Star', 'Life and fire absorb.', [guide(814), maxroll()]),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen, Dexterity, Attack Rating and cold absorb; best in slot.', [guide(467), guide(520), maxroll()]),
  opt('mid', 'Dual leech rare ring', 'Life and mana leech in one ring.', [guide(472), guide(532)]),
  opt('best', 'Rare, Blood Crafted or Caster Crafted Ring', 'Endgame rings for Attack Rating, leech, FCR, life and resists.', [maxroll()]),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Fill gaps with life, mana and resist charms.', [guide(479), maxroll()]),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find.', [maxroll()]),
  opt('mid', 'Paladin Hellfire Torch and Annihilus', 'Core charms for the Zealot.', [guide(364), guide(366), guide(368), maxroll()]),
  opt('best', 'Maximum damage and Attack Rating charms', 'Max damage and AR charms are ideal, with 3/20/20 small charms as the dream.', [guide(371), guide(388), guide(398), maxroll()]),
  opt('best', 'Bone Break', 'Sunders physical immunity so Decrepify can take full effect.', [maxroll()]),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Shop Ormus between level 20 and 23 for Teleport charges until Enigma.', [maxrollLeveling(), normal(5374), normal(6239), maxroll()], { base: 'staff with Teleport charges' }),
  opt('mid', "Naj's Puzzler or Wizardspike", "Naj's Puzzler for Teleport charges; Wizardspike for Faster Cast Rate on swap.", [maxroll()]),
  opt('mid', 'Spirit offhand', 'Skills, FCR and resistances on the swap shield.', [maxroll()], { base: '4-socket Paladin shield', runewordId: 'spirit' }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap.', [maxroll()], { base: 'sword, axe or mace', runewordId: 'call-to-arms' }),
])

const mercGear: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Mainly for mercenary damage; also works on an Act 2 Might mercenary.', [guide(1014), nightmare(6825), maxroll()], { base: '4-socket polearm', runewordId: 'insight' }),
    opt('budget', 'Obedience', 'Cheap massive damage for the mercenary.', [guide(1023), nightmare(1207), maxroll()], { base: '5-socket polearm', runewordId: 'obedience' }),
    opt('mid', 'Lawbringer', 'Decrepify and Battle Cry make the Starter mercenary safe and break physical immunes.', [maxroll(), nightmare(1185)], { base: 'sword' }),
    opt('best', "The Reaper's Toll", 'Decrepify procs for -50% enemy physical resistance; the Standard merc weapon.', [maxroll(), guide(993)]),
    opt('best', 'Pride', 'Might aura for extra damage.', [guide(999)], { base: 'polearm' }),
    opt('best', 'Breath of the Dying', 'Ethereal Berserker Axe option for mercenary damage.', [guide(991)], { base: 'Ethereal Berserker Axe', runewordId: 'breath-of-the-dying' }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap resistances for the mercenary.', [guide(1061), maxroll()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Treachery', 'Fade, IAS and survivability for the mercenary.', [guide(1050), maxroll()], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('mid', 'Duress', 'Crushing Blow and resists for the mercenary.', [maxroll()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('best', 'Fortitude', 'Top mercenary armor option.', [maxroll(), guide(1006)], { base: 'body armor', runewordId: 'fortitude' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Crown of Thieves', 'Life leech, life and fire resist on a cheap helm.', [guide(1067), maxroll()]),
    opt('budget', 'Bulwark', 'Cheap survivability.', [maxroll()], { base: '3-socket helm', runewordId: 'bulwark' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, leech and resists.', [guide(1067), maxroll()]),
    opt('mid', 'Rockstopper', 'Resists and damage reduction.', [maxroll()]),
    opt('best', "Guillaume's Face", 'Crushing Blow and Deadly Strike for mercenary damage.', [maxroll()]),
    opt('best', "Vampire Gaze or Kira's Guardian", 'Life leech, damage reduction or resists for the mercenary.', [maxroll()]),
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
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop and Key of Terror target.', [maxroll()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and leveling.', 'Starter-friendly max area level stop.', [maxroll()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Starter-friendly Hell boss stop.', [maxroll()], true),
  farm('endgame-stony-tomb', 'Stony Tomb', 'hell', 2, 'All item types, maximum area level and leveling.', 'Starter-friendly max area level stop.', [maxroll()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 'hell', 2, 'All item types, maximum area level and leveling.', 'Max area level stop.', [maxroll()]),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Key target.', [maxroll()]),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 'hell', 3, 'All item types, maximum area level and leveling.', 'Starter-friendly max area level stop.', [maxroll()], true),
  farm('endgame-lower-kurast', 'Lower Kurast', 'hell', 3, 'Runes, runeword bases, charms, gems, jewels and jewelry.', 'Starter-friendly rune and base stop.', [maxroll()], true),
  farm('endgame-ruined-temple', 'Ruined Temple', 'hell', 3, 'All item types.', 'Starter-friendly stop for all item types.', [maxroll()], true),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, jewels, gems and gold.', 'Run with 3 players or /Players3 for better drops.', [maxroll()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques and sets.', 'Starter-friendly Hell boss stop.', [maxroll(), hell(11490)], true),
  farm('endgame-chaos-sanctuary', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and leveling.', 'Max area level stop, and jumping elite packs suits the Zealer.', [maxroll()]),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and leveling.', 'Boss kill for uniques, sets and experience.', [maxroll()]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and leveling.', 'Physical damage has no immunity issue here, and Phoenix can clear corpses before Corpse Explosion.', [maxroll()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and leveling.', 'Max area level stop for items and leveling.', [maxroll()]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and leveling.', 'Max area level stop for uniques, sets and leveling.', [maxroll()]),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Good at 75+ for runes, bases and charms; the Nightmare Cow King is also worth farming.', [maxrollLeveling(), hell(6300)]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A physical Zeal Paladin powered by Fanaticism. You hit fast, crush bosses with Smite and Crushing Blow, and farm almost anywhere once geared.',
  summarySources: [maxroll(), guide(1139), guide(1152)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Zeal, 20 Fanaticism, 20 Sacrifice, 10 Holy Shield and one point in Smite, Charge, Cleansing, Vigor, Might, Blessed Aim, Concentration and Prayer.',
    finalTarget:
      'Max Zeal, Fanaticism, Sacrifice and Holy Shield, with one point each in Smite, Charge, Cleansing and Vigor. Put leftover points past level 80 into Defiance and/or Resist Lightning.',
    remaining:
      'The 8 Nightmare and Hell quest points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) are not on the level pages. Put those points and the next level-up points into Holy Shield to max it (10 points remain at level 75), then Defiance and/or Resist Lightning.',
    differenceNote:
      'Note: newer Maxroll puts leftover points past 80 into Defiance and/or Resist Lightning; older MrLlamaSC dumps them into Resist Lightning and Resist Fire.',
    sources: [maxroll(), guide(72), guide(108), guide(253), guide(292)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: 'Only enough for gear base requirements.',
      note: 'Strength is only for meeting gear base requirements: put in the minimum for armor, shield and weapon bases, moving points from Vitality only when a base needs more. Maxroll notes extra Strength also adds Zeal damage, but this plan treats Strength as a gear requirement only.',
      sources: [guide(306), maxroll()],
    },
    {
      stat: 'Dexterity',
      target: 'Enough for 75% chance to block with Holy Shield active, plus gear requirements.',
      note: 'Dexterity raises block chance, so two points per level after the respec keeps roughly 75% block with Holy Shield active, plus gear requirements such as a Phase Blade at 136 Dexterity. Check the character screen with Holy Shield on after every shield or gear change.',
      sources: [guide(306), guide(315), maxroll()],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points.',
      note: 'Vitality is your life pool: after Strength gear requirements and 75% block with Holy Shield, put every remaining point here.',
      sources: [guide(306), maxroll()],
    },
    {
      stat: 'Energy',
      target: 'None planned.',
      note: 'No points needed; mana comes from gear and leech, and the respec plan has 0 Energy.',
      sources: [guide(306), maxroll()],
    },
  ],
  gear: [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap],
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: "Might adds damage, so pick it over Holy Freeze. Use The Reaper's Toll, Fortitude and Guillaume's Face for the standard setup.",
    differenceNote:
      "Note: Maxroll's Starter variant prefers Act 5 Frenzy with two 1-hand Lawbringers or Act 5 Bash with a 2-hand Lawbringer, and says Act 2 Might with Insight also works.",
    sources: [guide(976), guide(1086), maxroll()],
    gear: mercGear,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '48% FCR on weapon swap for Enigma Teleport.',
      note: 'Aim for the 48% FCR breakpoint on weapon swap for the Standard build. FCR only controls animation speed, not cooldowns.',
      sources: [maxroll()],
    },
    {
      name: 'Increased Attack Speed (IAS)',
      target: 'Weapon-base specific.',
      note: 'Weapon bases have different IAS breakpoints. Use the d2planner to optimize for your weapon.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '48% FHR if possible.',
      note: 'Aim for the 48% FHR breakpoint.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No extra FBR needed.',
      note: 'Holy Shield already drops the block animation to 2 frames through a hidden mechanic.',
      sources: [maxroll(), guide(61)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Physical immunes and the mercenary',
      text: "Use Decrepify from The Reaper's Toll or Lawbringers plus Bone Break to handle physical immunes. Skip monsters that stay immune.",
      sources: [maxroll(), hell(18520)],
    },
    {
      title: 'Ubers',
      text: "The Zeal Paladin is one of the best Uber builds. For Ubers, use a separate setup with Exile, Dracul's Grasp or a Life Tap wand for sustain, Fortitude or Chains of Honor, and Crushing Blow gear.",
      sources: [maxroll()],
    },
    {
      title: 'Hardcore resistances',
      text: 'Stack resistances beyond 75, aiming for around 175 total in Hell. Add 85 extra resistance to negate Conviction and Lower Resist.',
      sources: [maxroll()],
    },
    {
      title: 'Hardcore damage reduction',
      text: "Cap damage reduction with Crown of Ages, Enigma, Herald of Zakarum and Verdungo's Hearty Cord or String of Ears, or use Stormshield for 35% damage reduction.",
      sources: [maxroll()],
    },
    {
      title: 'Hardcore survivability',
      text: "Wear Thundergod's Vigor for Burning Souls in Worldstone Keep and Throne of Destruction, and keep Cannot Be Frozen on your gear.",
      sources: [maxroll()],
    },
  ],
}
