/** Optional per-runeword notes shown under the base examples. */
export const BASE_NOTES: Record<string, string> = {
  leaf: 'For a Sorceress, any staff with +3 to Fire Ball.',
  lore: 'A Barbarian helm or Druid pelt with +skills is ideal.',
  spirit: 'The shield version needs 156 Strength.',
  insight: 'An ethereal elite polearm is ideal for the mercenary later.',
  duress: 'Or a heavier armor if you have the Strength.',
  oath: 'Ethereal is fine because Oath is Indestructible.',
  obedience: 'Ethereal elite polearms are ideal.',
  'heart-of-the-oak': 'One-handed with low requirements.',
  'call-to-arms': 'Ethereal for style.',
  fortitude:
    'Archon Plate and Dusk Shroud are for the armor version; elite weapons and Phase Blade are for the weapon version.',
  infinity: 'Ethereal elite polearms are the usual choice.',
  'breath-of-the-dying': 'Ethereal bases are the usual choice.',
  enigma:
    'Mage Plate keeps Strength low; Dusk Shroud and Archon Plate give more defense.',
  pattern: 'Look for +skills claws for your build.',
  'pattern-pd2': 'Look for +skills claws for your build.',
  plague: 'Any 3-socket base works; a fast one-handed base works best.',
  'plague-pd2': 'Use a fast base for the Poison Nova proc.',
  'flickering-flame': 'Look for one with fire skills or useful mods.',
  mist: 'A fast elite bow is the usual choice.',
  obsession: 'Pick a base with useful staff mods for your build.',
  mosaic: 'One claw per hand is the usual setup.',
  authority: 'Light armor keeps Strength requirements low.',
  deception: 'Look for one with useful mods.',
  finesse: 'Light armor keeps requirements low.',
  neophyte: 'A staff gets the higher cast rate.',
  purity: 'Polearm or spear is for your Act II mercenary; the other bases work too.',
  rampage: 'Polearm or spear is for your Act II mercenary.',
  loyalty: 'A spear gives crushing blow; bows and crossbows give pierce.',
  dominion: 'A base with useful Necromancer mods is ideal.',
  zenith: 'An elite base is the usual choice.',
}

