# Diablo II Casual Strategy Guide

A casual strategy guide for Diablo II: Lord of Destruction, Diablo II: Resurrected
(with or without the Reign of the Warlock expansion) and Project Diablo II.

Start by picking a version. The destination menu then leads to three sections:

- **Maps**: an interactive version of the act flowcharts from
  [WithNoFiller's "The Code to Navigate Every Diablo 2 Map"](https://www.youtube.com/watch?v=J1EFUYGk4CA).
  Pick an act, click any area on the chart, and you get that area's card: map type,
  features (bosses, quests, super chests), where it is entered from, where it leads,
  the turn rule, and an example layout captured from the video. Areas with a
  waypoint carry a pale gold W badge on the node's top-right corner, and the
  legend explains the badge. The Maps header
  controls also link to **Areas by level** (`#/<version>/areas`), a table of every
  area in the built acts with its area levels. You can filter by difficulty and an
  area-level range (`#/<version>/areas/normal/26-40`), and each area links to its
  map area page. All five acts are in the codex; Act V adds 28 areas, including
  Harrogath, the Worldstone Keep and the four Uber levels.
- **Runes**: all 33 runes in order in one table. Each rune cell shows the rune
  name and bracket (Low, Mid, High) on the first line and what is required to
  make it underneath, derived from the previous rune's upgrade data (under Eld
  `3 × El`, under Amn `3 × Thul + chipped topaz`, under Zod
  `2 × Cham + flawless emerald`; El has no recipe line). Weapon and Armor /
  Shield effects are stored as string lists and rendered as lists in each cell.
  The Farm from column has two lines: `Found from` (the earliest difficulty and
  act where the rune starts dropping naturally, from `startsAt`) and `Best farm`
  (just the source label, such as `The Countess (Act I), Normal`,
  `The Countess (Act I), Nightmare`, `The Countess (Act I), Hell` or
  `Hell high-level areas`). Used in is a list of links to the version's
  runewords, or a plain note when none use it. The legend sits near the top. The
  footnotes at the bottom are Do not upgrade these if you want to trade online
  (with the four wasteful upgrades and the trade-value reason) and Where runes
  come from (a bulleted summary covering normal monster drops, the Countess, the
  Hellforge, high-level Hell areas and quest runes), before the sources. Runes
  used by the active version's runewords are emphasised in bold; unused runes
  are plain. Each rune has a focus link (`#/<version>/runes/<runeId>`) that
  scrolls to and highlights its row.
