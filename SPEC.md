# quickshop theme spec (format version 2)

A theme is a folder under `themes/<theme-id>/` with:

| File | Required | Purpose |
|------|----------|---------|
| `theme.json` | yes | The theme definition (format version 2, described below). The `validate` check accepts at most 128 KB. |
| `style.css` | yes, may be empty | Custom CSS, checked by the safe CSS rules below. quickshop accepts a theme without it, but the `validate` check in this repository requires the file. |
| `previews/` | no | Store cover, screenshots of the fixed scenes, palette covers and `manifest.json`. The preview workflow writes this folder after the merge (see Previews). |
| `preview.svg` or `preview.png` | no | Single preview image, used as the cover when there are no usable screenshots and by older quickshop versions. |

The theme id is the folder name: lowercase letters, digits, `_` and `-`, starting with a letter or digit, at most 64 characters.

quickshop validates every theme with one shared schema (`src/lib/theme-schema.js` in the quickshop app) when it syncs this repository. A theme that fails validation is not published and the sync reports the exact path and reason for each problem.

## theme.json

```json
{
  "schemaVersion": 2,
  "meta": {
    "name": "Midnight",
    "author": "you",
    "version": "2.0.0",
    "description": "One line about the look.",
    "tags": ["dark", "blue"]
  },
  "tokens": {
    "colors": { "bg": "#0a0e1a", "fg": "#eaf0ff", "accent": "#3b5bdb", "accent2": "#748ffc" },
    "palette": { "name": "Midnight", "scheme": "dark" },
    "typography": { "family": "system", "headingFamily": "editorial", "baseSize": 16, "headingWeight": 900, "letterSpacing": -0.03 },
    "radius": { "card": 14, "button": 12, "input": 12 },
    "shadow": { "card": "none", "button": "glow" },
    "spacing": { "scale": "normal" },
    "motion": { "entrance": true, "level": "subtle" }
  },
  "layout": {
    "header": { "style": "centered", "sticky": false },
    "hero": { "style": "gradient" },
    "products": { "layout": "grid", "columns": 3, "gap": 18, "cardStyle": "solid" },
    "navigation": { "style": "cards" },
    "footer": { "style": "simple" },
    "sections": ["info", "network", "motd", "products", "categories", "topBuyers"],
    "banners": { "style": "inline" }
  },
  "components": {
    "button": { "variant": "solid", "shape": "rounded" },
    "input": { "style": "filled" },
    "productCard": { "variant": "classic", "showPriceBadge": false },
    "badge": { "style": "solid" },
    "notice": { "variant": "soft" }
  },
  "responsive": { "breakpoint": 640, "mobile": { "columns": "auto", "headerStyle": "inherit" } },
  "palettes": [
    { "id": "daybreak", "name": "Daybreak", "scheme": "light", "colors": { "bg": "#f6f7fb", "fg": "#0f172a", "muted": "#5b6478", "card": "#ffffff", "border": "rgba(15,23,42,.1)" } }
  ]
}
```

Only `schemaVersion` and `meta.name` are required by quickshop; the `validate` check in this repository also requires `meta.author` and a plain `meta.version` such as `1.0.0` (no pre-release suffix). Every other field is optional and falls back to the default shown in the tables below. Unknown keys anywhere in the file are rejected.

### meta

| Field | Rule |
|-------|------|
| `name` | Text, 1 to 100 characters. |
| `author` | Text, up to 100 characters. |
| `version` | Semantic version such as `2.0.0`, up to 32 characters. |
| `description` | Text, up to 500 characters. |
| `tags` | Up to 8 unique tags; lowercase letters, digits and `-`, up to 24 characters each. |
| `submissionId` | Set by quickshop on themes submitted from the theme editor: 8 to 40 lowercase letters and digits. Leave it out in hand written themes. |

Text fields may not contain `<`, `>` or control characters.

### tokens

| Field | Values | Default |
|-------|--------|---------|
| `colors.bg` | color | `#0b0b0f` |
| `colors.fg` | color | `#fff` |
| `colors.muted` | color | `#9a9aa6` |
| `colors.card` | color | `#15151b` |
| `colors.border` | color | `rgba(255,255,255,.08)` |
| `colors.accent` | color | `#611aa8` |
| `colors.accent2` | color | `#a855f7` |
| `colors.accentFg` | color | `#fff` |
| `colors.success` | color | `#22c55e` |
| `colors.warning` | color | `#f59e0b` |
| `colors.danger` | color | `#f87171` |
| `colors.elevated` | color, raised surfaces: checkout dialog, cart drawer, `bar` header and the sticky header | `colors.card` |
| `colors.focus` | color, keyboard focus ring on links, buttons and inputs | `colors.accent2` |
| `palette.name` | text, 1 to 40 characters: the name shop owners see for the default palette (`tokens.colors`) | `Default` |
| `palette.scheme` | `dark` or `light`: the scheme of the default palette. When set, the storefront also sets the CSS `color-scheme`, so scrollbars and form controls match | not set |
| `typography.family` | `system`, `humanist`, `geometric`, `rounded`, `serif`, `mono`, `geist`, `editorial`, `grotesk`, `condensed`, `slab`, `technical`, `pixel` | `system` |
| `typography.headingFamily` | same values as `family`; used for the shop name, section headings, the MOTD title, category names and dialog titles | same as `family` |
| `typography.baseSize` | whole number 12 to 20 (px) | `16` |
| `typography.headingWeight` | `400`, `500`, `600`, `700`, `800`, `900` | `900` |
| `typography.letterSpacing` | number from -0.05 to 0.1 (em, used for headings) | `-0.03` |
| `radius.card`, `radius.button`, `radius.input` | whole number 0 to 40 (px) | `16`, `12`, `12` |
| `shadow.card` | `none`, `sm`, `md`, `lg` | `none` |
| `shadow.button` | `none`, `sm`, `md`, `lg`, `glow` | `glow` |
| `spacing.scale` | `compact`, `normal`, `relaxed` | `normal` |
| `motion.entrance` | `true` or `false` (entrance animations) | `true` |
| `motion.level` | `none` (no animations or transitions at all), `subtle` (the standard hover lifts and entrances), `lively` (larger hover lifts and slower entrances) | `subtle` |

