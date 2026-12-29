import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const mpE = (): SourceRef => src(SOURCE.maxrollEndgame)
const mpBP = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const scNm = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const scHell = (at: number): SourceRef => src(SOURCE.scHell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Clear the Den of Evil first and pick up gold, rings, amulets, charms and chipped gems to sell.',
      'Fight on Players 8 if you play offline and skip single monsters to kill elite packs and champions.',
      'Drop a town portal at the Den and sell drops to Charsi before you leave town.',
    ],
    wear: [
      'Wear whatever drops; a shopped Scepter is enough and a shield is optional early.',
    ],
    lookFor: [
      'A non-magic 2-socket body armor for Stealth later.',
      'Chipped gems, rings, amulets and Scepters with staffmods.',
    ],
    derived: true,
    sources: [hcNormal(95), hcNormal(243), hcNormal(342), hcNormal(400), scNormal(0), d2data()],
  },
  {
    id: 'holy-bolt-level-six',
    fromLevel: 6,
    toLevel: 11,
    title: 'Holy Bolt at level 6',
    play: [
      'Holy Bolt comes online at 6, pierces and hits demons and undead, so it carries you through Act 1.',
      'Run to the Black Marsh waypoint and start the Countess for runes; drop to Players 1 before killing her because she drops the most runes there.',
      'Use the Cube on a blue Scepter with 3 gems; keep +Holy Bolt or +skills and sell the rest for gold.',
    ],
    wear: [
      'Use a magic Scepter with staffmods such as +Holy Bolt, +Vigor or +mana.',
      'Wear any armor and helm that drop and keep chipped gems for Scepter rerolls.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir runes for Stealth and Ancients\' Pledge.',
      '2-socket body armor, 2-socket helm and white Paladin shields.',
    ],
    derived: true,
    sources: [hcNormal(469), hcNormal(472), hcNormal(643), hcNormal(1055), hcNormal(1067), hcNormal(3121), hcNormal(986), d2data()],
  },
  {
    id: 'charge-zeal-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Charge, Zeal and first runewords',
    play: [
      'Charge becomes your mobility skill and Zeal your physical filler for animal packs.',
      'Kill Andariel in the Catacombs, then kill Radament in Lut Gholein for the skill point.',
      'Reroll cheap blue Scepters in the Cube and keep +Holy Bolt or +skills.',
    ],
    wear: [
      'Make Stealth as soon as the armor and runes exist.',
      'Make Ancients\' Pledge in a 3-socket Paladin shield once Ral Ort Tal are ready.',
    ],
    lookFor: [
      '2-socket body armor and helm bases, white or cube-able Scepters and the Tower racks on Countess runs.',
      'White Paladin shields, chipped gems and a Topaz for cubing up toward Amn.',
    ],
    derived: true,
    sources: [hcNormal(994), hcNormal(1538), hcNormal(3121), hcNormal(1058), hcNormal(202), scNormal(726), d2data()],
  },
  {
    id: 'act2-act3-normal',
    fromLevel: 18,
    toLevel: 23,
    title: 'Act 2 to Act 3',
    play: [
      'Keep Holy Bolt as your main skill through the Maggot Lair, Arcane Sanctuary and the temples.',
      'Kill Mephisto in Act 3 and take the waypoint to Act 4.',
      'Do the Lam Esen\'s Tome quest in Act 3 and shop a teleport staff at Ormus before level 24.',
    ],
    wear: [
      'Wear Stealth, Ancients\' Pledge and a staffmod Scepter that keeps pace with your level.',
    ],
    lookFor: [
      'Nokozan Relic or any fire-resistance amulet for Act 3 and Diablo.',
      '4-socket Paladin shields, runes and chipped gems.',
    ],
    derived: true,
    sources: [hcNormal(2860), hcNormal(3716), hcNormal(4768), hcNormal(5928), scNm(55), scNm(3599), d2data()],
  },
  {
    id: 'act4-diablo',
    fromLevel: 24,
    toLevel: 29,
    title: 'Act 4 Normal and Diablo',
    play: [
      'Press Holy Shield before fighting packs; it raises block and defense and needs a shield equipped.',
      'Chaos Sanctuary is all demons and undead, so Holy Bolt clears it quickly; kill Diablo.',
      'Keep clearing early Act 5 and save Larzuk\'s socket reward for the right white base.',
    ],
    wear: [
      'Wear Stealth, Ancients\' Pledge and a staffmod Scepter.',
      'Keep Holy Shield up while you move through packs.',
    ],
    lookFor: [
      'Akaran Targe, Heraldic Shield or any 4-socket Paladin shield.',
      'Crystal Sword and Broad Sword bases, Sol and Ort for Lore, Tal, Thul and Amn for Spirit, plus life and resistance charms.',
    ],
    derived: true,
    sources: [hcNormal(5928), hcNormal(6499), hcNormal(7532), hcNormal(6937), d2data()],
  },
  {
    id: 'foh-unlocks',
    fromLevel: 30,
    toLevel: 33,
    title: 'Fist of the Heavens at level 30',
    play: [
      'Fist of the Heavens unlocks at 30 and becomes your main skill; it costs 25 mana per cast, so carry mana potions and lean on Holy Bolt between casts.',
      'The Ancients are neither demon nor undead, so use Fist of the Heavens lightning and your mercenary on them; kill Baal.',
      'Spend the Larzuk socket reward on a white Crystal Sword, Broad Sword or Paladin shield from Act 5 for four sockets, and run Act 5 elites to reach the low 30s before Nightmare.',
    ],
    wear: [
      'Keep Stealth, Ancients\' Pledge, a staffmod Scepter and Holy Shield on.',
      'Stash the socketed Spirit base for Nightmare.',
    ],
    lookFor: [
      'White Paladin shields, Broad or Long Swords and Tal, Thul, Ort and Amn runes.',
      'The Normal Cow Level if you want extra bases, and a Charsi imbue for boots or a circlet.',
    ],
    derived: true,
    sources: [hcNormal(6927), hcNormal(7019), hcNormal(7532), hcNormal(8576), hcNormal(7377), scNormal(10490), d2data()],
  },
  {
    id: 'nightmare-start',
    fromLevel: 34,
    toLevel: 45,
    title: 'Nightmare Act 1 and 2',
    play: [
      'Clear the Nightmare Den of Evil, then farm the Nightmare Countess and Tower for two Spirit sets, Lore and Insight runes.',
      'Make Spirit in the socketed sword and Lore as soon as the runes land, and hire the Act 2 mercenary with Insight as soon as you have a 4-socket polearm.',
      'Keep Holy Shield up and recast it after each level or death.',
    ],
    wear: [
      'Wear Spirit sword, Lore, Stealth or Smoke, and shopped resistance gloves, belt and boots.',
      'Use Ancients\' Pledge or your first Spirit Paladin shield and Insight on the mercenary.',
    ],
    lookFor: [
      'White Paladin shields such as Heraldic 40 Str and Akaran Targe 44 Str.',
      'Broad Sword or Crystal Sword, 4-socket polearms, 10% FCR rings and amulets, and Lem or Gul for Smoke and Prudence.',
    ],
    derived: true,
    sources: [hcNm(31), hcNm(631), hcNm(869), hcNm(3560), scNm(2603), scNm(1106), hcNm(220), d2data()],
  },
  {
    id: 'nightmare-act3-4',
    fromLevel: 46,
    toLevel: 55,
    title: 'Nightmare Act 3 and 4 respec window',
    play: [
      'This stretch is the Nightmare respec window and the place to finish your Spirit Paladin shield with the Nightmare Act 5 socket reward.',
      'The 2 Nightmare Den of Evil and Radament skill points are already earned before the level 50 respec; leave them unspent for the Endgame page with the 2 Nightmare Izual points and 4 Hell points, 8 total spent as 3 Conviction and 5 Holy Shock.',
      'Travincal and Chaos Sanctuary are good farms because everything is demon or undead.',
      'Check block with Holy Shield on as you level; block drops a little each level.',
    ],
    wear: [
      'Wear dual Spirit sword and Paladin shield, Lore, Smoke or Skin of the Vipermagi, and Tal Rasha\'s Fire-Spun Cloth or a rare belt.',
      'Use Insight on the mercenary with a resist and life helm and keep one 10% FCR piece to reach the 75% breakpoint.',
    ],
    lookFor: [
      '4-socket Paladin shields with high resistances, Sol and Lum for Smoke and a second Spirit rune set.',
      'Blue 10% FCR rings, Tal\'s belt, Nokozan Relic, a teleport staff on swap and perfect gems.',
    ],
    derived: true,
    sources: [hcNm(3479), hcNm(3582), hcNm(3596), hcNm(3493), hcNm(751), hcNm(6512), scNm(1337), mpBP(), d2data()],
  },
  {
    id: 'nightmare-act5-hell-entry',
    fromLevel: 56,
    toLevel: 67,
    title: 'Nightmare Act 5 and enter Hell',
    play: [
      'Finish Nightmare Act 5 and Baal, then keep farming Chaos Sanctuary, Pindleskin and Travincal for levels and bases.',
      'Enter Hell only with cold, fire and lightning resistances capped at 75%; the Hell entry penalty is -100 all resistances.',
      'In Hell Act 1 start with the Hell Countess, the Pit and Andariel, and use a teleport staff to skip the Maggot Lair in Act 2.',
    ],
    wear: [
      'Wear dual Spirit, Lore or a +skills helm, Smoke or Vipermagi, capped-resistance jewelry and Nokozan Relic for fire overcap.',
      'Bring the Insight mercenary with Bulwark or another resist and life helm.',
    ],
    lookFor: [
      'Elite Paladin shield bases such as Sacred Targe 86 Str and Royal Shield 114.',
      'Elite polearms for Insight, Harlequin Crest, Skin of the Vipermagi, Magefist, Stone of Jordan, a 4-socket Flail for Heart of the Oak and Ko, Vex, Pul and Thul runes.',
    ],
    derived: true,
    sources: [hcNm(8232), hcNm(9241), hcNm(9296), hcNm(9311), hcHell(32), hcHell(174), hcHell(8768), scHell(62), hcHell(220), mpE(), d2data()],
  },
  {
    id: 'hell-finish',
    fromLevel: 68,
    toLevel: 75,
    title: 'Hell Acts 3 to 5 and finish 75',
    play: [
      'Finish Hell Acts 3 to 5, rescue Anya in Act 5 for +10 all resistances and take the Hell quest rewards from Den of Evil, Radament and Izual.',
      'Use Hell Chaos Sanctuary as your flagship farm and swap to Fanaticism for animal lightning immunes so your mercenary kills them.',
      'Cast Holy Shield at the start of each session, check block as you level and use Call to Arms before recasting Holy Shield.',
    ],
    wear: [
      'Wear dual Spirit, Lore or Harlequin Crest, Smoke, Vipermagi or Enigma, capped resistances and 75% FCR.',
      'Use Bulwark or Cure and Smoke or Treachery on the Insight mercenary.',
    ],
    lookFor: [
      'Griffon\'s Eye, Harlequin Crest, Crown of Ages, Mara\'s Kaleidoscope, Stone of Jordan, Bul-Kathos, Arachnid Mesh and Verdungo\'s.',
      'Sandstorm Trek, Gheed\'s Fortune, Hellfire Torch, Annihilus, +Combat Skills grand charms, Enigma and Heart of the Oak runes.',
    ],
    derived: true,
    sources: [hcHell(7637), scHell(6692), hcHell(8987), hcHell(8711), mpE(), hcHell(2124), d2data()],
  },
]
