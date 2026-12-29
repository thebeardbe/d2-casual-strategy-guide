# Notes: deferred work and open questions

## Security hardening pass

- **Nginx headers**: nginx drops server-level `add_header` directives in any
  location that sets its own. The four headers (`X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options` and the Content Security Policy) now
  repeat inside `/healthz`, `/assets/`, `/examples/` and `/index.html`, and stay
  at server level for inherited responses. The CSP allows the analytics script,
  beacon and images from `https://stats.thebeard.be`, inline styles for
  React/SVG and self-hosted fonts, and blocks everything else by default.
- **Compose capabilities**: the web service drops all capabilities and adds
  back only `NET_BIND_SERVICE`, `CHOWN`, `SETUID` and `SETGID`, alongside the
  existing read-only root, tmpfs mounts and `no-new-privileges` policy.
- **CI pinning**: `actions/checkout` and `actions/setup-node` are pinned to full
  commit SHAs, and the workflow requests only `contents: read`.
- **Build context `.env`**: `.env` stays in the Docker build context because
  Vite needs the analytics variables at build time. It may contain only public
  build-time `VITE_*` values and never secrets. `.env.local` and `.env.*.local`
  remain excluded by `.dockerignore`.

## Waypoint markers (2026-12-28)

Every canonical Diablo II waypoint is now in the area data: Act I 9, Act II 9,
Act III 9, Act IV 3 and Act V 9. The chart draws a pale gold W badge on each
area that has a waypoint, the node's accessible name includes it, and the
non-compact legend explains the badge. The Act I Outer Cloister waypoint stays on
the grouped `monastery-gate-outer-cloister` node, and the River of Flame waypoint
stays on `river-of-flame-end` (the start area keeps `waypoint: undefined`).

## Pre-launch adjustment pass (2026-12-27)

- **PD2 stats**: runewords carry `pd2Stats` (full PD2 key stat lines from the
  After column of the PD2 wiki All Runewords tables) or `pd2StatsByItem` where
  PD2 mods differ by item (Spirit and Fortitude, from the wiki sword/shield and
  armor/weapon tables). Classic by-item words use `statsByItem` (Spirit,
  Fortitude, Hustle, plus Neophyte and Loyalty where the conditional mod differs
  per base); flat-list words such as Insight, Call to Arms, Oath, Heart of the
  Oak and Plague keep `stats`. Hustle's PD2 version is armor-only and keeps a
  single `pd2Stats`. Cards and the detail Stats section resolve
  `pd2StatsByItem ?? pd2Stats ?? (statsByItem ?? stats)`, showing an HTML table
  with one column per item for by-item words; cards show a short `Stats differ
  by base: see the ... table.` line instead of a merged list. Entries whose PD2
  values are unchanged (Steel and Ancient's Pledge) keep classic `stats` only.
  The wiki's Stealth After column says +10% Faster Run/Walk, +20% Faster Cast
  Rate, +20% Faster Hit Recovery, +6 Dexterity, Regenerate Mana 20%, +15 Maximum
  Stamina, Poison Resist +30% and Magic Damage Taken Reduced by 3 (the owner's
  35% FRW figure is not what the wiki lists).
- **Version-aware shortlist**: `shortlist` is now a `VersionId[]` list in
  `src/data/runes/pd2Stats.ts` (`SHORTLIST_VERSIONS`). Expected Most used / All
  counts are LoD 20/24, D2R 27/39, RotW 30/44 and PD2 26/45. The PD2 custom
  shortlist picks (pattern-pd2, deception, finesse, neophyte, purity, epiphany)
  are a judgement call; usage was not measured from build statistics.
- **Areas by level page**: `#/<version>/areas` and
  `#/<version>/areas/<difficulty>/<min>-<max>` live inside the Maps destination,
  use `availableActs` and each area's `areaLevels`, and link to area pages.
  Legacy `#/areas/...` resolves via the stored version; unknown difficulty or
  range falls back to the unfiltered page. All five acts are now in the map
  codex, so the page lists Acts I to V with Normal 1–43, Nightmare 36–68 and
  Hell 67–87 spans.
- **Socketing guidance**: the collapsible Base section now runs the requirement
  line (`What you need: N sockets in <base>.`), optional `baseNote`, vendor tips,
  **Where to get it** (nested per-item Larzuk / Find / Buy lists with Area links),
  **Cube instead** (recipe line per usable item kind with known odds and
  item-level cap note), then the one-line white/superior Base rule and sources.
  There is no generic Sockets rules block and no item-level 1–25 / 26–40 / 41+
  lecture on runeword pages. `ITEM_GUIDES` in `itemGuides.ts` holds the item
  advice, `RUNEWORD_GUIDES` in `runewordGuides.ts` maps all 59 words explicitly,
  and cube lines derive from `itemKinds` (weapon/armor/helm/shield). Verified
  caps used include Monarch 72+ (character level 54), Sacred Targe 63+ (level
  47), Mage Plate 60+ (caps 3), Dusk Shroud 65+ (caps 4), Archon Plate 84+
  (caps 4), and Colossus Blade and Berserker Axe from area level 85. The Hel +
  Town Portal rune-removal line was removed from runeword pages. A separate
  sockets page is deferred to cover rune removal and Larzuk versus the cube in
  general.
- **Runes page**: the recipe under each rune name is derived from the previous
  rune's upgrade data and shows only the ingredients; weapon and armor effects
  are `string[]` lists. Found from now starts at Normal Act I for El to Ral,
  Normal Act IV for Ort to Sol and Normal Act V for Shael and Dol; Best farm
  shows just the source label. The trade-value and rune-source footnotes are
  rewritten, including the correction that normal monsters start dropping runes
  in Act I Normal, not Act II.
- **Why copy**: Stealth and several other `why` lines were broadened so leveling
  staples are not described as only for one archetype.

## Runes and runewords pass (2026-12-27)

- The Runes page covers all 33 runes with classic upgrade recipes, with each
  rune's upgrade under its name, a Farm from column using `startsAt` plus the source label,
  a Used in list, and the upgrade and
  drop notes moved to footnotes at the bottom. The Runewords page carries 59
  catalog entries across LoD, D2R (including Reign of the Warlock) and PD2 in
  two sorted views: Most used (now a version-aware `shortlist`) and All runewords.
  The detail page puts Why use it first, collapses Useful for and Base, and shows
  PD2 stat lines directly in Stats; Base carries the requirement line, optional
  `baseNote`, vendor tips, Where to get it, Cube instead, the white/superior
  line and sources. The old Early/Mid/Endgame grouping is no
  longer shown on the overview; `stage` stays in the data for the detail meta
  line.
- **Version coverage**: each runeword carries a `versions` list. The classic 24
  work in all four version ids (`lod`, `d2r`, `d2r-rotw`, `pd2`), the 15 D2R
  additions list the D2R ids (the six shared in PD2 also list `pd2`), the two
  PD2 variants Pattern (`pattern-pd2`) and Plague (`plague-pd2`) plus the 13 PD2
  custom runewords list `pd2` only, and the five Reign of the Warlock runewords
  list `d2r-rotw` only. The Runewords list, Rune usage links and linked runeword
  names in guidance text all filter by the active version.
- **PD2 stats approach**: classic stats stay at their LoD and D2R values. Where
  PD2 changes a runeword, `pd2Stats` carries the full PD2 After-column stat lines
  and the pages show them in place of the classic list. They were checked against
  the PD2 wiki Before/After tables.
- **Remaining runewords**: the site now covers the runewords most builds use
  across the three games, not every runeword. Other runewords outside the catalog can be
  added later once each has a source and a clear place in the sorted list.
- **Quiver runewords**: PD2's quiver runewords (Ancient's Scripture, Ancient's
  Foresight and Echo) are deferred because the guide has no quiver base or
  quiver crafting guidance yet.
