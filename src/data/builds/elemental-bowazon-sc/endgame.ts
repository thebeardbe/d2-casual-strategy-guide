import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const frostmaiden = (at: number): SourceRef => src(SOURCE.frostmaiden, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNightmare = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)
const maxFreezing = (): SourceRef => src(SOURCE.maxFreezing)
const maxExploding = (): SourceRef => src(SOURCE.maxExploding)
const maxLeveling = (): SourceRef => src(SOURCE.maxLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
  players?: string,
  note?: string,
): FarmStop {
  return {
    id,
    fromLevel: 75,
    toLevel: 99,
    name,
    difficulty: 'hell',
    act,
    target,
    why,
    ...(players ? { players } : {}),
    ...(starter ? { starter: true } : {}),
    ...(note ? { note } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types, area level 85 drops and leveling.', 'Maxroll starter-tagged cold farm that works without a sunder charm.', [maxFreezing(), d2data()], true),
  farm('endgame-andariel', 'Andariel', 1, 'Uniques, sets and jewellery.', 'Maxroll starter-tagged cold farm close to the waypoint.', [maxFreezing(), d2data()], true),
  farm('endgame-cows', 'The Secret Cow Level', 5, 'Bases, charms, runes, gems and jewels.', 'Starter-tagged farm on both Maxroll pages and strong without a sunder charm.', [maxFreezing(), maxExploding(), d2data()], true),
  farm('endgame-stony-tomb', 'Stony Tomb', 2, 'All item types, area level 85 drops and leveling.', 'Starter-tagged farm on both the cold and fire pages.', [maxFreezing(), maxExploding(), d2data()], true),
  farm('endgame-ancient-tunnels', 'Ancient Tunnels', 2, 'All item types, area level 85 drops and leveling.', 'Maxroll starter-tagged farm and the 2022 Hell run says the build crushed the tunnels.', [maxFreezing(), hell(4041), d2data()], true),
  farm('endgame-arachnid-lair', 'Arachnid Lair', 3, 'All item types and area level 85 drops.', 'Maxroll starter-tagged cold farm.', [maxFreezing(), d2data()], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and leveling.', 'Maxroll starter-tagged cold stop next to the waypoint.', [maxFreezing(), d2data()], true),
  farm('endgame-nihlathak', 'Nihlathak', 5, 'Keys, all item types and leveling.', 'Maxroll starter-tagged cold stop.', [maxFreezing(), d2data()], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and leveling.', 'Maxroll starter-tagged fire stop right next to the waypoint.', [maxExploding(), d2data()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and leveling.', 'Maxroll starter-tagged fire stop with fast resets.', [maxExploding(), d2data()], true),
  farm('endgame-countess', 'The Countess', 1, 'Runes and experience; she is cold and fire immune.', 'She is still killable when the Valkyrie and mercenary finish her; run her at players 1 for runes.', [hell(701), hell(1226), maxFreezing(), d2data()], undefined, 'players 1'),
  farm('endgame-pit', 'The Pit', 1, 'All item types, area level 85 drops and leveling.', 'Maxroll lists it as an endgame farm once the core gear is ready.', [maxFreezing(), d2data()]),
  farm('endgame-travincal', 'Travincal', 3, 'Gearing, runes, charms and gold.', 'Maxroll non-starter farm; dense council packs reward pierce and fire damage.', [maxFreezing(), maxExploding(), d2data()]),
  farm('endgame-chaos', 'Chaos Sanctuary and Diablo', 4, 'All item types, area level 85 drops and Diablo.', 'Seal bosses are always fire but not always both immune, so skip or reroll bad rolls.', [maxFreezing(), hell(11251), d2data()]),
  farm('endgame-baal', 'Worldstone Keep, Throne and Baal', 5, 'All item types, maximum area level and leveling.', 'The final farm once pierce and skills are in place; bosses are the worst part for this build.', [maxFreezing(), maxExploding(), hell(15548), d2data()]),
  farm('endgame-terror-zones', 'Terror zones', 5, 'Experience and drops of all item types.', 'Maxroll adds terror zones through the tier list; the 2026 run levels them at players 8.', [maxFreezing(), hcHell(105), d2data()], undefined, 'players 8 in the 2026 run', 'Check the current terror zone; it can roll in any act.'),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Elemental Bowazon that levels as a pure fire Exploding Arrow archer, takes one Akara respec at level 49 in Nightmare Act 4, then switches to Freezing Arrow with Immolation Arrow for a dual-element bow build. It stacks bow skills, attack speed, pierce and mana sustain on cheap runewords before the top-end Faith or Ice bows.',
  summarySources: [maxFreezing(), maxExploding(), guide(56), nightmare(8325), hcHell(15990), maxLeveling()],
  skillPlan: {
    currentAt75:
      'At level 75 the level page spends 78 points: 20 Immolation Arrow, 16 Freezing Arrow, 16 Cold Arrow, 7 Exploding Arrow, 6 Pierce, and 1 point each in Fire Arrow, Magic Arrow, Multiple Shot, Ice Arrow, Critical Strike, Penetrate, Dodge, Avoid, Evade, Inner Sight, Slow Missiles, Decoy and Valkyrie.',
    finalTarget:
      'At 75 with all quests the build has 86 points: Freezing Arrow 20, Cold Arrow 20, Immolation Arrow 20, Exploding Arrow 7, Pierce 6, and the same 13 one-point skills. After 75, raise Exploding Arrow to 20, Pierce to base 9 for 69% with no plus skills, Fire Arrow toward 20, then Dodge, Avoid and Evade evenly; add Guided Arrow and Strafe if you build Hustle.',
    remaining:
      "The 8 Nightmare and Hell quest skill points (4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual) go to Freezing Arrow 16 to 20 and Cold Arrow 16 to 20, reaching 86 points at 75. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go into Vitality.",
    differenceNote:
      'The 2022 softcore run maxed Exploding Arrow and Fire Arrow and skipped Immolation Arrow, while the 2026 hardcore run and both Maxroll pages max Immolation Arrow with Exploding Arrow as the synergy. The older Exploding Arrow line is still viable.',
    sources: [maxFreezing(), maxExploding(), guide(58), nightmare(8325), hcNightmare(6976), hell(15740), hcHell(15993), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '60 total at level 75 (40 allocated); 30 for Breast Plate, 55 for Mage Plate, 60 for Plated Belt and 87 for a Matriarchal Bow.',
      note: 'Strength only unlocks gear and adds no elemental damage. The plan stops at 60 for Plated Belts and 3-socket armor bases; top-end bows need 87 to 134.',
      sources: [d2data(), normal(1968), nightmare(8360), hell(15712), maxFreezing()],
    },
    {
      stat: 'Dexterity',
      target: '60 total at level 75 (35 allocated); 28 for Hunter\'s Bow, 45 for Stag Bow, 60 for Reflex Bow and 187 for a Matriarchal Bow.',
      note: 'Dexterity meets bow bases and adds attack rating for the hit check that enables piercing, but the elemental explosions ignore attack rating. No shield means no block target.',
      sources: [d2data(), normal(332), frostmaiden(300), nightmare(8360), hell(15712), maxFreezing()],
    },
    {
      stat: 'Vitality',
      target: "310 total at level 75 (290 allocated), plus 10 from Nightmare and Hell Lam Esen's Tome.",
      note: 'Vitality gives 3 life per point and takes every spare point. The build is a glass cannon with no shield, so life is the safety buffer.',
      sources: [d2data(), normal(139), frostmaiden(369), hell(15712), maxFreezing()],
    },
    {
      stat: 'Energy',
      target: "25 total at level 75 (10 allocated); keep 10 to 25 points for mana comfort or copy Maxroll's 100+ Energy target.",
      note: 'Energy gives 1.5 mana per point and improves potion crit chance; Freezing Arrow costs 36 plus 1 per level, and Insight or mana per kill covers the rest. Maxroll wants 124 points in Energy, which comes out of Vitality.',
      sources: [d2data(), hcNormal(1234), hcNormal(1294), hell(15721), maxFreezing(), maxExploding()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might or Holy Freeze aura.',
    note: 'Hire from Greiz. Might is the cold page pick for single-target and cold immune damage, while Holy Freeze is what both playthroughs finished on and the fire page wants. Shift plus 1 to 4 or drag a potion onto the portrait to heal him, thawing and antidote potions grant him resistances, and reviving costs up to 50,000 gold.',
    differenceNote:
      "Maxroll's Freezing Arrow page takes Might, while the Exploding Arrow page takes Holy Freeze and refuses Might. MrLlamaSC 2021 wanted Might, the 2022 softcore run hired Holy Freeze after Nightmare Baal, and the 2026 hardcore run also ran Holy Freeze.",
    sources: [maxFreezing(), maxExploding(), guide(724), nightmare(11339), hcNightmare(7507), hcNormal(1971), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Increased Attack Speed (IAS)',
      target: '75% total IAS with a Faith Matriarchal Bow and Hustle prebuff; the Ice Matriarchal Bow swap maxes out at the 8 frame breakpoint.',
      note: 'Maxroll gives these two numbers and defers full weapon tables to the d2planner.',
      sources: [maxFreezing(), maxExploding()],
    },
    {
      name: 'Observed bow speed reads',
      target: 'Two Shaels read 35 IAS on a Reflex Bow and three read 56; five Shaels beat a Zephyr on a 5-socket bow.',
      note: "MrLlamaSC reads these from the in-game calculator; an Edge bow's 35% IAS reaches the next breakpoint.",
      sources: [hell(4341), hell(15794), hcHell(16078), hcNightmare(576), d2data()],
    },
    {
      name: 'Chance to Pierce',
      target: '6 base points for 67% with Peace and 69% with Peace plus Lore; Razortail adds 33%.',
      note: 'Pierce table from d2data: slvl 1 24%, 2 35%, 3 43%, 4 50%, 5 55%, 6 60%, 7 63%, 8 67%, 9 69%, 10 72%.',
      sources: [d2data(), maxFreezing(), maxExploding(), hcHell(15993)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'Early breakpoints only; the source guides give no numeric target.',
      note: "Maxroll says FHR is not required for survivability, and the frostmaiden guide calls the Amazon's FHR average.",
      sources: [maxFreezing(), maxExploding(), frostmaiden(413)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: 'Not required for bow attacks; Teleport is for travel only.',
      note: 'The Amazon has the worst casting breakpoints in the game, so do not rely on Teleport in combat.',
      sources: [frostmaiden(396), maxFreezing()],
    },
    {
      name: 'Cold immunity breaking',
      target: 'Cold Rupture brings cold immunes to 95% resistance; pair it with -enemy cold resistance.',
      note: 'Infinity Conviction can also help break some immunities.',
      sources: [maxFreezing()],
    },
    {
      name: 'Freeze in Hell',
      target: 'Freezing Arrow still freezes monsters in Hell.',
      note: 'Freeze length comes from Ice Arrow at +5% per level, but this plan keeps Ice Arrow at one point.',
      sources: [hcNightmare(7636), hell(15733), d2data()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Best bow conflict',
      text: 'Maxroll rates Ice first for cold with Faith and Mist behind it, while the fire page calls Faith the best bow by far. Use Ice for a cold focus, Faith for the fire hybrid and M\'avina\'s Caster as the cheap set; all agree the Matriarchal Bow base is the one to use.',
      sources: [maxFreezing(), maxExploding(), guide(399), d2data()],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll wants Might on the cold page and Holy Freeze on the fire page, while MrLlamaSC 2021 wanted Might. Both playthroughs finished on Holy Freeze, so either aura is current and the endgame gear is the same.',
      sources: [maxFreezing(), maxExploding(), guide(724), nightmare(11339), hcNightmare(7507)],
    },
    {
      title: 'Energy conflict',
      text: 'Maxroll asks for 124 Energy on the cold page and 50 on the fire page, while both playthroughs finished on 10 to 25. Pick the bigger mana pool if you value potion crits over life, or keep 10 to 25 with Insight and mana per kill.',
      sources: [maxFreezing(), maxExploding(), guide(249), frostmaiden(334), hell(15721), hcHell(15978)],
    },
    {
      title: 'Fire skill conflict',
      text: 'The 2022 softcore run and the fire page max Exploding Arrow and Fire Arrow, while the 2026 hardcore run and the cold page max Immolation Arrow with Exploding Arrow as its synergy. The newest line maxes Immolation Arrow first, and the older line still works.',
      sources: [hell(15740), maxExploding(), guide(74), hcNightmare(7365), maxFreezing()],
    },
    {
      title: 'Pierce amount conflict',
      text: 'MrLlamaSC 2021 takes one point and relies on Razortail for over 100%, while both current Maxroll pages want 67% to 69% first. Six base points with Peace give 67%, and Peace plus Lore gives 69%.',
      sources: [guide(359), hcHell(15993), maxFreezing(), maxExploding(), nightmare(689)],
    },
    {
      title: 'Valkyrie conflict',
      text: 'Maxroll takes one point plus the prerequisite chain, while the 2026 hardcore run skips the chain and lets Peace proc her. Take the four-point chain if you want a recastable Valkyrie.',
      sources: [maxFreezing(), maxExploding(), guide(90), nightmare(8430), hcHell(16000)],
    },
    {
      title: 'Stat priority conflict',
      text: 'Maxroll takes enough Strength and Dexterity for gear and puts 100+ into Energy, while MrLlamaSC takes no extra Dexterity because Freezing Arrow ignores attack rating. The 2022 run still took Dexterity to 28 early and 60 by Hell, so meet the bow caps and stop there unless you want the arrow hit rate.',
      sources: [maxFreezing(), frostmaiden(300), normal(332), hell(15712), hcHell(15968)],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore caps resistances at 75% before Nightmare and Hell, over-levels to 38 to 40 and 65 or more, and leaves Nightmare at 63 before finishing Hell at 77. Softcore can enter Hell at 55 and let the Valkyrie and mercenary handle dual immunes.',
      sources: [maxLeveling(), maxFreezing(), hcNightmare(6929), hcNightmare(10366), hcHell(16301), hell(62)],
    },
    {
      title: 'RotW runewords not in the rune data',
      text: 'Hustle, Hysteria and Mania are absent from the rune data, so this plan uses Peace, Lore, Treachery and a +3 bow skills base as the practical route. Add Strafe and Guided Arrow if you build Hustle for its Burst of Speed prebuff.',
      sources: [maxFreezing(), maxExploding(), hcNightmare(291), hcHell(3572), d2data()],
    },
    {
      title: 'Level 75 endpoint',
      text: 'The level page ends at 75 with 78 skill points and 375 stat points, including the 5 Normal Lam Esen points. The 8 Nightmare and Hell quest skill points and 10 Nightmare and Hell Lam Esen stat points are saved for this page.',
      sources: [maxFreezing(), maxExploding(), hcNormal(5938), src(SOURCE.d2data, undefined, { derived: true })],
    },
  ],
}