- **Runewords**: 59 curated entries across LoD, D2R (including Reign of the
  Warlock) and PD2, filtered by the selected version. Two views toggle the list:
  **Most used** (default, a version-aware `shortlist` list of the versions where
  the word belongs in the view) and **All runewords**, each with a count. The
  expected Most used / All counts are LoD 20/24, D2R 27/39, RotW 30/44 and PD2
  26/45. Both views are sorted by required level ascending, then by name, with a
  Sorted by required level note; there are no Early, Mid or Endgame groups. The
  class and character-level filters apply to the active view, and the aria-live
  count line names the view (for example
  `Showing 8 of 27 runewords for D2R in Most used`). Cards show the title, linked
  rune badges, short base, why line, stats, then a Use block with the level range
  and phase, the upgrade path (`Replaced by:` or `Stays useful into the
  endgame.`) and compact class chips. Multi-item words whose mods differ by base
  use per-item stat tables; cards show a short `Stats differ by base: see the
  Sword and Shield table.` line instead of a merged list. On PD2, cards and the
  detail page resolve `pd2StatsByItem ?? pd2Stats ?? (statsByItem ?? stats)`, so
  PD2 values replace the classic list rather than appearing as a note. Classes
  are never truncated: each class is a short chip (Ama, Sin, Barb, Dru, Necro,
  Pala, Sorc, Lock), with mercenary tags too (Merc I, Merc II, Merc III, Merc V);
  the detail page keeps full class and mercenary names. Each whole card is
  clickable through a stretched title link with a More details hint, while inner
  rune badges and linked runeword names stay clickable above it. The detail page
  has the back link, runeword name and small stage/meta line, then the linked
  rune row. Why use it is the first content block as a lede. Useful for is a
  collapsible details section whose summary carries the level range and phase;
  inside are the use-from line with linked until text, the replacement or
  endgame line, the full class list (or Mercenary item), and the mercenary
  labels. Stats renders an HTML table with one column per item for by-item words
  (a header row plus one body row of stat lists) and a plain list otherwise. Base
  is a collapsible section: the requirement line (`What you need: N sockets in
  <base>.`), an optional `baseNote`, vendor tips where they apply, **Where to get
  it** (a nested list per item with Larzuk / Find / Buy and Area links such as
  Show Normal areas 26–40), **Cube instead** (one recipe line per usable item
  kind with the known socket odds and item-level cap note), then the one-line
  `Base: white normal or superior only, exactly N sockets.` rule and sources.
  There is no generic Sockets rules block and no 1–25 / 26–40 / 41+ lecture on
  runeword pages; item level is explained once inline at first use. The short
  `base` phrase is what cards and the requirement line show, with qualifiers
  moved into `baseNote`. Item advice lives in the `ITEM_GUIDES` library in
  `src/data/runes/itemGuides.ts`, mapped explicitly for all 59 words in
  `src/data/runes/runewordGuides.ts`. Verified base facts used include Mage Plate
  60+ (3 sockets), Dusk Shroud 65+ (4), Archon Plate 84+ (4), Monarch 72+ (4,
  character level 54 to wear), Sacred Targe 63+ (4, character level 47 to wear),
  and elite bases such as Colossus Blade and Berserker Axe from area level 85.
  The Hel + Town Portal rune-removal advice is deferred to a separate sockets
  page (see NOTES.md). The builds placeholder and source links
  sit at the bottom. Filter by class (including the Warlock in Reign of the
  Warlock) or by character level. A separate mercenaries page (which merc to
  pick and when) is deferred (see NOTES.md).

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
```

### Analytics

Analytics are off unless both `VITE_UMAMI_SRC` and `VITE_UMAMI_WEBSITE_ID` are
set. Copy `.env.example` to `.env` and fill them in; `.env` and `.env.local` are
git-ignored, while `.env.example` stays tracked. When both values are present,
`src/lib/analytics.ts` appends the deferred Umami script to `document.head`
before React renders. A build without `.env` still succeeds and simply skips the
tracker (with one console warning at runtime). The Docker build context includes
`.env` so Vite can read these values: `.env` is copied into the build stage (and
any `VITE_*` value additionally ends up in the public bundle), so it may hold
only public build-time values, never secrets. `.dockerignore` still excludes
`.env.local` and `.env.*.local`.

Gates:

```bash
npm run typecheck
npm run lint
npm run test
npm run build      # static bundle in dist/
```

`npm run build` produces a plain static site: serve `dist/` from any web server.
CI pins both GitHub Actions to full commit SHAs and requests only
`contents: read` permissions.
Every view has its own URL (`#/lod`, `#/lod/act/1`, `#/lod/act/1/jail-2`,
`#/lod/runes`, `#/lod/runes/tal`, `#/lod/runewords`, `#/lod/runewords/leaf`,
`#/d2r/builds`, `#/d2r/builds/zealot-paladin-sc/13`), so
pages can be linked and reloaded. Links to a specific rune focus that row on
the Runes page; an unknown rune id falls back to the plain Runes page. Legacy
links without a version prefix (`#/act/1`, `#/guide`, `#/runes/tal`) still work
and use the stored version, or LoD when none is stored. Every route change
scrolls back to the top of the page.

## Running it in Docker

```bash
docker compose up -d --build      # http://localhost:8080
PORT=9000 docker compose up -d    # different host port
docker compose down
```

Or without compose:

```bash
npm run docker:build             # docker build -t d2-map-codex .
npm run docker:run               # docker run --rm -p 8080:80 d2-map-codex
```

The image is a two-stage build: Node 24 compiles and typechecks the site, then
only the built files are copied into `nginx:alpine` (~75 MB). The build stage
copies the rest of the build context after `npm ci`, so a local `.env` is seen
by Vite when present; a build without `.env` still succeeds. `.env` is copied
into the build stage (and any `VITE_*` value additionally ends up in the public
bundle), so it may hold only public build-time values, never secrets.
`.dockerignore` excludes `.env.local` and `.env.*.local`. The container runs
read-only with a `no-new-privileges` policy and drops all Linux capabilities,
adding back only `NET_BIND_SERVICE`, `CHOWN`, `SETUID` and `SETGID`. It serves
gzip-compressed assets, caches hashed bundles for a year, and exposes `/healthz`
for the built-in healthcheck. No runtime configuration or volumes are needed.

Every response, including `/healthz`, hashed assets, example images and
`index.html`, carries `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and
a Content Security Policy. The policy allows scripts, connections and images
from `https://stats.thebeard.be` for the optional analytics beacon, inline
styles for React and SVG, and self-hosted fonts; everything else defaults to
`'self'`, with `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` and
`frame-ancestors 'none'`.

## Versions and routing

The selected version persists in `localStorage` under
`d2-strategy-guide:version`. The ids are `lod`, `d2r`, `d2r-rotw` and `pd2`.