- **PD2-only bases**: the guide lists standard runeword bases; PD2-only base
  items and base-rule differences are deferred.
- **PD2 drop tables**: the rune find-from notes and the Countess/Hellforge
  ranges still describe classic LoD and D2R. PD2 has different drop tables, so
  those notes need a PD2-specific pass before they claim to cover PD2.
- **Mercenaries page**: the overview no longer carries the Act II Desert
  Mercenary explanation note. A separate mercenaries page is deferred: which
  mercenary to pick (Act I Rogue Scout, Act II Desert Mercenary, Act III Iron
  Wolf, Act V Barbarian) and when, with the full mechanic and gear guidance
  from the Maxroll source. The card tags keep Merc I, Merc II, Merc III and Merc
  V as short reminders until that page exists.
- **Builds pages**: runeword detail pages still carry a placeholder for "Builds
  that use this runeword". The Character Planner build overview and level pages
  (33 builds) are wired on branch `feat/builds-planner` (not deployed);
  cross-links from runewords and the Character Planner quiz are still deferred.
- **Softcore and hardcore mode**: the vision calls for a second header switcher
  next to version, with mode-specific content rather than a filter over one text.
- **Other destinations from the vision**: Basics, Characters and Hardcore are
  still to build alongside the four-destination information architecture.

## Acts III to V

All five acts are built now. The notes below record the pipeline and the remaining
pictures pass for Acts III to V:

1. Add `src/data/act3/`, `act4/`, `act5/` with areas and connectors, and register
   them in `src/data/acts.ts`. The master list in the video (09:50) already gives
   the map type and the per-entrance notes for every area in every act.
2. Extend `tools/cards.json` with the per-act windows and download the matching
   video section per act. Every card now carries an `act` field and the extractor
   takes `--act N`, because one video section only holds one act: without the
   filter the scan range spans cards that are not in the file and every window
   lands on the wrong frame. The chapter times, verified against frames, are in
   `references/planning/map-codex-roadmap.md`: Act III 24:22, Act IV 33:01,
   Act V 35:55.
3. Add the Skinny Rectangle colour to `src/data/mapTypes.json`. It is one of the
   ten classes in the video's legend and only appears in Act III, so its colour
   has not been sampled yet. Until it is, `mapTypeColor` logs a warning and falls
   back to grey.

## Act V: built (2026-12-28)

Act V is in the map codex with 28 areas and 27 connectors: Harrogath through
Bloody Foothills, the three big rectangles, the two six-rule route levels,
Arreat Summit, Worldstone Keep L1-L3, Throne of Destruction and Worldstone
Chamber, plus 14 optional areas. Area levels use the PureDiablo table with the
D2R Hell values flagged for Drifter Cavern, Icy Cellar, Abaddon, Pit of Acheron
and Infernal Pit. Towns and the four Uber areas carry no `areaLevels`.

Chart notes:

- The reference chart has a single "Uber Portals" tile at row 0 col 0, not four
  area nodes. The four Uber areas (Forgotten Sands, Matron's Den, Furnace of
  Pain and Tristram) are placed on the bottom row after Halls of Vaught, in
  columns 4-7, all optional. Their entrance and notes say the real access is
  through the red portals opened in Harrogath with the three keys / three organs.
- The Drifter Cavern mini card prints "From Crystalline Passage", a slip: the
  master list and chart put Drifter Cavern off Glacial Trail, so the data uses
  From Glacial Trail and records the card slip in the notes.
- Frozen River, Drifter Cavern and Icy Cellar reuse their alternating-fixed map
  art; Drifter Cavern and Icy Cellar share the exact same maps.

Extraction: `tools/extract_cards.py .extract/act5-h264.mp4 --offset 2145 --act 5`
wrote five examples: `frozen-river`, `nihlathaks-temple`, `halls-of-anguish`,
`halls-of-pain` and `halls-of-vaught`. The other ten fixed-shaped candidates
(`harrogath`, `bloody-foothills`, `drifter-cavern`, `icy-cellar`,
`arreat-summit`, `throne-of-destruction`, `worldstone-chamber`,
`forgotten-sands`, `furnace-of-pain`, `uber-tristram`) are missing from
`tools/extract-report.json`: those cards sit over gameplay footage with the HUD,
or are mini-card layouts whose purple title is outside the extractor's title
region. `docs/act5-checklist.md` was generated from the same data.

## Act IV: built, no pictures

Seven areas: Pandemonium Fortress, the three big rectangles, River of Flame split
into Start (fixed enough, with the Hell Forge branch) and End (alternating fixed,
the "road to chaos" H patterns), and the Chaos Sanctuary with its five seals and
eight layouts. Act IV is a straight line, so no area is optional, and the test
that used to demand one optional area per act now asks for one somewhere across
the acts.

Open items for the cleanup pass:

- No example images for Acts III or IV. Both need the 1 fps title-box scan to
  build their card windows first.
- Act IV area levels were written from the standard table, not re-checked against
  PureDiablo in this pass. Normal and Nightmare values in particular want a look.

## Act III: areas built, pictures pending

Act III's 28 areas, chart and connectors are in. The layout is committed to
`references/planning/act3-layout.md`: columns snapped to whole cells so every
arrow renders, which moves Great Marsh into the middle row and puts the two "?"
connector tiles into the notes instead of the chart.

Still missing, on purpose:

- **No example images.** The card windows for Act III have not been scanned yet, so
  no `example` is set on any Act III area. A skipped test in
  `src/data/acts.test.ts` marks the gap. Next pass: title-box scan at 1 fps, add
  `"act": 3` cards, run `tools/extract_cards.py .extract/act3-h264.mp4 --offset 1455 --act 3`.
- Kurast Sewers sit off Disused Fane in the chart because the model needs
  axis-aligned arrows; in the game they are entered from Kurast Bazaar and Upper
  Kurast, which the notes say.
- Area levels use the Resurrected values, so the temples, the sewers, the Swampy
  Pit levels and the Arachnid Lair carry the L85 chip.