/** Per-runeword where-to-find notes for the base item, keyed by runeword id. */
export const BASE_FIND: Record<string, string> = {
  stealth:
    'Buy a white or grey 2-socket body armor from Fara in Act II Normal, or socket any white or grey armor with Larzuk or the cube recipe.',
  steel:
    'Buy a 2-socket Scimitar from Charsi in Act I Normal, or socket any white or grey axe, mace or sword with Larzuk or the cube recipe.',
  nadir:
    'Buy a 2-socket helm from Fara in Act II Normal, or socket any white or grey helm with Larzuk or the cube recipe.',
  leaf: 'Buy a 2-socket staff from Akara in Act I Normal or Drognan in Act II Normal; Drognan can sell one with +3 to Fire Ball.',
  malice:
    'Buy a 3-socket axe from Charsi in Act I Normal, or socket any white or grey melee weapon with Larzuk or the cube recipe.',
  'ancients-pledge':
    'Buy a 3-socket shield from Fara in Act II Normal, or socket any white or grey shield with Larzuk or the cube recipe.',
  strength:
    'Buy a 2-socket Scimitar from Charsi in Act I Normal, or a 2-socket polearm for a mercenary, or socket any white or grey melee weapon with Larzuk.',
  lore: 'Buy a 2-socket helm from Fara in Act II Normal, or socket any white or grey helm with Larzuk or the cube recipe.',
  rhyme:
    'Buy a 2-socket shield from Fara in Act II Normal, or socket any white or grey shield with Larzuk or the cube recipe.',
  spirit:
    'Farm the Normal Secret Cow Level for a 4-socket Crystal or Broad Sword, or the Hell Secret Cow Level for a 4-socket Monarch shield. Larzuk can socket a white or grey base you find.',
  insight:
    'Farm the Normal Secret Cow Level for a 4-socket polearm, or Nightmare for a 4–5 socket exceptional polearm. If you find a white or grey base, Larzuk can add the sockets.',
  smoke:
    'Buy a 2-socket body armor from Fara in Act II Normal, or socket any white or grey armor with Larzuk or the cube recipe.',
  treachery:
    'Buy a 3-socket body armor from Fara in Act II Normal, or bring a white or grey Mage Plate to Larzuk or use the cube recipe.',
  duress:
    'Buy a 3-socket body armor from Fara in Act II Normal, or socket any white or grey armor with Larzuk or the cube recipe.',
  oath: 'Elite bases are mostly found in Hell, so run the Hell Secret Cow Level for a 4-socket Balrog Blade or similar; Larzuk can socket a white or grey base you find.',
  obedience:
    'Farm the Nightmare Secret Cow Level for a 5-socket exceptional polearm, or the Hell Secret Cow Level for an elite one. Larzuk can socket a white or grey base you find.',
  'heart-of-the-oak':
    "Any white or grey flail from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  'call-to-arms':
    "Any white or grey flail or Crystal Sword from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  grief:
    "Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Find a white or grey Phase Blade in Hell and add the sockets with Larzuk's quest reward or the cube recipe below.",
  fortitude:
    "Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Bring a white or grey Archon Plate or Dusk Shroud to Larzuk's quest reward or use the cube recipe.",
  'chains-of-honor':
    "Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Bring a white or grey Archon Plate or Dusk Shroud to Larzuk's quest reward or use the cube recipe.",
  infinity:
    'Farm the Hell Secret Cow Level for a 4-socket elite polearm such as a Thresher or Mancatcher, or bring a white or grey base to Larzuk.',
  'breath-of-the-dying':
    'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Find a white or grey ethereal base and let Larzuk add the sockets.',
  enigma:
    "Buy a 3-socket body armor from Fara in Act II Normal, or bring a white or grey Mage Plate to Larzuk's quest reward or the cube recipe.",
  pattern:
    "Any white or grey claw from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  'pattern-pd2':
    "Any white or grey claw from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  plague:
    "Any white or grey claw, dagger or sword from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  'plague-pd2':
    "Any white or grey weapon from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  'unbending-will':
    'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Find a white or grey 6-socket sword or let Larzuk add the sockets.',
  wisdom:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  'flickering-flame':
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  mist: "Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Find a white or grey elite bow and add the sockets with Larzuk's quest reward or the cube recipe below.",
  obsession:
    'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Find a white or grey staff with useful mods and let Larzuk add the sockets.',
  hustle:
    "Any white or grey weapon or body armor from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  mosaic:
    "Any white or grey claw from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  metamorphosis:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  bulwark:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  cure: "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  ground:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  hearth:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  temper:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  authority:
    'Buy a 3-socket body armor from Fara in Act II Normal, or socket any white or grey armor with Larzuk or the cube recipe.',
  coven:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  vigilance:
    'Buy a 2-socket shield from Fara in Act II Normal, or socket any white or grey shield, grimoire, voodoo head or auric shield with Larzuk or the cube recipe.',
  ritual:
    'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them; bring a white or grey Fanged Knife or Legend Spike to Larzuk.',
  void: 'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them; bring a white or grey Fanged Knife or Legend Spike to Larzuk.',
  deception:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  finesse:
    'Buy a 3-socket body armor from Fara in Act II Normal, or socket any white or grey armor with Larzuk or the cube recipe.',
  ferocity:
    "Any white or grey helm from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  innocence:
    'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Bring a white or grey 4-socket body armor to Larzuk or use the cube recipe.',
  epiphany:
    'The Hell Secret Cow Level is the best place for a 4-socket Monarch shield; for a lower Strength shield, socket any white or grey base with Larzuk or the cube recipe.',
  'shattered-wall':
    "Any white or grey Paladin shield from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  neophyte:
    'Buy a 2-socket scepter or staff from Akara in Act I Normal, or socket any white or grey orb, claw, club, scepter or staff with Larzuk or the cube recipe.',
  purity:
    'Buy a 3-socket polearm or bow from Charsi in Act I Normal, or socket any white or grey polearm, spear, staff, bow or crossbow with Larzuk or the cube recipe.',
  rampage:
    'Farm the Normal Secret Cow Level for a 4-socket polearm, or bring a white or grey polearm, spear or staff to Larzuk or use the cube recipe.',
  loyalty:
    'Buy a 3-socket bow from Charsi in Act I Normal, or socket any white or grey spear, bow or crossbow with Larzuk or the cube recipe.',
  dominion:
    "Any white or grey wand from Normal or Nightmare will do; add the sockets with Larzuk's quest reward or the cube recipe below.",
  asylum:
    'Elite bases are mostly found in Hell, with the Secret Cow Level the best place for most of them. Find a white or grey 6-socket base or let Larzuk add the sockets.',
  zenith:
    'Farm the Hell Secret Cow Level for a 5-socket elite polearm, or look for another white or grey elite base in Hell and add the sockets with Larzuk.',
}
