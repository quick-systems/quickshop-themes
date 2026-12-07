<p align="center">
  <img alt="quickshop banner" src="https://raw.githubusercontent.com/quick-systems/quickshop-themes/main/img/banner.png">
</p>

<h1 align="center">quickshop themes</h1>

<p align="center">
  Community themes for <a href="https://quickshop.kotelek.dev">quickshop</a> storefronts.
</p>

## Gallery

20 themes, 2 of them premium (Pro plan). Newest first. The table shows the 5 newest; [see all 20 themes](THEMES.md).

| Theme | Cover | Look and layout |
|-------|-------|-----------------|
| **Concrete**<br>`concrete`<br><sub>by xKotelek</sub> | <img src="themes/concrete/previews/01.png" alt="Concrete cover" width="320"> | Brutalist web: raw black outlines, hard offset shadows that press when clicked, a hi-vis title slab, hazard stripe product rows and honest monospace text on graph paper.<br><sub>classic header, banner hero, list of solid rows, pills navigation, square solid buttons<br>palettes: Hi-Vis, Night Shift, Hot Pink, Acid, Blueprint</sub> |
| **Confetti**<br>`confetti`<br><sub>by xKotelek</sub> | <img src="themes/confetti/previews/01.png" alt="Confetti cover" width="320"> | Memphis style party: squiggles, dots, zigzags and floating shapes around a bold outlined title, patterned category tiles and chunky pressable pill buttons.<br><sub>minimal header, gradient hero, 3 columns of solid cards, cards navigation, pill solid buttons<br>palettes: Sorbet, Night Club, Pastel Lab, Primary Blocks</sub> |
| **Contour**<br>`contour`<br><sub>by xKotelek</sub> | <img src="themes/contour/previews/01.png" alt="Contour cover" width="320"> | Expedition field map: topographic contour lines drift across deep forest green, a survey tile with a blaze orange trail marker, a map legend sidebar and coordinate grid cards.<br><sub>classic header, split hero, 2 columns of outline cards, sidebar navigation, rounded outline buttons<br>palettes: Basecamp, Glacier, Alpenglow, Desert Survey, Survey Sheet</sub> |
| **Deco**<br>`deco`<br><sub>by xKotelek</sub> | <img src="themes/deco/previews/01.png" alt="Deco cover" width="320"> | Art Deco grand salon: a brass sunburst fanning behind a tall condensed title, stepped frames with corner brackets, arched window cards and lacquered emerald depth.<br><sub>centered header, poster hero, 3 columns of solid cards, tabs navigation, square solid buttons<br>palettes: Emerald Salon, Sapphire Lounge, Garnet Club, Ivory Foyer, Onyx and Chrome</sub> |
| **Fjord**<br>`fjord`<br><sub>by xKotelek</sub> | <img src="themes/fjord/previews/01.png" alt="Fjord cover" width="320"> | Scandinavian calm: birch and linen tones, a soft landscape of rolling hills under a pale sun, still life product shelves and quiet pine buttons with plenty of air.<br><sub>classic header, minimal hero, 4 columns of flat cards, tabs navigation, rounded solid buttons<br>palettes: Birch, Lingonberry, Sea Fog, Smoked Oak, Polar Night</sub> |

**[See all 20 themes →](THEMES.md)**

Every theme has five screenshots of the same demo shop at the same moments: `01` header and hero, `02` product grid with a hovered card, `03` message of the day and categories, `04` checkout, `05` mobile. Open a theme folder's `previews` to compare them one to one. This section and THEMES.md are updated automatically when a theme is added, changed or removed.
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

There are two ways in, and both end in a reviewed pull request to this repo.

**From the quickshop website (no Git needed).** Build the theme in the theme
editor, then use Submit for review. After you connect GitHub (public_repo
only), quickshop validates the theme, forks this repo into your account,
commits `themes/<slug>/` on a branch named `theme/<slug>-<id>` and opens the
pull request for you. The first person to submit a slug owns it, and only they
can submit changes to it. A themes admin reviews it in quickshop and merges it
once the `validate` check passes.

**With a pull request.**

1. [Fork](https://github.com/quick-systems/quickshop-themes/fork) this repo.
2. Create `themes/<your-theme-id>/` with a `theme.json` (copy an existing theme
   as a starting point) and, if you need it, a `style.css`. Prefer tokens and
   variants over CSS; every selector must start with `.qs-store` and use only
   classes from the DOM contract in [SPEC.md](SPEC.md).
3. Open a pull request. The `validate` check runs on it. Screenshots are
   optional: you can capture them with the preview script described in
   [SPEC.md](SPEC.md#generating-previews), but you do not have to.

**After the merge everything is automatic.** The preview workflow renders the
cover, the five screenshots and one image per palette with the real quickshop
renderer, writes `previews/manifest.json`, refreshes the gallery above and
[THEMES.md](THEMES.md), and proposes all of it in a pull request that is merged
once `validate` passes. quickshop then syncs the theme, and it appears in the
theme store when its previews are ready. A theme that fails validation is not
published, and the sync reports which field or CSS rule was rejected.

Removing a theme goes through the deletion workflow in quickshop: it opens a
pull request that removes only that theme's folder, and after the merge the
theme leaves the store, the catalog updates and the slug is released.

> Premium (Pro only) themes carry the `premium` tag in `theme.json` and are
> marked with Premium in the gallery. Only quickshop maintainers add that tag;
> community themes are free.