## Act III measurement notes

The expensive preparation is done and the findings are here so none of it is
repeated:

- Section fetched to `.extract/source-act3.mp4` (24:15-33:05) and transcoded to
  `.extract/act3-h264.mp4` at 1080p with 1s keyframes (531 MB, gitignored).
- The Act III chart frame is at **24:27** (12s into that section); extract it with
  `-ss 12`. It is the source for node positions and the necessary/optional arrows.
- **Skinny Rectangle colour sampled: `#7b8900`** (olive), now in
  `src/data/mapTypes.json`. The three Skinny Rectangle nodes are Spider Forest,
  Great Marsh and Flayer Jungle.
- The chart is four rows, not three, and has a **connector tile drawn as "?"**
  between Spider Forest and Flayer Jungle: the jungle maps are linked through that
  junction rather than in a simple row. The rows interleave (Arachnid Lair and
  Great Marsh sit above Spider Forest; the Swampy Pit and Flayer Dungeon chains
  hang off it), so the layout needs measuring from the frame rather than copying
  Act II's grid.
- Twenty-nine areas, from the master list: Kurast Docks, Spider Forest, Spider
  Cavern, Arachnid Lair, Great Marsh, Flayer Jungle, Swampy Pit 1-3, Flayer
  Dungeon 1-3, Lower Kurast, Kurast Bazaar, Ruined Temple, Disused Fane, Sewers 1-2,
  Upper Kurast, Forgotten Temple, Forgotten Reliquary, Kurast Causeway, Disused
  Reliquary, Ruined Fane, Travincal, Durance of Hate 1-3.
- Chapter times inside the act: jungles 24:22, Lower Kurast superchests 28:52,
  finishing 30:23. Act IV starts 33:01.

The chart has now been measured and the full node table (27 boxes, four rows,
measured fill colours, derived columns) is in
`references/planning/act3-layout.md`. It also records the two "?" connector tiles
and the three diagonal arrows that `arrowBetween` cannot draw, with the two
options for handling them (snap the columns, or teach the layout diagonal arrows).

Stopped before authoring the areas rather than guessing connectors: a chart that is
subtly wrong is worse than one that is obviously unfinished. Everything needed to
finish Act III without re-measuring is in that file.

## Act II notes

- The chart has five rows and the necessary path branches at Lut Gholein: the
  palace route to Duriel and the desert route for the staff pieces. The area tests
  assert a necessary DAG rooted at town, not a single chain.
- The video shows far fewer Act II cards than Act I (22 cards for 30 nodes). Harem
  L1, the three Palace Cellar levels and Claw Viper Temple L2 have no card at all,
  so they read from the transcript and the master list.
- Only two Act II cards produced usable pictures (`sewers-1`, `harem-2`). Lut
  Gholein, Canyon of the Magi and Tal Rasha's Chamber were captured from gameplay
  footage or from a frame that caught the act chart strip, so they show the
  written rule instead of a picture. Worth a second pass with hand-picked frames.
- Stony Tomb L1/L2 and Maggot Lair L3 are level 85 in Resurrected; Stony Tomb was
  78 in Lord of Destruction. The L85 chip follows the data.

## Example images that do not exist yet

`tools/extract-report.json` lists the current gaps under `missing`. As of this
commit they render the navigation-rule fallback and need a picture:

Rogue Encampment, Blood Moor, Cave L1, Burial Ground, Mausoleum & Crypt, Stony
Field, Tristram, Secret Cow Level, Underground Passage L1, Black Marsh, Hole L1,
Forgotten Tower, Tamoe Highland, Barracks, Inner Cloister, Catacombs L3.

Where a clean automap exists the pipeline now collects it; the rest are gameplay
footage in the source video. Options: a hand-picked frame from a different card,
or an isometric render from the Diablo wiki (`diablo-archive.fandom.com` has 61
area renders, CC-BY-SA, needs attribution and a note that the video itself credits
PhrozenDragon3 for the Outer Cloister renders).

Catacombs L3 was dropped deliberately: every frame in its window is either the
video's joke footage or gameplay. Dark Wood was dropped for the same reason.

## Interactive entrance helper

Idea from the owner: in the detail view, let the visitor drag the entrance arrow
to the direction their entrance tile is pointing, and have the app draw the exit
direction that the turn rule implies (counter-clockwise, clockwise or straight).
The data already carries what it needs: `NavigationRule.turn` plus
`NavigationRule.from`. `src/components/NavigationRule.tsx` renders a static
version of exactly this diagram.

## Last-updated footer

The site footer shows `LAST_UPDATED` and `CHECKED_VERSIONS` from
`src/data/siteMeta.ts` on every page. Bump `LAST_UPDATED` on every content
update, and `CHECKED_VERSIONS` whenever a game patch changes.

## Agent access: machine-readable data and MCP (Phase 1 shipped, Phase 2 pending)

The owner wants agents and other LLMs to consult the site's structured content
without scraping the rendered pages, and eventually to use the same data for a
build finder feature (next section).

- **Static data export (Phase 1 shipped)**: `tools/exportData.ts` is a pure
  builder returning a map of relative path to JSON text, wired into
  `vite.config.ts` as a small Vite plugin that emits assets during the build.
  `dist/data/` now holds `index.json` (schema version 1, site metadata,
  `lastUpdated`, `checkedVersions`, version ids and labels, file manifest) and,
  for each of `lod`, `d2r`, `d2r-rotw` and `pd2`, `runewords.json`,
  `runes.json`, `areas.json`, `recipes.json` and `bases.json`. The export reuses
  the site's own data and helpers (version filtering, class gating, PD2 stats
  resolution, area link clipping and `routeToHash`) so values and page links
  match the UI. `public/llms.txt` describes the site, version ids, endpoints
  and hash routes for LLMs, and `public/robots.txt` allows all crawlers and
  points to it. A sitemap is skipped because the human routes are hash based
  and crawlers see one document. `deploy/nginx.conf` serves `/data/` with a
  one-hour cache, the usual security headers and a 404 for missing files.
- **MCP server (Phase 2 pending)**: expose the same data through Model Context Protocol tools
  (`list_versions`, `search_runewords`, `get_runeword`, `list_runes`,
  `get_rune`, `find_areas`, `get_area`, `get_cube_recipes`), each response
  carrying the version, last-updated date and page URL. Plan is one stateless
  server package that can serve Streamable HTTP at
  `https://diablo2.strategy-guide.net/mcp` (tiny container behind nginx, public,
  read-only, no auth or secrets) and stdio locally for agents that prefer a
  command; decide the transport and SDK dependency before building. Every tool
  response must state the version because stats differ across LoD, D2R, RotW
  and PD2.
- No AI or API keys server-side: the MCP layer only serves the static content.

## Character Planner (planned feature, design decided 2026-12-28)

