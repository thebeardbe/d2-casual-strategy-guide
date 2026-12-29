import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)
const hcUbers = (at: number): SourceRef => src(SOURCE.hcUbers, at)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollSmiter)
const blocking = (at: number): SourceRef => src(SOURCE.blocking, at)

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 11,
    title: 'Smite starts in Act 1',
    play: [
      'Clear the Den of Evil for its skill point, then keep Might on and Smite every target.',
      'Smite always hits, cannot be blocked and knocks back and stuns monsters, so stand still and stun-lock packs.',
      'Run to the Black Marsh waypoint, then kill the Countess at /players 1 for runes; spawn her at /players 8 and drop to 1 before she dies if you like.',
      'Farm Blood Moor, Cold Plains and the Rakanishu area at /players 8, gamble a Spiked Shield when gold allows, then kill Andariel.',
    ],
    wear: [
      'The best sceptre or one-hand mace you find.',
      'A gambled Spiked Shield as soon as you can (30 Strength, 5-9 Smite damage, block 10) or a Targe with resistances.',
      'Any armor, helm, gloves and boots with life or resistances, plus a Tome of Town Portal and Tome of Identify when affordable.',
    ],
    lookFor: [
      'A 2-socket white Scimitar for Steel, 2-socket white body armor for Stealth and a 2-socket white helm for Lore or a Ral helm.',
      'Chipped gems for rerolling magic sceptres, plus Ral, Ort, Tal, Tir and El runes.',
      '3-socket paladin shields with resistances for Ancient\'s Pledge, and any Targe or Rondache with resistances.',
    ],
    derived: true,
    sources: [hcNormal(35), hcNormal(47), hcNormal(477), hcNormal(1516), hcNormal(2921), leveling(), guide(629)],
  },
  {
    id: 'charge-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Charge and first runewords',
    play: [
      'Use Charge to move between packs and keep Smite as your attack.',
      'Keep Countess runs at /players 1 for Tal and Eth, and use Smite knockback to push packs away while moving.',
      'Kill Andariel and move into Act 2.',
    ],
    wear: [
      'Stealth at level 17 (Tal Eth, 25% Faster Run/Walk, 25% Faster Hit Recovery, 25% Faster Cast Rate, +6 Dexterity).',
      'Steel if Tir and El drop (25% IAS, 50% Open Wounds, level 13).',
      'A Spiked Shield, or a resistance paladin shield and a 2-socket Ral helm for fire resistance.',
    ],
    lookFor: [
      'Tal, Eth, Tir, El, Ral, Ort and Ith runes.',
      'A 2-socket white paladin shield for Rhyme later, a 3-socket white paladin shield for Ancient\'s Pledge and a 2-socket white helm.',
      'Sceptres with +Smite, +Combat Skills or +Paladin Skills.',
    ],
    derived: true,
    sources: [hcNormal(2371), hcNormal(2545), hcNormal(4064), hcNormal(5000), leveling(), guide(629)],
  },
  {
    id: 'act2-act3-normal',
    fromLevel: 18,
    toLevel: 23,
    title: 'Act 2 and Act 3 Normal',
    play: [
      'Kill Radament in the Sewers for the skill point, pick up the Horadric Cube and reroll magic sceptres (one magic scepter plus three chipped gems, target +Smite, +Combat Skills or +Paladin Skills).',
      'Shop a Staff of Teleportation with charges from Ormus before level 24; only check red-background staves and reset his stock by leaving and re-entering town.',
      'Progress through the Maggot Lair, Arcane Sanctuary, Duriel and Act 3 to the Hellforge.',
    ],
    wear: [
      'Ancient\'s Pledge in a 3-socket paladin shield when the runes are ready (Ral Ort Tal, +43-48 all resistances), otherwise Rhyme or the best resistance paladin shield.',
      'Stealth or a resistance armor, a 2-socket Ral helm and the Teleport staff on weapon swap from level 24.',
    ],
    lookFor: [
      'Exceptional paladin shields such as Akaran Targe and Akaran Rondache and higher.',
      'A 3-socket white paladin shield, Ral, Ort and Tal for Ancient\'s Pledge, and Ort and Sol for Lore.',
      'Tal, Thul, Ort and Amn for Spirit, and the first 4-socket white paladin shield.',
    ],
    derived: true,
    sources: [hcNormal(618), hcNormal(8338), hcNormal(9068), hcNormal(10891), hcNormal(11668), leveling(), guide(861)],
  },
  {
    id: 'holy-shield-act3',
    fromLevel: 24,
    toLevel: 29,
    title: 'Holy Shield comes online',
    play: [
      'Keep Holy Shield up: it lasts 30 seconds at one point and longer with +skills, so recast it before it drops and cast it on weapon swap with your highest +skills.',
      'Smite hits harder now because Holy Shield adds base Smite damage.',
      'Push Act 3 to Mephisto with Smite as the boss attack, then kill Izual in Act 4 for the skill points.',
    ],
    wear: [
      'Rhyme, Ancient\'s Pledge or a 4-socket Spirit paladin shield (Spirit requires level 25).',
      'Stealth or a resistance armor, Lore if Ort and Sol drop, and an exceptional paladin shield as soon as one drops.',
      'The Teleport staff on swap.',
    ],
    lookFor: [
      'Any exceptional paladin shield for the Smite damage upgrade and a 4-socket white paladin shield for Spirit.',
      'Ort and Sol for Lore, Tal, Thul, Ort and Amn for Spirit, and 3-socket Flails for Black later.',
    ],
    derived: true,
    sources: [hcNormal(9068), hcNormal(9960), hcNormal(12908), leveling(), blocking(1551), guide(204), endgame()],
  },
  {
    id: 'normal-finish-and-cows',
    fromLevel: 30,
    toLevel: 37,
    title: 'Act 4, Act 5 and Cows',
    play: [
      'Switch the aura to Fanaticism now that it is available.',
      'Kill Diablo, rescue Anya in Act 5 for +10 all resistances, kill the Ancients and Baal, then open the Secret Cow Level.',
      'Farm the Cow King for the Death\'s Disguise pieces, Cow King\'s Hoofs, Cow King\'s Hide and Tarnhelm at /players 1.',
      'Farm Eldritch the Rectifier at /players 8 for levels into the mid 30s and exceptional bases before Nightmare.',
    ],
    wear: [
      'Dual Death\'s once both pieces drop (Death\'s Hand and Death\'s Guard: 30% IAS, 15 all resistances, Cannot Be Frozen, 50 poison resistance, 75% poison length reduced).',
      'Stealth, Peace or Smoke if made, a resistance paladin shield or Spirit, Lore or a resistance helm and the Teleport staff on swap.',
    ],
    lookFor: [
      'Exceptional paladin shields and 4-socket white paladin shields.',
      'Spirit runes (Tal, Thul, Ort, Amn), Shael and Eth for Rhyme and a 3-socket Flail for Black.',
      'Cow King drops, resistance and life jewelry, and 2-socket white body armor and helm bases for Nightmare shopping.',
    ],
    derived: true,
    sources: [hcNormal(13132), hcNormal(13461), hcNormal(14376), hcNm(121), hcNm(173), hcNm(1123), hcNormal(11668), leveling()],
  },
  {
    id: 'nightmare-respec',
    fromLevel: 38,
    toLevel: 47,
    title: 'Nightmare and the level 40 respec',
    play: [
      'Keep Smite maxed and Holy Shield rising while you clear Nightmare Act 1 and Act 2.',
      'Kill Nightmare Den of Evil and Radament before the respec. At level 40 you have 45 skill points: 39 level-up, 4 Normal and 2 Nightmare quest points.',
      "Use the Akara respec in Nightmare Act 3 around level 40 to fix Strength and Dexterity for 75% block and place 43 points now on Smite 20, Holy Shield 16, Fanaticism 1 and the six prerequisites; intentionally hold the 2 Nightmare Den of Evil and Radament points for the Endgame page.",
      "Kill Nightmare Izual after the respec and hold its 2 points with the 2 held points and 4 Hell quest points, 8 total spent on the Endgame page as Resist Lightning 11 to 19; farm the Nightmare Countess at /players 1 for Shael, Thul, Amn, Sol, Dol, Ral, Ort and Tal.",
      'Keep block at 75% with Holy Shield on and re-check it whenever you level or change shields.',
    ],
    wear: [
      'Spirit paladin shield, Rhyme or Ancient\'s Pledge, dual Death\'s, Peace or Smoke and Lore.',
      'The first exceptional paladin shield that beats your current base (Protector 18-24, Gilded 20-28, Royal 24-32 Smite damage).',
      'Moser\'s Blessed Circle if it drops; two Perfect Diamonds plus its 25% all resistances makes a 63-resistance shield.',
    ],
    lookFor: [
      '4-socket paladin shields with high all resistances and exceptional paladin shields.',
      'Lum for Smoke, Ko and Mal for Sanctuary, Um with Shael and Thul for Duress, Io for Black or Bulwark and a 3-socket Flail (41 Strength, 35 Dexterity).',
      'A 3-socket white body armor and resistance rings and amulets.',
    ],
    derived: true,
    sources: [hcNm(10728), hcNm(10842), hcNm(10864), hcNm(10876), hcNm(3379), hcNm(3627), hcNm(9928), hcHell(13954), leveling()],
  },
  {
    id: 'nightmare-act3-act4',
    fromLevel: 48,
    toLevel: 56,
    title: 'Nightmare Act 3 and Act 4',
    play: [
      'Fanaticism climbs toward max while Smite and Holy Shield are already maxed.',
      'Make a Black Flail if you have Thul, Io and Nef, or keep Crushflange (33% Crushing Blow, 50 fire resistance); Crushing Blow is not needed to clear Hell but is a big boss-killer and the core Uber stat.',
      'Kill Nightmare Mephisto, Diablo and Izual; hold Izual\'s 2 points for the Endgame page with the 2 held Nightmare points and 4 Hell quest points, 8 total spent on Resist Lightning 11 to 19, and use the Charsi imbue on a high-Smite shield base or on boots.',
      'Keep Holy Shield up and re-check block after every level.',
    ],
    wear: [
      'Black Flail (Thul Io Nef, 41 Strength, 35 Dexterity, 40% Crushing Blow, 15% IAS) or Crushflange (level 9, 27 Strength, 33% Crushing Blow, +50 fire resistance).',
      'Spirit, Sanctuary (Ko Ko Mal) or Rhyme, plus Smoke, Lionheart or Duress if Um drops.',
      'Lore or a resistance helm, dual Death\'s, Thundergod\'s Vigor or String of Ears, and Waterwalk, Goblin Toe or Gore Rider.',
    ],
    lookFor: [
      'Lem for Treachery, Um for Duress, Lum for Smoke, Ko Ko Mal for Sanctuary and Shael Um Thul for Duress.',
      'A 4-socket Sacred Targe-type base, a 3-socket Flail, a second Spirit base and exceptional paladin shields with 30+ all resistances.',
    ],
    derived: true,
    sources: [hcNm(15008), hcNm(5003), hcNm(12340), hcNm(10282), hcNm(14092), hcHell(10552), guide(544), guide(745)],
  },
  {
    id: 'nightmare-finish-hell-prep',
    fromLevel: 57,
    toLevel: 63,
    title: 'Nightmare Act 5 and Hell prep',
    play: [
      'Finish Fanaticism so Smite, Holy Shield and Fanaticism are all maxed, with Resist Lightning growing as spare levels arrive.',
      'Kill the Nightmare Ancients and Baal.',
      'Do not rush into Hell: level in Nightmare Terror Zones into the upper 60s and confirm Fire, Cold and Lightning resistances are at 75% before entering Hell.',
    ],
    wear: [
      'Smoke, Lionheart or Duress; Spirit, Sanctuary or Rhyme.',
      'Goblin Toe or Gore Rider, a resistance helm such as Lore, Rockstopper or a Ral Ort helm, Thundergod\'s Vigor or dual Death\'s.',
      'Resistance and life jewelry.',
    ],
    lookFor: [
      'Lum, Um, Lem, Ko and Mal runes, plus a 4-socket paladin shield with high all resistances.',
      'A 5-socket Phase Blade or 5-socket Berserker Axe for Grief later and a 3-socket Flail for Black.',
      'Life and resistance charms and Hell-ready resistance gear.',
    ],
    derived: true,
    sources: [hcNm(16597), hcNm(16389), hcNm(15008), hcHell(19), hcHell(61), hcHell(93), hcHell(13908), leveling()],
  },
  {
    id: 'hell-act1-act2',
    fromLevel: 64,
    toLevel: 70,
    title: 'Hell Act 1 and Act 2',
    play: [
      'Enter Hell at 64 or higher and use Nightmare Terror Zones for safe experience into the 70s.',
      'Keep 75% block with Holy Shield on and all resistances at 75%, pull packs apart and let Smite stun and knock back.',
      'Run the Hell Countess for runes and the Key of Terror, kill Hell Andariel and Radament, and finish the Hell Anya quest for +10 all resistances.',
      'Shop a Life Tap wand from Akara or Drognan on Nightmare difficulty for weapon swap.',
    ],
    wear: [
      'Smoke, Lionheart or Duress; Spirit, Sanctuary or Moser\'s.',
      'Black or Crushflange until a better weapon drops, a resistance helm such as a Ral Ort helm, Rockstopper or Lore.',
      'Thundergod\'s Vigor or dual Death\'s, boots with resistances and Faster Run/Walk, and the Life Tap wand and Teleport staff on swap.',
    ],
    lookFor: [
      'Upgrades from the wish list: Harlequin Crest, Guillaume\'s Face, Vampire Gaze, Dracul\'s Grasp, Gore Rider, Goblin Toe, Herald of Zakarum and Skin of the Vipermagi for the mercenary.',
      'Lum, Um, Lem, Mal and Ko runes, 4-socket ethereal paladin shields for Exile later, and life and resistance small charms.',
    ],
    derived: true,
    sources: [hcHell(19), hcHell(61), hcHell(1235), hcHell(10633), hcHell(11816), hcHell(2550), guide(716), endgame()],
  },
  {
    id: 'hell-finish-and-ubers',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 3 to 5 and Ubers prep',
    play: [
      'Push Hell Act 3 to Act 5, take the Hellforge rune (Lem for Treachery or Um for Duress or Crescent Moon are the hopes) and kill the Ancients.',
      'Stand on the opposite side of the way Talic faces so he does not roll into you; Moon Lords are not immune to stun.',
      'Kill Baal, then assemble the Ubers kit: Crushing Blow, Open Wounds, a Life Tap source, Cannot Be Frozen, 75% block, capped resistances and 300%+ lightning resistance for Uber Mephisto (309% if your maximum lightning resistance is 84%).',
    ],
    wear: [
      'Grief Phase Blade if made, otherwise Black Flail or Crushflange.',
      'Guillaume\'s Face (level 34, 115 Strength), Crown of Ages, Kira\'s Guardian or Tal Rasha\'s Horadric Crest; Duress, Smoke, Lionheart or Treachery.',
      'Herald of Zakarum, Sanctuary, Spirit, Moser\'s or Rhyme; Dracul\'s Grasp, Bloodfist or Death\'s Hand; Goblin Toe, Gore Rider or Waterwalk.',
      'Thundergod\'s Vigor, String of Ears or dual Death\'s; Mara\'s Kaleidoscope, Highlord\'s Wrath or a resistance amulet; Raven Frost and Dwarf Star or resistance rings.',
    ],
    lookFor: [
      'The endgame slot list, plus keys for Ubers (Key of Terror from the Countess, Key of Hate from the Summoner, Key of Destruction from Nihlathak).',
      'A Hellfire Torch and an Annihilus, and runes for Grief, Call to Arms, Exile or Last Wish if you go past the budget setup.',
    ],
    derived: true,
    sources: [hcHell(10312), hcHell(12300), hcHell(12454), hcHell(13662), hcUbers(226), hcUbers(3737), hcUbers(3876), hcUbers(3844), endgame(), leveling()],
  },
]