Version coverage is driven by the `versions` field on each runeword. Classic
runewords list all four ids; D2R pairs list `d2r` and `d2r-rotw`; Reign of the
Warlock runewords list `d2r-rotw` only; PD2 custom runewords list `pd2` only. Two
display names exist twice on purpose: Pattern and Plague have separate D2R and
PD2 entries with different ids and runes. The Runewords and Runes pages filter
through `runewordsForVersion` and `runewordsUsingRune`, so a player only sees
what they can make in the selected game.
Opening a version-prefixed link updates the stored version so a shared link keeps
its context. The home page (`#/`) is the version picker, where the D2R card
includes a preselected Reign of the Warlock toggle that chooses `d2r-rotw` when
checked and `d2r` when unchecked.

Hash routes are parsed in `src/lib/route.ts`:

| Hash | Page |
| --- | --- |
| `#/` | version selection |
| `#/<version>` | destination menu |
| `#/<version>/act/<n>` | act chart |
| `#/<version>/act/<n>/<areaId>` | area detail |
| `#/<version>/areas` | areas by level, unfiltered |
| `#/<version>/areas/<difficulty>/<min>-<max>` | areas by level filtered by difficulty and level range (for example `#/lod/areas/normal/26-40`) |
| `#/<version>/guide` | how to read a map |
| `#/<version>/runes` | runes page |
| `#/<version>/runes/<runeId>` | runes page focused on one rune (for example `#/lod/runes/tal`) |
| `#/<version>/runewords` | runewords page with class and level filters |
| `#/<version>/runewords/<id>` | runeword detail page (for example `#/lod/runewords/leaf`) |
| `#/<version>/builds` | Character Planner build overview with mode and class filters |
| `#/<version>/builds/<buildId>` | build page for level 1 (for example `#/d2r/builds/zealot-paladin-sc`) |
| `#/<version>/builds/<buildId>/<level>` | build page for one level from 1 to the build's last level (for example `#/d2r/builds/zealot-paladin-sc/13`) |
| `#/<version>/builds/<buildId>/endgame` | build endgame page (for example `#/d2r/builds/zealot-paladin-sc/endgame`) |

Unknown versions and paths fall back to the menu for the stored/default version;
unknown difficulty or level ranges on the areas page fall back to the unfiltered
areas page, and an empty hash lands on home. Unknown build ids or builds that
are not available in the selected version fall back to the builds overview, and
an invalid build level falls back to the build's level 1 page. Legacy links
without a version prefix (such as `#/areas/normal/26-40` or `#/builds`) use the
stored version.

### Character Planner

The Character Planner is available in D2R and D2R Reign of the Warlock, the
versions that have builds. There are 33 builds total: 32 softcore builds, four
per class (Amazon: Charged Strike Javazon `charged-strike-javazon-sc`,
Elemental Bowazon `elemental-bowazon-sc`, Lightning Fury Javazon `javazon-sc`
and Physical Bowazon `bowazon-sc`; Assassin: Blade Assassin
`blade-assassin-sc`, Kicksin Assassin `kicksin-assassin-sc`, Martial Arts
Assassin `martial-arts-assassin-sc` and Trap Assassin `trapsin-sc`; Barbarian:
Frenzy Barbarian `frenzy-barbarian-sc`, Throw Barbarian `throw-barbarian-sc`,
Warcry Singer Barbarian `warcry-barbarian-sc` and Whirlwind Barbarian
`whirlwind-barbarian-sc`; Druid: Fire Druid `fire-druid-sc`, Fury Druid
`fury-druid-sc`, Summon Druid `summon-druid-sc` and Wind Druid `wind-druid-sc`;
Necromancer: Bone Necromancer `bone-necromancer-sc`, Mage Summon Necromancer
`mage-summon-necromancer-sc`, Poison Nova Necromancer
`poison-nova-necromancer-sc` and Summon Necromancer `summon-necromancer-sc`;
Paladin: Fist of Heavens Paladin `fist-of-heavens-paladin-sc`, Hammerdin
Paladin `hammerdin-paladin-sc`, Smiter Paladin `smiter-paladin-sc` and Zealot
Paladin `zealot-paladin-sc`; Sorceress: Blizzard Sorceress
`blizzard-sorceress-sc`, Lightning Sorceress `lightning-sorceress-sc`, Meteorb
Sorceress `meteorb-sorceress-sc` and Nova Sorceress `nova-sorceress-sc`;
Warlock: Abyss Warlock `abyss-warlock-sc`, Blood Boil Warlock
`blood-boil-warlock-sc`, Echoing Strike Warlock
`echoing-strike-warlock-sc` and Summoner Warlock `summoner-warlock-sc`, all
four in Reign of the Warlock only), plus the existing Hardcore Trap Assassin
(`trapsin-hc`). D2R includes the 28 softcore builds available without the
Warlocks and the Hardcore Trap Assassin (29 builds); D2R Reign of the Warlock
adds the four Warlocks (33 builds). LoD and PD2 have no builds. It adds a Builds nav link and
a Character Planner destination card only when
`buildsForVersion(version).length > 0`. The builds overview at
`#/<version>/builds` shows build cards with All, Softcore and Hardcore mode
chips, plus class chips once more than one class exists. Versions without
builds show a short empty state.

