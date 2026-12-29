import type { BuildEndgame, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { PLAYER_GEAR, MERC_GEAR } from './endgameGear'
import { ENDGAME_FARMS } from './endgameFarms'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const ENDGAME: BuildEndgame = {
  summary:
    'A Softcore Blade Assassin that levels with Blade Sentinel from level 6 and Blade Fury from 18 with no required respec, adds Death Sentry for corpse explosion clear, and caps defenses with Fade and crowd control. Strength and Dexterity only unlock gear and attack rating, so spare points and the Nightmare and Hell Lam Esen points go into Vitality.',
  summarySources: [maxroll(), leveling(), normal(856), normal(122), rotwNormal(9771), nightmare(8664)],
  skillPlan: {
    currentAt75:
      'At level 75: 20 Blade Sentinel, 20 Blade Fury, 20 Blade Shield, 6 Death Sentry, 3 Fire Blast, 1 each Claw Mastery, Burst of Speed, Wake of Fire, Shock Web, Charged Bolt Sentry, Lightning Sentry, Psychic Hammer, Cloak of Shadows and Fade, for 78 points spent.',
    finalTarget:
      'Maxroll Standard at level 99: 20 Blade Fury, 20 Blade Shield, 20 Blade Sentinel, 20 Claw Mastery if using a claw, 18 Death Sentry, 6 Fire Blast, 1 Fade, 1 Burst of Speed, 1 Wake of Fire, 1 Shock Web, 1 Charged Bolt Sentry and 1 Lightning Sentry, for 110 points. Without a claw keep Claw Mastery at 1 and put the points into Death Sentry 20 and spare utility.',
    remaining:
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and the 10 Nightmare and Hell Lam Esen stat points (5 per difficulty, put into Vitality) belong here too. At 75 the 86-point Starter target adds Mind Blast 1, Weapon Block 1, Shadow Warrior 1, Shadow Master 1, Dragon Talon 1, Dragon Claw 1, Dragon Tail 1 and Dragon Flight 1; the 24 points from 76 to 99 go into Claw Mastery 1 to 20, Death Sentry 6 to 18 and Fire Blast 3 to 6 after moving the 10-point utility kit by respec, or simply spend new points on Claw Mastery, Death Sentry and Fire Blast.",
    differenceNote:
      "The level 75 plan includes Psychic Hammer 1 and Cloak of Shadows 1 for crowd control, while the Standard 110-point target trades those and the 10-point utility kit for Claw Mastery 20, Death Sentry 18 and Fire Blast 6. The 2023 SC run cleared Hell at 64 with no Death Sentry, Fade or Shadow, so Death Sentry 6 and Fade 1 are the modern additions.",
    sources: [maxroll(), leveling(), normal(8399), hell2(7205), hell2(4352), rotwNightmare(8797), d2data()],
  },
  statTargets: [
    {
      stat: 'Strength',
      target: '102 total (82 allocated) at level 75; 118 for Scissors Suwayyah, 125 for War Boots and 156 for a Monarch.',
      note: 'Strength mostly unlocks gear; on a claw it adds a little weapon damage because claws have 0.75% enhanced damage per Strength. Add points only when a gear base needs more, such as a Monarch at 156 or Scissors Suwayyah at 118/118.',
      sources: [maxroll(), normal(122), normal(501), rotwNormal(9771), d2data()],
    },
    {
      stat: 'Dexterity',
      target: '59 total (39 allocated) at level 75; 86 for Fleshripper, 118 for Scissors Suwayyah and 136 for Phase Blade.',
      note: 'Dexterity unlocks claws and raises attack rating through the Assassin ToHitFactor of 15, and adds slight claw damage; Softcore has no block target. Add points only if you miss often or move to higher claws such as Feral Claws 113/113 or Scissors Suwayyah 118/118.',
      sources: [maxroll(), normal(233), nightmare(4891), rotwNormal(9771), d2data()],
    },
    {
      stat: 'Vitality',
      target: '274 total (254 allocated including 5 Normal Lam Esen) at level 75; 284 total after the 10 Nightmare and Hell Lam Esen points.',
      note: "Vitality gives 3 life per point and is the default sink because Softcore has no block target. Put the 10 Nightmare and Hell Lam Esen points into Vitality, which matches Maxroll Starter planner totals of 102 Strength, 59 Dexterity and 284 Vitality after all 15 Lam Esen points.",
      sources: [maxroll(), normal(233), rotwNormal(165), d2data()],
    },
    {
      stat: 'Energy',
      target: '25 total (0 allocated).',
      note: 'Base 25 is enough: blade skills cost 7 to 8 mana early, a 3-row belt and mana potions cover early levels, and Insight on the mercenary ends mana problems. No source puts points into Energy.',
      sources: [normal(252), normal(2002), nightmare(55), nightmare(3990), d2data()],
    },
  ],
  gear: PLAYER_GEAR,
  mercenary: {
    choice: 'Act 2 Desert Mercenary with Might aura; Blessed Aim is fine if hit chance is the problem.',
    note: "Hire from Greiz in Act 2; Might boosts physical damage and The Reaper's Toll adds 33% Decrepify on striking to slow enemies and break some physical immunities. Feed potions by dragging onto the portrait or pressing shift and 1 to 4, and use thawing and antidote potions for bonus resistances.",
    differenceNote:
      "The Starter planner uses an Act 2 Offensive mercenary with Insight Partizan, Treachery Tigulated Mail and Bulwark Winged Helm. The SC run hired Blessed Aim in Normal, made Insight in an ethereal Bill, switched to Holy Freeze in Nightmare and made a Blood helm.",
    sources: [maxroll(), normal(2737), nightmare(2783), nightmare(4790), nightmare(6668), rotwHell(60)],
    gear: MERC_GEAR,
  },
  breakpoints: [
    {
      name: 'Increased Attack Speed and Burst of Speed',
      target: 'Burst of Speed supplies IAS on -20 or -30 weapon speed bases.',
      note: 'Blade Fury is a fixed 5 frames per attack with a wind-up even when frozen; Blade Sentinel follows attack speed and has a 1 second cast delay. The 2023 Nightmare video said 6 frames, so the newer 5-frame measurement wins.',
      sources: [maxroll(), rotwNormal(8086), rotwNightmare(8680), rotwHell(3522), nightmare(281)],
    },
    {
      name: 'Faster Hit Recovery',
      target: 'At least 48% Faster Hit Recovery.',
      note: 'Maxroll aims for the 48% breakpoint once damage and resistances are set.',
      sources: [maxroll()],
    },
    {
      name: 'Faster Cast Rate',
      target: 'No FCR breakpoint for blade skills; FCR only speeds up Teleport, Cloak of Shadows and Mind Blast.',
      note: 'Blade skills use attack speed or fixed frames, not Faster Cast Rate. FCR only matters for Teleport staves, Enigma and Cloak of Shadows or Mind Blast casts.',
      sources: [src(SOURCE.maxrollBlade, undefined, { derived: true }), normal(4073)],
    },
    {
      name: 'Cannot Be Frozen',
      target: 'Cover it with Rhyme, Wisdom, Raven Frost, Hearth or thawing potions.',
      note: 'Being frozen slows movement and casting and the build has no Cannot Be Frozen skill. Cover it with gear or potions when slots are tight.',
      sources: [nightmare(1321), nightmare(2246), maxroll()],
    },
    {
      name: 'Block and Weapon Block',
      target: 'No Softcore block target; dual claws get Weapon Block instead.',
      note: 'Softcore Dexterity is for gear and attack rating only; Weapon Block on dual claws gives block without Dexterity and does not use weapon durability. Hardcore guidance stacks resistances, damage reduction, block and maximum life.',
      sources: [maxroll(), hell2(7218), rotwNightmare(3297)],
    },
    {
      name: 'Blade Shield durability',
      target: 'Never cast Blade Shield with an ethereal weapon.',
      note: 'Blade Shield is the only blade skill that consumes weapon durability and can brick an ethereal runeword. Max it for synergy damage and keep it off ethereal Plague.',
      sources: [maxroll(), rotwNormal(9388), rotwNightmare(3199)],
    },
    {
      name: 'Death Sentry mechanics',
      target: 'Shoots every 31 frames; 5 base shots plus 1 per 3 Fire Blast points up to 11 shots.',
      note: 'Corpse explosion deals 40 to 80% of monster base life split fire and physical, cannot be blocked and does not scale with player count.',
      sources: [maxroll()],
    },
  ],
  farmingSpots: ENDGAME_FARMS,
  notes: [
    {
      title: 'Softcore priorities',
      text: "Softcore has no block target: Strength and Dexterity are for gear and attack rating and every spare point goes into Vitality. Maxroll's 75% block line in Standard does not match its own planner, where 267 Dexterity with a 22% Monarch at 99 is about 28% block, so treat Dexterity as gear-only.",
      sources: [maxroll(), hell2(284), hell2(7242), d2data()],
    },
    {
      title: 'Hardcore differences',
      text: 'Hardcore guidance stacks resistances, damage reduction, block and maximum life first, and the RotW HC runs used Fade or the Treachery Fade proc. Softcore needs none of that extra defensive investment.',
      sources: [maxroll(), rotwNightmare(7786), rotwHell(189)],
    },
    {
      title: 'Respec and leveling route',
      text: "Maxroll's Blade article assumes level 75 and links the fire-trap Assassin leveling guide, which respecs at 38 and would need a second respec into blades at 75. The 2023 SC blade run leveled with blades from level 6 with zero respecs, and the optional level 75 respec here only cleans up spare points.",
      sources: [maxroll(), leveling(), normal(856), nightmare(8664), hell2(3444)],
    },
    {
      title: "Cleglaw's Tooth base conflict",
      text: "Maxroll's text and Starter planner label Cleglaw's Tooth a Rune Sword, but the game data files have it as a Long Sword (55 Str / 39 Dex, level 4) and the planned stats only fit the Long Sword.",
      sources: [maxroll(), d2data()],
    },
    {
      title: 'Grief and chance to cast on attack',
      text: 'Grief does not work with the blade skills and the 2023 SC Hell run says the optimal build excludes it. The 2026 HC modifier list confirms Grief and chance to cast on attack do not apply to Blade Fury.',
      sources: [hell1(1127), rotwNormal(2542)],
    },
    {
      title: 'Claw Mastery conflict',
      text: 'The 2023 SC Nightmare run thought Claw Mastery attack rating helped Blade Fury, while the 2026 HC run says the percent attack rating applies to neither blade skill and only the damage percent works. The newer reading wins, so stack flat attack rating.',
      sources: [nightmare(1219), rotwNightmare(2970), rotwNormal(2496)],
    },
    {
      title: 'Blade speed conflict',
      text: 'The 2023 Nightmare video said 6 frames for blade speeds, while 2026 measurements say Blade Fury is a fixed 5 frames with a wind-up and attack speed only changes Blade Sentinel. Use the newer 5-frame measurement.',
      sources: [nightmare(281), rotwNormal(8086), rotwNightmare(8680), rotwHell(3522)],
    },
    {
      title: 'Blade Shield and ethereal weapons',
      text: "Maxroll's best-in-slot Ethereal Plague Scissors Suwayyah cannot use Blade Shield because Blade Shield consumes weapon durability and can brick an ethereal runeword. Max it for synergy damage only.",
      sources: [maxroll(), rotwNormal(9388), rotwNightmare(3199)],
    },
    {
      title: 'Death Sentry and pure blades',
      text: 'The 2023 SC run stayed pure blades and skipped Death Sentry, while Maxroll and the 2026 HC run call Death Sentry too good to skip. This plan takes Death Sentry 6 at 75 and pushes it to 18 in the Standard target.',
      sources: [normal(8399), hell2(88), hell2(4352), maxroll()],
    },
    {
      title: 'Wisdom, Venom and Shadow conflicts',
      text: "The 2023 SC run valued Wisdom while the 2026 HC run calls it a Pul rune letdown because piercing does nothing for Blade Fury, so treat it as a budget bridge. Venom is optional and Shadow Warrior or Shadow Master are optional one-point tanks in the 86-point Starter target.",
      sources: [hell1(369), rotwNightmare(8061), rotwNightmare(8078), hell2(7092), rotwNormal(8743), rotwHell(6256)],
    },
    {
      title: 'Mercenary aura and Hysteria naming',
      text: 'Maxroll Setup says Might with The Reaper\'s Toll while its Summary mentions Blessed Aim; use Might for damage and Blessed Aim only if hit chance is the problem. Hysteria and Hustle are the same Shael Ko Eld body armor under different names.',
      sources: [maxroll(), rotwNightmare(6687)],
    },
  ],
}