A color is a hex color (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb()`, `rgba()`, `hsl()` or `hsla()` with plain numbers, or one of `transparent`, `white`, `black`, `currentColor`.

Font families are fixed stacks. Themes cannot load fonts themselves; quickshop self-hosts a small fixed set (latin and latin-ext, `font-display: swap`) and the browser downloads a font only when the active theme uses it. The storefront does not preload fonts. Every self-hosted family falls back to a similar system stack.

| Value | Font | Character | License |
|-------|------|-----------|---------|
| `system`, `humanist`, `geometric`, `rounded`, `serif`, `mono` | system fonts only | | |
| `geist` | Geist | neutral sans (already shipped by quickshop) | OFL |
| `editorial` | Fraunces | refined serif for editorial headings | OFL |
| `grotesk` | Space Grotesk | modern grotesk | OFL |
| `condensed` | Oswald | condensed display, posters and sports | OFL |
| `slab` | Roboto Slab | sturdy slab serif | Apache 2.0 |
| `technical` | JetBrains Mono | technical monospace | OFL |
| `pixel` | Pixelify Sans | readable pixel face for Minecraft looks | OFL |

### layout

| Field | Values | Default |
|-------|--------|---------|
| `header.style` | `classic` (logo left), `centered`, `minimal`, `bar` (slim full width top bar: small logo, title and server info in one row, on `colors.elevated`) | `centered` |
| `header.sticky` | `true` or `false` | `false` |
| `hero.style` | `gradient`, `minimal`, `banner` (accent banner without an image), `split` (text and an art panel), `poster` (large typographic hero with an accent rule, no art panel), `none` (no hero: a compact header that flows straight into the catalog) | `gradient` |
| `products.layout` | `grid` (cards in columns), `list` (one row per product: image left, details and button right; good for few items), `feature` (the first product spans the full width, image and details side by side, the rest in the grid) | `grid` |
| `products.columns` | `2`, `3`, `4` | `3` |
| `products.gap` | whole number 8 to 32 (px) | `18` |
| `products.cardStyle` | `solid`, `glass`, `outline`, `flat` | `solid` |
| `navigation.style` | `cards` (mode picker), `tabs`, `pills`, `sidebar` | `cards` |
| `footer.style` | `simple`, `columns`, `minimal` | `simple` |
| `sections` | ordered list of unique section ids, must include `products` | see below |
| `banners.style` | `inline`, `full` | `inline` |

Section ids: `info` (the short line under the shop name), `network` (server address and player count), `motd` (the shop message of the day, rendered only when the shop has one), `products` (the catalog), `categories` (category navigation inside the catalog), `topBuyers`, `goal` (the community goal) and `recent` (recent purchases). `goal` and `recent` show only when the shop owner turns the widget on. If a theme does not list them, `goal` appears right before the catalog and `recent` right after it.

The default order is `info, network, motd, products, categories, topBuyers`. `info` and `network` render inside the header while they come before every other section; anywhere else they render as their own section. `products` and `categories` share one catalog block placed where the first of them appears; leaving out `categories` hides category navigation. A section with nothing to show (no MOTD, no top buyers, no server address) renders nothing.

### components

| Field | Values | Default |
|-------|--------|---------|
| `button.variant` | `solid`, `outline`, `ghost` | `solid` |
| `button.shape` | `rounded` (uses `radius.button`), `pill`, `square` | `rounded` |
| `input.style` | `filled`, `outline`, `underline` | `filled` |
| `productCard.variant` | `classic`, `compact`, `minimal` (no image) | `classic` |
| `productCard.showPriceBadge` | `true` or `false` | `false` |
| `badge.style` | `soft`, `solid`, `outline` | `solid` |
| `notice.variant` | `soft`, `solid`, `outline` | `soft` |

### responsive

| Field | Values | Default |
|-------|--------|---------|
| `breakpoint` | `480`, `640`, `768`, `900` (px) | `640` |
| `mobile.columns` | `auto`, `1`, `2` | `auto` |
| `mobile.headerStyle` | `inherit`, `classic`, `centered`, `minimal`, `bar` | `inherit` |

The mobile values apply below the breakpoint.

`bar` is about arrangement and wins over the hero styles where they conflict (it hides the split art panel and the gradient glow), so pair it with `minimal`, `poster` or `none`. `list` stacks the button under the details below 560px. `feature` shows the first product side by side from 720px up and as a full width card below that.

## Palettes

A theme can offer up to 6 extra color sets. The shop owner picks one in the dashboard; nothing else changes, because a palette only sets the color variables (`--qs-*`) and the `color-scheme`. Layout, fonts, radius and spacing are the same in every palette.

* `tokens.colors` is always the default palette. Its id is `default` (reserved) and its name and scheme come from `tokens.palette`. A theme without `palettes` has only the default palette and shows no switcher.
* `palettes` is a list of 1 to 6 entries. Each entry needs `id` (lowercase letters, digits and `-`, 1 to 24 characters, unique, not `default`), `name` (1 to 40 characters), `scheme` (`dark` or `light`) and `colors` (the same keys as `tokens.colors`).
* Palettes may be partial. A missing key uses the value of the default palette, then the quickshop default. `elevated` and `focus` follow the palette's own `card` and `accent2` when the palette sets those, so a light palette that sets `card` never inherits a dark `elevated` from the default palette.
* The storefront sets `data-palette` (the active palette id, `default` included) and `data-scheme` on the root and writes the palette variables in a `.qs-store[data-palette="<id>"]` rule after your `style.css`. That rule wins over the color variables you repeat at the top of `style.css`, so only use `var(--qs-*)` for colors in `style.css` rules if they should follow the palette. You can target a palette or a scheme in `style.css` with `.qs-store[data-palette="daybreak"]` or `.qs-store[data-scheme="light"]`.
* An unknown or removed palette id (for example after an update that drops a palette) falls back to the default palette without an error. Changing the theme of a shop resets its palette unless the new theme has a palette with the same id.
* The protection layer (legal links, buyer notice, dialogs) derives its colors from the active palette, so check every palette for contrast: text on `bg`, `card` and `elevated`, and `accentFg` on `accent`.

## Custom CSS (style.css)

`style.css` may be empty. Use it only for touches the tokens cannot express. It is validated by a strict checker and the storefront renders the checked copy, never the raw file.

* Every selector must start with `.qs-store`, for example `.qs-store .qs-card:hover`.
* Selectors may only use classes and data attributes from the DOM contract below, the elements `a`, `b`, `button`, `h1`, `h2`, `h3`, `img`, `input`, `p`, `small`, `span`, `strong`, the combinators (space, `>`, `+`, `~`; directly after `.qs-store` only space or `>`), the pseudo classes `:hover`, `:focus`, `:focus-visible`, `:focus-within`, `:active`, `:disabled`, `:empty`, `:first-child`, `:last-child`, `:only-child`, `:first-of-type`, `:last-of-type`, `:nth-child()`, `:nth-of-type()`, `:nth-last-child()`, and the pseudo elements `::before`, `::after`, `::placeholder`.
* Attribute selectors are limited to `[data-x="value"]` with a data attribute and value from the contract; `[data-palette="<id>"]` accepts any palette id. `:is()`, `:where()`, `:not()`, `:has()`, `*` and `#id` are rejected.
* The only at-rule is `@media`, not nested, with `min-width` or `max-width` in px (up to 4000), `prefers-reduced-motion`, `prefers-color-scheme`, `hover`, `pointer` or `orientation`. `@import`, `@font-face`, `@keyframes` and every other at-rule are rejected.
* Properties come from a fixed allowlist (colors, backgrounds, borders, radius, shadows, spacing, sizing, flex and grid, transforms, transitions, opacity, filters, masks, `content`). Custom properties must be named `--qs-*` and `var()` may only read `--qs-*`.
* Values may not contain `url()`, `image()`, `image-set()`, `element()`, `expression()`, `attr()`, `env()`, `javascript:`, quotes, backslash escapes or `!important`. Only these functions are allowed: color functions, gradients, `var`, `calc`, `min`, `max`, `clamp`, transforms, filters, `cubic-bezier`, `steps`, `repeat`, `minmax`, `fit-content`.
* `position` may be `static`, `relative` or `absolute` (never `fixed` or `sticky`). `z-index` must be `auto` or between -10 and 10. `content` may only be `""`, `none` or `normal`.
* Protected elements (`.qs-store` itself, `.qs-footer`, `.qs-footer-brand`, `.qs-footer-credit`, `.qs-footer-legal`, `.qs-footer-legal-link`, `.qs-buyer-notice`, `.qs-overlay`, `.qs-modal`, `.qs-modal-actions`, `.qs-drawer-wrap`, `.qs-drawer`, `.qs-banner`, `.qs-notice`, `.qs-err`, `.qs-motd`) accept only cosmetic properties: colors, backgrounds, borders, radius, shadows, padding, font weight and style, letter spacing, text transform and decoration, and transitions. On all of them `-webkit-text-fill-color` and `background-clip` are rejected, padding is at most 64px (4em), border widths at most 16px, outlines at most 8px and letter spacing between -2px and 8px (-0.1em and 0.5em). On all of them except `.qs-store`, `transparent` and `var()` are rejected too, box shadows are at most 120px and text shadows at most 24px. `.qs-store` itself also refuses `backdrop-filter`. The parts inside the MOTD (`.qs-motd-title`, `.qs-motd-body` and the others below) are not protected, so you can size and lay them out.
* A selector may not reach inside a protected element: `.qs-store .qs-footer a` or `.qs-store .qs-buyer-notice a` are rejected. The one exception is a heading directly inside the modal or the cart drawer (`.qs-store .qs-modal h3`, `.qs-store .qs-drawer h3`), which accepts only `text-transform`, `letter-spacing`, `font-weight`, `font-style` and `text-shadow`.
* The wrapper and the sections (`.qs-wrap`, `.qs-section`, `.qs-section-<id>`, `.qs-catalog`, `.qs-catalog-main`) may not set `display`, `visibility`, `opacity`, `transform`, `filter`, `overflow`, `max-height`, `position`, `z-index`, masks or `mix-blend-mode`.
* On `::before` and `::after`, sizes, offsets, margins and transforms are limited to 1200px, 200%, 40em or 100vw/vh, and `var()` and `calc()` are not allowed there. Outlines are limited everywhere (at most 8px wide, offset -4px to 8px).
* The footer, the cart button, the cart drawer and the checkout and voucher dialogs live in a platform layer outside `.qs-wrap`. Your rules that do not name them directly reach that layer only with colors, backgrounds, borders, radius, bounded shadows and outlines, font weight, style and size (11px to 40px), letter spacing, text transform and decoration and transitions; `display: none` is kept only for `::before` and `::after`. quickshop adds a protection stylesheet after your CSS that keeps the legal links, the buyer notice, the dialog fields and buttons and the cart total visible, readable and clickable.
* Only printable ASCII is accepted. Limits: 64 KB, 400 rules, 2000 declarations, 12 selectors per rule, 300 characters per selector, 600 characters per value.

The token CSS is generated before your custom CSS, so a rule in `style.css` wins over a token with the same specificity. The bundled themes repeat their color variables at the top of `style.css` so that older quickshop versions, which only read `style.css`, still show the right colors. Keep those values equal to the tokens, or leave them out.

### Motion

`@keyframes` cannot be declared in a theme, but every storefront ships a motion library you can name in `animation`: `qsGlow` (float and scale), `qsFloat` (gentle bob), `qsSpin` and `qsSpinReverse` (full turn), `qsDrift` (moves `background-position` by 480px 240px), `qsShimmer` (moves `background-position` from 200% to -200%, pair it with a `background-size` above 100%), `qsEmber` (rises 200px and fades), `qsTwinkle` and `qsBreathe` (opacity pulses), `qsSway` (small rotation), `qsHue` (hue rotation), `qsSweep` (a skewed light band crossing its element), `qsFadeUp`, `qsBadgePop` and `qsPulse`. Put every animation inside `@media (prefers-reduced-motion:no-preference)`; quickshop also stops all animations for visitors who ask for reduced motion. Entrance animations release `transform` when they end, so hover transforms work. The premium themes (the `premium` tag) use it the most.

## DOM contract

The storefront renders this structure. Classes and data attributes not listed here are internal and may change.

```
div.qs-store[data-*]              root, carries the data attributes below
  style                           generated CSS
  div.qs-wrap
    header.qs-header
      div.qs-brand                logo, title and hero sections
        img.qs-logo
        h1.qs-title
        p.qs-sub                  section "info"
        div.qs-net                section "network": .qs-players, .qs-live-dot, .qs-ip, .qs-ip-addr, .qs-ip-tag
      div.qs-hero-art             only for hero style "split"
    section.qs-section.qs-section-<id>[data-section=<id>]
      div.qs-motd                 section "motd", only when the shop has an enabled MOTD
        p.qs-motd-highlight[data-tone=<tone>]   short highlighted line, plain text
        h2.qs-motd-title
        p.qs-motd-body            message: text, strong, em, br and a (inline links)
        p.qs-motd-notice          small notice: text, strong, em, br and a
        div.qs-motd-links > a.qs-motd-link   up to 5 link buttons
      catalog                     section "products":
        div.qs-banner.qs-notice   checkout complete notice
        div.qs-redeem > button
        div.qs-modes > button.qs-mode-card > .qs-mode-icon, .qs-mode-name, .qs-mode-count   navigation "cards"
        div.qs-modebar > button.qs-back, .qs-modebar-name
        div.qs-catalog > div.qs-tabs(.qs-sidebar) > button.qs-tab(.active), div.qs-catalog-main   navigation "tabs", "pills", "sidebar"
        div.qs-grid > div.qs-card > .qs-card-media (.qs-ph, .qs-price-badge), .qs-card-body (.qs-card-name, .qs-card-desc?, .qs-card-price (s.qs-card-was?), .qs-buy)
        div.qs-empty
        button.qs-btn, button.qs-btn-ghost, .qs-add, .qs-qty, input.qs-input, p.qs-err
      div.qs-top                  section "topBuyers": h2, .qs-top-grid > .qs-top-card.qs-rank-N > .qs-head (.qs-rank), .qs-top-name, .qs-top-amt
  product page only (data-page="product"; the header shows a.qs-title-link inside p.qs-title, and .qs-sub and .qs-hero-art are hidden):
    nav.qs-crumbs > ol > li       store name link, category, product name
    section.qs-section.qs-section-product[data-section=product] > article.qs-detail
      div.qs-detail-media > img | span.qs-ph
      div.qs-detail-body          p.qs-detail-category, ul.qs-badges, h1.qs-detail-name, p.qs-detail-price (s.qs-card-was), p.qs-stock,
                                  div.qs-detail-buy (fieldset.qs-variants, p.qs-min-note, div.qs-detail-actions > button.qs-btn "Buy now"
                                  and button.qs-btn-ghost "Add to cart", or div.qs-add > .qs-qty and button.qs-btn "Checkout" once in the cart),
                                  ul.qs-detail-perks
      div.qs-detail-info          h2.qs-detail-heading, p.qs-detail-desc, p.qs-includes (only when there is a description or a bundle)
    section.qs-section.qs-section-related[data-section=related]
      h2.qs-related-title
      div.qs-grid.qs-related > div.qs-card   the same card as the catalog: .qs-card-media, .qs-card-body > p.qs-card-name > a.qs-card-link,
                                             p.qs-card-price, div.qs-buy > span.qs-btn
  div (platform layer, not part of the contract and not selectable)
    footer.qs-footer > .qs-footer-brand, .qs-footer-credit, .qs-footer-legal > a.qs-footer-legal-link
    div
      button.qs-fab > .qs-fab-badge
      div.qs-drawer-wrap > div.qs-drawer > h3, .qs-line (.qs-line-name, .qs-remove), .qs-total, button.qs-btn, button.qs-btn-ghost
      div.qs-overlay > div.qs-modal > h3, p, input.qs-input, p.qs-err, p.qs-buyer-notice, .qs-modal-actions
```

### Classes

`.qs-store` `.qs-wrap` `.qs-glow` `.qs-anim` `.qs-header` `.qs-logo` `.qs-brand` `.qs-title` `.qs-sub` `.qs-hero-art`
`.qs-net` `.qs-players` `.qs-live-dot` `.qs-ip` `.qs-ip-addr` `.qs-ip-tag`
`.qs-section` `.qs-section-motd` `.qs-section-categories` `.qs-section-products` `.qs-section-topBuyers` `.qs-section-network` `.qs-section-info`
`.qs-motd` `.qs-motd-highlight` `.qs-motd-title` `.qs-motd-body` `.qs-motd-notice` `.qs-motd-links` `.qs-motd-link`
`.qs-redeem` `.qs-catalog` `.qs-catalog-main` `.qs-sidebar` `.qs-tabs` `.qs-tab` `.active`
`.qs-modes` `.qs-mode-card` `.qs-mode-icon` `.qs-mode-name` `.qs-mode-count` `.qs-modebar` `.qs-back` `.qs-modebar-name`
`.qs-grid` `.qs-card` `.qs-card-media` `.qs-ph` `.qs-card-body` `.qs-card-name` `.qs-card-price` `.qs-card-was` `.qs-card-desc` `.qs-price-badge` `.qs-buy`
`.qs-btn` `.qs-btn-ghost` `.qs-add` `.qs-qty` `.qs-empty` `.qs-banner` `.qs-notice` `.qs-err`
`.qs-fab` `.qs-fab-badge` `.qs-drawer-wrap` `.qs-drawer` `.qs-line` `.qs-line-name` `.qs-remove` `.qs-total`
`.qs-overlay` `.qs-modal` `.qs-modal-actions` `.qs-input`
`.qs-top` `.qs-top-grid` `.qs-top-card` `.qs-head` `.qs-rank` `.qs-rank-1` `.qs-rank-2` `.qs-rank-3` `.qs-rank-4` `.qs-rank-5` `.qs-top-name` `.qs-top-amt`
`.qs-footer` `.qs-footer-brand` `.qs-footer-credit` `.qs-footer-legal` `.qs-footer-legal-link` `.qs-buyer-notice`
`.qs-title-link` `.qs-card-link` `.qs-crumbs` `.qs-section-product` `.qs-section-related`
`.qs-detail` `.qs-detail-media` `.qs-detail-body` `.qs-detail-category` `.qs-detail-name` `.qs-detail-price` `.qs-detail-buy` `.qs-detail-actions` `.qs-detail-perks` `.qs-detail-info` `.qs-detail-heading` `.qs-detail-desc`
`.qs-related` `.qs-related-title`
`.qs-section-goal` `.qs-section-recent`
`.qs-announce` `.qs-announce-text` `.qs-announce-link` `.qs-announce-close` `.qs-discord`
`.qs-goal` `.qs-goal-head` `.qs-goal-value` `.qs-goal-bar` `.qs-goal-fill` `.qs-recent` `.qs-recent-list` `.qs-recent-item` `.qs-recent-ago`
`.qs-toolbar` `.qs-search` `.qs-sort` `.qs-sort-label` `.qs-sort-select` `.qs-featured` `.qs-featured-title`
`.qs-badges` `.qs-badge` `.qs-badge-sale` `.qs-badge-sold-out` `.qs-badge-new` `.qs-badge-popular` `.qs-badge-limited` `.qs-badge-best-value` `.qs-countdown` `.qs-stock` `.qs-includes` `.qs-min-note` `.qs-card-soldout`
`.qs-variants` `.qs-variant-label` `.qs-variant` `.qs-variant-input` `.qs-variant-name` `.qs-variant-price` `.qs-line-variant`
`.qs-summary` `.qs-summary-lines` `.qs-summary-line` `.qs-summary-name` `.qs-summary-price` `.qs-subtotal` `.qs-discount` `.qs-promo` `.qs-promo-msg`

The platform styles the product page from the tokens: picture and description on the left, the buy panel on the right (sticky from 820px), one column on phones, related products as catalog cards. Style `.qs-detail-media`, `.qs-detail-body` and `.qs-detail-info` like your cards and panels, and use `.qs-store[data-page="product"]` for a more compact header. `.qs-section-product` and `.qs-section-related` follow the same limits as the other sections. The `list` and `feature` product layouts apply to the catalog only, never to the related products: scope your own layout rules (`[data-products="list"]`, first-card or `nth-child` feature styling) to `.qs-section-products`, so "More from this store" stays a row of normal cards.

Product pictures: sellers upload their own pictures and every product of the demo store has one, so a picture must always stay fully visible. Draw decorative art for products without a picture on `.qs-ph` (and its `::before` and `::after`), never on top of the `img` in `.qs-card-media` or `.qs-detail-media`, and do not hide those images.

`.qs-footer-legal` (links to the terms, privacy and cookie policies) and `.qs-buyer-notice` (in the checkout modal) are rendered only when the platform publishes its legal documents. Themes may style them but may not hide or move them.

The CI check in `.github/scripts/validate-themes.mjs` runs the same schema, CSS and preview checks as quickshop (copies in `.github/scripts/vendor/`, kept identical to quickshop `src/lib/theme-contract.js`, `theme-css.js`, `theme-schema.js`, `theme-previews.js` and `theme-preview-manifest.js` apart from relative imports). `validate-themes.test.mjs` runs in the same check. Changes under `.github/` need a review by the code owners (`.github/CODEOWNERS`).

`.qs-motd` holds the shop message of the day. The shop owner writes it in the dashboard and quickshop renders it, so themes only style it and never create it. Every part is optional and missing parts are not rendered. Links always open in a new tab, and `em` is not an allowed element selector, so style italic text through `.qs-motd-body` or `.qs-motd-notice`. The default styling reads `--qs-card`, `--qs-border`, `--qs-radius`, `--qs-accent-2`, `--qs-success`, `--qs-warning` and `--qs-danger`, and `components.notice.variant` (`data-notice`) also applies to `.qs-motd-highlight`. `.qs-glow` is set on the root when `shadow.button` is `glow`; `.qs-anim` when `motion.entrance` is true.

### Data attributes on the root

| Attribute | Values | Source |
|-----------|--------|--------|
| `data-header` | `classic`, `centered`, `minimal`, `bar` | `layout.header.style` |
| `data-sticky` | `true`, `false` | `layout.header.sticky` (set only when true) |
| `data-hero` | `gradient`, `minimal`, `banner`, `split`, `poster`, `none` | `layout.hero.style` |
| `data-products` | `grid`, `list`, `feature` | `layout.products.layout` (set only when the theme sets it) |
| `data-cols` | `2`, `3`, `4` | `layout.products.columns` |
| `data-cards` | `solid`, `glass`, `outline`, `flat` | `layout.products.cardStyle` |
| `data-nav` | `cards`, `tabs`, `pills`, `sidebar` | `layout.navigation.style` |
| `data-footer` | `simple`, `columns`, `minimal` | `layout.footer.style` |
| `data-banners` | `inline`, `full` | `layout.banners.style` |
| `data-button` | `solid`, `outline`, `ghost` | `components.button.variant` |
| `data-button-shape` | `rounded`, `pill`, `square` | `components.button.shape` |
| `data-input` | `filled`, `outline`, `underline` | `components.input.style` |
| `data-card-variant` | `classic`, `compact`, `minimal` | `components.productCard.variant` |
| `data-price-badge` | `true`, `false` | `components.productCard.showPriceBadge` (set only when true) |
| `data-badge` | `soft`, `solid`, `outline` | `components.badge.style` |
| `data-notice` | `soft`, `solid`, `outline` | `components.notice.variant` |
| `data-spacing` | `compact`, `normal`, `relaxed` | `tokens.spacing.scale` |
| `data-card-shadow` | `none`, `sm`, `md`, `lg` | `tokens.shadow.card` (lets a theme with its own card shadow, such as a pixel drop, still follow the setting) |
| `data-btn-shadow` | `none`, `sm`, `md`, `lg`, `glow` | `tokens.shadow.button` (same, for buttons) |
| `data-m-cols` | `1`, `2` | `responsive.mobile.columns` (absent for `auto`) |
| `data-m-header` | `classic`, `centered`, `minimal`, `bar` | `responsive.mobile.headerStyle` (absent for `inherit`) |
| `data-motion` | `none`, `subtle`, `lively` | `tokens.motion.level` (set only when the theme sets it) |
| `data-scheme` | `dark`, `light` | scheme of the active palette (absent when unknown) |
| `data-palette` | a palette id or `default` | the active palette (set only on themes with `palettes`) |
| `data-section` | `motd`, `categories`, `products`, `topBuyers`, `network`, `info`, `goal`, `recent`, `product`, `related` | on each `section.qs-section` (`product` and `related` only on product pages) |
| `data-page` | `home`, `product` | the page: the store home or a product page |
| `data-tone` | `info`, `success`, `warning`, `danger` | on `.qs-motd-highlight`, chosen by the shop owner |

### CSS variables

The tokens become these custom properties on `.qs-store`:

| Variable | Token |
|----------|-------|
| `--qs-bg`, `--qs-fg`, `--qs-muted`, `--qs-card`, `--qs-border` | `colors.bg`, `fg`, `muted`, `card`, `border` |
| `--qs-accent`, `--qs-accent-2`, `--qs-accent-fg` | `colors.accent`, `accent2`, `accentFg` |
| `--qs-success`, `--qs-warning`, `--qs-danger` | `colors.success`, `warning`, `danger` |
| `--qs-elevated`, `--qs-focus` | `colors.elevated`, `focus` (default to `var(--qs-card)` and `var(--qs-accent-2)`) |
| `--qs-header-bg` | background of the sticky header: `colors.elevated` when set, otherwise `colors.bg` |
| `--qs-radius`, `--qs-btn-radius`, `--qs-input-radius` | `radius.card`, `button`, `input` |
| `--qs-font`, `--qs-font-size` | `typography.family`, `baseSize` |
| `--qs-heading-font` | `typography.headingFamily` (headings fall back to `--qs-font`) |
| `--qs-heading-weight`, `--qs-heading-tracking` | `typography.headingWeight`, `letterSpacing` |
| `--qs-card-shadow`, `--qs-btn-shadow` | `shadow.card`, `shadow.button` |
| `--qs-grid-gap` | `layout.products.gap` |

## Version 1 themes

Themes without `schemaVersion` use the original format: `name`, `author`, `version`, `description`, an optional `config` (`hero`, `columns`, `cardStyle`, `glow`, `animate`) and a required `style.css`. They keep working: quickshop maps them to version 2 (`hero` gradient stays `gradient`, anything else becomes `minimal`; `columns` 2 and 4 are kept, anything else becomes 3; `cardStyle` glass stays `glass`, anything else becomes `solid`; `glow` maps to `shadow.button`; `animate` maps to `motion.entrance`). Their `style.css` must pass the same checker, except that selectors without the `.qs-store` prefix are scoped under it automatically. New themes should use version 2.

## Previews

Every theme in this repository has a `previews` folder with images of the same demo shop, taken at the same moments, so themes compare one to one in the theme store. The preview workflow renders the folder after a theme is merged; authors do not commit it.

```
themes/<theme-id>/
  previews/
    cover.png                 store cover
    01.png to 05.png          the five scenes below (05.png is the phone view)
    palettes/<palette-id>.png the hero scene in each extra palette
    manifest.json             the rendered files and the sources they were made from
  preview.svg                 optional single cover for older quickshop versions
```

### Scenes

| File | Scene | Viewport | What it shows |
|------|-------|----------|---------------|
| `cover.png` | `cover` | 1280x800 | Top of the page in the default palette. The theme store uses it as the cover. |
| `01.png` | `hero` | 1440x900 | Top of the page: header, hero, server address and player count. |
| `02.png` | `catalog` | 1440x900 | The catalog showing all items, scrolled to the products section, with the mouse over the first product card. |
| `03.png` | `motd` | 1440x900 | Scrolled to the message of the day (highlight, title, body, notice, link) with the category navigation below it. |
| `04.png` | `checkout` | 1440x900 | One item in the cart and the checkout step open: inputs (username filled in, promo code empty), buttons and the buyer notice. |
| `05.png` | `mobile` | 390x844 at 2x (780x1688 px) | Top of the page on a phone. |
| `palettes/<palette-id>.png` | `hero` | 1440x900 | Scene `01` in that palette, shown when a shop owner picks it. The default palette has no file here. |

The demo shop is the same for every theme (Blockhaven Network, 6 products in 3 categories, each with a picture and a description, one on sale with a "Popular" badge and one marked new, a MOTD and 5 top buyers). Animations and transitions are off, the clock is frozen and the mouse is moved away except in scene 02.

Every image is a real PNG of at most 1 MB with each side between 200 and 4096 px. Without a manifest, the `validate` check also accepts only `01.png` to `03.png` or `01.png` to `04.png`, numbered without gaps; the workflow always renders all five. Only the files above belong in the `previews` folder.

### Manifest

`previews/manifest.json` is written by the renderer together with the images:

| Field | Value |
|-------|-------|
| `manifestVersion`, `rendererVersion` | Format versions, currently `1` and `1`. |
| `theme`, `slug` | The theme id. |
| `version` | `meta.version` of the theme at render time. |
| `status` | `ready`. |
| `generatedAt` | Render time (ISO 8601). |
| `renderer` | `quickshop@<commit>` when the workflow rendered the set, `null` for a local render. |
| `sourceHash` | SHA-256 of `theme.json` (parsed, keys sorted) and `style.css`. |
| `palettes` | `default` followed by the palette ids of the theme. |
| `cover` | `cover.png`. |
| `files` | One entry per image: `file`, `kind` (`cover`, `screenshot` or `palette`), `scene`, `device` (`desktop` or `mobile`), `palette`, `width`, `height`, `bytes` and `sha256`. |

The `validate` check and quickshop compare the manifest with the files and the current sources, and give the previews one status:

| Status | Meaning | `validate` |
|--------|---------|------------|
| `ready` | The manifest lists the cover, the five scenes and a cover for every palette, each file exists and matches its `sha256`, and `sourceHash` matches the current `theme.json` and `style.css`. | passes |
| `stale` | The images in the manifest are intact, but `theme.json` or `style.css` changed after the render, including palettes added or removed since. A cover for a new palette is not there yet. | passes with a note |
| `incomplete` | A rendered image is missing, or an image is in the folder but not in the manifest. | fails |
| `invalid` | The manifest is not valid JSON, is not a manifest for this theme or lists a file it should not, or an image is not a usable PNG or does not match its `sha256`. | fails |
| `missing` | There is no manifest and no `01.png`, as in a new theme. | passes with a note |
| `legacy` | There is no manifest, but there are numbered screenshots from before the workflow existed. | passes with a note |

The theme store lists a theme whose previews are `ready`, `stale` or `legacy`. It uses `cover.png` as the cover only while the status is `ready`; otherwise it falls back to `01.png`, then to `preview.svg` or `preview.png`. A new theme stays out of the store until its previews are `ready`.

When quickshop syncs, it also reads `01.png` to `05.png` by convention and stores their raw GitHub URLs at the pinned commit. If one of them breaks a rule, it ignores all five, reports why and falls back to `preview.svg` or `preview.png`. A palette cover whose name is not a palette id of the theme is reported and ignored; the other covers and the scenes still sync.

### Who renders them

The `Theme previews` workflow (`.github/workflows/previews.yml`) renders every preview with the real quickshop renderer:

1. It runs on each push to `main` that changes a theme outside its `previews` folder, and only for the themes that changed. It can also be started by hand from the Actions tab (one theme or all of them, optionally forced), and quickshop starts it with a `regenerate-previews` dispatch when a theme admin asks for a new render.
2. A theme whose previews are already `ready` is skipped unless the run is forced. For every other theme the renderer replaces the images and the manifest in its `previews` folder with a complete new set. The workflow then runs `validate-themes.mjs` and refreshes the gallery in README.md and the catalog in THEMES.md.
3. If anything changed, it pushes the result to a `previews/run-<run id>-<attempt>` branch. It then reports the run to quickshop, which checks that the branch changes nothing but the `previews` folders of the rendered themes, README.md and THEMES.md, checks that every rendered theme is `ready`, and opens a pull request.
4. When `validate` passes on that pull request, the `advance` job in `sync.yml` asks quickshop to merge it. quickshop merges it, deletes the branch and publishes any merged theme editor submission that was waiting for its previews. The merge to `main` starts the usual sync.

The theme editor on the quickshop website does not write previews. Drafts are shown in a live preview inside quickshop, and a submission commits only `theme.json`, `style.css` and a generated `preview.svg`. quickshop publishes a merged submission only once its previews are `ready`.

### What to commit

* Commit `theme.json`, `style.css` and, if you want one, `preview.svg` or `preview.png`. Leave `previews` out: a new theme without it passes `validate` and the workflow renders it after the merge.
* Do not add, replace, rename or delete images in an existing `previews` folder, and do not write `manifest.json` by hand. A changed or missing image makes the previews `incomplete` or `invalid`, and `validate` fails.
* Changing `theme.json` or `style.css` of a theme with previews is fine. The previews become `stale` and are rendered again after the merge.
* Adding a palette is fine. Leave its cover out: the previews become `stale` and the workflow renders the new cover after the merge.
* When you remove a palette, also delete its `previews/palettes/<palette-id>.png`; `validate` rejects a cover without a palette.

### Rendering previews locally

quickshop has a dev tool that renders the demo shop with your local theme files: `scripts/theme-previews.mjs` in the quickshop app. The workflow uses the same script. It never runs in production. Use it to check a theme before you open a pull request. Without `--pipeline` it overwrites the images in the theme's `previews` folder but not the manifest, so do not commit that output.

1. Start quickshop locally in development mode with `THEME_PREVIEW_DIR` set to the absolute path of this repository's `themes` folder, for example `THEME_PREVIEW_DIR=/path/to/quickshop-themes/themes npx next dev -p 3201`. The capture page `/shop/theme-preview/capture/<theme-id>` only exists while that variable is set, never on Vercel and never when `NODE_ENV` is `production` (so not under `next start`). It renders demo data only.
2. Run `node scripts/theme-previews.mjs --base http://127.0.0.1:3201 --themes /path/to/quickshop-themes/themes --only <theme-id>` from the quickshop folder. `--scenes 1,5` captures only some scenes. `--palettes` also writes `previews/palettes/<palette-id>.png` for every palette in `theme.json` (the capture page takes `?palette=<id>`), and `--no-scenes --palettes` captures only the palette covers. `--cover` also writes `preview.svg` from your tokens. `--pipeline` writes the full set the workflow writes (`cover.png`, every scene, every palette and `manifest.json`) for themes whose previews are not `ready`, and `--force` renders them even when they are. Open the capture page yourself to check more than the scenes: `?view=product` shows the product page of the demo store, `?items=1` to `?items=5` keeps only the first products (a small store without the search bar), `?logo=0` drops the logo, `?pictures=0` drops the product pictures (your `.qs-ph` art) and `?palette=<id>` picks a palette; combine them with `&`. Check every page on a phone width (390px) too.
3. The script needs Playwright with Chromium. It is not a quickshop dependency: point `PLAYWRIGHT_MODULE` (or `--playwright`) at an installed `playwright` or `playwright-core` module, for example one installed outside the app with `npm install --prefix "$HOME/.cache/qs-playwright" playwright`, `"$HOME/.cache/qs-playwright/node_modules/.bin/playwright" install chromium` and `PLAYWRIGHT_MODULE="$HOME/.cache/qs-playwright/node_modules/playwright/index.mjs"`. The app's `package.json` and lockfile stay untouched. When `sharp` is available (Next.js installs it) the PNGs are recompressed.

### Live preview

Every published theme also has a live preview with the same demo shop: `/shop/theme-preview/live/<theme-id>` and `/shop/theme-preview/live/<theme-id>/<palette-id>`. It renders demo data only, is not indexed, sends no analytics and is cached for 5 minutes. The theme store links to it next to the gallery.

## Preview image (single file)

`preview.svg` or `preview.png` is used as the cover when a theme has no usable screenshots, and by quickshop versions that do not read the `previews` folder (quickshop uses the first one that exists, in that order). A 640x400 mockup of the store in your colors works well; the theme editor generates one for every submission, and the script above writes one with `--cover`.

Limits: at most 512 KB. A PNG must be a real PNG file. An SVG must be a plain image: no scripts, event handlers, `foreignObject`, `use`, external links or references, `data:` URLs or DOCTYPE and ENTITY declarations. Gradient references such as `fill="url(#glow)"` are fine. An invalid preview is ignored and the theme syncs without one.

## Sync and removal

quickshop syncs the repository at a pinned commit when the sync endpoint is called by the workflow in `.github/workflows/sync.yml`. A theme removed from the repository is marked retired instead of deleted: shops already using it keep it, and it is hidden from everyone else. A theme with the `premium` tag becomes a Pro theme when it syncs. A theme admin can change that in quickshop, and a sync then leaves it alone. The plan is checked again every time a store is rendered. A sync never turns a Pro theme into a free one, and a repository theme may take over a built in (internal) theme with the same id while keeping its Pro status; built in themes are never retired because the repository lacks them. The sync result lists, per theme, the palette ids and which palettes have a cover. A sync never changes which theme or palette a shop uses.
