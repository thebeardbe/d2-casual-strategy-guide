import type { BuildEndgame, FarmStop, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './endgameMerc'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollHammerdin)
const guide = (at: number) => src(SOURCE.hammerGuide, at)
const paladinLv = (at: number) => src(SOURCE.paladinLeveling, at)
const blockGuide = (at: number) => src(SOURCE.paladinBlock, at)
const breakpoints = () => src(SOURCE.maxrollBreakpoints)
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
  farm('endgame-countess', 'The Countess', 'hell', 1, 'Runes and Key of Terror.', 'Starter-friendly rune stop for Spirit, Lore, Insight, Heart of the Oak and Call to Arms.', [endgame()], true),
  farm('endgame-pit', 'The Pit', 'hell', 1, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop.', [endgame()], true),
  farm('endgame-andariel', 'Andariel', 'hell', 1, 'Uniques, sets and jewelry.', 'Starter-friendly boss stop for uniques, sets and jewelry.', [endgame()], true),
  farm('endgame-cows', 'The Secret Cow Level', 'hell', 1, 'Runes, runeword bases, charms, gems and jewels.', 'Starter-friendly stop for bases, runes and charms.', [endgame()], true),
  farm('endgame-arcane', 'Arcane Sanctuary', 'hell', 2, 'Runes, charms, gems, jewels and jewelry from Specters and super chests.', 'Good for runes and charms, though not marked starter-friendly.', [endgame()]),
  farm('endgame-summoner', 'The Summoner', 'hell', 2, 'Key of Hate.', 'Key target for Uber runs.', [endgame()]),
  farm('endgame-travincal', 'Travincal', 'hell', 3, 'Gearing, runes, charms, gems, jewels and gold.', 'Starter-friendly Council stop for gearing and runes.', [endgame()], true),
  farm('endgame-mephisto', 'Mephisto', 'hell', 3, 'Uniques and sets.', 'Starter-friendly boss stop and a strong gear farm.', [endgame()], true),
  farm('endgame-city-damned', 'City of the Damned', 'hell', 4, 'All item types.', 'Good all item type stop, though not marked starter-friendly.', [endgame()]),
  farm('endgame-river-flame', 'River of Flame', 'hell', 4, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop.', [endgame()], true),
  farm('endgame-chaos', 'Chaos Sanctuary', 'hell', 4, 'All item types, max area level and leveling.', 'Starter-friendly max area level stop; hammers deal 150% damage to demons and undead.', [endgame()], true),
  farm('endgame-diablo', 'Diablo', 'hell', 4, 'Uniques, sets and leveling.', 'Starter-friendly boss kill for uniques, sets and experience.', [endgame()], true),
  farm('endgame-eldritch', 'Eldritch the Rectifier', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [endgame()], true),
  farm('endgame-shenk', 'Shenk the Overseer', 'hell', 5, 'Gearing, gold and leveling.', 'Starter-friendly gearing, gold and leveling stop.', [endgame()], true),
  farm('endgame-pindleskin', 'Pindleskin', 'hell', 5, 'Gearing, gold and leveling.', 'Fast Act 5 target listed by Maxroll leveling.', [leveling()]),
  farm('endgame-drifter-cavern', 'Drifter Cavern', 'hell', 5, 'All item types.', 'Good all item type stop, though not marked starter-friendly.', [endgame()]),
  farm('endgame-nihlathak', 'Nihlathak', 'hell', 5, 'Key of Destruction and leveling.', 'Use Nature\'s Peace to prevent Corpse Explosion.', [endgame()]),
  farm('endgame-worldstone', 'Worldstone Keep and Throne of Destruction', 'hell', 5, 'All item types, max area level and leveling.', 'Max area level stop for items and leveling.', [endgame(), leveling()]),
  farm('endgame-baal', 'Baal and the Waves', 'hell', 5, 'Uniques, sets, max area level and leveling.', 'Max area level boss stop for uniques, sets and leveling.', [leveling(), endgame()]),
]

export const ENDGAME: BuildEndgame = {
  summary:
    'A Blessed Hammer Paladin powered by Concentration and the Blessed Aim and Vigor synergies. You level with Holy Fire and Zeal to 19, respec before Mephisto, then add Holy Shield and 75% block for a tanky Hell farmer.',
  summarySources: [endgame(), leveling(), guide(82), guide(342)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Blessed Hammer, 20 Vigor, 20 Concentration, 11 Blessed Aim and one point each in Charge, Smite, Holy Bolt, Might, Prayer, Defiance and Cleansing, for 78 points spent.',
    finalTarget:
      'Max Blessed Hammer, Vigor, Concentration and Blessed Aim, with one point each in Holy Shield, Cleansing, Redemption, Fanaticism, Smite, Charge, Holy Bolt, Might, Prayer and Defiance. Put later points into Resist Lightning.',
    remaining:
      'The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 in Nightmare and 4 in Hell) are saved for this page. Spend them on Blessed Aim 11 to 16 and one point each in Holy Shield, Redemption and Fanaticism for the 86-point setup, then finish Blessed Aim to 20 and put later points into Resist Lightning. The 10 Nightmare and Hell Lam Esen stat points, 5 per difficulty, also go into Vitality.',
    differenceNote:
      "Note: Maxroll's leveling plan has no Holy Shield, Redemption or Fanaticism until the endgame transition, while the endgame list adds them. Older MrLlamaSC level 99 advice maxes Concentration and the synergies and adds one point Meditation, Redemption and Salvation, with spare points in Resist Lightning.",
    sources: [endgame(), leveling(), guide(82), paladinLv(303), guide(398)],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '86 for Spirit Sacred Targe, 89 for Herald of Zakarum and 43 at level 75 for a Spirit Crystal Sword. Avoid the 156 Strength Monarch.',
      note: 'Strength only unlocks gear; hammer damage does not scale with it. The level 75 plan has 18 Strength points for 43 total. Add Strength for Sacred Targe or use Enigma Strength per level, and keep Paladin shields over a 156 Strength Monarch.',
      sources: [endgame(), guide(350), guide(449), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Enough for 75% Chance to Block with Holy Shield active, plus gear needs such as Flail 35, Bone Knife 75, Caduceus 70 and Phase Blade 136 Dexterity.',
      note: 'No source gives a per-level Dexterity number. Maxroll Standard says put enough points into Dexterity to maintain 75% block with Holy Shield active; check the character screen with the shield and Holy Shield on. The level 75 plan keeps base 20 with 0 allocated Dexterity because the leveling plan has no block spend; the endgame respec can move Vitality points into Dexterity. 141 Dexterity with Herald of Zakarum at level 99 is one reference.',
      sources: [endgame(), guide(342), guide(384), guide(526), blockGuide(306), paladinLv(543), d2data()],
    },
    {
      stat: 'Vitality',
      target: 'All remaining points; 357 allocated points for 382 Vitality at level 75 including the 5 Normal Lam Esen points.',
      note: 'Vitality gives 3 life per point and takes every spare point after gear and block. The 375 stat points at level 75 are 18 Strength, 0 Dexterity, 357 Vitality and 0 Energy. The 10 Nightmare and Hell Lam Esen stat points, 5 per difficulty, also go into Vitality.',
      sources: [endgame(), guide(395), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 15; 0 points after the level 19 respec.',
      note: 'Leveling spends 10 points at levels 12 and 13 and refunds them at 19. Mana comes from Spirit at 89-112 mana, Lore and the mercenary Insight Meditation aura.',
      sources: [leveling(), guide(398), paladinLv(532), endgame(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Holy Freeze aura.',
    note: 'Holy Freeze slows packs for safe hammer positioning, and Insight supplies Meditation so mana stays full. Hire from Greiz in Act 2 Nightmare and keep max resistances, life leech, Cannot Be Frozen and high damage on his gear.',
    differenceNote:
      'Note: MrLlamaSC says Holy Freeze is preferred and Might is acceptable for extra mercenary damage; Maxroll uses Holy Freeze in every variant.',
    sources: [endgame(), guide(1080), guide(1120), guide(1207), guide(1158)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% FCR for 10 frames; 125% FCR for 9 frames.',
      note: 'Aim for 75% or 125%; do not go below 75%. Two Spirits plus 30% FCR jewellery reach 80% minimum and guarantee 75%.',
      sources: [endgame(), breakpoints(), leveling(), guide(721), guide(597)],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: '86% FHR for 4 frames; 48% FHR for 5 frames.',
      note: 'Each Spirit gives 55% FHR, so two Spirits give 110% and cover the 86% target.',
      sources: [endgame(), breakpoints(), d2data()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No extra FBR needed with Holy Shield active.',
      note: 'Holy Shield already reduces the block animation to 2 frames.',
      sources: [endgame(), breakpoints()],
    },
    {
      name: 'Chance to Block',
      target: '75% Chance to Block with Holy Shield active.',
      note: 'Check the character screen with your shield equipped and Holy Shield on. 141 Dexterity with Herald of Zakarum at level 99 is one reference.',
      sources: [endgame(), guide(342), guide(384), guide(526), blockGuide(306)],
    },
  ],
  farmingSpots,
  notes: [
    {
      title: 'Respec level and allocation conflict',
      text: "Maxroll puts the respec at level 19 with a 20-point list; MrLlamaSC suggests 18 or 19 and prefers 19. The newer Maxroll list wins.",
      sources: [leveling(), guide(214), paladinLv(148)],
    },
    {
      title: 'Leveling vs endgame skill plan',
      text: "Maxroll leveling has no Holy Shield, Redemption or Fanaticism and tells you to use 2 of 3 respecs for the transition. This plan reaches 78 points at level 75 and uses the 8 Nightmare and Hell quest points plus the transition for the 86-point endgame setup.",
      sources: [leveling(), endgame()],
    },
    {
      title: 'Spirit shield base and Herald of Zakarum',
      text: "Maxroll recommends Spirit Sacred Targe for the 125% FCR setups and MrLlamaSC also says use a Paladin shield, not a Monarch. Herald of Zakarum is a valid no-FCR alternative at 89 Strength and level 42.",
      sources: [endgame(), guide(654), guide(526), d2data()],
    },
    {
      title: 'Mercenary aura',
      text: "Maxroll uses Holy Freeze in every variant. MrLlamaSC prefers Holy Freeze and says Might is acceptable for extra mercenary damage.",
      sources: [endgame(), guide(1080), guide(1207)],
    },
    {
      title: '75% vs 125% FCR arithmetic',
      text: "Maxroll leveling says two 35% Spirits plus three 10% Apprentice pieces reach 125% FCR, but that sums to 100% and 120% with Magefist. Maxroll endgame wins: use Sling and Hellwarden's Will or a full 125% item set, while two Spirits plus 30% jewellery guarantees 75%.",
      sources: [leveling(), endgame(), guide(721), breakpoints()],
    },
    {
      title: 'Magic immunes and Wave 2 Unravelers',
      text: "Newer Maxroll advice uses Smite, the mercenary or Renewed Black Cleft with magic pierce from Sling, Gheed's Wager or Hellwarden's Will. The 2021 Holy Bolt advice is outdated after patch 2.4 removed its hammer synergy.",
      sources: [endgame(), leveling(), guide(800)],
    },
    {
      title: 'Terror Zones, Sunder and RotW upgrades',
      text: "Patch 2.5 added Terror Zones and sunder charms; Renewed Black Cleft sunders magic immunity and needs magic pierce. Maxroll also names Void and Hellwarden's Will for the 125% FCR setup, so check those RotW items in game for exact requirements.",
      sources: [endgame(), d2data()],
    },
    {
      title: 'Softcore vs Hardcore',
      text: "Softcore adopts no Hardcore stat or gear plan. Maxroll Hardcore suggests over-leveling before Nightmare at 38-40 and Hell at 65+, capping Cold, Fire and Lightning at 75%, and using Crown of Ages, Magefist and Heart of the Oak to over-cap resistances.",
      sources: [leveling(), endgame()],
    },
    {
      title: 'Magic Find variant',
      text: "Maxroll Magic Find hunts elite packs on Players 1 and names Void, Spirit Sacred Targe, Sling, Arachnid Mesh, Harlequin Crest, Chance Guards, Goldwrap, Nagelring, War Traveler and Gheed's Fortune.",
      sources: [endgame()],
    },
    {
      title: 'Patch 2.6 helm runewords',
      text: "Ground and Temper add lightning and fire resistance and absorb, and Bulwark, Cure, Ground and Temper are cheap Shael Io helm runewords at level 35.",
      sources: [leveling(), endgame(), d2data()],
    },
  ],
}
