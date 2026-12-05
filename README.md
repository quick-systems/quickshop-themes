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
| **Aurora**<br>`aurora` | <img src="themes/aurora/previews/01.png" alt="Aurora cover" width="320"> | Teal aurora ribbons over dark slate with glass cards.<br><sub>centered header, gradient hero, 4 columns of glass cards, cards navigation, pill solid buttons</sub> |
| **Midnight**<br>`midnight` | <img src="themes/midnight/previews/01.png" alt="Midnight cover" width="320"> | Deep indigo night with a starfield hero and soft blue glow.<br><sub>centered header, gradient hero, 3 columns of solid cards, pills navigation, rounded solid buttons</sub> |
| **Sakura**<br>`sakura` | <img src="themes/sakura/previews/01.png" alt="Sakura cover" width="320"> | Soft near-black with a warm rose dawn and petal accents.<br><sub>centered header, minimal hero, 3 columns of flat cards, tabs navigation, pill solid buttons</sub> |
| **Daylight**<br>`daylight` | <img src="themes/daylight/previews/01.png" alt="Daylight cover" width="320"> | Crisp light storefront with a sticky top bar, live server stats and calm blue accents.<br><sub>classic header (sticky), minimal hero, 3 columns of solid cards, tabs navigation, rounded solid buttons</sub> |
| **Neon Arcade**<br>`neon` | <img src="themes/neon/previews/01.png" alt="Neon Arcade cover" width="320"> | Dark arcade floor with hot pink and cyan neon, outlined cards and price tags.<br><sub>centered header, gradient hero, 4 columns of outline cards, pills navigation, pill outline buttons</sub> |
| **Blocky**<br>`blocky` | <img src="themes/blocky/previews/01.png" alt="Blocky cover" width="320"> | Pixel survival look: grass topped dirt blocks, hard shadows and square buttons.<br><sub>classic header, banner hero, 3 columns of solid cards, sidebar navigation, square solid buttons</sub> |
| **Ink**<br>`ink` | <img src="themes/ink/previews/01.png" alt="Ink cover" width="320"> | Minimal monochrome on paper white: thin outlines, underlined fields and no images.<br><sub>minimal header, minimal hero, 4 columns of outline cards, tabs navigation, square outline buttons</sub> |
| **Kingdom**<br>`kingdom` | <img src="themes/kingdom/previews/01.png" alt="Kingdom cover" width="320"> | Warm medieval hall: parchment text, gilded frames and a serif crest.<br><sub>centered header, gradient hero, 3 columns of solid cards, cards navigation, rounded solid buttons</sub> |
| **Cyberline**<br>`cyber` | <img src="themes/cyber/previews/01.png" alt="Cyberline cover" width="320"> | Sci fi terminal with cyan scanlines, a radar split hero and sharp corners.<br><sub>classic header, split hero, 3 columns of flat cards, tabs navigation, square ghost buttons</sub> |
| **Grove**<br>`grove` | <img src="themes/grove/previews/01.png" alt="Grove cover" width="320"> | Fresh forest green on warm cream with rounded cards and a leafy banner hero.<br><sub>centered header, banner hero, 3 columns of solid cards, pills navigation, pill solid buttons</sub> |
| **Lagoon**<br>`lagoon` | <img src="themes/lagoon/previews/01.png" alt="Lagoon cover" width="320"> | Deep ocean blues with glassy cards, a wave lit hero and big two column tiles.<br><sub>minimal header, gradient hero, 2 columns of glass cards, sidebar navigation, pill solid buttons</sub> |

## What a theme is

A quickshop storefront renders a fixed HTML structure (the DOM contract). A
theme is a `theme.json` file that sets design tokens (colors, typography,
radius, shadows, spacing), picks layout and component variants (header, hero,
product grid, navigation, footer, buttons, inputs, notices) and orders the page
sections. An optional `style.css` adds small touches the tokens cannot express;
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
   to capture `previews/01.png` to `05.png` (and `preview.svg` with `--cover`).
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

> Premium (Pro only) themes are curated by the quickshop team and are not part
> of this public repo.