A build page resolves the build, shows a back link to the builds overview, and
keeps Previous and Next buttons with visible arrows and aria-labels above and
below the content. A level picker jumps to levels 1 to 75 or Endgame, Left and
Right arrow keys move between pages when focus is not in a form control, and
Escape returns to the builds overview. A missing level is treated as level 1.
Level 1 uses the full build header with the build name, class, mode, version,
summary, playstyle tags and a collapsed About this build fold (why, strengths
and good to know); later levels use a compact header with the build name, class,
mode, version, phase title and level progress.

Each level page starts with the Do this at level N checklist, followed by Skills
(including Skills so far), Stats with points-spent, cumulative and character-stat
base boxes, the compact Why these stats rationale list and the stat rule note,
Gear at this level with requirement numbers, stat checks, Wearing now
and Coming up entries, the active Shop, Farm, Quest and Notes cards, then a
collapsed What makes gear good fold whose summary shows the title and a short
muted hint, with an intro paragraph, the gear priorities list and the keep list
inside, then a collapsed `This stretch: <title> (levels X-Y)` fold containing
How to play, Wear and Look out for, a collapsed How this plan works fold
(how-to-use bullets, a Stat requirements for gear bullet list and the arrow-key
hint) and a collapsed Sources for level N fold. The stretch block is collapsed
and is no longer repeated at the top of the page. The gear guide is build
configured through resolved `gearGuide` (`title`, `hint`, `intro`, `priorities`,
`keepTitle`, `keepIntro`, `keep` and `keepSources`) on level and endgame pages.
Secondary sections use collapsible details elements. Endgame pages render the
summary, skill plan, stat targets, per-slot gear grouped by budget, mid and best
tiers, mercenary plan and gear, breakpoints, farming spots, notes, a collapsed
gear guide, the How this plan works fold and sources. Responsive styles live in
`src/styles/builds.css` and reuse the existing dark surface, gold accents,
underlined headings and details styling. For the Zealot Paladin example, the stat plan accounts for Lam Esen's Tome 5
stat points from level 25 onward, so its level 30 respec has 150 points (58
Dexterity and 92 Vitality) and its level 75 total has 148 Dexterity and 227
Vitality. At the level 30 respec the skill line and callout report 33 skill
points and 150 stat points for that build. Quest skill
steps render as quest-point instructions, separate from level-up points: for
example level 3 has 1 level-up point into Sacrifice and the Den of Evil quest
point into Resist Fire, and the Skills line states that mix. Normal quest skill
points are placed on the level where each quest usually happens (Den of Evil +1,
Radament +1, Izual +2); Nightmare and Hell add 4 quest skill points per
difficulty (8 across both), covered on the endgame page. The endgame status
reads `Endgame · Level 75+`. Level 1 action text and the character-stat label
use the build's class and mode, and the stat rule note shows on the respec
level as well as levels 2 and 3. Every build uses the same page shape with its
own gear keep guide and class-specific guidance.

## Agent access and machine-readable data

`npm run build` emits a static, version-first JSON export under `dist/data/`
from the same data and helpers the site renders. Every version id (`lod`, `d2r`,
`d2r-rotw`, `pd2`) has its own directory:

- `/data/index.json`: schema version, site name and URL, `lastUpdated` and
  `checkedVersions` from `src/data/siteMeta.ts`, the version ids and labels, and
  a manifest of the files available per version.
- `/data/<version>/runewords.json`: every runeword makeable in that version,
  with version-gated classes and mercenaries, a useful window, resolved stats,
  base requirements and notes, item kinds and base guides, cube recipes,
  sources and a page URL.
- `/data/<version>/runes.json`: all 33 runes with weapon and armor effects,
  upgrade and make recipes, drop start, best farm, version-filtered `usedIn`
  links to runewords, and a page URL.
- `/data/<version>/areas.json`: acts and areas with area levels, waypoint and
  random flags, navigation rules, example image paths, and area page URLs.
- `/data/<version>/recipes.json`: rune upgrade recipes, wasteful upgrades, and
  version-filtered runeword cube recipes with notes.
- `/data/<version>/bases.json`: item guides, base notes, item kinds, and the
  socket guide data for the version.