Top-level destination named **Character Planner** (not "find a build"), built
on a branch until ready, not live. Version scope: D2R + RotW first, then LoD
(unchanged for years, cheap content) and PD2.

**Build pages**: full builds, walked through one page per level with arrow
navigation. Each level page says what to do (skill points and exact stat
numbers, gear to put on with its requirements and what to look out for, farm
stops, vendor windows, quest rewards) and links every runeword and base used.
Gear is shown per slot with "good enough" vs "ideal" brackets. Quest reward
reminders are level-tied (Den of Evil, Radament, Lam Esen, Izual, Akara respecs,
Larzuk, Charsi, Anya). Data should be shared item/runeword entities so the same
items can later power an Items section.

Level pages stop at the last level the sources cover (Hell clear / plan
complete) and end with an endgame suggestions page (final skills and stats,
gear goals, farming spots). No invented levels past the sourced plan.

Routes: builds stand on their own at `#/<version>/builds` and
`#/<version>/builds/<build>`. The Character Planner is the separate quiz at
`#/<version>/planner` that guides a visitor to the right build and links to it.

**Pilot**: build one complete build first (Zealot Paladin) to validate the
page layout, then the rest of batch 1: Blizzard Sorceress, Summon Necromancer,
Lightning Fury Javazon, Trap Assassin, Warcry Singer Barbarian, Wind Druid,
Magic/Abyss Warlock.

**Pilot data layer (done 2026-12-28)**: `src/data/builds/` now holds the
reusable build types and resolver (`types.ts`, `index.ts` with `BUILDS`,
`findBuildById`, `buildsForVersion`, `resolveBuildLevel` and
`resolveBuildEndgame`). The pilot build `zealot-paladin-sc` lives in
`src/data/builds/zealot-paladin-sc/` split into `sources.ts`, `skills.ts`,
`stats.ts`, `milestones-early.ts` (1-24), `milestones-mid.ts` (25-50),
`milestones-late.ts` (51-75), `endgame.ts` and `index.ts`. The build carries
`mode: 'softcore'`, versions `d2r` and `d2r-rotw`, `lastLevel: 75`, playstyle
tags, sources, a pre-respec and post-respec skill plan, stat rules, milestones
and endgame data. `tools/buildsExport.ts` emits `data/<version>/builds.json`
through `tools/exportData.ts`, with resolved level pages 1-75 and the endgame
page plus page URLs under `#/<version>/builds/zealot-paladin-sc/<level>` and
`/endgame`. LoD and PD2 export an empty builds list. The UI and routes landed in
the pilot UI pass below; the route scheme is in the exported URLs.

**Guide phases and level sheet data (2026-12-28, branch `feat/builds-planner`)**:
`zealot-paladin-sc/phases.ts` now defines ten `phases` covering levels 1-75
with no gaps: 1-5, 6-11, 12-17, 18-24, 25-29, 30-43, 44-54, 55-66, 67-74 and
75. Each phase carries `play`, `wear` and `lookFor` guidance plus resolved
source refs, and phase prose is marked derived. Resolved level pages now carry
`phase`, ordered `actions` built from the skill, stat, gear and quest data,
`characterStats` plus `baseStats` (Paladin base 25 Str, 20 Dex, 25 Vit,
15 Energy), `currentGear` (latest milestone per slot), `nextGear` (next two
milestones), `howToUse` and the resolved build `overview`. Every resolved gear
milestone carries a `statCheck` computed against the planned stats at that
level. `itemRequirements.ts` holds the d2data `reqstr`, `reqdex`, `levelreq` and armor
`gemsockets` values for the bases this build names, with the d2data source URL,
and `baseRequirement` fills socket-aware requirement text and single-base
metadata for level milestones and endgame options. `gearStatCheck.ts` uses the
same socket-aware base lists for stat checks. `classBaseStats.ts` holds the
class base stats from `charstats.json`. `tools/buildsExport.ts` exports the new
fields on the build root and on all 75 level pages. Content fixes removed the
Normal cow farm and Spirit sword route, moved Lam Esen's Tome to Act 3 Normal
with its +5 attribute points (5 stat points to spend), corrected Anya, Charsi
and Larzuk rewards, replaced the Hardcore internal note with Maxroll advice and
removed internal runeword-list wording.

**Pilot UI (done 2026-12-28, branch `feat/builds-planner`, not deployed)**:

`src/lib/route.ts` now parses `#/<version>/builds`,
`#/<version>/builds/<buildId>`, `#/<version>/builds/<buildId>/<level>` and
`#/<version>/builds/<buildId>/endgame`. Legacy `#/builds/...` links use the
stored version, unknown builds or builds unavailable in the selected version
fall back to the builds overview, and invalid levels fall back to the build's
level 1 page. `src/components/Builds.tsx` renders the overview with All,
Softcore and Hardcore chips, class chips when more than one class exists, build
cards and an empty state for LoD and PD2. `src/components/BuildDetail.tsx`
renders the build header, top and bottom Previous and Next controls, a level
picker for levels 1 to 75 and Endgame, Left and Right keyboard navigation
outside form controls, and Escape back to the builds list.
`src/components/BuildLevel.tsx` renders the level heading and status, respec
callout, points, cumulative totals, stat rule and reminder, gear, shop, farm,
quest and note sections, and page sources. `src/components/BuildEndgame.tsx`
renders the summary, skill plan, stat targets, per-slot gear tiers, mercenary
plan and gear, breakpoints, farming spots, notes and sources.
`src/components/BuildShared.tsx` holds the mode badge, source reference list,
gear slot labels and runeword link helper. `src/styles/builds.css` matches the
existing dark gold card and details style. The Builds nav link and Character
Planner destination card only show when `buildsForVersion(version).length > 0`.
The pilot is on the feature branch only and is not merged or deployed; the
Character Planner quiz at `#/<version>/planner` is still not built.

**Owner feedback fixes (2026-12-28, branch `feat/builds-planner`)**:
`zealot-paladin-sc/phases.ts` was rewritten so every phase describes only the
current stretch with present-tense play guidance, wear and look-for advice, with
all point allocations left to the per-level actions, skills and stats. The
plain Scepter milestone is now `Scepter` with no redundant base and an authored
action, and `GearMilestone` gained an optional `action` field used for the
Scepter, Gemmed Cap, Staff of Teleportation and Honor actions so gear text reads
naturally. New `gearPriorities` and `scepters` data (with per-item sources,
derived flags and companion `scepterSources`) lives in
`zealot-paladin-sc/gearPriorities.ts`, resolves through `resolveGearGuide`, and
is exposed on level pages, endgame pages and the builds.json export. Both pages
now render What makes gear good and Which scepters to keep sections.

**Reviewer fixes (2026-12-28, branch `feat/builds-planner`)**:
- The level 30 respec page now shows `Skill points to place: 33 (respec).` so
  the skill line matches the 33 listed steps and the respec callout, while
  normal levels keep `Skill points this level: ...`.
