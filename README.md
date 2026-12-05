<p align="center">
  <img alt="quickshop banner" src="https://raw.githubusercontent.com/quick-systems/quickshop-themes/main/img/banner.png">
</p>

<h1 align="center">quickshop themes</h1>

<p align="center">
  Community themes for <a href="https://quickshop.kotelek.dev">quickshop</a> storefronts.
</p>

## Gallery

Every theme has five screenshots of the same demo shop at the same moments: `01` header and hero, `02` product grid with a hovered card, `03` message of the day and categories, `04` checkout, `05` mobile. Open a theme folder's `previews` to compare them one to one.

| Theme | Cover | Look and layout |
|-------|-------|-----------------|
| **Aurora**<br>`aurora` | <img src="themes/aurora/previews/01.png" alt="Aurora cover" width="320"> | Polar field station: calm slate surfaces, crisp grotesk type and a single aurora ribbon above the shop name.<br><sub>centered header, gradient hero, 3 columns of solid cards, pills navigation, pill solid buttons<br>palettes: Polar Night, Borealis Violet, Glacier, Midnight Sun</sub> |
| **Midnight**<br>`midnight` | <img src="themes/midnight/previews/01.png" alt="Midnight cover" width="320"> | Night train departures board: condensed station signage, amber lamps on navy and the catalog listed like a timetable.<br><sub>classic header, poster hero, list of solid rows, tabs navigation, square solid buttons<br>palettes: Night Service, Last Train, Sleeper Car, Platform Day</sub> |
| **Sakura**<br>`sakura` | <img src="themes/sakura/previews/01.png" alt="Sakura cover" width="320"> | Hanami stationery: washi paper, a round seal logo, quiet serif titles, wave pattern plates and one featured item.<br><sub>minimal header, none hero, featured item then flat cards, pills navigation, rounded ghost buttons<br>palettes: Hanami, Yozakura, Matcha, Aizome</sub> |
| **Daylight**<br>`daylight` | <img src="themes/daylight/previews/01.png" alt="Daylight cover" width="320"> | Clean product store: a solid announcement panel, a featured product up top and quiet white cards with soft shadows.<br><sub>classic header, banner hero, featured item then solid cards, tabs navigation, rounded solid buttons<br>palettes: Daylight, Graphite, Mint, Coral</sub> |
| **Neon Arcade**<br>`neon` | <img src="themes/neon/previews/01.png" alt="Neon Arcade cover" width="320"> | Arcade cabinet after dark: a marquee title in neon tubes, a high score table up top and game select cards.<br><sub>centered header, poster hero, 4 columns of outline cards, cards navigation, pill outline buttons<br>palettes: Arcade, Synthwave, Toxic, Ice Rink</sub> |
| **Blocky**<br>`blocky` | <img src="themes/blocky/previews/01.png" alt="Blocky cover" width="320"> | Minecraft native: pixel type, a grass block banner, bevelled inventory slots, item tooltips and hard pixel shadows.<br><sub>classic header, banner hero, 3 columns of solid cards, sidebar navigation, square solid buttons<br>palettes: Overworld, Inventory, Nether, The End</sub> |
| **Ink**<br>`ink` | <img src="themes/ink/previews/01.png" alt="Ink cover" width="320"> | Editorial broadsheet: a masthead headline, ruled newspaper columns, text only listings and one red ink accent.<br><sub>minimal header, poster hero, 3 columns of flat cards, tabs navigation, square outline buttons<br>palettes: Newsprint, Sepia Archive, Night Edition, Riso Print</sub> |
| **Kingdom**<br>`kingdom` | <img src="themes/kingdom/previews/01.png" alt="Kingdom cover" width="320"> | Royal charter on parchment: a shield crest, engraved capitals between double rules, framed plates and a wax seal red.<br><sub>centered header, minimal hero, 3 columns of solid cards, cards navigation, rounded solid buttons<br>palettes: Parchment, Crimson Hall, Azure Court, Forest Keep</sub> |
| **Cyberline**<br>`cyber` | <img src="themes/cyber/previews/01.png" alt="Cyberline cover" width="320"> | Ops terminal: a sticky status bar, a file tree of categories and the catalog as dense monospace rows on a measured grid.<br><sub>bar (sticky) header, none hero, list of outline rows, sidebar navigation, square outline buttons<br>palettes: Signal, Phosphor, Amber Tube, Paper Tape</sub> |
| **Grove**<br>`grove` | <img src="themes/grove/previews/01.png" alt="Grove cover" width="320"> | Cozy garden market: a striped stall awning, a cream sign board, slab headings and hand tied paper price tags.<br><sub>centered header, banner hero, 3 columns of solid cards, pills navigation, pill solid buttons<br>palettes: Meadow, Harvest, Lantern Night, Lavender Field</sub> |
| **Lagoon**<br>`lagoon` | <img src="themes/lagoon/previews/01.png" alt="Lagoon cover" width="320"> | Coastal surf club brochure: sand white pages, a flat sunset poster beside the name and big rounded two column tiles.<br><sub>minimal header, split hero, 2 columns of solid cards, pills navigation, pill solid buttons<br>palettes: Sandbar, Deep Water, Sunset Pier, Mangrove</sub> |
| **Nebula**<br>`nebula` | <img src="themes/nebula/previews/01.png" alt="Nebula cover" width="320"> | Deep space star chart: a starfield, an orbit diagram beside the name, mission label type and glass panels over the dark.<br><sub>centered header, split hero, featured item then glass cards, sidebar navigation, rounded solid buttons<br>palettes: Nebula, Pulsar, Supernova, Event Horizon, Observatory Day</sub> |
| **Obsidian**<br>`obsidian` | <img src="themes/obsidian/previews/01.png" alt="Obsidian cover" width="320"> | Black and gold maison: a slim wordmark bar, a spotlit featured piece, hairline frames and quiet spaced capitals.<br><sub>bar (sticky) header, minimal hero, featured item then flat cards, tabs navigation, square outline buttons<br>palettes: Obsidian, Ivory, Rose Gold, Platinum, Onyx and Jade</sub> |

