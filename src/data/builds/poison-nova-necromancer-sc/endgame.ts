import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'
import { PLAYER_GEAR } from './endgameGear'
import { MERC_GEAR } from './mercGear'
import { FARMING_SPOTS } from './endgameFarms'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const poison = () => src(SOURCE.mrPoison)
const breakpoints = (): SourceRef =>
  src(SOURCE.mrBreakpoints, undefined, {
    derived: true,
    note: 'Frame counts computed from the Maxroll formula page.',
  })
const d2data = () => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Poison Nova Necromancer that levels poison from level 1, respecs at level 31, and clears Hell with Lower Resist, Poison Nova, Poison Explosion and Corpse Explosion. Strength only unlocks gear, Softcore has no block target, and every spare point goes into Vitality.',
  summarySources: [poison(), leveling(), guide(ms(1, 4)), normal(hms(4, 12, 4)), d2data()],
  skillPlan: {
    currentAt75:
      'At level 75 the tree has 20 Poison Nova, 20 Poison Explosion, 19 Poison Dagger, 1 Corpse Explosion and 1 point in each of Teeth, Amplify Damage, Iron Maiden, Life Tap, Weaken, Terror, Decrepify, Lower Resist, Clay Golem, Blood Golem, Iron Golem, Golem Mastery, Summon Resist, Bone Armor, Raise Skeleton, Skeleton Mastery, Raise Skeletal Mage and Revive, for 78 points spent.',
    finalTarget:
      'Maxroll Standard maxes Poison Nova, Poison Explosion, Poison Dagger and Corpse Explosion, with one point in every curse, golem, summon and Bone Armor utility skill. The full tree is 98 points and completes at level 87 with all 12 quest points; points past 87 go to Lower Resist, Bone Wall or Golem Mastery.',
    remaining:
      "The 8 Nightmare and Hell quest skill points belong on this page: 4 in Nightmare and 4 in Hell from Den of Evil, Radament and Izual. Fold them in at 75 for 86 points: the 19 one-point skills, the three maxed poison skills and 7 extra points in Corpse Explosion for 8 total. Nightmare and Hell Lam Esen's Tome adds 10 more stat points (5 per difficulty, put in Vitality); levels 76-99 add 24 more skill points and 5 stat points per level into Vitality.",
    differenceNote:
      "Starter uses Clay Golem 1 instead of Iron Golem 1, but Iron Golem 1 is still needed for Revive, so the closure is the same. Maxroll puts spare points past 87 into Lower Resist, Bone Wall or Golem Mastery, while the playthrough put spare points into Lower Resist and Corpse Explosion and skipped the summon one-pointers.",
    sources: [poison(), leveling(), guide(ms(1, 4)), hell(hms(2, 35, 56)), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '58 total at level 75 (43 points); 156 total for a Spirit Monarch or Stormshield (141 points).',
      note: 'Strength only unlocks gear and does not raise poison or Corpse Explosion damage. Stop at 58 for Homunculus, Trang-Oul\'s Claws and Lidless Wall, or move 98 points from Vitality for 156.',
      sources: [poison(), leveling(), guide(ms(5, 4)), hell(hms(2, 35, 50)), d2data()],
    },
    {
      stat: 'Dexterity',
      target: 'Base 25 with 0 points at level 75; 39 only for a Long Sword.',
      note: 'Dexterity only unlocks gear on Softcore because there is no block target. Maxroll Hardcore adds Dexterity for 75% block with Homunculus or Stormshield, but this plan keeps base 25.',
      sources: [guide(ms(5, 40)), nightmare(ms(1, 29)), poison(), d2data()],
    },
    {
      stat: 'Vitality',
      target: '332 points (347 total) at level 75; 123 points (138 total) at the level 31 respec. 234 points (249 total) if you move 98 to Strength for a Spirit Monarch.',
      note: 'Vitality gives 2 life per point and is your main defense on a Necromancer who gains only 1.5 life per level. The 375 points at 75 are 43 Strength, 0 Dexterity, 332 Vitality and 0 Energy, including the 5 Normal Lam Esen points; Nightmare and Hell Lam Esen add 10 more for Vitality.',
      sources: [poison(), guide(ms(5, 4)), normal(hms(1, 10, 54)), d2data()],
    },
    {
      stat: 'Energy',
      target: 'Base 25 with 0 points at level 75.',
      note: 'Mana comes from Spirit, Lore and an Insight mercenary, so no points go into Energy. The 2021 guide allows early Energy only if you plan to respec it away.',
      sources: [guide(ms(5, 17)), nightmare(ms(1, 40)), poison(), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Nightmare Offensive mercenary with Might, hired from Greiz.',
    note: 'Might boosts the mercenary\'s own damage to create corpses and helps the physical half of Corpse Explosion; Insight keeps mana up while leveling. Give him Insight or Infinity, Smoke or Treachery then Fortitude, and Bulwark or Tal Rasha\'s Horadric Crest.',
    differenceNote:
      "Maxroll endgame targets Infinity, Fortitude and Andariel's Visage with a Ruby Jewel of Fervor. MrLlamaSC's 2021 guide agrees on Infinity and Fortitude but lists Obedience, Reaper's Toll, Bonehew, Tomb Reaver and Insight as budget picks, and the playthrough runs Insight and calls Obedience nice.",
    sources: [poison(), guide(ms(15, 24)), guide(ms(15, 30)), nightmare(ms(14, 37)), hell(hms(2, 32, 50))],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Faster Cast Rate (FCR)',
      target: '75% for Starter; 125% for Standard and Magic Find.',
      note: 'Necromancer breakpoints are 0, 9, 18, 30, 48, 75 and 125 FCR for 15 to 9 frames. MrLlamaSC started at 15 frames, names 48% as a step and ran 78% in Nightmare with Spirit, Stealth, a 10 FCR amulet and an FCR ring.',
      sources: [poison(), guide(ms(5, 56)), nightmare(hms(2, 29, 28)), hell(ms(52, 23)), breakpoints()],
    },
    {
      name: 'Faster Hit Recovery (FHR)',
      target: 'At least 39% FHR.',
      note: 'Maxroll aims for at least the 39% breakpoint and Spirit sword alone gives 55 FHR. The 0, 5, 10, 16, 26, 39, 56 and 86 FHR steps for 13 to 6 frames are derived from the formula page and are not in-game verified.',
      sources: [poison(), nightmare(ms(6, 28)), breakpoints()],
    },
    {
      name: 'Faster Block Rate (FBR)',
      target: 'No Softcore target; optional breakpoints only.',
      note: 'Necromancer block base 6 gives 0, 6, 13, 20 and 32 FBR for 11 to 7 frames, derived from the formula page. Maxroll Hardcore uses 20% on Homunculus and 32% with a Shael or Stormshield.',
      sources: [breakpoints(), poison()],
    },
    {
      name: 'Lower Resist thresholds',
      target: '1 point plus +skills; about -31% at level 1 and -37% at level 2.',
      note: 'Each early point adds about 3% and the curse caps at -70%, which is unreachable. Against immune monsters Lower Resist is only one fifth effective.',
      sources: [poison(), nightmare(ms(2, 12)), hell(hms(1, 0, 50)), d2data()],
    },
    {
      name: 'Corpse Explosion radius',
      target: 'Baseline 8 yards, +1 yard per skill level.',
      note: 'MrLlamaSC reads 3.6 yards at low rank and says the radius is why extra +skills matter. Corpse Explosion deals 70 to 120% of the corpse\'s life as 50/50 fire and physical.',
      sources: [d2data(), hell(ms(24, 15)), hell(hms(1, 0, 10)), poison()],
    },
  ],
  farmingSpots: FARMING_SPOTS,
  notes: [
    {
      title: 'Leveling route conflict',
      text: 'Maxroll leveling levels as a bone Necromancer with a respec near Nightmare, while this build levels poison from level 1 like the 2023 playthrough. The bone route is faster but needs a second respec at 75 to become poison.',
      sources: [leveling(), normal(hms(2, 9, 41)), guide(ms(2, 55))],
    },
    {
      title: 'Final tree one-pointers',
      text: 'Maxroll S16 assigns one point each to Revive, Iron Golem, Golem Mastery, Summon Resist, Skeleton Mastery and Bone Armor. The 2021 guide took Raise Skeleton, Revive, Skeleton Mastery and Summon Resist, and the 2023 playthrough skipped summons and put spare points into Lower Resist and Corpse Explosion.',
      sources: [poison(), guide(ms(1, 37)), nightmare(ms(18, 51)), hell(hms(2, 35, 56))],
    },
    {
      title: 'Lower Resist investment',
      text: 'Maxroll keeps Lower Resist at one point and puts leftovers past 87 into Lower Resist, Bone Wall or Golem Mastery. MrLlamaSC says one to three points is enough but took it to about -51% in Hell before switching to Corpse Explosion.',
      sources: [poison(), guide(ms(2, 9)), hell(hms(1, 41, 46)), hell(hms(2, 35, 56))],
    },
    {
      title: 'Bone Armor formula conflict',
      text: 'Maxroll says Bone Armor absorbs 10 times skill level plus 10, with 15 per base level in Bone Wall and Bone Prison. d2data lists 20 baseline and 15 per level, so the sources agree only at skill level 1 and no absorb numbers are printed here.',
      sources: [poison(), d2data()],
    },
    {
      title: 'Mercenary conflict',
      text: 'Maxroll targets Infinity, Fortitude and Andariel\'s Visage, while the 2021 guide also lists Obedience, Reaper\'s Toll, Bonehew, Tomb Reaver and Insight. The 2023 playthrough never gets Infinity, runs Insight and calls Obedience nice.',
      sources: [poison(), guide(ms(15, 24)), hell(hms(2, 32, 50))],
    },
    {
      title: 'Enigma vs Bramble',
      text: 'Enigma is the default endgame armor with Teleport and +2 skills. Bramble is the damage variant with 25 to 50% poison skill damage, at the cost of losing teleport.',
      sources: [poison(), guide(ms(8, 29)), guide(ms(13, 39)), hell(hms(1, 9, 8))],
    },
    {
      title: 'Off-hand conflict',
      text: 'Maxroll puts Spirit Monarch first, but it costs 156 Strength. MrLlamaSC says most players will not have that Strength and recommends Lidless Wall, sitting around 109 Strength.',
      sources: [poison(), guide(ms(8, 44))],
    },
    {
      title: 'Iron Maiden in Hell',
      text: 'Iron Maiden plus Clay Golem kills Normal bosses and works in Nightmare, but in Hell it falls off hard. Keep Iron Maiden as a prerequisite only after the respec.',
      sources: [normal(hms(1, 0, 6)), hell(ms(50, 38)), d2data()],
    },
    {
      title: 'Magic find gloves',
      text: 'Keep Trang-Oul\'s Claws for damage and put magic find on Goldwrap, charms, jewelry and Ist runes instead. Magefist is only a bridge until Trang-Oul\'s Claws.',
      sources: [guide(ms(10, 12)), guide(ms(14, 41)), poison()],
    },
    {
      title: 'Corpse Explosion priority',
      text: 'Maxroll maxes Corpse Explosion fourth after the three poison skills. The playthrough added a few Lower Resist points and then Corpse Explosion from around level 66, which reaches the same shape.',
      sources: [poison(), hell(hms(1, 41, 46)), hell(hms(2, 35, 56))],
    },
    {
      title: 'Softcore and Hardcore differences',
      text: 'Softcore has no block target, so Dexterity stays at base 25 and every spare point goes into Vitality. Maxroll Hardcore adds Dexterity for 75% block with Homunculus or Stormshield, stacks resistances to 175 total and uses damage reduction gear; the exact block Dexterity number is not published.',
      sources: [poison(), guide(ms(5, 40))],
    },
    {
      title: 'Version differences',
      text: 'RotW options such as Coven, Hellwarden\'s Will, Gheed\'s Wager, Opalvein, Sling, Sapphire Chain Boots of Acceleration, Silks of the Victor and Veil of Steel are optional on d2r and available on d2r-rotw. The 2021 guide predates the D2R 2.6 helm runewords, Hustle, Plague, sunders and Terror Zones.',
      sources: [poison(), hell(ms(1, 44)), hell(hms(2, 36, 44))],
    },
  ],
}