- Resolved level pages and the endgame page now carry `questPointScope` (also
  exported in `builds.json` and shown as a short note in the UI): level pages
  assign only the four Normal-difficulty quest skill points (Den of Evil +1,
  Radament +1, Izual +2), while the Nightmare and Hell versions of Den of Evil,
  Radament and Izual add 4 skill points per difficulty (8 across Nightmare and
  Hell) that are unassigned on level pages and covered in the endgame remaining
  plan. The respec note and endgame
  `differenceNote`/`remaining` wording now makes the Normal-only scope clear.
- The endgame status now reads `Endgame · Level 75+` instead of `Level 75 of 75`,
  and `public/llms.txt` lists `/#/<version>/builds`, level 1, level N and
  `/endgame` routes accurately.
- **Reviewer fixes (round 2)**: Lam Esen's Tome now correctly grants +5
  attribute points (5 stat points to spend), not a flat bonus to every
  attribute. The 5
  stat points are allocated into Vitality from level 25 and included in the
  level 25-29 totals, the level 30 respec (now 150 points: 58 Dexterity and 92
  Vitality) and late levels (level 75: 148 Dexterity, 227 Vitality, 375 total).
  Crescent Moon's sword/axe/polearm requirement now lists low sword/axe bases
  before polearm alternatives. Generic body armor, helm and Paladin shield
  requirement and stat-check advice now respects d2data `gemsockets` and the
  socket count needed by the runeword, including Paladin shield base levels.
  Level page source folds now also collect current and next gear citations.
  Gear actions render optional milestones with an `Optional:` prefix and phrase
  alternative items naturally instead of forcing the `Make X in a Y` template.
  README describes the redesigned level-page layout.
- **Final reviewer fixes (2026-12-28, branch `feat/builds-planner`)**:
  - The Zealot gear priority FCR citation now points at `guide(57)`, where the
    MrLlamaSC guide mentions frames/FHR/FCR/FBR instead of the intro at
    `guide(20)`. The +Skills priority dropped the generic gear-section
    `guide(353)` citation, keeping its Maxroll and `guide(588)` Highlord's
    sources and its `derived: true` flag.
  - README's Character Planner level-page order now matches the UI: the Do this
    checklist, Skills, Stats, Gear at this level with Wearing now/Coming up,
    What makes gear good, Which scepters to keep, active Shop/Farm/Quests/Notes,
    then collapsed This stretch, How this plan works and Sources folds. The
    stretch block is collapsed and no longer repeated at the top.
  - `tools/buildsExport.ts` strips the identical `gearPriorities`, `scepters`
    and `scepterSources` from each exported level and endgame page and keeps
    them once at the build root; resolver types and UI still carry them per
    page. `builds.json` is emitted as compact single-line JSON with a trailing
    newline.
  - `builds.json` for `d2r` went from 4,676,889 bytes raw (514,770 gzip -9) to
    2,236,341 bytes raw (81,867 gzip -9); `d2r-rotw` is now 2,236,755 bytes raw
    (81,942 gzip -9). The export has one `gearPriorities`, `scepters` and
    `scepterSources` field per build at the root (1 each, not 77) and none on
    any of the 76 level/endgame pages.
- **Follow-up (builds.json size optimisation)**: `builds.json` used to repeat
  the full resolved sources and verbose page objects across all 75 levels plus
  endgame. The final reviewer fixes hoisted the shared `gearPriorities`,
  `scepters` and `scepterSources` to the build root and switched `builds.json`
  to compact JSON. Hoisting the shared sources catalog to the build root and
  referencing it by id remains a possible later step.

**Template and copy tweaks (2026-12-28, branch `feat/builds-planner`)**:
- The gear guide is now a build-configured `gearGuide`
  (`title`, `hint`, `intro`, `priorities`, `keepTitle`, `keepIntro`, `keep`,
  `keepSources`) on `CharacterBuild`, resolved level and endgame pages and the
  builds.json root. It renders as a collapsed `details.build-details` fold:
  the summary always shows the title and muted hint, then the intro, priorities
  and keep list. On level pages it sits after Shop, Farm, Quests and Notes; on
  the endgame page it sits after farming spots and notes, before sources. The
  Paladin keeps its scepter guidance while future builds can supply their own
  keep list (for example claws).
- Paladin authored actions and gear, shop, farm and quest notes now carry a
  short why clause where it was missing: Scepter (Holy Fire damage and skills),
  Steel, Stealth, Nadir/Gemmed Cap, Ormus Teleport staff, Ancient's Pledge,
  Lore, Rhyme, Smoke, Insight, Treachery, Spirit, Duress, Honor, Oath, Grief,
  Fortitude, Den of Evil, Larzuk, Anya, Lam Esen, Charsi imbue and Akara respec.
  Facts, numbers, sources and derived flags are unchanged.

**Owner feedback fixes (2026-12-28, branch `feat/builds-planner`)**:
- Quest skill steps now render as quest-point instructions (`Put the Den of
  Evil quest point into Resist Fire.`, `Put both Izual quest points into Resist
  Fire.`) instead of level-up wording. The Skills line states the level-up and
  quest point mix (for example level 3: `2 skill points this level: 1 level-up
  point and 1 from Den of Evil. 3 spent so far.`), and the level 3 checklist has
  four actions without a duplicate Den of Evil quest action line. Quest cards
  for Den of Evil and Izual still render and Radament appears as a quest skill
  step, while other quest reminders keep a checklist line with shortened,
  meta-free action text.
- `questPointScope` was removed from resolved level and endgame pages, the
  builds.json export and both How this plan works folds. Normal versus
  Nightmare/Hell quest point scope now appears once in the five howToUse
  bullets; endgame remaining text keeps its extra-quest-point explanation.
- The level stat requirement paragraph moved to `statRequirementReminder:
  string[]` and renders as short bullets under Stat requirements for gear in
  the How this plan works fold.

**Trap Assassin Hardcore build (2026-12-29, branch `feat/builds-planner`)**:
- `src/data/builds/trapsin-hc/` adds the second Character Planner build
  (`trapsin-hc`, Assassin, hardcore, d2r and d2r-rotw, levels 1-75 plus
  Endgame). It has `sources.ts`, `skills.ts`, `stats.ts`, `phases.ts`,
  `milestones-early.ts`, `milestones-mid.ts`, `milestones-late.ts`,
  `endgameGear.ts`, `endgame.ts`, `gearPriorities.ts` and `index.ts`, all under
  400 lines. At that point `BUILDS` exported two builds; it now exports nine
  (see the seven softcore builds pass below).
- The level plan follows the reconciled Maxroll Season 16 leveling order: Fire
  Blast and Wake of Fire to 38, Akara respec at 38 (41 points including the
  derived Shock Web 1 and Fire Blast 1 prerequisites), then Lightning Sentry,
  Charged Bolt Sentry, Shock Web and Fire Blast to 75 for 78 points. Stats use
  the Assassin base 20/20/20/25, Maxroll allocations with 2 Energy level-ups
  and a Hardcore Vitality alternative, 48 Strength for Broad Sword and Kite
  Shield, and a 185-point level 38 respec (28 Strength, 157 Vitality).
