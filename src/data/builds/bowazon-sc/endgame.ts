import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const maxroll = () => src(SOURCE.maxrollStrafe)
const maxrollMulti = () => src(SOURCE.maxrollMultiShot)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.guide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nm1 = (at: number) => src(SOURCE.nightmare1, at)
const nm2 = (at: number) => src(SOURCE.nightmare2, at)
const hell1 = (at: number) => src(SOURCE.hell1, at)
const hell2 = (at: number) => src(SOURCE.hell2, at)
const hcNormal = (at: number) => src(SOURCE.rotwHcNormal, at)
const hcNm = (at: number) => src(SOURCE.rotwHcNightmare, at)
const hcHellPrep = (at: number) => src(SOURCE.rotwHcHellPrep, at)
const hcHell = (at: number) => src(SOURCE.rotwHcHell, at)
const d2data = () => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  act: number,
  target: string,
  why: string,
  sources: SourceRef[],
  starter?: boolean,
  players?: string,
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
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 1, 'Pul, Lum, Ko and Shael runes plus elite bow drops.', 'Players 1 rune stop close to the waypoint, good for upgrades toward Peace, Insight and Hearth.', [hell1(1847), hell2(1934), d2data()], true, 'players 1'),
  farm('endgame-mausoleum', 'Mausoleum', 1, 'All item types, maximum area level and leveling.', 'Maxroll starter-tagged farm for the Buriza starter setup.', [maxroll()], true),
  farm('endgame-pit', 'The Pit', 1, 'All item types, maximum area level and leveling.', 'Maxroll starter-tagged farm with high area level and good density.', [maxroll()], true),
  farm('endgame-travincal', 'Travincal', 3, 'Gearing, runes, charms and gold.', 'Maxroll non-starter farm and a stop on the 2023 Hell push.', [maxroll(), hell2(753)]),
  farm('endgame-lower-kurast', 'Lower Kurast', 3, 'Charms, bases, gems and runes.', 'Pop every chest, skeleton, basket and log; a wonderful spot for charms and bases.', [hell1(6295), hell2(32)], undefined, 'players 7 or 8'),
  farm('endgame-chaos', 'Chaos Sanctuary', 4, 'All item types, maximum area level and Diablo.', 'Strong density and Diablo, but Maxroll lists it as a non-starter farm.', [maxroll(), hell2(3102)]),
  farm('endgame-cows', 'The Secret Cow Level', 5, 'Bases, charms, runes, gems and jewels.', 'Starter-tagged farm; the build begins to shine at players 3 and up, and magic find prefers players 1 to 2 in spots without demons.', [maxroll()], true, 'players 3 and up'),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 5, 'Gearing, gold and leveling.', 'Maxroll starter-tagged stop next to the waypoint with fast resets.', [maxroll(), hell2(4837)], true),
  farm('endgame-shenk', 'Shenk the Overseer', 5, 'Gearing, gold and leveling.', 'Maxroll starter-tagged gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-pindleskin', 'Pindleskin', 5, 'Gearing, gold and leveling.', 'Maxroll starter-tagged gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 5, 'All item types, maximum area level and leveling.', 'Maxroll endgame farm for high area level and experience.', [maxroll(), hell2(5813)]),
  farm('endgame-baal', 'Baal and the Waves', 5, 'Uniques, sets, maximum area level and leveling.', 'The final boss farm once your attack rating and pierce are in place.', [maxroll(), hell2(5813)]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Physical Bowazon that levels with Critical Strike, Multiple Shot and Guided Arrow into a level 37 respec, then uses Strafe and Guided Arrow for Hell. It relies on attack rating, pierce and cheap runewords and becomes a strong ranged farmer once the bow and caster gear come together.',
  summarySources: [maxroll(), maxrollMulti(), leveling(), nm1(5236), hcHell(15016)],
  skillPlan: {
    currentAt75:
      'At level 75 the level page spends 78 points: 20 Guided Arrow, 20 Penetrate, 14 Strafe, 8 Multiple Shot, 6 Pierce, 4 Critical Strike, and 1 point each in Magic Arrow, Cold Arrow, Dodge, Avoid, Evade and Inner Sight. With Peace equipped, Pierce is slvl 8 for 67% and Multiple Shot is slvl 10 for 11 arrows.',
    finalTarget:
      "Maxroll's strafe line maxes Strafe, Guided Arrow, Multiple Shot to 24 arrows, Critical Strike and Penetrate. The multiple shot line maxes Pierce to 69%, Multiple Shot to 24 arrows, Critical Strike, Penetrate to 95% chance to hit, Guided Arrow, Magic Arrow and Strafe to proc Mania. Raising Valkyrie to 15 base reaches slvl 17 with Peace and upgrades her weapon to a War Pike.",
    remaining:
      "The 8 Nightmare and Hell quest skill points (4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual) are saved for this page; with all 12 quest points at 75 the build has 86 points. Put them into one Pierce (to 7), Slow Missiles 1, Decoy 1 and five Valkyrie (to 5) to match the planned 86-point allocation. The 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) go into Vitality. After 75, raise Valkyrie to 15 base for the slvl 17 War Pike tier with Peace, then Critical Strike and Multiple Shot toward 24 arrows, then Pierce for 71% or more if you drop Peace.",
    differenceNote:
      "The 2023 softcore run skipped Strafe and finished Hell around level 65 with Guided Arrow 20, Penetrate 20, Multiple Shot 7, Pierce 4, Critical Strike 3, Valkyrie 14 and one point each in Dodge, Avoid, Evade, Magic Arrow and Cold Arrow. The 2026 Hardcore run maxed Strafe and Guided Arrow and put leftover points into the Valkyrie chain and Multiple Shot. The exact 86-point spread here is derived from those reports and Maxroll's targets.",
    sources: [maxroll(), maxrollMulti(), guide(65), hell2(8730), hcHell(15016), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '94 total at level 75 (74 allocated); 76 for Blade Bow, 89 for Diamond Bow, 97 for Crusader Bow with Insight\'s +5, 134 only for Windforce.',
      note: 'Strength only unlocks gear and does not add damage. The level 75 plan covers Blade Bow and Diamond Bow and reaches Crusader Bow with Insight, while Windforce is a separate 134 Strength commitment.',
      sources: [d2data(), guide(262), hell1(3379), hcHell(15004), maxroll()],
    },
    {
      stat: 'Dexterity',
      target: '132 total at level 75 (107 allocated); 119 for Blade Bow, 121 for Crusader Bow, 132 for Diamond Bow, 167 only for Windforce.',
      note: 'Dexterity raises bow damage and attack rating, so it is the one offensive stat. There is no shield and no block plan on a bow build.',
      sources: [d2data(), normal(396), guide(306), hell1(3379), maxroll()],
    },
    {
      stat: 'Vitality',
      target: '194 total at level 75 (174 allocated), plus 10 from Nightmare and Hell Lam Esen\'s Tome.',
      note: 'Vitality gives 3 life per point and absorbs everything the gear does not need. The build is a glass cannon with no shield, so life is the safety buffer.',
      sources: [d2data(), normal(174), guide(265), hell1(3379), maxroll()],
    },
    {
      stat: 'Energy',
      target: '35 total at level 75 (20 allocated); keep 10 to 20 points for mana quality of life.',
      note: 'Energy gives 1.5 mana per point. Multiple Shot and Guided Arrow drain mana fast early, and keeping 10 to 20 points is fine once Insight covers the rest.',
      sources: [d2data(), nm1(5346), hell1(3350), guide(273), maxrollMulti()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura.',
    note: 'Hire from Greiz. Might plus Insight and later Pride is the damage default; Blessed Aim or Holy Freeze are the hit-rate and survivability picks, which is what the 2026 Hardcore run used. Shift plus 1 to 4 or drag a potion onto the portrait to heal him, thawing and antidote potions grant him resistances, and reviving costs up to 50,000 gold.',
    differenceNote:
      'Maxroll uses Might with Insight then Pride, MrLlamaSC 2021 suggests an Act 1 Faith mercenary with Windforce or an Act 2 Blessed Aim, Might or Holy Freeze mercenary, the 2023 softcore run hired Might once Insight existed, and the 2026 Hardcore run hired Blessed Aim and preferred Holy Freeze in Hell.',
    sources: [maxroll(), maxrollMulti(), guide(827), nm1(7784), hcNormal(4173), hcHell(2630), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Increased Attack Speed (Strafe)',
      target: '4/2/6 maximum frame breakpoint with level 12 Fanaticism, Hustle buff and 19% off-weapon IAS.',
      note: 'Maxroll gives the maximum Strafe breakpoint and defers weapon-specific tables to the d2planner. Treachery\'s 45% IAS and IAS gloves are the main off-weapon sources.',
      sources: [maxroll(), nm2(3762)],
    },
    {
      name: 'Observed bow speed reads',
      target: 'Double Bow (-10 speed) reads 11 frame Strafe; a 0 speed siege bow reads 13 frame Strafe.',
      note: 'MrLlamaSC reads these on the in-game calculator. A better socket shifts his Strafe read by one frame and matters more for Multiple Shot.',
      sources: [hcHellPrep(3212), hcHellPrep(12085), d2data()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '32% minimum.',
      note: 'Maxroll aims for at least 32% FHR. The multiple shot guide says FHR is not required for survivability but early breakpoints can be used; Smoke and Duress give 20% each.',
      sources: [maxroll(), maxrollMulti(), d2data()],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: 'Not required.',
      note: 'The Amazon has the worst cast frames in the game, so Teleport is for travel and skipping packs only.',
      sources: [maxroll(), normal(227), guide(493)],
    },
    {
      name: 'Chance to Pierce',
      target: '69% at slvl 9, 100% with Razortail\'s 33% piercing attack.',
      note: 'With Peace\'s +2 skills, 7 base points in Pierce is slvl 9 and 69%. Razortail adds 33% on top for 100%.',
      sources: [maxroll(), maxrollMulti(), nm2(78), d2data()],
    },
    {
      name: 'Chance to Hit',
      target: '95% against Act 5 Hell super uniques on the starter setup and 95% chance to hit as the Penetrate target.',
      note: 'Attack rating from Penetrate, Strafe, Angelic pieces and charms matters more than raw Dexterity once your bow caps are met.',
      sources: [maxroll(), maxrollMulti(), guide(306)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Bow hierarchy conflict',
      text: 'Maxroll Season 16 lists Eternity as the top bow and says it out-damages Windforce and Faith, while MrLlamaSC calls Windforce and Faith the two main bows. This plan treats Eternity as the top-end target, Windforce as the affordable endgame bow and Insight or Cliffkiller as the bridge.',
      sources: [maxroll(), guide(442), maxrollMulti(), hell1(3458), hcHell(15065)],
    },
    {
      title: 'Amulet conflict',
      text: "MrLlamaSC picks Highlord's Wrath over Mara's, while Maxroll makes Atma's Scarab the Strafe standard because Amplify Damage breaks physical immunities. Use Atma's by default and Highlord's when something else already breaks immunities.",
      sources: [guide(494), maxroll(), d2data()],
    },
    {
      title: 'Mercenary aura conflict',
      text: 'Maxroll uses Might plus Insight and Pride, MrLlamaSC suggests Act 1 Faith or Act 2 Blessed Aim, Might or Holy Freeze, the 2023 softcore run used Might, and the 2026 Hardcore run hired Blessed Aim and preferred Holy Freeze in Hell.',
      sources: [maxroll(), guide(827), nm1(7784), hcNormal(4173), hcHell(2630)],
    },
    {
      title: 'Cheap armor versus currency armor',
      text: "Both MrLlamaSC runs actually wore Peace and then Treachery because the rune cost is low, while Maxroll's Standard setup uses Fortitude or jeweled rare armor and a Jeweler's Diadem. Peace and Treachery are the budget route.",
      sources: [maxroll(), nm1(7634), hell2(8756), hcHell(15101)],
    },
    {
      title: 'Strafe versus Multiple Shot',
      text: 'The 2023 softcore run never took Strafe and cleared Hell with Guided Arrow and Multiple Shot, while the 2026 Hardcore run maxed Strafe and Guided Arrow for the attack rating. Maxroll has a dedicated guide for each line.',
      sources: [hell2(8730), normal(13698), hcHell(15016), maxroll(), maxrollMulti()],
    },
    {
      title: 'Insight in bows',
      text: 'D2R allows Insight in bows and crossbows even though the d2data runes file predates that change. Both playthroughs made Insight in a Double Bow and Maxroll lists Insight bows and Partizan.',
      sources: [nm1(7488), hcNormal(10324), maxroll(), d2data()],
    },
    {
      title: 'Physical immunes',
      text: "Atma's Scarab Amplify Damage is the main breaker for the Strafe setup, Magic Arrow is the pre-sunder answer because it converts physical damage to magic, and MrLlamaSC keeps one point in Cold Arrow or Magic Arrow.",
      sources: [maxroll(), maxrollMulti(), guide(96), d2data()],
    },
    {
      title: 'Multiple Shot mechanics',
      text: 'Multiple Shot deals 75% of weapon damage, caps at 24 arrows and only the two central arrows apply on-hit effects like Crushing Blow or Amplify Damage. It has a 4 frame next hit delay and cannot shotgun one target.',
      sources: [maxrollMulti(), hcNm(4021), hcNormal(923), d2data()],
    },
    {
      title: 'Strafe and Guided Arrow mechanics',
      text: 'Strafe deals full weapon damage and adds up to 200% attack rating and 100% damage at level 20, but it roots you in place. Guided Arrow always hits, bypasses the hit check, can still be blocked and becomes free past slvl 32.',
      sources: [hcNm(3985), hcNm(4042), hcNormal(2776), maxrollMulti(), d2data()],
    },
    {
      title: 'Tooltip and Peace bonuses',
      text: 'Peace adds +2 Amazon skills, so Pierce at 7 base points is slvl 9 and 69%. MrLlamaSC reports about 50% pierce with two base points plus Peace and 175% attack rating on Penetrate at slvl 15, which matches the game formulas.',
      sources: [nm2(78), nm2(81), maxroll(), d2data()],
    },
    {
      title: 'Valkyrie and Peace',
      text: 'Peace procs a level 15 Valkyrie on striking so you do not need points for a tank early. Valkyrie upgrades to a War Pike at slvl 17, which is why the endgame plan raises her to 15 base with Peace equipped.',
      sources: [hcNm(3830), nm1(7929), hcHell(9903), hcHell(9711), d2data()],
    },
    {
      title: 'Imbue target',
      text: 'The 2023 run imbued a Diadem while the 2026 Hardcore run held the imbue for a helm or boots. There is no bow-specific imbue target, so use it on the slot you need.',
      sources: [normal(4035), hcNm(8153), d2data()],
    },
    {
      title: 'Level 99 point budget',
      text: 'A level 99 character with all quests has 110 skill points. The 2021 guide spends them on maxed Guided Arrow, Strafe, Multiple Shot, Critical Strike and Penetrate, one point in Pierce, optional Valkyrie and one point in Cold Arrow or Magic Arrow.',
      sources: [guide(65), guide(55), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore caps cold, fire and lightning resistance at 75% before Nightmare and Hell, over-levels to 38 to 40 before Nightmare and 65 or more before Hell, and the 2026 run enters Hell at 64 and finishes at 79. It also swaps in Crown of Ages, rare tri-resist boots, life grand charms and Chains of Honor.',
      sources: [leveling(), maxroll(), hcHellPrep(13), hcHellPrep(215), hcHell(15232), hcHell(9517), hcHell(2630)],
    },
  ],
}
