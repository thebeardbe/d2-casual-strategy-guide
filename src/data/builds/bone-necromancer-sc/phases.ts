import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const bone = (): SourceRef => src(SOURCE.mrBone)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1 Normal',
    play: [
      'Set players 8 for the Blood Moor, then drop to players 1 for the Den of Evil because extra monster life is not worth it.',
      'Cast Teeth from level 2. Teeth does not shotgun, so each cast hits one target with one projectile.',
      'Kill elite packs and skip single monsters.',
    ],
    wear: [
      'Use the starting wand and any armor that drops.',
      'Carry Tomes and life, mana and stamina potions.',
    ],
    lookFor: [
      'A +2 or +3 Teeth wand from Akara; +2 costs about 3,400 gold and +3 costs 5,500 or more.',
      'Chipped gems for wand rerolls.',
      '10% faster cast rate rings and amulets, because three slots reach the 75% breakpoint.',
    ],
    derived: true,
    sources: [leveling(), normal(ms(3, 39)), normal(ms(6, 51)), normal(ms(4, 47)), normal(ms(11, 8)), bone(), d2data()],
  },
  {
    id: 'teeth-golem-countess',
    fromLevel: 6,
    toLevel: 13,
    title: 'Teeth, Clay Golem and the Countess',
    play: [
      'Use Clay Golem as a reusable tank for boss packs and archers.',
      'Throw Strangling Gas Potions at packs from level 6.',
      'Keep casting Teeth and curse tough packs with Amplify Damage if you have it.',
      'Farm the Forgotten Tower for runes and check Charsi for socket bases.',
    ],
    wear: [
      'A Gemmed Cap with Ral for fire resistance and Tir for mana after each kill.',
      'Any 2-socket gray armor or helm you find.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir from the Countess; Tal and Eth make Stealth, and Ort and Ral feed Ancient\'s Pledge.',
      '10% FCR jewelry and a white Bone Wand base.',
      '2-socket gray body armor and 2-socket gray helms from Charsi.',
    ],
    derived: true,
    sources: [leveling(), normal(ms(14, 4)), normal(ms(35, 17)), normal(ms(48, 23)), d2data()],
  },
  {
    id: 'bone-wall-andariel-stealth',
    fromLevel: 14,
    toLevel: 17,
    title: 'Bone Wall, Andariel and Stealth',
    play: [
      'Use Bone Armor and Bone Wall to add absorb and raise Teeth damage without raising its mana cost.',
      'Start using Corpse Explosion once you have a corpse.',
      'Kill Andariel by cursing her with Iron Maiden and re-summoning Clay Golem next to her.',
    ],
    wear: [
      'Stealth in a 2-socket gray body armor as soon as Tal and Eth land.',
      'Ancient\'s Pledge in a 3-socket Kite Shield once Ral, Ort and Tal are ready.',
    ],
    lookFor: [
      'A 3-open-socket Kite Shield base from Farah in Act 2.',
      'Gold for the teleport staff and the Bone Spear wand.',
      'Tal, Eth, Ral, Ort and Tir runes.',
    ],
    derived: true,
    sources: [leveling(), normal(ms(15, 25)), normal(ms(16, 11)), normal(ms(27, 50)), normal(ms(24, 1)), normal(hms(2, 42, 0)), guide(ms(2, 57)), d2data()],
  },
  {
    id: 'acts2-5-normal-bone-spear',
    fromLevel: 18,
    toLevel: 26,
    title: 'Acts 2 to 5 Normal and Bone Spear',
    play: [
      'Cast Bone Spear from level 18; it replaces Teeth as the main attack.',
      'Shop a Bone Wand with +2 or +3 Bone Spear before level 18, with 0 or 2 sockets only.',
      'Kill Radament and Izual for their quest points, run Cows to 25 and finish the Throne waves to 26 before Nightmare; the Izual points go into Corpse Explosion at 26.',
      'Use Larzuk\'s socket quest on the white Bone Wand base.',
    ],
    wear: [
      'Staff of Teleportation on weapon swap from level 24.',
      'Stealth and Ancient\'s Pledge, and a Bone Wand with +Bone Spear.',
    ],
    lookFor: [
      'A white or 2-socket Bone Wand with +Bone Spear.',
      '2-socket gray helms for Lore and Ral, Ort and Tal runes.',
      'Chipped gems and a chipped Diamond for the Io cube recipe.',
    ],
    derived: true,
    sources: [leveling(), normal(hms(2, 8, 59)), normal(hms(1, 26, 37)), normal(hms(2, 15, 4)), normal(hms(2, 43, 54)), normal(hms(2, 42, 0)), d2data()],
  },
  {
    id: 'nightmare-act1-white-lore',
    fromLevel: 27,
    toLevel: 38,
    title: 'Nightmare Act 1, White and Lore',
    play: [
      'Use Akara\'s free respec at 27 to move into the Bone Spear and Corpse Explosion tree.',
      'Use Bone Spear to make the first corpses and Corpse Explosion to clear packs.',
      'Farm the Nightmare Countess for Dol, Io, Ort and Sol.',
      'Trap act bosses in Bone Prison and kill them with Bone Spear.',
    ],
    wear: [
      'Stealth, Lore and White as soon as the runes land.',
      'Insight on the mercenary for Meditation mana.',
    ],
    lookFor: [
      'A 2-socket white Bone Wand with +Bone Spear for White.',
      '2-socket Lore helm bases and Dol, Io, Ort and Sol runes.',
      'A 4-socket polearm for Insight.',
    ],
    derived: true,
    sources: [leveling(), nightmare(ms(0, 11)), nightmare(ms(45, 37)), nightmare(hms(1, 28, 48)), nightmare(hms(1, 30, 25)), nightmare(hms(2, 53, 24)), bone(), d2data()],
  },
  {
    id: 'nightmare-acts2-4-resists',
    fromLevel: 39,
    toLevel: 49,
    title: 'Nightmare Acts 2 to 4 and shopped resistances',
    play: [
      'Keep the Bone Spear to Corpse Explosion rotation going and cast Amplify Damage before Corpse Explosion when you can.',
      'Shop the Nightmare resistance set at Charsi or Gheed and treat fire and lightning as the priority.',
      'Trap dangerous packs in Bone Prison and kill them with Bone Spear.',
    ],
    wear: [
      'Russet Belt of the Colossus, Ocher Heavy Boots of Haste and Garnet Heavy Gloves, or similar fire and lightning resistance pieces.',
      'Lore, Stealth and Ancient\'s Pledge with Insight on the mercenary.',
    ],
    lookFor: [
      'Skin of the Vipermagi, Magefist and a rare +Necromancer or +Poison and Bone amulet.',
      'The Stone of Jordan, Homunculus and a 2-socket necromancer head for Splendor.',
      '20% FCR gloves or Trang-Oul\'s Claws if they drop.',
    ],
    derived: true,
    sources: [leveling(), normal(hms(2, 51, 44)), nightmare(hms(2, 52, 46)), bone(), d2data()],
  },
  {
    id: 'nightmare-act5-hell-prep',
    fromLevel: 50,
    toLevel: 59,
    title: 'Nightmare Act 5 and Hell prep',
    play: [
      'On wave 2 in the Throne of Destruction, cast Bone Wall around the spawn, curse the wave with Amplify Damage, kill Skeleton Mages with Bone Spear and Corpse Explosion the rest.',
      'Level to 60 to 70 before Hell; do not enter Hell at 56 with low resistances.',
      'Farm Nightmare Flayer Jungle or Cows for charms.',
    ],
    wear: [
      'Keep fire, cold and lightning resistances positive into Hell, and aim for 30 or more.',
      'Lore, Stealth, Ancient\'s Pledge and any shopped resistance rares.',
    ],
    lookFor: [
      'Resistance charms from Nightmare Flayer Jungle or the Secret Cow Level.',
      '10% FCR rings and a resistance amulet.',
      'Skillers and a 4-socket polearm or Insight base for the mercenary.',
    ],
    derived: true,
    sources: [leveling(), hell(ms(0, 14)), hell(ms(0, 55)), hell(hms(1, 52, 52)), bone(), d2data()],
  },
  {
    id: 'hell-acts1-2',
    fromLevel: 60,
    toLevel: 67,
    title: 'Hell Acts 1 and 2',
    play: [
      'Kill magic immunes with Corpse Explosion off other bodies; they are not immune to Corpse Explosion.',
      'Stay on players 1 for act bosses until damage is there, then move to players 3.',
      'Group monsters before detonating corpses.',
    ],
    wear: [
      'White, Lore, Stealth, Ancient\'s Pledge and shopped boots, gloves and belt with resistances.',
      'Magefist or another 20% FCR glove while you work toward Trang-Oul\'s Claws.',
    ],
    lookFor: [
      'Skin of the Vipermagi, The Stone of Jordan, Arachnid Mesh and Natalya\'s Soul or Aldur\'s Advance boots.',
      'A 4-socket Monarch only if you commit to 156 Strength.',
      'Base upgrades and runes for Enigma and Spirit.',
    ],
    derived: true,
    sources: [hell(ms(42, 49)), hell(hms(1, 47, 25)), hell(hms(1, 18, 12)), hell(hms(1, 51, 47)), hell(ms(2, 0)), hell(hms(2, 6, 31)), nightmare(hms(2, 51, 44)), d2data()],
  },
  {
    id: 'hell-acts3-5-chaos',
    fromLevel: 68,
    toLevel: 72,
    title: 'Hell Acts 3 to 5 and Chaos Sanctuary',
    play: [
      'Curse packs with Amplify Damage before Corpse Explosion and keep Bone Spear trained on dangerous targets.',
      'Use Bone Prison to lock dangerous packs and pull in more monsters; watch for Gloams because it aggros from off-screen.',
      'Magic immunes still die to Corpse Explosion.',
    ],
    wear: [
      'Keep the same kit while upgrades drop.',
    ],
    lookFor: [
      'Any +skills helm such as Harlequin Crest.',
      'Trang-Oul\'s Claws if not worn yet.',
      'Enigma runes (Jah, Ith, Ber), a 4-socket Monarch and a +3 Poison and Bone Diadem.',
    ],
    derived: true,
    sources: [bone(), hell(hms(1, 47, 25)), hell(hms(2, 6, 31)), guide(ms(9, 16)), guide(ms(9, 19)), d2data()],
  },
  {
    id: 'hell-act5-baal-farming',
    fromLevel: 73,
    toLevel: 75,
    title: 'Hell Act 5, Baal waves and the first farming loop',
    play: [
      'On wave 2, curse the Unravelers with Amplify Damage, kill some Skeleton Mages with Bone Spear and blow the rest up with Corpse Explosion.',
      'Start the endgame farming loop in the Starter-checked areas: Mausoleum, The Pit, Andariel, Stony Tombs, Ancient Tunnels, Arcane Sanctuary, Summoner, Arachnid Lair, Lower Kurast, Temple Runs, Mephisto, Eldritch, Shenk, Pindleskin and the Secret Cow Level.',
      'Farm Rocky Waste, Far Oasis and Dry Hills, and skip Lost City when magic immunes slow you down.',
    ],
    wear: [
      'Aim at the Maxroll Starter kit: +5 to all skills in total, the 75% FCR breakpoint, Ancient\'s Pledge for overcapped resistances and a Staff of Teleportation on swap.',
    ],
    lookFor: [
      'Enigma, Spirit Monarch, Harlequin Crest, Mara\'s Kaleidoscope, Arachnid Mesh and The Stone of Jordan.',
      'Hellfire Torch, Annihilus and Poison and Bone skillers.',
      'A 4-socket Monarch and Enigma runes.',
    ],
    derived: true,
    sources: [leveling(), hell(hms(1, 52, 52)), hell(hms(1, 54, 12)), hell(hms(2, 6, 37)), hell(hms(2, 6, 50)), bone(), d2data()],
  },
]