- `itemRequirements.ts` extends the shared d2data base table with claw bases,
  Kite, Large, Bone, Grim, Dragon, Heater, Monarch and Aegis shields, circlet
  bases, Shako, War Hat, boots, gloves, staves, wands and polearms, using the
  exact `reqstr`, `reqdex`, `levelreq` and `gemsockets` values. The generic
  `levelActions.ts` and `BuildLevel.tsx` class/mode wording now works for any
  build; the Paladin output is unchanged.
- The gear guide uses the new `gearGuide` shape (`title`, `hint`, `intro`,
  `priorities`, `keepTitle`, `keepIntro`, `keep`, `keepSources`) with 13
  Trap Assassin priorities and 14 claw, base and craft keep bullets. The
  exported root also keeps the compatibility `gearPriorities`, `scepters` and
  `scepterSources` fields.
- Gaps: no Trap Assassin source mentions Lam Esen's Tome, so that quest and its
  5 stat points are omitted to keep the reconciled level-up total and the 185
  point level 38 respec clean. Crescent Moon, Sanctuary, Honor and other
  uncurated runewords stay plain text with no `runewordId`. Maxroll source
  conflicts (respec 36 vs 38, duplicate Radament listing, Battle Staff vs
  Gnarled Staff) are noted in the endgame notes.

**Seven softcore builds (2026-12-29, branch `feat/builds-planner`)**:
- `src/data/builds/` adds seven softcore build folders: `javazon-sc`
  (Lightning Fury Javazon, Amazon), `trapsin-sc` (Trap Assassin, Assassin),
  `warcry-barbarian-sc` (Warcry Singer Barbarian, Barbarian), `wind-druid-sc`
  (Wind Druid, Druid), `summon-necromancer-sc` (Summon Necromancer,
  Necromancer), `blizzard-sorceress-sc` (Blizzard Sorceress, Sorceress) and
  `abyss-warlock-sc` (Abyss Warlock, Warlock, `d2r-rotw` only).
  `src/data/builds/index.ts` registers all of them in `BUILDS` alongside
  `zealot-paladin-sc` and `trapsin-hc`, ordered alphabetically by class then
  name/mode: Amazon, Assassin SC + HC, Barbarian, Druid, Necromancer, Paladin,
  Sorceress, Warlock.
- `BUILDS` now exports nine builds: eight softcore builds, one per class, plus
  the existing Hardcore Trap Assassin (`trapsin-hc`). D2R `builds.json` lists
  eight builds (the seven softcore builds without the Warlock plus the Hardcore
  Trap Assassin) and D2R RotW lists all nine; LoD and PD2 stay empty. README,
  NOTES and `public/llms.txt` describe the nine-build catalog.
- Validation of all nine builds: each resolves levels 1 to 75 in sequence;
  level 75 skill total is 78 with no skill above 20; phases are contiguous 1 to
  75; every source ref and runeword id resolves (Abyss Warlock runewords in
  `d2r-rotw`); `characterStats` equals base plus allocated at every level; no
  `tooltip` placeholders; new build files have no em-dashes and stay under 400
  lines. All seven new builds have a 5-point stat increment at every level 2+
  (10 at level 25 including Normal Lam Esen), a 375-point allocated stat total
  at level 75, and skill and stat respec totals matching available points.
  Requirement text and existing-build findings are listed below.
- Flagged content anomalies left for reviewer/test-writer (not changed here):
  `trapsin-hc` intentionally omits Normal Lam Esen's 5 stat points, so level 25
  adds 5 rather than 10, level 75 totals 370 rather than 375, and its level 38
  stat respec is 185 rather than 190; `warcry-barbarian-sc` level 31
  `statPoints.allocation` carries the full 155-point respec allocation rather
  than the 5-point level-up allocation; and all builds contain some
  non-numeric requirement strings such as `No Strength or Dexterity requirement`
  or `No single base is pinned; use the base you find.` (all zero-requirement
  gear or generic base slots; no `tooltip` placeholders).

**Wave-2 softcore builds (2026-12-29, branch `feat/builds-planner`)**:
- `src/data/builds/` adds eight softcore build folders: `bowazon-sc`
  (Physical Bowazon, Amazon), `martial-arts-assassin-sc` (Martial Arts
  Assassin, Assassin), `whirlwind-barbarian-sc` (Whirlwind Barbarian,
  Barbarian), `fire-druid-sc` (Fire Druid, Druid),
  `poison-nova-necromancer-sc` (Poison Nova Necromancer, Necromancer),
  `hammerdin-paladin-sc` (Hammerdin Paladin, Paladin),
  `lightning-sorceress-sc` (Lightning Sorceress, Sorceress) and
  `echoing-strike-warlock-sc` (Echoing Strike Warlock, Warlock, `d2r-rotw`
  only). `src/data/builds/index.ts` registers all eight alongside the prior
  nine builds, ordered alphabetically by class then build name (Assassin
  softcore before the Hardcore Trap Assassin).
- `BUILDS` now exports 17 builds: 16 softcore builds (two per class, including
  both Warlocks in Reign of the Warlock only) plus the Hardcore Trap Assassin
  (`trapsin-hc`). D2R `builds.json` lists 15 builds (the 14 softcore builds
  without the Warlocks plus the Hardcore Trap Assassin), D2R RotW lists all 17,
  and LoD and PD2 stay empty. README and `public/llms.txt` describe the
  seventeen-build catalog.
- `src/data/builds/resolveLevel.ts` fixes `resolveSkills` for levels at or after
  respec: `questTotal` now counts Normal quest points from `preRespec` plus
  `postRespec` quest steps at or before the current level, excluding any quest
  id already counted in `preRespec`. This fixes Hammerdin's Izual points at
  level 25 after the level 19 respec (level 25 `totalAvailable` 28 and level 75
  `totalAvailable` 78 instead of 76). All 17 builds resolve levels 1 to 75 with
  `totalAvailable` equal to `level - 1 + questTotal`.
- The new folders typecheck with `npx tsc --noEmit -p tsconfig.app.json` after
  registration; no compile errors remained from the concurrent authoring pass.
  The initial `npm run build` exposed Hammerdin level milestones above 75
  (`Wisp Projector` 76, `Arachnid Mesh` 80, `Crown of Ages` 82, `Andariel's
  Visage` 83) that cannot resolve on level pages; they were removed from
  `hammerdin-paladin-sc/milestones-late.ts` and stay covered by that build's
  endgame gear. `Coven` is RotW-only, so its `runewordId` was removed from the
  D2R-and-RotW Whirlwind and Lightning Sorceress entries while the item text
  and RotW notes stay.