- `/data/<version>/builds.json`: Character Planner build data for the version.
  D2R includes the 28 softcore builds available without the Warlocks and the
  Hardcore Trap Assassin (29 builds); D2R RotW includes all 33 builds, adding
  the softcore Abyss Warlock, Blood Boil Warlock, Echoing Strike Warlock and
  Summoner Warlock. The 32 softcore builds cover four per class: Charged Strike
  Javazon, Elemental Bowazon, Lightning Fury Javazon, Physical Bowazon, Blade
  Assassin, Kicksin Assassin, Martial Arts Assassin, Trap Assassin, Frenzy
  Barbarian, Throw Barbarian, Warcry Singer Barbarian, Whirlwind Barbarian,
  Fire Druid, Fury Druid, Summon Druid, Wind Druid, Bone Necromancer, Mage
  Summon Necromancer, Poison Nova Necromancer, Summon Necromancer, Fist of
  Heavens Paladin, Hammerdin Paladin, Smiter Paladin, Zealot Paladin, Blizzard
  Sorceress, Lightning Sorceress, Meteorb Sorceress, Nova Sorceress, Abyss
  Warlock, Blood Boil Warlock, Echoing Strike Warlock and Summoner Warlock
  (all four Warlocks Reign of the Warlock only). LoD and PD2 return an empty
  builds list. Each
  build carries metadata, playstyle tags, sources, resolved level pages 1 to 75
  and an endgame page, with per-level skill points, stat allocation and
  cumulative totals, gear, shop, farm and quest milestones, notes, resolved
  source links and page URLs. Level pages carry `statRequirementReminder` gear
  requirement bullets; level and endgame pages carry `howToUse` bullets. The
  shared resolved `statRationale` (four stat bullets explaining each choice,
  also shown in the Stats section as Why these stats) and `gearGuide` (with
  compatibility `gearPriorities`, `scepters` and `scepterSources`) live once at
  the build root rather than being repeated on every level and endgame page, and
  the builds.json file is emitted as compact single-line JSON with a trailing
  newline. `itemRequirements.ts` now also holds d2data requirements for claw
  bases, shields, circlet and helmet bases, gloves, boots and polearm bases used
  by the builds.

Human pages stay hash based, so exported page links look like
`https://diablo2.strategy-guide.net/#/<version>/runewords/<id>`,
`/#/<version>/runes/<runeId>`,
`/#/<version>/act/<actNumber>/<areaId>`, and
`/#/<version>/builds/zealot-paladin-sc/<level>` or `/endgame`. `public/llms.txt` is a short guide for
LLMs describing the site, version ids, endpoints and routes, and
`public/robots.txt` allows all crawlers and points to it. There is no sitemap
because the human routes are hash fragments. Static hosting therefore needs no
server or API for the data files; `deploy/nginx.conf` serves `/data/` with a
one-hour cache and returns 404 for missing files.

## Keyboard

| Key | Action |
| --- | --- |
| `Left` / `Right` | previous / next area in the act, or previous / next build page when focus is not in a form control |
| `Esc` | back to the chart, a rune focus page back to the runes list, a runeword detail page back to the runewords list, or a build page back to the builds list |
| `Enter` / `Space` | open the focused chart node |
| `Tab` | move between chart nodes and tabs |

## How the data is organised