## What a theme is

A quickshop storefront renders a fixed HTML structure (the DOM contract). A
theme is a `theme.json` file that sets design tokens (colors, typography,
radius, shadows, spacing, fonts), picks layout and component variants (header,
hero, product layout, navigation, footer, buttons, inputs, notices) and orders
the page sections. It can also offer up to 6 extra color palettes that shop
owners switch between without changing the layout. An optional `style.css` adds small touches the tokens cannot express;
it is checked by a strict CSS checker and must keep every selector under
`.qs-store`. See [SPEC.md](SPEC.md) for every field, the allowed CSS and the
full DOM contract.

## Repo layout

```
themes/
  <your-theme-id>/
    theme.json    # format version 2: meta, tokens, layout, components, responsive
    style.css     # optional custom CSS (every selector starts with .qs-store)
    previews/     # 01.png to 05.png, the fixed scenes listed in SPEC.md (01.png is the cover)
      palettes/   # optional: <palette-id>.png, one cover per extra color palette
    preview.svg   # optional single preview for older quickshop versions (preview.png also works)
```

quickshop syncs this folder at a pinned commit, so a merged theme becomes
available to every shop after the next sync.

## Add a theme

1. [Fork](https://github.com/quick-systems/quickshop-themes/fork) this repo.
2. Create `themes/<your-theme-id>/` with a `theme.json` (copy an existing theme
   like `midnight` as a starting point).
3. Prefer tokens and variants over CSS. If you add a `style.css`, start every
   selector with `.qs-store` and use only classes from the DOM contract in
   [SPEC.md](SPEC.md).
4. Add previews: run the preview script described in [SPEC.md](SPEC.md#generating-previews)
   to capture `previews/01.png` to `05.png` (and `preview.svg` with `--cover`,
   and one `previews/palettes/<palette-id>.png` per palette with `--palettes`).
   A hand made `preview.svg` or `preview.png` (640x400) also works.
5. Open a pull request. Once it is merged and synced, the theme shows up in the
   quickshop theme store.

You can also build a theme in the quickshop theme editor and use Submit for
review: after you connect GitHub (public_repo only), quickshop validates the
theme, forks this repo into your account, commits `themes/<slug>/` on a branch
named `theme/<slug>-<id>` and opens the pull request for you. The first person
to submit a slug owns it; only they can submit changes to it. Nothing is merged
or published automatically. Submitted themes come with a generated `preview.svg`; the
reviewer adds the `previews` screenshots before publishing.

A theme that fails validation is not published; the sync reports which field
or CSS rule was rejected and why. Removing a theme from this repo retires it:
shops that already use it keep it, and nobody else can pick it.

> Premium (Pro only) themes such as Nebula and Obsidian live in this repo like
> every other theme; quickshop decides which themes are Pro, not this repo.
