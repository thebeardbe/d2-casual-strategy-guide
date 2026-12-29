import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollLightningStrike)
const maxrollFury = () => src(SOURCE.maxrollLightningFury)
const maxrollJab = () => src(SOURCE.maxrollJabFend)
const patch = () => src(SOURCE.patch24)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const ubersPrep1 = (at: number) => src(SOURCE.ubersPrep1, at)
const ubersPrep2 = (at: number) => src(SOURCE.ubersPrep2, at)
const javazon2025Normal = (at: number) => src(SOURCE.javazon2025Normal, at)
const d2data = () => src(SOURCE.d2data)

function farm(
  id: string,
  name: string,
  difficulty: FarmStop['difficulty'],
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
    difficulty,
    act,
    target,
    why,
    ...(players ? { players } : {}),
    ...(starter ? { starter: true } : {}),
    sources,
  }
}

const farmingSpots: FarmStop[] = [
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune and key stop that this character handles well.', [maxroll(), hell(789)], true, 'players 1 for runes, players 3 for keys'),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, maximum area level and experience.', 'Dense low-life monsters, and even lightning immune Dark Archers melt with the Infinity spear.', [maxroll()], true, 'single player /players7, online 3-8'),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms, gems, jewellery and Key of Hate.', 'No natural lightning immunes, and the Specters and super chests make it a strong stop.', [maxroll(), hell(3261), ubersPrep1(3692)], true, 'players 3 for keys'),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Starter-friendly key target.', [maxroll()], true),
  farm('endgame-ruined-temple', 'Ruined Temple', 'hell', 3, 'All item types and maximum area level.', 'Dense monsters in a high area level, listed as a starter farm.', [maxroll()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques, sets and jewellery.', 'Fast kills with a good map; the 2023 run considered 10 to 15 runs for a Shako or Kira\'s.', [maxroll(), ubersPrep1(757)], true, 'players 1'),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms and gold.', 'High Council and poppables make it a gearing and gold stop.', [maxroll(), hell(5084)]),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, maximum area level and leveling.', 'High lightning resistance and immunities are solved by the self-wielded Infinity spear.', [maxroll()], false, 'single player /players3-8, online 3-8'),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 5, 'Runes, bases, charms, gems and jewels.', 'The 2023 run farms cows in the endgame and Lightning Strike clears the dense packs.', [hell(789), ubersPrep1(757)]),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-tagged farm spot next to the waypoint.', [maxroll(), leveling()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-tagged gearing, gold and leveling stop.', [maxroll()], true),
  farm('endgame-nihlathak', 'Halls of Pain and Nihlathak', 'hell', 5, 'Key of Destruction.', 'Snakes and Gloams make it dangerous; teleport, Lower Resist and blast, and drop to players 1 if needed.', [ubersPrep2(723), ubersPrep2(941), ubersPrep2(1471)], false, 'players 1'),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, maximum area level and leveling.', 'Maxroll says the build kills Baal in a split second once geared, but lists it as a non-starter farm.', [maxroll()], false, 'single player /players3-8, online 3-8'),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, maximum area level and leveling.', 'Top boss farm once you have the gear for the waves and lightning immunes.', [maxroll()], false, 'single player /players3-8, online 3-8'),
  farm('endgame-ubers', 'Ubers (Lilith, Duriel, Izual and Uber Tristram)', 'hell', 5, 'Organs and Hellfire Torch.', 'Maxroll calls this the fastest Uber Boss killer in the game.', [maxroll()], false, 'any player count'),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Charged Strike Javazon that levels with Poison Javelin and Exploding Arrow, respecs at 38 into Charged Strike and Lightning Strike, and melts bosses and dense Hell packs with lightning bolts, Lower Resist and Infinity support. It is ranged, cheap to start and one of the fastest Uber boss killers once the gear comes together.',
  summarySources: [maxroll(), leveling(), normal(13420), patch()],
  skillPlan: {
    currentAt75:
      'At level 75 the level page has 20 Charged Strike, 20 Lightning Strike, 20 Power Strike, 9 Lightning Bolt, 2 Pierce, and 1 point each in Jab, Poison Javelin, Critical Strike, Penetrate, Dodge, Avoid and Evade, for 78 points spent.',
    finalTarget:
      'Max Charged Strike, Lightning Strike, Power Strike and Lightning Bolt, 5 Pierce, 9 Valkyrie, 3 each in Dodge, Avoid and Evade, and 1 each in Jab, Poison Javelin, Critical Strike, Penetrate, Inner Sight, Slow Missiles and Decoy for 110 points at level 99.',
    remaining:
      'The 8 Nightmare and Hell quest skill points (4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual) are not on the level pages, and with all 12 quest points at 75 the build has 86 points. Put all 8 into Lightning Bolt (1, to 10), Pierce (3, to 5), Inner Sight 1, Slow Missiles 1, Decoy 1 and Valkyrie 1, then spend levels 76+ on Lightning Bolt to 20, Dodge, Avoid and Evade to 3 each and Valkyrie to 9 for 110 points at 99; put the 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) into Vitality.',
    differenceNote:
      "Maxroll's printed respec spends 9 points in Lightning Fury while this build uses Lightning Strike, the third Charged Strike synergy and endgame density skill. Valkyrie is last in the Maxroll max order, so it stays partial until the very end, and Pierce starts at 2 on the level page because the other three points are Nightmare quest points.",
    sources: [maxroll(), leveling(), patch(), normal(116), hell(82), ubersPrep2(31), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '60 for all gear, 77 for Dusk Shroud, 110 for War Belt, 114 for a Matriarchal Spear and 156 only for a Monarch.',
      note: "Strength does not raise Charged Strike or Lightning Strike damage. Stop at 60 for shopped gear, 77 for Enigma or Chains of Honor, 110 for Thundergod's Vigor, 114 for a self-wielded Infinity Matriarchal Spear, and take 156 for a Monarch only if you commit to Spirit or Stormshield.",
      sources: [leveling(), maxroll(), guide(392), guide(608), d2data()],
    },
    {
      stat: 'Dexterity',
      target: "47 for Maiden Javelin, 109 for Titan's Revenge, 142 for Infinity Matriarchal Spear and 151 for Thunderstroke.",
      note: "Dexterity gates javelin and spear bases and raises block chance, not damage. Maxroll's Starter variant tops up to 75% block with a shield, the Standard Infinity spear has no off-hand, and the softcore playthrough keeps gear-only Dexterity.",
      sources: [leveling(), maxroll(), guide(453), nightmare(1102), ubersPrep2(146), d2data()],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points, for 333 Vitality at level 75 with base Energy.',
      note: 'Each point gives 3 life; with 375 allocated points at 75 your character stats are 60 Strength, 47 Dexterity, 333 Vitality and 15 Energy. The 10 Nightmare and Hell Lam Esen points go into Vitality.',
      sources: [leveling(), guide(294), d2data(), javazon2025Normal(6618)],
    },
    {
      stat: 'Energy',
      target: 'Base 15; none after the respec.',
      note: 'Maxroll spends 15 points in Energy at levels 14 to 16 for early Exploding Arrow mana, but the respec refunds it and MrLlamaSC spends none. Mana comes from potions, mana per kill, leech and the Insight mercenary.',
      sources: [leveling(), guide(413), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Holy Freeze mercenary with Insight for general play, Act 1 Cold Rogue with Faith for the Standard setup, or Act 5 Frenzy with two Plague for Ubers.',
    note: "Holy Freeze slows packs and Insight solves mana; the playthrough hired Prayer in Normal Act 4, gave him Malice, Goldskin and a resist helm, and wanted a Holy Freeze roll. Bulwark, Hearth and Cure are cheap mercenary helm runewords he rates.",
    differenceNote:
      "Maxroll's Starter uses Act 2 Insight with Hustle for Fanaticism, Standard uses an Act 1 Cold Rogue with Faith, and Ubers uses an Act 5 Frenzy mercenary with two Plague for the high-level Lower Resist proc; the playthrough used Act 2 Insight and still cleared Hell.",
    sources: [maxroll(), leveling(), normal(3504), nightmare(2382), nightmare(6957), d2data()],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Increased Attack Speed (Charged Strike)',
      target: '50% with javelins, 48% on the Ubers variant and 95% ideal on the Starter variant.',
      note: 'Maxroll leveling calls 50% the highest Charged Strike breakpoint reachable with javelins; the Starter and Ubers variants list different targets because weapon bases use different ladders.',
      sources: [leveling(), maxroll()],
    },
    {
      name: 'Increased Attack Speed (playthrough)',
      target: '30% to 40% is the soft target.',
      note: "The 2023 Hell run called 30% to 40% nice for Charged Strike with white javelins; dual Death's gives 30%.",
      sources: [hell(100), normal(10172)],
    },
    {
      name: 'Faster Cast Rate (FCR)',
      target: '68% minimum for teleport mobility on the Standard variant.',
      note: 'FCR only speeds up Teleport because the damage skills use attack speed, and the Amazon has poor cast frames.',
      sources: [maxroll(), guide(493)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '32%.',
      note: 'Maxroll lists 32% as the minimum FHR target.',
      sources: [maxroll()],
    },
    {
      name: 'Chance to Block',
      target: '75% optional on the Starter variant with a shield; gear only on Standard and Ubers.',
      note: 'Maxroll Starter wants maximum block with a shield, the Standard Infinity spear has no off-hand, and the softcore playthrough skips block for gear-only stats.',
      sources: [maxroll(), guide(453), nightmare(1102)],
    },
    {
      name: 'Attack Rating',
      target: 'Not a damage stat.',
      note: "Charged Strike's bolts always release and cannot be blocked, and Lightning Strike needs no Attack Rating check; Dexterity only unlocks gear and adds block.",
      sources: [maxrollFury(), guide(418), normal(2468)],
    },
    {
      name: 'Chance to Pierce',
      target: 'Not a priority on this build.',
      note: 'Pierce is only a leveling helper here; Lightning Strike chains between enemies instead of relying on piercing attack.',
      sources: [leveling(), maxroll()],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Charged Strike synergy text conflict',
      text: 'Maxroll Lightning Fury mechanics still lists Lightning Fury in the Charged Strike synergy formula, but patch 2.4 removed it and raised Power Strike, Lightning Bolt and Lightning Strike to +14% each. This build uses the patch 2.4 formula.',
      sources: [maxrollFury(), patch(), normal(116)],
    },
    {
      title: 'Respec timing',
      text: 'Maxroll leveling assumes level 38 while its summary says 32+, the 2023 playthrough respecs in Nightmare around the low 40s, and its Ubers prep respecs again at 78 into pure lightning. This plan uses level 38 and keeps later respecs for Ubers prep.',
      sources: [leveling(), nightmare(1056), ubersPrep2(31)],
    },
    {
      title: 'Lightning Fury vs Lightning Strike',
      text: 'Maxroll endgame uses Lightning Strike as the density skill and third Charged Strike synergy, while the 2023 playthrough never uses Lightning Strike and respecs to Lightning Fury at 78. This build follows Maxroll; Lightning Fury belongs to the sibling build.',
      sources: [maxroll(), hell(82), ubersPrep2(31)],
    },
    {
      title: 'Block and softcore stats',
      text: "Maxroll's Starter variant wants 75% block with a shield, the Standard self-wielded Infinity setup has no off-hand, and the softcore playthrough skips block with 81 displayed Strength and 47 Dexterity in Ubers prep.",
      sources: [maxroll(), guide(453), ubersPrep2(80), ubersPrep2(146)],
    },
    {
      title: "Thundergod's Vigor and lightning resistance for Ubers",
      text: "The 2023 run kept a +17 lightning resistance amulet for Uber Mephisto and said you need to stack 300 lightning resistance; Thundergod's Vigor adds lightning absorb.",
      sources: [hell(1229), maxroll(), d2data()],
    },
    {
      title: 'Valkyrie and the Peace proc',
      text: 'The 2021 guide says one hard point in Valkyrie keeps the Peace proc alive, while the 2023 run ran Peace with no hard Valkyrie points and the proc tanked in Hell. One point is recommended, not required.',
      sources: [guide(1022), guide(1032), hell(232), hell(3684)],
    },
    {
      title: 'Spirit vs self-wielded Infinity',
      text: 'Spirit Monarch is the javelin-and-shield option at 156 Strength, while self-wielded Infinity in a Matriarchal Spear is two-handed with no off-hand. Pick one per setup.',
      sources: [maxroll(), hell(3219), ubersPrep1(812)],
    },
    {
      title: 'Lightning immunes and Ubers prep',
      text: 'Lightning immune monsters die to Lower Resist, Infinity or Crack of the Heavens, or to Jab and the mercenary, and lightning plus physical immune Uniques should be skipped. For Ubers the 2023 run farms three keys, carries the wand and blasts with Charged Strike.',
      sources: [maxroll(), hell(613), hell(5204), ubersPrep2(31)],
    },
    {
      title: 'Boss positioning',
      text: 'Stand at 3, 6, 9 or 12 o\'clock on a boss so as many Charged Strike bolts land as possible; size 3 targets usually take every bolt.',
      sources: [maxroll(), maxrollFury()],
    },
    {
      title: 'Crushing Blow and Impale alternative',
      text: 'The stream considered Hone Sundan\'s 45% Crushing Blow for an Impale-based Uber fight, and compared it to a hardcore Javazon that used Impale on Mephisto and Charged Strike on the other two.',
      sources: [hell(4553), ubersPrep1(1836), maxrollJab()],
    },
    {
      title: 'Mercenary care',
      text: 'Mercenaries gain resistances from thawing and antidote potions, revive cost caps at 50,000 gold, and you can feed potions with shift plus 1 to 4 or by dragging them onto the portrait.',
      sources: [maxroll(), normal(3504)],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore caps all resistances at 75 before Nightmare and Hell, uses Stormshield with 75% block, stacks 175 total resistance in Hell, and targets Crown of Ages with Cham and Ber plus Verdungo\'s Hearty Cord. The 2023 run dropped to players 1 in Halls of Pain after repeated deaths at players 3.',
      sources: [leveling(), maxroll(), ubersPrep2(941)],
    },
  ],
}