```
src/
  types.ts               Area, Connector, NavigationRule, Act
  data/
    mapTypes.json        the ten map-type classes: label, colour, one-line meaning
    act1/outdoor.ts      Act I outdoors, town through Tamoe Highland
    act1/dungeons.ts     Act I caves, cellars and dungeons (side areas)
    act1/monastery.ts    Act I, Monastery Gate through the Catacombs
    act1/index.ts        assembles the areas and the arrows for the act
    act5/                Act V areas (Harrogath to Baal, halls and ubers) and connectors
    acts.ts              which acts are available, chart order helpers
    builds/
      types.ts           Character Planner build, source, milestone, level page and endgame types
      index.ts           BUILDS, lookups, version filter, level and endgame resolvers
      abyss-warlock-sc/    softcore Abyss Warlock (Reign of the Warlock only)
      blade-assassin-sc/   softcore Blade Assassin
      blizzard-sorceress-sc/ softcore Blizzard Sorceress
      blood-boil-warlock-sc/ softcore Blood Boil Warlock (Reign of the Warlock only)
      bone-necromancer-sc/ softcore Bone Necromancer
      bowazon-sc/          softcore Physical Bowazon
      charged-strike-javazon-sc/ softcore Charged Strike Javazon
      echoing-strike-warlock-sc/ softcore Echoing Strike Warlock (Reign of the Warlock only)
      elemental-bowazon-sc/ softcore Elemental Bowazon
      fire-druid-sc/       softcore Fire Druid
      fist-of-heavens-paladin-sc/ softcore Fist of Heavens Paladin
      frenzy-barbarian-sc/ softcore Frenzy Barbarian
      fury-druid-sc/       softcore Fury Druid
      hammerdin-paladin-sc/ softcore Hammerdin Paladin
      javazon-sc/          softcore Lightning Fury Javazon
      kicksin-assassin-sc/ softcore Kicksin Assassin
      lightning-sorceress-sc/ softcore Lightning Sorceress
      mage-summon-necromancer-sc/ softcore Mage Summon Necromancer
      martial-arts-assassin-sc/ softcore Martial Arts Assassin
      meteorb-sorceress-sc/ softcore Meteorb Sorceress
      nova-sorceress-sc/   softcore Nova Sorceress
      poison-nova-necromancer-sc/ softcore Poison Nova Necromancer
      smiter-paladin-sc/   softcore Smiter Paladin
      summon-druid-sc/     softcore Summon Druid
      summon-necromancer-sc/ softcore Summon Necromancer
      summoner-warlock-sc/ softcore Summoner Warlock (Reign of the Warlock only)
      throw-barbarian-sc/  softcore Throw Barbarian
      trapsin-sc/          softcore Trap Assassin
      trapsin-hc/          hardcore Trap Assassin
      warcry-barbarian-sc/ softcore Warcry Singer Barbarian
      whirlwind-barbarian-sc/ softcore Whirlwind Barbarian
      wind-druid-sc/       softcore Wind Druid
      zealot-paladin-sc/   softcore Zealot Paladin
      (each build folder splits its data into sources, skills, stats, phases, gear priorities, milestones and endgame)
    runes/
      types.ts           Rune, Runeword, RuneUpgradeRecipe and Source types
      classes.ts         class and mercenary labels, version-gated class list
      sources.ts         source labels and URLs shared by the data and pages
      runes.ts           all 33 runes, brackets, startsAt, find sources, effect lists, upgrade data and lookup helpers
      runewords-early.ts classic early runewords
      runewords-mid.ts   classic mid-game runewords
      runewords-endgame.ts classic endgame runewords
      runewords-d2r.ts   D2R additions and PD2 variants of Pattern and Plague
      runewords-rotw.ts  Reign of the Warlock runewords
      runewords-pd2.ts   PD2 custom runewords
      runewords.ts       composes all entries, version filters and level-band helpers
      baseFind.ts        baseNote text keyed by runeword id
      pd2Stats.ts        PD2 stat lines and version-aware shortlist versions, keyed by runeword id
      statsByItem.ts     per-item classic and PD2 stat tables for words whose mods differ by base
      itemGuides.ts      ITEM_GUIDES library of per-item Larzuk / Find / Buy advice
      runewordGuides.ts  explicit per-word guide mapping and cube recipe lines
      areaLinks.ts       clipped area-level links and labels
      baseKinds.ts       usable item kinds for cube recipes
      socketGuide.ts     shared exports, shortlist and socket guide sources
  lib/
    analytics.ts         Umami tracker loader from VITE_UMAMI_* env values
    layout.ts            chart geometry: node rectangles and arrow polygons
    route.ts             version-first hash routing
    version.ts           version ids, labels and localStorage persistence
    label.ts             label line breaking
  components/
    Flowchart.tsx        the SVG chart, nodes, arrows and legend
    AreaDetail.tsx       the framed info panel plus example map
    NavigationRule.tsx   fallback view when no example screenshot exists
    VersionHome.tsx      home version selection cards
    DestinationMenu.tsx  maps, runes and runewords menu for a version
    VersionSwitcher.tsx  header version pill and destination navigation
    AreasByLevel.tsx     areas-by-level filters, table and links to area pages
    Runes.tsx            runes table, footnotes, usage links and upgrade recipes
    Runewords.tsx        Most used / All runewords views with class and level filters
    RunewordDetail.tsx   single runeword page with collapsible Useful for and Base sections
    Builds.tsx           Character Planner build overview and mode filters
    BuildDetail.tsx      build header, level navigation, picker and arrow keys
    BuildLevel.tsx       one build level page with points, gear and milestones
    BuildEndgame.tsx     endgame skill plan, gear tiers, mercenary and farming
    BuildShared.tsx      mode badge, source links, slot labels and runeword links
```

Adding an act means adding one folder under `src/data/`, registering it in
`acts.ts`, and adding its example images to `public/examples/`. All five acts
are built now; Act V has 28 areas (14 optional) and spans Normal 1–43,
Nightmare 36–68 and Hell 67–87 on the areas-by-level page.

