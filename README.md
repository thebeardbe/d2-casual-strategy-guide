# Diablo II Casual Player Strategy Guide

A casual strategy guide for Diablo II: Lord of Destruction, Diablo II: Resurrected
(with or without the Reign of the Warlock expansion) and Project Diablo II.

Start by picking a version. The destination menu then leads to three sections:

- **Maps**: an interactive version of the act flowcharts from
  [WithNoFiller's "The Code to Navigate Every Diablo 2 Map"](https://www.youtube.com/watch?v=J1EFUYGk4CA).
  Pick an act, click any area on the chart, and you get that area's card: map type,
  features (bosses, quests, super chests), where it is entered from, where it leads,
  the turn rule, and an example layout captured from the video.
- **Runes**: all 33 runes in order with their bracket (Low, Mid, High), weapon
  and armor effects, where to find each one, which curated runewords use it, and
  the Horadric Cube recipe that upgrades each one. Runes used by the curated
  runewords are emphasised in bold; unused runes are plain.
- **Runewords**: 24 curated runewords most builds use, grouped Early, Mid and
  Endgame, with runes, bases, required level and key stats. Filter by class
  (including the Warlock in Reign of the Warlock) or by character level, and
  open any runeword for its own page with mercenary advice, a useful-until
  window and vendor tips where they apply.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
```

Gates:

```bash
npm run typecheck
npm run lint
npm run test
npm run build      # static bundle in dist/
```

`npm run build` produces a plain static site: serve `dist/` from any web server.
Every view has its own URL (`#/lod`, `#/lod/act/1`, `#/lod/act/1/jail-2`,
`#/lod/runes`, `#/lod/runewords`), so pages can be linked and reloaded. Legacy
links without a version prefix (`#/act/1`, `#/guide`) still work and use the
stored version, or LoD when none is stored.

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
only the built files are copied into `nginx:alpine` (~75 MB). The container runs
read-only with a `no-new-privileges` policy, serves gzip-compressed assets,
caches hashed bundles for a year, and exposes `/healthz` for the built-in
healthcheck. No runtime configuration or volumes are needed.

## Versions and routing

The selected version persists in `localStorage` under
`d2-strategy-guide:version`. The ids are `lod`, `d2r`, `d2r-rotw` and `pd2`.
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
| `#/<version>/guide` | how to read a map |
| `#/<version>/runes` | runes page |
| `#/<version>/runewords` | runewords page with class and level filters |
| `#/<version>/runewords/<id>` | runeword detail page (for example `#/lod/runewords/leaf`) |

Unknown versions and paths fall back to the menu for the stored/default version;
an empty hash lands on home.

## Keyboard

| Key | Action |
| --- | --- |
| `Left` / `Right` | previous / next area in the act |
| `Esc` | back to the chart, or from a runeword detail page back to the runewords list |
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
    acts.ts              which acts are available, chart order helpers
    runes/
      types.ts           Rune, Runeword, RuneUpgradeRecipe and Source types
      classes.ts         class and mercenary labels, version-gated class list
      sources.ts         source labels and URLs shared by the data and pages
      runes.ts           all 33 runes, brackets, find sources, upgrade recipes and lookup helpers
      runewords-early.ts early runewords
      runewords-mid.ts   mid-game runewords
      runewords-endgame.ts endgame runewords
      runewords.ts       combines the stages and exports the curated list
  lib/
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
    Runes.tsx            runes table, rune sources, usage links and upgrade notes
    Runewords.tsx        grouped runeword cards with class and level filters
    RunewordDetail.tsx   single runeword page with useful window and vendor box
```

Adding an act means adding one folder under `src/data/`, registering it in
`acts.ts`, and adding its example images to `public/examples/`. The tab bar
already lists all five acts; the ones without data are disabled on purpose.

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
`formatUpgradeRecipe` turns the recipe into the displayed
`3 × Tal + chipped topaz → Amn` form. Rune usage emphasis and the "Used in"
column are derived from the curated runewords through `runewordsUsingRune`.

Runewords are split by stage in `src/data/runes/runewords-early.ts`,
`runewords-mid.ts` and `runewords-endgame.ts`, then combined in
`runewords.ts`. Each entry has its rune order, socket count, base types, required
level, class and mercenary tags, a useful-until window, optional vendor advice,
key stats, a short `why` line and source links. Add an entry to the right stage
file and both the Runewords list and the runeword detail page pick it up
automatically. Every rune and runeword points back to its source in
`src/data/runes/sources.ts`.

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

Issues and pull requests are welcome, especially corrections with a source.
Read `references/planning/` first: it holds the agreed direction, the data rules
and the recipe for finishing Acts II-V. Two rules that matter more than style:

1. **Every fact needs a source.** Area data links to the video timestamp it came
   from; build pages link to the guide or video. A number with no source is a bug.
2. **Say when something is not covered.** `"not covered"` is a valid answer;
   filling gaps from memory is not.

Run `npm run typecheck && npm run lint && npm run test && npm run build` before
opening a pull request.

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
- Upgrade recipes: [Maxroll Horadric Cube recipes](https://maxroll.gg/d2/resources/horadric-cube-recipes).
- Runeword stats and bases: [Maxroll Runewords](https://maxroll.gg/d2/items/runewords).
- Mercenary types and mechanics: [Maxroll Mercenary mechanics](https://maxroll.gg/d2/resources/mercenary-mechanics).
- Warlock class guidance: [Maxroll Fire Warlock build guide](https://maxroll.gg/d2/guides/fire-warlock-guide) and [Maxroll Echoing Strike Warlock build guide](https://maxroll.gg/d2/guides/echoing-strike-warlock-guide).
- Cinzel is bundled via `@fontsource/cinzel` (SIL Open Font License).
- Diablo II and its art belong to Blizzard Entertainment. This is an unofficial
  fan reference, not affiliated with or endorsed by Blizzard. Full notice in
  [NOTICE.md](NOTICE.md).

## Deferred

Planned direction, the reasoning and the recipe for finishing Acts II-V live in
`references/planning/`. Read that before starting new work on this repo.

See `NOTES.md`: Acts II to V, the Skinny Rectangle palette entry, more example
images, and the interactive "pick your entrance direction" helper.