- Validation of all 17 builds: levels 1 to 75 resolve; level 75 skill total is
  78 with no skill above 20; `characterStats` equals base plus allocated at
  every level; phases are contiguous 1 to 75; every source ref resolves;
  every runeword id exists in each supported version; no `tooltip`
  placeholders; skill and stat respec totals are legal (skill respec equals
  `totalAvailable`, stat respec equals 5 per level plus Normal Lam Esen where
  included). Build output has 15 builds in `d2r`, 17 in `d2r-rotw`, and empty
  lists in `lod` and `pd2`.
- Anomalies left for reviewer/test-writer (not changed here): `trapsin-hc`
  still has 370 allocated stat points at level 75 because it intentionally
  omits Normal Lam Esen's 5 stat points, and its endgame shopped belt and boots
  requirements stay non-numeric text (`check their Strength requirement in
  game`) rather than a number or explicit zero-requirement phrase.

**Wave-3 softcore builds (2026-12-29, branch `feat/builds-planner`)**:
- `src/data/builds/` adds eight softcore build folders:
  `charged-strike-javazon-sc` (Charged Strike Javazon, Amazon),
  `blade-assassin-sc` (Blade Assassin, Assassin),
  `throw-barbarian-sc` (Throw Barbarian, Barbarian),
  `fury-druid-sc` (Fury Druid, Druid),
  `bone-necromancer-sc` (Bone Necromancer, Necromancer),
  `fist-of-heavens-paladin-sc` (Fist of Heavens Paladin, Paladin),
  `meteorb-sorceress-sc` (Meteorb Sorceress, Sorceress) and
  `summoner-warlock-sc` (Summoner Warlock, Warlock, `d2r-rotw` only).
  `src/data/builds/index.ts` registers all eight in `BUILDS`, ordered
  alphabetically by class then build name.
- `BUILDS` now exports 25 builds: 24 softcore builds (three per class, with the
  three Warlocks in Reign of the Warlock only) plus the Hardcore Trap Assassin
  (`trapsin-hc`). D2R `builds.json` lists 22 builds (the 21 softcore builds
  without the Warlocks plus the Hardcore Trap Assassin), D2R RotW lists all 25,
  and LoD and PD2 stay empty. README, NOTES and `public/llms.txt` describe the
  twenty-five-build catalog.
- Compile and runtime fixes only: `npx tsc --noEmit -p tsconfig.app.json`
  passes. `uniqueSetRequirements.ts` adds the d2data entries for Laying of
  Hands (Bramble Mitts, 50 Str, level 63) and Sandstorm Trek (Scarabshell
  Boots, 91 Str, level 64) used by the new milestones. RotW-only Coven loses
  its `runewordId` on the D2R-and-RotW entries in Throw Barbarian, Bone
  Necromancer and Meteorb Sorceress, and uncurated Peace, Myth, Lionheart,
  Harmony and Faith in Throw Barbarian stay plain text with no `runewordId`.
- Validation of all 25 builds: levels 1 to 75 resolve; level 75 skill total is
  78 with no skill above 20; level 75 allocated stat total is 375;
  `characterStats` equals base plus allocated at every level; phases are
  contiguous 1 to 75; every source ref resolves; every runeword id exists in
  each supported version; no `tooltip` placeholders. Skill respec totals equal
  the available points at level 38 Charged Strike Javazon, level 75 Blade
  Assassin and Fury Druid, level 50 Fist of Heavens Paladin, level 27 Bone
  Necromancer, level 41 Martial Arts Assassin and the other respec builds;
  stat respecs allocate 5 per level plus Normal Lam Esen where included (for
  example 190 at level 38 and 375 at level 75).
- Anomalies left for reviewer/test-writer (not changed here): `trapsin-hc` now
  includes Normal Lam Esen's 5 stat points, so its level 75 total is 375 and
  its level 38 stat respec is 190 (superseding the earlier 370 and 185 notes),
  and its endgame shopped belt and boots requirements are numeric. The optional
  level 75 respecs on Blade Assassin, Fury Druid and Summoner Warlock report the
  full 375-point reallocation in `statTotals` while the level 75 `statPoints`
  allocation still shows the late per-level rule; all respec skill totals are
  78. Requirement strings without digits are zero-requirement gear or generic
  base slots such as `No Strength or Dexterity requirement`, `No single base
  is pinned; use the base you find.` and `Two-handed weapon: no off-hand
  slot.`; no `tooltip` placeholders remain.

**Wave-4 softcore builds (2026-12-29, branch `feat/builds-planner`)**:
- `src/data/builds/` adds eight softcore build folders: `elemental-bowazon-sc`
  (Elemental Bowazon, Amazon), `kicksin-assassin-sc` (Kicksin Assassin,
  Assassin), `frenzy-barbarian-sc` (Frenzy Barbarian, Barbarian),
  `summon-druid-sc` (Summon Druid, Druid), `mage-summon-necromancer-sc` (Mage
  Summon Necromancer, Necromancer), `smiter-paladin-sc` (Smiter Paladin,
  Paladin), `nova-sorceress-sc` (Nova Sorceress, Sorceress) and
  `blood-boil-warlock-sc` (Blood Boil Warlock, Warlock, `d2r-rotw` only).
  `src/data/builds/index.ts` registers all eight in `BUILDS` alongside the
  prior 25 builds, ordered alphabetically by class then build name.
- `BUILDS` now exports 33 builds: 32 softcore builds (four per class, with the
  four Warlocks in Reign of the Warlock only) plus the Hardcore Trap Assassin
  (`trapsin-hc`). D2R `builds.json` lists 29 builds (the 28 softcore builds
  without the Warlocks plus the Hardcore Trap Assassin), D2R RotW lists all 33,
  and LoD and PD2 stay empty. README, NOTES and `public/llms.txt` describe the
  thirty-three-build catalog.
- Compile and runtime fixes only: uncurated Black, Beast and Sanctuary stay
  plain text with no `runewordId` in the Kicksin Assassin entries. Coven is
  RotW-only, so its `runewordId` was removed from the D2R-and-RotW Nova
  Sorceress milestone and endgame entries, with the milestone marked optional
  and both entries noting the RotW restriction; the endgame entry keeps its
  explicit requirement text.
- Validation of all 33 builds: levels 1 to 75 resolve; level 75 skill total is
  78 with no skill above 20; level 75 allocated stat total is 375; phases are
  contiguous 1 to 75; every source ref resolves; every runeword id exists in
  each supported version; gear milestone requirement strings are concrete with
  no `No single base is pinned` placeholder; new build data has no em-dashes.
  Build output lists 29 builds in `d2r`, 33 in `d2r-rotw`, and empty lists in
  `lod` and `pd2`.

What is explicitly sourced vs derived:

- Sourced: the early Holy Fire skill order (MrLlamaSC Zealot guide), the level
  30 respec and Fanaticism/Zeal/Sacrifice priority, stat rules and 3 Vitality /
  2 Dexterity per level, gear and runeword milestones, shop windows (Charsi,
  Akara, Ormus, Nightmare vendors), farm stops, quest reminders and the endgame
  skill, gear, mercenary, breakpoint and farming claims, each with a video
timestamp or Maxroll article reference.
- Derived and marked `derived: true`: the ten guide phases and their prose,
  the gear priority summaries and specific Scepter skill picks, exact per-level
  stat split after level 30, exact level placement of the
  3 Vitality / 2 Dexterity ratio, quest point placement (Den of Evil and
  Radament into Resist Fire, Izual into Resist Fire), the level 27-29 Resist
  Fire points after Holy Fire hits the 20 point cap, post-30 ordering and 40s
  utility placement, and the D2 prerequisite one-points for Fanaticism,
  Cleansing and Vigor. Approximate gear levels, shop windows and farm ranges
  are marked `derived: true` with a note when the source gives a general rule
  or a video segment rather than an exact level.
- Source conflicts noted in the data: Maxroll's generic Paladin leveling guide
  respecs at 19 into Blessed Hammer (not used here); MrLlamaSC's Hell
  playthrough respecs late while the Zealot guide respecs at level 30; MrLlamaSC
  2021 prefers Act 2 Might and dumps leftover skills into Resist Lightning and
  Resist Fire, while Maxroll 2026 Standard uses Act 2 Might but its Starter
  variant prefers Act 5 Lawbringers and puts leftover points into Defiance and/or
  Resist Lightning past 80.
- Gaps: Splendor was mentioned in the task brief but does not appear in the
  local source files, so it is omitted. Exile, Sanctuary, Honor, Lawbringer,
  Phoenix, Pride, Crescent Moon and Last Wish are not in the runeword data, so
  they are plain text with no `runewordId`. Base item Strength, Dexterity and
  level requirements come from the blizzhackers d2data files in
  `.extract/paladin/armor.json`, `weapons.json` and `charstats.json`, with the
  source URL exported by `itemRequirements.ts`. Radament, Izual, Lam Esen and
  Anya exact timestamps are thin in the playthroughs, so those reminders cite
  the nearest playthrough mention or mark the placement derived.

**SC vs HC**: one build identity, construction differs by mode (stats, gear,
resists, safer routes, HC notes). HC viability marker where a build is fragile.
Sources decide the construction; do not invent HC differences when no HC source
exists.

**Catalog sources**: start from MrLlamaSC's D2R build guide playlist (33 videos),
his D2R guided playthroughs (100 videos, incl. 5 Warlock runs), his RotW hardcore
guided playthroughs (50+ videos), and How to Level D2R Characters (7 class
videos). Cross-check every build against current text guides (Maxroll Season
16 build and leveling guides, updated Nov/Dec 2026) and other creators,
comparing which makes more sense per build. Every claim cites video + timestamp
or text source; derived advice marked as opinion. Where an older guide and a
newer RotW/Maxroll source conflict, the newer source wins and the difference
is noted.

**Quiz**: questions about how the player likes to experience the game (favourite
moment, pets, risk/death preference, time and budget, hotkey appetite, solo or
party, purpose, character fantasy, dealbreakers), in line with the owner's
sample, not exact copies. Multiple-choice with checkboxes, plus an optional
free-text box consumed by the AI/MCP layer (stubbed for now, wire DeepSeek later
when testing starts). Character/class restriction pre-step
(e.g. all classes, female-only, Warlock). All matches shown with absolute
compatibility percentages, why lines and awkward-truth warnings. Matching is a
deterministic score, not a model; no AI keys server-side.

**Party planner**: share link for 2-4 players (later expandable); each player
fills the quiz, results link to build guides, group view shows team gaps and
optional swaps. Needs a small database of party sessions keyed by a short link
with no accounts and no expiry for now (add expiry later if needed); decide
hosting when building.

**MCP**: phase 2 waits for the catalog and build data model, so one MCP server
exposes existing content plus `list_builds`, `recommend_builds` and
`plan_party`. The static JSON export is the single source for site, planner
and MCP.

**Stat rationale and why explanations (2026-12-29, branch `feat/builds-planner`)**
- `StatPlan` now carries `statRationale` (stat, why, optional derived flag and
  sources), resolved onto every `BuildLevelPage` as `statRationale`. Each build
  has four short bullets, one per stat, explaining the choice and the gear or
  block requirement behind it. The entries are sourced and non-derived, so the
  UI no longer repeats a derived marker on every bullet.
- `tools/buildsExport.ts` hoists the identical resolved `statRationale` to the
  build root in `builds.json` and strips it from exported level pages, matching
  the `gearGuide` pattern; the UI and resolver still carry it per page. Each
  build root has one `statRationale` array and none of the 75 level pages or the
  endgame page do. For `d2r`, `builds.json` went from 5,275,654 bytes raw
  (425,128 gzip -9) to 4,622,017 bytes raw (296,859 gzip -9); `d2r-rotw` went
  from 5,276,453 bytes raw (425,365 gzip -9) to 4,622,816 bytes raw (297,086
  gzip -9).
- `BuildLevel.tsx` renders a compact Why these stats block in the Stats section
  after the character stats and stat rule note, on every level page including
  respec levels. Rationale sources join the page source list.
- Trap Assassin and Zealot Paladin stat rule descriptions, requirement reminder
  bullets and endgame stat targets state why each Strength, Dexterity, Vitality
  and Energy choice is made. The Trap Assassin clarifies that Strength and
  Dexterity only unlock gear (plus Dexterity block with Stormshield), the
  baseline Spirit sword and shield route, Long Sword and dual-claw costs, and
  the Maxroll Hardcore Stormshield path. Its Long Sword reminder now separates
  the 19 Dexterity points over base 20 from the 7 Strength points over the 48
  Strength Broad Sword baseline (about 26 points total out of Vitality, which
  the HC video frames as roughly 20+ stat points). Lam Esen bullet wording is
  clean and contains no internal source-gap wording.

## Known rough edges

- `public/examples/*.webp` are screenshots from the video, so a few still include
  the video's own "Example: (not the same every time)" caption and, in three
  cases, the game HUD. The crop pipeline trims obvious HUD orbs but cannot
  remove baked-in text without cutting map art.
- `underground-passage-2.webp` shows the Level 1 automap, because the video never
  shows Level 2 on its own card. Worth replacing when a better frame turns up.
- `pit-2` uses the `allowLow` override: the card is only two seconds long, so the
  title box never settles and the confidence check cannot pass.
- `arrowBetween` assumes a visible gap between axis-aligned nodes. Two same-row
  areas closer together than one node width would draw an arrow that points the
  wrong way. No Act I pair is that close (the closest is 0.9 cells) and the data
  tests forbid two areas on the same grid cell, so this is a guard for future
  acts rather than a live bug.