Chart positions are stored per area as `row` (0 is the top row) and `column`
(fractional, so the layout matches the reference chart's uneven spacing). Nothing
is pixel-positioned by hand: `lib/layout.ts` turns the grid into rectangles and
arrow polygons, so the chart scales to any width.

## Adding runes and runewords

Runes live in `src/data/runes/runes.ts`. Each entry carries its order, level
requirement, bracket (Low, Mid, High), weapon and armor effects, where it drops
(`find`), the upgrade recipe to the next rune and the source links. Add a rune
there in order and give it an `id` that matches the `to` field of the previous
recipe. The table on the Runes page reads the list directly, and
`formatUpgradeRecipe` derives what is required to make a rune from the previous
rune's upgrade data, for example `3 × Thul + chipped topaz` under Amn. Weapon
and armor effects are stored as `string[]` and rendered as lists. Each `find`
object carries `difficulty`, `source` and `startsAt` (the earliest difficulty and
act for natural normal-monster drops, using the TreasureClassEx game data). The
table shows Found from (`startsAt`) and Best farm (`source` only); rune usage
emphasis and the Used in list are derived from the curated runewords through
`runewordsUsingRune`. The game data source is in
`src/data/runes/sources.ts` and included in `RUNE_PAGE_SOURCES`.

Runewords live in version source files: classic entries in `runewords-early.ts`,
`runewords-mid.ts` and `runewords-endgame.ts`, D2R additions in
`runewords-d2r.ts`, Reign of the Warlock additions in `runewords-rotw.ts` and
PD2 custom runewords in `runewords-pd2.ts`. `runewords.ts` composes them all and
filters by version with `runewordsForVersion`; the overview views sort by
required level and name instead of grouping by stage. Each entry has its rune
order, socket count, a short `base` phrase (used on cards and in the requirement
line), an optional `baseNote` for qualifiers, a version-aware `shortlist` list of
`VersionId`s (the versions where the word belongs in Most used), `itemKinds`
(weapon/armor/helm/shield) used for cube recipes, required level, class and mercenary tags, a useful-until window with `untilLevel`, short
`untilLabel` and full `until`/`replacedBy` text, optional vendor advice, key
`stats`, optional `statsByItem` / `pd2Stats` / `pd2StatsByItem` tables, a short
`why` line, `versions` and source links. `baseNote` text lives in
`src/data/runes/baseFind.ts`, keyed by runeword id. The detail page renders the
Base requirement line, optional baseNote, vendor tips, **Where to get it**,
**Cube instead**, the white/superior Base line and sources.
`src/data/runes/itemGuides.ts` holds the reusable `ITEM_GUIDES` library (name,
Larzuk, Find, Buy and area-level links), `src/data/runes/runewordGuides.ts` maps
every runeword id explicitly to its guide keys and derives the per-word cube
lines, and `src/data/runes/areaLinks.ts` clips and labels Areas by level links.
`src/data/runes/pd2Stats.ts` holds the PD2 stat lines and shortlist versions
keyed by runeword id; `src/data/runes/statsByItem.ts` holds the per-item classic
and PD2 tables.

PD2 changes many classic runewords without changing their rune order or base.
For those entries the `stats` field keeps the classic LoD and D2R values, and
`pd2Stats` in `src/data/runes/pd2Stats.ts` holds the full PD2 key stat lines from
the After column of the PD2 wiki All Runewords tables. For words whose mods
differ by base, `statsByItem` holds per-item arrays; on PD2 `pd2StatsByItem`
takes precedence where the PD2 mods also differ by item (Spirit and Fortitude),
while Hustle's PD2 version stays a single `pd2Stats` armor-only list. When PD2
is active, overview cards and the detail Stats section render
`pd2StatsByItem ?? pd2Stats ?? (statsByItem ?? stats)`; there is no separate PD2
note or extra box. Flat-list words whose mods are shared across bases (such as
Insight, Call to Arms, Oath, Heart of the Oak and Plague) keep `stats`, and
detail pages for by-item words render a stacked table instead of a merged list.
Entries unchanged in PD2 (such as Steel and Ancient's Pledge) need no `pd2Stats`.
Pattern and Plague have separate PD2 entries because their runes and stats
differ, so their ids are `pattern-pd2` and `plague-pd2`.

Add an entry to the matching version file and both the Runewords list and the
runeword detail page pick it up automatically. Runeword names in `until` and
`replacedBy` are linked through the pure `linkifyRunewords(text, words, version)`
helper over the version-filtered list, matched case-insensitively on word
boundaries with the longest name first. Every rune and runeword points back to
its source in `src/data/runes/sources.ts`.

Class, mercenary and 'useful until' notes are guidance to help you decide; the
rune order, bases, stats and level requirements are from the sources below.

## Example maps

Example images in `public/examples/` are frames from the source video, cropped to
the isometric map. They are generated by `tools/extract_cards.py`, which:

1. scans a window of seconds per area and scores every frame for "clean automap"
   (map lines on black, no gameplay HUD),
2. checks the frame's title box colour against the expected map type,
3. crops the map area and auto-detects the content bounding box,
4. writes a report to `tools/extract-report.json`.

`tools/cards.json` holds the per-area manifest: the id of the area, the map type
of the card (`cardType`, which is not always the area's own type), the seconds
window where that card is on screen, and optional `force` (pin one second) or
`allowLow` (accept a frame that failed the clean-automap check) overrides. Both
overrides are hand-checked exceptions; without one, a frame that fails the
title-colour check is reported as missing rather than shipped.

Areas where the video only shows gameplay footage have no example image and use
the navigation-rule fallback instead. `tools/extract-report.json` lists them under
`missing`, and `NOTES.md` records which ones still need a picture.

The video itself is not in the repository; the script's header documents how to
fetch and transcode the section it needs.

## Contributing

Issues and pull requests are welcome, especially corrections with a source. Read
`references/planning/` for the direction and the map-codex recipe. Two key rules:

1. **Every fact needs a source.** Area data links to the video timestamp it came
   from; build pages link to the guide or video. A number with no source is a bug.
2. **Say what is deferred.** Record gaps in `NOTES.md`; never fill them from memory.

Run `npm run typecheck && npm run lint && npm run test && npm run build` before opening a pull request.

## Updating the last-updated footer

Every content update must bump `LAST_UPDATED` in `src/data/siteMeta.ts`; when a
game patch changes, bump `CHECKED_VERSIONS` there too. It renders on every page.

## Licence

- **Code:** MIT, see [LICENSE](LICENSE).
- **Content** (guide text, `src/data/`, `references/planning/`, `docs/`):
  CC BY-NC-SA 4.0, see [LICENSE-CONTENT](LICENSE-CONTENT). Non-commercial, share
  alike, attribution required. That keeps the guide text out of commercial reuse
  while the code stays permissive.
- **Game screenshots** in `public/examples/` are not licensed for reuse; see
  [NOTICE.md](NOTICE.md).

## Provenance

- Map rules, wording and example screenshots: WithNoFiller's
  [The Code to Navigate Every Diablo 2 Map](https://www.youtube.com/watch?v=J1EFUYGk4CA).
  Every card links to its timestamp.
- Area levels: [PureDiablo's area level table](https://www.purediablo.com/diablo-2/diablo-2-area-levels).
- Rune effects and runeword levels: [diablo2.io rune and runeword cheat sheet](https://www.diablo2.io/forums/diablo-2-runewords-runes-cheat-sheet-new-s3-incoming-t8644.html).
- Rune brackets and find sources: [Maxroll Runes](https://maxroll.gg/d2/items/runes).
- Rune drop starting points: [Diablo II game data (TreasureClassEx)](https://github.com/blizzhackers/d2data).
- Socketing tips: [diablo2.io Spirit sword tips](https://diablo2.io/viewtopic.php/post4805.html?p=4805).
- Upgrade recipes: [Maxroll Horadric Cube recipes](https://maxroll.gg/d2/resources/horadric-cube-recipes).
- Wasteful upgrade advice: [diablo2.io rune upgrade recipes](https://diablo2.io/forums/diablo-2-a-list-of-all-runes-and-their-upgrade-recipes-t494625.html).
- Runeword stats and bases: [Maxroll Runewords](https://maxroll.gg/d2/items/runewords).
- D2R runeword additions: [D2Runewizard All Diablo 2 Resurrected Runewords](https://d2runewizard.com/runewords).
- Reign of the Warlock runewords: [D2Runewizard's runeword list](https://d2runewizard.com/runewords).
- PD2 runewords and changes: [Project Diablo 2 wiki: All Runewords](https://wiki.projectdiablo2.com/wiki/All_Runewords).
- Mercenary types and mechanics: [Maxroll Mercenary mechanics](https://maxroll.gg/d2/resources/mercenary-mechanics).
- Warlock class guidance: [Maxroll Fire Warlock build guide](https://maxroll.gg/d2/guides/fire-warlock-guide) and [Maxroll Echoing Strike Warlock build guide](https://maxroll.gg/d2/guides/echoing-strike-warlock-guide).
- Cinzel is bundled via `@fontsource/cinzel` (SIL Open Font License).
- Diablo II and its art belong to Blizzard Entertainment. This is an unofficial
  fan reference, not affiliated with or endorsed by Blizzard. Full notice in
  [NOTICE.md](NOTICE.md).

## Deferred

Planned direction, the reasoning and the map-codex recipe live in
`references/planning/`. Read that before starting new work on this repo.

See `NOTES.md`: separate mercenaries and sockets pages, more example images,
PD2-specific drop tables and the interactive entrance helper.
