import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const hcn = (at: number): SourceRef => src(SOURCE.hcn, at)
const hcnm = (at: number): SourceRef => src(SOURCE.hcnm, at)
const hch = (at: number): SourceRef => src(SOURCE.hch, at)
const uw = (at: number): SourceRef => src(SOURCE.uw, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })
const derivedNote = (): SourceRef =>
  src(SOURCE.maxrollLeveling, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'miasma-bolt-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Miasma Bolt in Act 1 Normal',
    play: [
      'Clear the Den of Evil first for the skill point and the free Akara respec.',
      'Fire Miasma Bolt at elites and packs, and hover boss packs for their experience bonus.',
      'Hold right click on a target and run while the bolt hits to stay safe.',
    ],
    wear: [
      'Buy and equip a Dagger from Charsi or use any dagger that drops.',
      'Carry both Tomes plus life, mana and stamina potions from Akara.',
    ],
    lookFor: [
      'Daggers with +Miasma Bolt or +Warlock skills from Akara or drops.',
      'Rings, amulets, charms and chipped gems for the stash.',
      '2-socket white helms and a 2-socket white Hard Leather Armor at Charsi for later runewords.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), hcn(ts(4, 58)), uw(ts(0, 26)), d2data()],
  },
  {
    id: 'countess-and-gas-potions',
    fromLevel: 6,
    toLevel: 11,
    title: 'Countess runs and gas potions',
    play: [
      'Toss a Strangling Gas Potion into packs from level 6, then finish them with Miasma Bolt.',
      'Focus elite packs over single white monsters for better experience.',
      'Find the Black Marsh waypoint and run the Countess for early runes.',
    ],
    wear: [
      'Wear a 2-socket helm with a Ral rune if you have one for fire resistance.',
      'Equip a belt with 25 Strength when one drops or shows up at Charsi.',
      'Keep Strangling Gas Potions on swap for elites and Fallen camps.',
    ],
    lookFor: [
      'Tal and Eth from the Countess for Stealth, plus optional Ral runes.',
      'White 2-socket Caps or Skull Caps for a gemmed helm and later Lore.',
      'A white 2-socket Hard Leather Armor for Stealth; it must not be magic.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), uw(ts(10, 51)), hcn(ts(33, 10)), d2data()],
  },
  {
    id: 'miasma-chains-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Miasma Chains and Stealth',
    play: [
      'Miasma Chains is now your main skill: anchor it on a target or fire at the ground ahead and drag mobs through it.',
      'Keep up to ten chains active on a dense pack and run circles around them.',
      'Kill Radament in Act 2 for the skill point and keep Sigil: Lethargy on Duriel.',
    ],
    wear: [
      'Make Stealth at level 17 in a 2-socket Hard Leather Armor with Tal and Eth.',
      'Use a belt from Farah and any resistance rings or charms you find.',
      'Keep a +Miasma Bolt dagger or a +Warlock skills dagger equipped.',
    ],
    lookFor: [
      'A 3-socket Kite Shield or Large Shield from Farah for Ancients\' Pledge.',
      'A white 2-socket helm from Charsi for Lore.',
      'Tal, Eth and Ral runes from the Countess if you are still missing them.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), uw(ts(124, 19)), hcn(ts(36, 20)), d2data()],
  },
  {
    id: 'blade-warp-and-ormus-staff',
    fromLevel: 18,
    toLevel: 23,
    title: 'Blade Warp and the Ormus staff',
    play: [
      'Use Blade Warp for mobility; it jumps through bars and doorways but not past walls.',
      'Keep dragging packs through Miasma Chains instead of standing in melee range.',
      'Clear Act 2 and Act 3 while watching Ormus for a teleport staff.',
    ],
    wear: [
      'Stealth stays on, with Sigil: Lethargy active for dangerous packs.',
      'Wear resistance gear and upgrade your belt and boots when you can.',
      'Keep the best +skills dagger you find equipped.',
    ],
    lookFor: [
      'A red-background Battle Staff or Gnarled Staff from Ormus with Teleport charges, before level 24.',
      'A 3-socket shield from Farah and a 2-socket white helm for Lore.',
      'Do not pay more than about 19,000 gold for the teleport staff.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), uw(ts(60, 9)), hcn(ts(67, 54)), d2data()],
  },
  {
    id: 'end-of-normal-and-cows',
    fromLevel: 24,
    toLevel: 29,
    title: 'End of Normal, Cows and Eldritch',
    play: [
      'Equip the teleport staff at level 24 and keep it on weapon swap for walls and danger.',
      'Free Izual for two skill points and finish Acts 4 and 5 Normal.',
      'Clear the Secret Cow Level for bases and gold, then run Eldritch to level 26 for Nightmare potions.',
    ],
    wear: [
      'Lore as soon as you have Ort and Sol, plus Ancients\' Pledge from the Act 5 runes.',
      'Make Spirit in a 4-socket Crystal Sword or Broad Sword with the Normal Larzuk reward.',
      'Keep the teleport staff on swap and refill its charges with an Ort rune and chipped gem.',
    ],
    lookFor: [
      'White Broad Sword, Crystal Sword or Long Sword bases from the Cow Level for Spirit.',
      '3-socket Kite Shield and Tal, Thul, Ort and Amn runes for Spirit.',
      'A rare Book from Anya and her +10 all resistances reward after you rescue her.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), uw(ts(119, 1)), hcn(ts(127, 0)), d2data()],
  },
  {
    id: 'nightmare-countess-and-abyss',
    fromLevel: 30,
    toLevel: 34,
    title: 'Nightmare Countess and Abyss',
    play: [
      'Drop Abyss on bosses, elites and charging packs from level 30 to lock them in place.',
      'Keep Miasma Chains for packs and drag enemies through several chains at once.',
      'Farm Nightmare Countess for Lore and Spirit runes and shop Nightmare vendors for resist gear.',
    ],
    wear: [
      'Lore, Spirit Sword, Stealth and Ancients\' Pledge as soon as the runes and bases are ready.',
      'Nightmare shop gloves, belt and boots with faster run/walk, life and lightning or fire resistance.',
      'Aim for 48% to 75% Faster Cast Rate with Spirit and FCR jewelry.',
    ],
    lookFor: [
      'Two Ort runes, Sol, Tal, Thul and Amn from Nightmare Countess for Lore and Spirit.',
      'A white 4-socket sword or a base for the Larzuk socket reward if Spirit is not made yet.',
      'A magic Sharkskin Belt to craft later and a Perfect Amethyst from the Nightmare Hellforge.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), hcnm(ts(27, 16)), uw(ts(144, 43)), d2data()],
  },
  {
    id: 'nightmare-to-respec',
    fromLevel: 35,
    toLevel: 40,
    title: 'Nightmare Acts 3 to 5 and the respec',
    play: [
      'Finish Nightmare and use the level 40 Akara respec once all Nightmare quests are done.',
      'After the respec use the full Chaos, Demon and Sigil kit: Miasma Chains for packs, Abyss for elites and Consume before bosses.',
      'Keep Sigil: Death on the bar for Fire damage and Sigil: Lethargy for slow.',
    ],
    wear: [
      'Spirit Sword, Lore, Ancients\' Pledge, Stealth and the teleport staff on swap.',
      'Keep lightning and fire resistance capped before Nightmare Act 4 and Act 5.',
      'Use FCR rings and amulets to push toward 75% Faster Cast Rate.',
    ],
    lookFor: [
      'Nightmare Countess runes if Lore or Spirit is still missing.',
      'Resistance charms and rings, plus a 3-socket white helm base for later runewords.',
      'A 4-socket sword base for Spirit if you are still on a starter weapon.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), hcn(ts(140, 24)), hcnm(ts(108, 39)), d2data()],
  },
  {
    id: 'hell-act1-to-act2',
    fromLevel: 41,
    toLevel: 48,
    title: 'Hell Acts 1 and 2',
    play: [
      'Enter Hell on players 1 for safety and skip Magic Immune packs when they take too long.',
      'Keep a Summon Defiler out and Consume it before boss fights for magic damage and life.',
      'Drop Abyss on charging packs to lock them, and clear Den of Evil and Radament early for skill points.',
    ],
    wear: [
      'Spirit Sword, Lore or a resistance helm, Ancients\' Pledge, Stealth and the teleport staff on swap.',
      'Cap fire and lightning resistance and keep 48% Faster Cast Rate or better.',
      'Use Sigil: Lethargy on dangerous packs and bosses.',
    ],
    lookFor: [
      'Resistance charms and rings to fill cold and poison gaps.',
      'A white 3-socket helm base such as Mask 23 Strength, Crown 55 Strength or Death Mask 55 Strength.',
      'A white 3-socket shield or a Book with +Warlock skills if one drops.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), hch(ts(5, 17)), hch(ts(30, 45)), d2data()],
  },
  {
    id: 'hell-act2-to-act4',
    fromLevel: 49,
    toLevel: 62,
    title: 'Hell Acts 2 to 4',
    play: [
      'Use Miasma Bolt as single-target filler between Abyss casts.',
      'Use Miasma Chains in tight areas such as Arcane Sanctuary; Abyss is awkward on narrow paths.',
      'Drop Sigil: Death under packs and skip Magic Immunes on the way to Diablo.',
    ],
    wear: [
      'Spirit Sword, Lore, Ancients\' Pledge, Stealth and the teleport staff on swap.',
      'Grab a grimoire or Book with +Warlock skills when one drops; Anya gives a rare one.',
      'Keep fire, lightning and cold resistance at 75% and watch your Faster Hit Recovery.',
    ],
    lookFor: [
      'A 4-socket Monarch for a Spirit Monarch swap later, but it needs 156 Strength and level 54.',
      'Skill rings, resistance rings and a 10% Faster Cast Rate jewelry set.',
      'Hell Countess runes; nothing in the tower is Magic Immune.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), endgame(), hcnm(ts(60, 18)), hch(ts(5, 57)), hch(ts(18, 40)), d2data()],
  },
  {
    id: 'hell-act4-to-baal',
    fromLevel: 63,
    toLevel: 75,
    title: 'Hell Acts 4 and 5, Ancients and Baal',
    play: [
      'Add Sigil: Death for Fire splash damage and Enhanced Entropy for wider area skills.',
      'For the Ancients, reset until they have no Extra Fast or dangerous aura and walk them through Miasma Chains.',
      'For Wave 2, put Sigil: Death under the Horadrim Ancients, kill the Frost Skeleton Mages and let the fire explosions finish the pack.',
      'Use Summon Goatman for aggro and an Act 2 mercenary for Wave 2; feed him thawing and antidote potions.',
    ],
    wear: [
      'Keep resistances capped and push toward 75% Faster Cast Rate.',
      'Wear Ancients\' Pledge or a better shield and keep the teleport staff for Throne room danger.',
      'Use a resistance helm or Lore and swap rings for the Ancients and Wave 2.',
    ],
    lookFor: [
      'Levels from Hell Eldritch on players 8 or Terror Zones to reach 75.',
      'Resistance charms, a second resistance ring and a Sigil: Death friendly weapon or Book.',
      'Endgame upgrades such as Enigma, Void, Ars Dul\'Mephistos and Arachnid Mesh.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), endgame(), hch(ts(126, 21)), hch(ts(136, 4)), hch(ts(147, 2)), d2data()],
  },
]
